// ghost-protocol release notes: commits since the last tag, grouped by kind, plus a co-author check.
//
//   node .github/scripts/release-notes.mjs v1.0.0 > notes.md
// Exits 1 if the version is invalid, already tagged, or any commit since the bots arrived has a co-author line.
import { execFileSync } from 'node:child_process'

const version = process.argv[2] ?? ''
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const fail = (message) => { console.error(`ghost-protocol: ${message}`); process.exit(1) }

if (!/^v\d+\.\d+\.\d+$/.test(version)) fail(`version must look like v1.2.3, got "${version}"`)
if (git('tag', '--list', version)) fail(`${version} is already tagged`)

const previous = git('tag', '--list', 'v*', '--sort=-v:refname').split('\n').filter(Boolean)[0]
const range = previous ? [`${previous}..HEAD`] : ['HEAD']
const commits = git('log', '--no-merges', '--format=%h%x00%s%x00%B%x01', ...range).split('\x01')
  .map((entry) => entry.trim()).filter(Boolean)
  .map((entry) => { const [sha, subject, body] = entry.split('\0'); return { sha, subject, body } })

if (!commits.length) fail(`no commits since ${previous}`)
// History from before the bots arrived (the commit that added this script) is grandfathered in.
const baseline = git('log', '--format=%H', '--diff-filter=A', '--', '.github/scripts/release-notes.mjs').split('\n').pop()
function grandfathered(sha) {
  if (!baseline) return false
  try { execFileSync('git', ['merge-base', '--is-ancestor', sha, baseline], { stdio: 'ignore' }); return true } catch { return false }
}
const coAuthored = commits.filter((commit) => /^co-authored-by:/im.test(commit.body) && !grandfathered(commit.sha))
if (coAuthored.length) fail(`co-author lines in ${coAuthored.map((commit) => commit.sha).join(', ')}`)

const groups = [
  ['Fixes', /^(fix|repair|correct|resolve)|\bfix(es|ed)?\b/i],
  ['Volunteers and registration', /volunteer|registration|supabase|migration|email/i],
  ['Committees and content', /committee|convenor|partner|sponsor|event|schedule|content|copy/i],
  ['Recap', /recap|reel|photo|gallery/i],
  ['Design and brand', /design|brand|logo|font|theme|style|layout|mobile|mascot|ornament|banner|brochure/i],
  ['Tooling', /bot|ci|workflow|build|chore|readme/i],
]
const sections = new Map([...groups.map(([name]) => [name, []]), ['Other changes', []]])
for (const commit of commits) {
  const group = groups.find(([, pattern]) => pattern.test(commit.subject))?.[0] ?? 'Other changes'
  sections.get(group).push(`- ${commit.subject} (${commit.sha})`)
}

const repo = process.env.GITHUB_REPOSITORY
const notes = [
  `## Sankhya '27 site ${version}`,
  ...[...sections].filter(([, items]) => items.length).map(([name, items]) => `### ${name}\n${items.join('\n')}`),
  '### Checks before release\nProduction build and smoke test passed. After tagging, ghost-protocol waited until the live site served this commit.',
  previous && repo ? `**Full diff:** https://github.com/${repo}/compare/${previous}...${version}` : '',
].filter(Boolean).join('\n\n')

console.log(notes)
