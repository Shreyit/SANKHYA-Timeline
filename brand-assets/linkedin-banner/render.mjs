// Renders the LinkedIn banners next to this file:
//   company page cover   1128 × 191  (+ a 2× copy, 2256 × 382, sharper on retina)
//   personal background  1584 × 396  (+ 2×, 3168 × 792)
// Start the dev server first (npm run dev), then:
//   npx -y -p playwright node brand-assets/linkedin-banner/render.mjs [http://localhost:5173]
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] || 'http://localhost:5173';
const out = (f) => fileURLToPath(new URL(f, import.meta.url));
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const [w, h, name] of [[1128, 191, 'company-cover'], [1584, 396, 'profile-background']]) {
  for (const scale of [1, 2]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    await page.goto(`${base}/brand-assets/linkedin-banner/banner.html?w=${w}&h=${h}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('body[data-ready]');
    await page.screenshot({ path: out(`sankhya-linkedin-${name}-${w * scale}x${h * scale}.png`) });
    await page.close();
  }
}
await browser.close();
console.log('rendered');
