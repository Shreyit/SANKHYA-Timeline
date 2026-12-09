// ci smoke test: serves dist/ the way Vercel does (404.html for unknown paths) and checks
// the pages, the error pages, the service worker, and that every local file the HTML
// references actually shipped. No browser, no dependencies.
//
//   npm run build && node .github/scripts/smoke.mjs [dist]
import { createServer } from 'node:http'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'

const root = process.argv[2] ?? 'dist'
const failures = []
const check = (ok, message) => { if (!ok) failures.push(message) }

const file = (path) => { const f = join(root, decodeURIComponent(path)); return existsSync(f) && statSync(f).isFile() ? f : null }
const server = createServer((req, res) => {
  let path = req.url.split('?')[0]
  if (path.endsWith('/')) path += 'index.html'
  const found = file(path)
  res.writeHead(found ? 200 : 404, { 'content-type': extname(found ?? '.html') === '.html' ? 'text/html' : 'application/octet-stream' })
  res.end(readFileSync(found ?? join(root, '404.html')))
})
await new Promise((resolve) => server.listen(0, resolve))
const base = `http://localhost:${server.address().port}`
const get = async (path) => { const res = await fetch(base + path); return { status: res.status, text: await res.text() } }

for (const page of ['/', '/recap.html', '/volunteer.html']) {
  const { status, text } = await get(page)
  check(status === 200, `${page} returned ${status}`)
  check(/<title>[^<]+<\/title>/.test(text), `${page} has no <title>`)
  check(text.includes('/assets/'), `${page} does not load the built bundle`)
}
const missing = await get('/this-page-does-not-exist')
check(missing.status === 404 && missing.text.includes('Page not found'), 'unknown paths do not get the Sankhya 404 page')
for (const path of ['/sw.js', '/offline.html', '/404.html']) check((await get(path)).status === 200, `${path} is missing from the build`)
check(/const VERSION = '[^']+'/.test((await get('/sw.js')).text), 'sw.js has no VERSION constant')

// Every local src/href/url() in the shipped HTML must exist in dist/.
const html = readdirSync(root).filter((f) => f.endsWith('.html'))
for (const page of html) {
  const text = readFileSync(join(root, page), 'utf8')
  const refs = [...text.matchAll(/(?:src|href)="(\/[^"#?]*)|url\(['"]?(\/[^'")?#]*)/g)].map((m) => m[1] ?? m[2])
  for (const ref of new Set(refs)) {
    if (ref === '/' || ref.startsWith('//')) continue
    check(file(ref), `${page} references ${ref}, which is not in the build`)
  }
}

server.close()
if (failures.length) {
  console.error(`Smoke test failed:\n${failures.map((f) => `  - ${f}`).join('\n')}`)
  process.exit(1)
}
console.log(`Smoke test passed: ${html.length} pages, error pages and service worker OK.`)
