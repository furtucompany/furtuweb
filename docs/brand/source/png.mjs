// Exports the PNG versions of the logo files with headless Chrome (Playwright).
// Run: node docs/brand/source/png.mjs   (after build.mjs)
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const B = fileURLToPath(new URL('../../../public/brand/', import.meta.url));
const browser = await chromium.launch({ channel: 'chrome' });
const out = async (svgFile, png, w, h, transparent = true) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const svg = readFileSync(B + svgFile, 'utf8').replace('<svg ', `<svg width="${w}" height="${h}" style="display:block" `);
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0">${svg}</body></html>`);
  await page.screenshot({ path: B + png, omitBackground: transparent });
  await page.close();
};
for (const s of [512, 192, 32]) await out('furtu-icon.svg', `furtu-icon-${s}.png`, s, s);
await out('furtu-icon-square.svg', 'furtu-icon-180.png', 180, 180, false);
await out('furtu-monogram.svg', 'furtu-monogram-790.png', 790, 610);
await out('furtu-logo.svg', 'furtu-logo-1392.png', 1392, 366);
await out('furtu-logo-white.svg', 'furtu-logo-white-1392.png', 1392, 366);
await browser.close();
