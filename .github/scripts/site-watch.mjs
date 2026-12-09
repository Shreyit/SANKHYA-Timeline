// nights-watch live checks against the real site. Each check gets its own issue via watch-issues.mjs.
//
//   dns     every TISS nameserver must point sankhya.tiss.ac.in at Vercel. A stale one sends a
//           share of visitors to an old TISS server that answers "Bad Request (400)".
//   site    the domain, its pages, the 404 page and the vercel.app backup load from Vercel.
//   volunteer function   the Supabase function behind the volunteer form answers.
//
// Env: GH_TOKEN, GITHUB_REPOSITORY, GITHUB_RUN_ID. DRY_RUN=1 prints results without touching issues.
import { Resolver, promises as dns } from 'node:dns'
import { promisify } from 'node:util'

const HOST = 'sankhya.tiss.ac.in'
const SITE = `https://${HOST}`
const MIRROR = 'https://sankhya-timeline.vercel.app'
const FUNCTION_PING = 'https://inqlfjubzrkjtlkovvtv.supabase.co/functions/v1/quick-function?ping=1'
// The .in registry delegates tiss.ac.in to these; the zone itself lists ns1/ns3.tiss.ac.in. Check both sets.
const DELEGATED_NS = ['ns2.tiss.edu', 'ns4.tiss.edu']

async function askServer(ip) {
  const resolver = new Resolver({ timeout: 4000, tries: 2 })
  resolver.setServers([ip])
  const cname = await promisify(resolver.resolveCname.bind(resolver))(HOST).catch(() => [])
  if (cname.length) return cname.join(', ')
  const a = await promisify(resolver.resolve4.bind(resolver))(HOST).catch((error) => [`${error.code}`])
  return a.join(', ')
}

async function checkDns() {
  const names = [...new Set([...DELEGATED_NS, ...(await dns.resolveNs('tiss.ac.in').catch(() => []))])]
  const servers = new Map()
  for (const name of names) for (const ip of await dns.resolve4(name).catch(() => [])) servers.set(ip, [...(servers.get(ip) ?? []), name])
  const rows = []
  for (const [ip, labels] of servers) {
    const answer = await askServer(ip)
    rows.push({ ok: /vercel-dns/.test(answer), line: `\`${labels.join(' / ')}\` (${ip}) → \`${answer}\`` })
  }
  const bad = rows.filter((row) => !row.ok)
  return {
    ok: rows.length > 0 && !bad.length,
    detail: [
      bad.length ? `**${bad.length} of ${rows.length} TISS nameservers do not point ${HOST} at Vercel.** Visitors whose lookup reaches them get the wrong server. TISS IT needs to update the zone on these servers.` : '',
      rows.map((row) => `- ${row.ok ? '✅' : '❌'} ${row.line}`).join('\n'),
    ].filter(Boolean).join('\n\n'),
  }
}

async function get(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) })
    return { status: res.status, server: res.headers.get('server') ?? '', text: await res.text() }
  } catch (error) { return { status: 0, server: '', text: '', error: error.cause?.code ?? error.message } }
}

async function checkSite() {
  const expectations = [
    [`${SITE}/`, 200], [`${SITE}/recap.html`, 200], [`${SITE}/volunteer.html`, 200],
    [`${SITE}/nights-watch-404-probe`, 404], [`${MIRROR}/`, 200],
  ]
  const rows = []
  for (const [url, want] of expectations) {
    const res = await get(url)
    const fromVercel = /vercel/i.test(res.server)
    const notFoundPage = want !== 404 || res.text.includes('Page not found')
    rows.push({ ok: res.status === want && fromVercel && notFoundPage, line: `${url} → ${res.status || res.error} (server: ${res.server || 'none'})${want === 404 && !notFoundPage ? ', not the Sankhya 404 page' : ''}` })
  }
  const build = (await get(`${SITE}/`)).text.match(/name="sankhya-build" content="([^"]+)"/)?.[1]
  return {
    ok: rows.every((row) => row.ok),
    detail: [rows.map((row) => `- ${row.ok ? '✅' : '❌'} ${row.line}`).join('\n'), build ? `Live build: \`${build}\`` : ''].filter(Boolean).join('\n\n'),
  }
}

async function checkFunction() {
  const res = await get(FUNCTION_PING)
  return { ok: res.status >= 200 && res.status < 300, detail: `- ${FUNCTION_PING} → ${res.status || res.error}` }
}

const results = { dns: await checkDns(), site: await checkSite(), 'volunteer function': await checkFunction() }
for (const [name, result] of Object.entries(results)) console.log(`${result.ok ? 'PASS' : 'FAIL'} ${name}\n${result.detail}\n`)

if (!process.env.DRY_RUN) {
  const { track } = await import('./watch-issues.mjs')
  for (const [name, result] of Object.entries(results)) track({ name, ok: result.ok, detail: result.detail, runId: process.env.GITHUB_RUN_ID, listJobs: false })
}
