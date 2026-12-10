// Prints docs/brand/emblem-breakdown.html to docs/Furtu-Emblem-Design-Breakdown.pdf (phone-sized pages, Inter embedded).
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)).replace(/\/$/, '');
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.goto(`file://${ROOT}/docs/brand/emblem-breakdown.html`, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
console.log('Inter loaded:', await p.evaluate(() => document.fonts.check('600 12px Inter')));
await p.pdf({
  path: `${ROOT}/docs/Furtu-Emblem-Design-Breakdown.pdf`, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: '<div style="font:6pt -apple-system,Helvetica,Arial;color:#86868b;width:100%;padding:0 6mm;display:flex;justify-content:space-between"><span>Furtu emblem design breakdown</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
});
await b.close();
console.log('wrote docs/Furtu-Emblem-Design-Breakdown.pdf');
