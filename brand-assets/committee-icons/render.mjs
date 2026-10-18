// Renders one 1080 × 1080 PNG per committee (icon.html?c=<id>) next to this
// file. Needs Chromium via Playwright:
//   npx -y -p playwright node brand-assets/committee-icons/render.mjs
// (set CHROME=/path/to/chrome to use a specific browser binary)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join } from 'node:path';
import { COMMITTEES } from '../../src/features/volunteer-options.js';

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
const base = `http://localhost:${server.address().port}/brand-assets/committee-icons/icon.html`;

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
for (const [i, c] of COMMITTEES.entries()) {
  await page.goto(`${base}?c=${c.id}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('body[data-ready]');
  await page.screenshot({ path: join(OUT, `sankhya-${String(i + 1).padStart(2, '0')}-${c.id}.png`) });
}
await browser.close();
server.close();
console.log('rendered', COMMITTEES.length);
