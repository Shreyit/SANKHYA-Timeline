// Sankhya '27 — service worker.
// Half of the institute's DNS servers still point sankhya.tiss.ac.in at an old
// TISS machine that answers "Bad Request (400)". A visitor who has been here
// before gets this worker, which runs before any network request: page loads
// go network-first, and a 400/5xx or failed fetch is retried, then answered
// from the last good copy, then with /offline.html (which keeps retrying).
// Hashed build files under /assets/ are immutable, so they are cache-first.
const VERSION = 'v1';
const PAGES = `pages-${VERSION}`;
const STATIC = `static-${VERSION}`;
const PRECACHE = ['/', '/offline.html', '/404.html', '/logo/SANKHYA%20Graffiti%20Comic%20Logo.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll(PRECACHE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (![PAGES, STATIC].includes(key)) await caches.delete(key);
    await self.clients.claim();
  })());
});

// Our own 404 is a real answer; anything else ≥ 400 is the wrong server or an outage.
const bad = (res) => !res || (res.status >= 400 && res.status !== 404);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function tryFetch(req, init, attempts = 2) {
  let res;
  for (let i = 0; i < attempts; i++) {
    try { res = await fetch(req, init); } catch { res = null; }
    if (!bad(res)) return res;
    if (i < attempts - 1) await wait(700);
  }
  return null;
}

async function page(req) {
  const res = await tryFetch(req, { cache: 'no-store' });
  if (res) {
    if (res.ok) { const copy = res.clone(); caches.open(PAGES).then((c) => c.put(req, copy)).catch(() => {}); }
    return res;
  }
  const cache = await caches.open(PAGES);
  return (await cache.match(req, { ignoreSearch: true }))
    || (await cache.match('/offline.html'))
    || new Response('Sankhya is reconnecting. Please reload.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
}

async function asset(req) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await tryFetch(req);
  if (res?.ok) cache.put(req, res.clone()).catch(() => {});
  return res || Response.error();
}

async function other(req) {
  const res = await tryFetch(req);
  if (res?.ok) { const copy = res.clone(); caches.open(STATIC).then((c) => c.put(req, copy)).catch(() => {}); }
  return res || (await caches.match(req)) || Response.error();
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') e.respondWith(page(req));
  else if (url.pathname.startsWith('/assets/')) e.respondWith(asset(req));
  else e.respondWith(other(req));
});
