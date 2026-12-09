// spider-noir: issue → branch → draft PR, with no AI. It does the paperwork, people write the fix.
//
//   opened              label the issue by area from its text
//   assigned / labelled spider-noir   create branch issue-<n>-<slug> from main and comment how to use it
//   push to issue-*     open a draft PR that closes the issue, carrying its checklist, then start
//                       ci and gotham-sentinel on it (PRs opened by the Actions token start nothing)
//
// Env: GH_TOKEN, GITHUB_REPOSITORY, EVENT (opened|assigned|labeled|push), ISSUE_NUMBER or BRANCH.
import { execFileSync } from 'node:child_process'

const { GITHUB_REPOSITORY: repo, EVENT: event, ISSUE_NUMBER: issueNumber, BRANCH: branch } = process.env
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim()
const ghJson = (...args) => JSON.parse(gh(...args) || 'null')

const AREAS = [
  ['area: site', '0e8a16', /website|page|site|mobile|scroll|animation|mascot|nav|button|layout|404|load/i],
  ['area: volunteer form', 'fbca04', /volunteer|form|registration|apply|application/i],
  ['area: supabase', '3ecf8e', /supabase|database|migration|edge function|table/i],
  ['area: brochure', 'c5def5', /brochure|poster|pdf|a3|a4|a5|print|invitation/i],
  ['area: dns', 'b60205', /dns|domain|tiss\.ac\.in|bad request|400|nameserver/i],
  ['area: content', 'd4c5f9', /committee|convenor|event|schedule|sponsor|partner|copy|typo|text/i],
]
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '')

function issue(number) {
  return ghJson('issue', 'view', String(number), '--repo', repo, '--json', 'number,title,body,labels,assignees,state')
}

function labelByArea(item) {
  const text = `${item.title}\n${item.body ?? ''}`
  const have = new Set(item.labels.map((label) => label.name))
  const matches = AREAS.filter(([name, , pattern]) => pattern.test(text) && !have.has(name))
  for (const [name, color] of matches) {
    gh('label', 'create', name, '--repo', repo, '--color', color, '--force')
    gh('issue', 'edit', String(item.number), '--repo', repo, '--add-label', name)
  }
  console.log(`#${item.number}: ${matches.length ? `labelled ${matches.map(([name]) => name).join(', ')}` : 'no area labels'}`)
}

function createBranch(item) {
  const name = `issue-${item.number}-${slug(item.title)}`
  const existing = ghJson('api', `repos/${repo}/git/matching-refs/heads/issue-${item.number}-`)
  if (existing.length) return console.log(`#${item.number}: branch already exists (${existing[0].ref})`)
  const mainSha = ghJson('api', `repos/${repo}/git/ref/heads/main`).object.sha
  gh('api', '--method', 'POST', `repos/${repo}/git/refs`, '-f', `ref=refs/heads/${name}`, '-f', `sha=${mainSha}`)
  gh('issue', 'comment', String(item.number), '--repo', repo, '--body', [
    `🕷️ **spider-noir** made a branch for this issue: \`${name}\``,
    '```sh\ngit fetch origin\ngit switch ' + name + '\n```',
    'Push your first commit there and I will open a draft PR that closes this issue. `ci` and gotham-sentinel then check it on every push.',
  ].join('\n\n'))
  console.log(`#${item.number}: created ${name}`)
}

function openDraftPr() {
  const number = branch.match(/^issue-(\d+)-/)?.[1]
  if (!number) return console.log(`${branch}: not an issue branch`)
  const open = ghJson('pr', 'list', '--repo', repo, '--head', branch, '--state', 'open', '--json', 'number')
  if (open.length) return console.log(`${branch}: PR #${open[0].number} already open`)
  const item = issue(number)
  const checklist = (item.body ?? '').split('\n').filter((line) => /^\s*- \[[ x]\]/i.test(line))
  const body = [
    `Closes #${item.number}`,
    checklist.length ? `### From the issue\n${checklist.join('\n')}` : '',
    '### Before marking ready\n- [ ] `ci` passes (build and smoke test)\n- [ ] gotham-sentinel has no blockers\n- [ ] Checked on a phone-width screen if the site changed',
    '<sub>Opened by spider-noir on the first push to this branch.</sub>',
  ].filter(Boolean).join('\n\n')
  const url = gh('pr', 'create', '--repo', repo, '--draft', '--base', 'main', '--head', branch, '--title', item.title, '--body', body)
  const pr = url.split('/').pop()
  gh('workflow', 'run', 'ci.yml', '--repo', repo, '--ref', branch)
  gh('workflow', 'run', 'gotham-sentinel.yml', '--repo', repo, '--ref', branch, '-f', `pr=${pr}`)
  console.log(`${branch}: opened ${url} and started ci and gotham-sentinel`)
}

if (event === 'push') openDraftPr()
else {
  const item = issue(issueNumber)
  if (event === 'opened') labelByArea(item)
  else if (item.state === 'OPEN') createBranch(item)
}
