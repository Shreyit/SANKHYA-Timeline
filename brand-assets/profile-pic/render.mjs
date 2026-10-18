// Renders profile.html to square PNGs (2160, 1080, 400 px) next to this file.
// Served over a throwaway local HTTP server (Chrome won't apply CSS masks to
// file:// pages). Needs Chromium via Playwright:
//   npx -y -p playwright node brand-assets/profile-pic/render.mjs
// (set CHROME=/path/to/chrome to use a specific browser binary)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join } from 'node:path';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = fileURLToPath(new URL('./', import.meta.url));
const TYPES = { '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
  try {
    const path = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(await readFile(path));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/brand-assets/profile-pic/profile.html`;

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const [scale, name] of [[2, 'sankhya-profile-2160.png'], [1, 'sankhya-profile-1080.png'], [400 / 1080, 'sankhya-profile-400.png']]) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: scale });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.screenshot({ path: join(OUT, name) });
  await page.close();
}
await browser.close();
server.close();
console.log('rendered');
