// nights-watch issue tracking, shared by the workflow watcher and the live site checks.
// One open issue per failing thing: opened on the first failure, commented on (and labelled
// recurring-failure) on each repeat, closed on recovery.
import { execFileSync } from 'node:child_process'

const repo = process.env.GITHUB_REPOSITORY
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim()
const ghJson = (...args) => JSON.parse(gh(...args) || 'null')
const ensureLabel = (label, color, description) =>
  gh('label', 'create', label, '--repo', repo, '--color', color, '--description', description, '--force')

// Failed jobs and steps of a finished run, each linked to its log.
function failedJobs(runId) {
  const { jobs } = ghJson('api', `repos/${repo}/actions/runs/${runId}/jobs?per_page=100`)
  return jobs.filter((job) => ['failure', 'timed_out', 'cancelled'].includes(job.conclusion)).map((job) => {
    const steps = (job.steps ?? []).filter((step) => step.conclusion === 'failure').map((step) => step.name)
    return `- [${job.name}](${job.html_url})${steps.length ? ` — failed at **${steps.join(', ')}**` : ''}`
  })
}

export function track({ name, ok, runId, branch = 'main', detail = '', listJobs = true }) {
  const runUrl = `https://github.com/${repo}/actions/runs/${runId}`
  const title = `nights-watch: ${name} failing${branch === 'main' ? '' : ` on ${branch}`}`
  const open = (ghJson('issue', 'list', '--repo', repo, '--label', 'nights-watch', '--state', 'open', '--json', 'number,title,comments', '--limit', '50') ?? [])
    .find((issue) => issue.title === title)

  if (ok) {
    if (open) {
      gh('issue', 'comment', String(open.number), '--repo', repo, '--body', `**Recovered.** [${name}](${runUrl}) passed. Closing.`)
      gh('issue', 'close', String(open.number), '--repo', repo)
      console.log(`${name}: recovered, closed #${open.number}`)
    } else console.log(`${name}: ok`)
    return
  }

  let jobs = []
  if (listJobs) try { jobs = failedJobs(runId) } catch (error) { console.warn(`Could not list jobs: ${error.message}`) }
  const report = [
    `**Run:** ${runUrl}`,
    `**When:** ${new Date().toISOString()}`,
    jobs.length ? `\n**Failing jobs (open for logs):**\n${jobs.join('\n')}` : '',
    detail ? `\n${detail}` : '',
  ].filter(Boolean).join('\n')

  ensureLabel('nights-watch', '1d1d3f', 'Opened by the nights-watch monitor')
  if (!open) {
    const url = gh('issue', 'create', '--repo', repo, '--title', title, '--label', 'nights-watch', '--body',
      `**nights-watch** saw \`${name}\` fail.\n\n${report}\n\nI comment here on each further failure, label this issue \`recurring-failure\` from the second one, and close it when it passes again.`)
    console.log(`${name}: failing, opened ${url}`)
  } else {
    const count = open.comments.filter((comment) => comment.body.startsWith('**Failed again')).length + 2
    ensureLabel('recurring-failure', 'b60205', 'Failed on consecutive runs')
    gh('issue', 'edit', String(open.number), '--repo', repo, '--add-label', 'recurring-failure')
    gh('issue', 'comment', String(open.number), '--repo', repo, '--body', `**Failed again — ${count} failures in a row.**\n\n${report}`)
    console.log(`${name}: failing, updated #${open.number} (${count} in a row)`)
  }
}
