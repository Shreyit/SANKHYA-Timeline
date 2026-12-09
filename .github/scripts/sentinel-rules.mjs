// gotham-sentinel rule checks: fast, no AI. On a PR it posts or updates one comment; on a push to
// main it writes the job summary. Either way it exits 1 on blockers.
//
// Env: GH_TOKEN, GITHUB_REPOSITORY, BASE_SHA, HEAD_SHA, optional PR_NUMBER.
// Local dry run: DRY_RUN=1 BASE_SHA=main HEAD_SHA=HEAD node .github/scripts/sentinel-rules.mjs
import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'

const { GITHUB_REPOSITORY: repo, PR_NUMBER: pr, GITHUB_STEP_SUMMARY: summary } = process.env
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 50_000_000 }).trim()
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim()
const MARKER = '<!-- gotham-sentinel:rules -->'
const MAX_MB = 5

// A manual run on a PR (started by spider-noir) has no SHAs in its event; compare with main.
const head = process.env.HEAD_SHA || git('rev-parse', 'HEAD')
const before = process.env.HEAD_SHA ? process.env.BASE_SHA : git('merge-base', 'origin/main', head)
// A push that creates the branch has an all-zero "before"; compare with the parent instead.
const base = /^0*$/.test(before || '') ? `${head}~1` : before
const range = pr ? `${base}...${head}` : `${base}..${head}`

const changes = git('diff', '--name-status', '--no-renames', range).split('\n').filter(Boolean)
  .map((line) => { const [status, file] = line.split('\t'); return { status, file } })
const files = changes.map((change) => change.file)
const present = changes.filter((change) => change.status !== 'D').map((change) => change.file)
const added = git('diff', '--unified=0', range).split('\n')
  .filter((line) => line.startsWith('+') && !line.startsWith('+++')).map((line) => line.slice(1))
const messages = git('log', '--format=%h%x00%B%x01', `${base}..${head}`).split('\x01').map((entry) => entry.trim()).filter(Boolean)

const blockers = []
const warnings = []
const list = (items) => items.map((item) => `\`${item}\``).join(', ')

// The owner's rule: no co-author trailers in any commit.
for (const entry of messages) {
  const [sha, body] = entry.split('\0')
  if (/^co-authored-by:/im.test(body)) blockers.push(`Commit \`${sha}\` has a \`Co-Authored-By\` line. This repo keeps commits without co-authors; amend the message.`)
}

for (const file of present) {
  if (/(^|\/)\.env(\.|$)/.test(file) && !['.env.example', '.env.production'].includes(file)) blockers.push(`\`${file}\` is an env file. Keys belong in \`.env.local\` (gitignored) or repository secrets.`)
  if (file.startsWith('dist/')) blockers.push(`\`${file}\` is build output. Vercel builds \`dist/\` itself; put source files in \`public/\`.`)
  if (file.startsWith('design-kit/cultural/')) blockers.push(`\`${file}\` is reference art by other artists and must stay local.`)
  if (/\.(csv|xlsx?|json)$/i.test(file) && /volunteer|registration|applicant|_rows/i.test(file)) blockers.push(`\`${file}\` looks like a volunteer or registration export. People's contact details must not be committed.`)
  const bytes = Number(git('cat-file', '-s', `${head}:${file}`))
  if (bytes > MAX_MB * 1024 * 1024) blockers.push(`\`${file}\` is ${(bytes / 1048576).toFixed(1)} MB (limit ${MAX_MB} MB). Export a WebP or compressed copy; originals stay local.`)
}

// Key-shaped strings in added lines.
const jwtRole = (token) => { try { return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).role } catch { return null } }
const secretPatterns = [
  [/sk-ant-[A-Za-z0-9_-]{20,}/, 'an Anthropic key'],
  [/sk-(?:proj-)?[A-Za-z0-9_-]{20,}/, 'an OpenAI-style key'],
  [/sb_secret_[A-Za-z0-9_-]{10,}/, 'a Supabase secret key'],
  [/gh[pousr]_[A-Za-z0-9]{30,}/, 'a GitHub token'],
  [/AIza[0-9A-Za-z_-]{35}/, 'a Google API key'],
  [/(?:SUPABASE|SERVICE_ROLE|VERCEL|RESEND|SMTP|GITHUB)_[A-Z_]*(?:KEY|TOKEN|SECRET|PASSWORD)\s*[=:]\s*['"]?[A-Za-z0-9_.-]{16,}/, 'a secret assignment'],
]
for (const line of added) {
  for (const [pattern, label] of secretPatterns) if (pattern.test(line)) blockers.push(`An added line looks like ${label}. Remove it and rotate the key.`)
  for (const [token] of line.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g)) {
    if (jwtRole(token) === 'service_role') blockers.push('An added line contains a Supabase **service_role** key. Remove it and rotate it in the Supabase dashboard.')
  }
}

// Things that are allowed but easy to get wrong.
const editedMigrations = changes.filter((change) => change.status === 'M' && change.file.startsWith('supabase/migrations/')).map((change) => change.file)
if (editedMigrations.length) warnings.push(`Existing migrations edited (${list(editedMigrations)}). If they were already applied, add a new migration instead.`)
const functions = files.filter((file) => file.startsWith('supabase/functions/'))
if (functions.length) warnings.push(`Edge function changed (${list(functions)}). Vercel does not deploy it; run \`supabase functions deploy\` after merging.`)
if (files.some((file) => ['public/sw.js', 'public/offline.html'].includes(file)) && !added.some((line) => /const VERSION = /.test(line))) {
  warnings.push('The service worker or its offline page changed without bumping `VERSION` in `public/sw.js`, so returning visitors keep the old copy.')
}
if (files.includes('package.json') && !files.includes('package-lock.json')) warnings.push('`package.json` changed without `package-lock.json`.')
const pdfs = present.filter((file) => file.startsWith('brochure/') && file.endsWith('.pdf'))
const sources = files.filter((file) => file.startsWith('brochure/') && /\.(html|py|mjs|pptx)$/.test(file))
if (pdfs.length && !sources.length) warnings.push(`Brochure PDFs changed (${list(pdfs)}) without their source. Commit the HTML or script that made them so the next edit doesn't start from a PDF.`)

const unique = (items) => [...new Set(items)]
const body = [
  MARKER,
  '## gotham-sentinel · rule checks',
  blockers.length ? `### Blockers\n${unique(blockers).map((item) => `- ${item}`).join('\n')}` : 'No blockers: no co-author lines, secrets, env files, build output, private data or oversized files.',
  warnings.length ? `### Warnings\n${unique(warnings).map((item) => `- ${item}`).join('\n')}` : '',
  `<sub>${files.length} files · ${messages.length} commits · ${head.slice(0, 7)}</sub>`,
].filter(Boolean).join('\n\n')

if (!process.env.DRY_RUN) {
  if (pr) {
    const comments = JSON.parse(gh('api', `repos/${repo}/issues/${pr}/comments?per_page=100`))
    const existing = comments.find((comment) => comment.body?.startsWith(MARKER))
    if (existing) gh('api', '--method', 'PATCH', `repos/${repo}/issues/comments/${existing.id}`, '-f', `body=${body}`)
    else gh('pr', 'comment', pr, '--repo', repo, '--body', body)
  } else if (summary) appendFileSync(summary, `${body}\n`)
}

console.log(body)
if (blockers.length) process.exit(1)
