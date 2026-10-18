// Exports the hero logo (export.html) as square PNGs: transparent, and
// with the red folk-print background (-bg).
// Start the dev server first (npm run dev), then:
//   npx -y -p playwright node brand-assets/hero-logo/render.mjs [http://localhost:5173]
// (set CHROME=/path/to/chrome to use a specific browser binary)
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] || 'http://localhost:5173';
const out = (f) => fileURLToPath(new URL(f, import.meta.url));
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const sizes = [[4, 4320], [2, 2160], [1, 1080]];
for (const bg of [false, true]) {
  for (const [scale, px] of sizes) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: scale });
    await page.goto(`${base}/brand-assets/hero-logo/export.html${bg ? '?bg=1' : ''}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('body[data-ready]');
    await page.screenshot({ path: out(`sankhya-hero-logo${bg ? '-bg' : ''}-${px}.png`), omitBackground: !bg });
    await page.close();
  }
}
await browser.close();
console.log('exported');
