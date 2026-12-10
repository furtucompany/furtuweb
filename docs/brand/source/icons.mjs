// Makes the website and admin icons from the Cut Bean mark in cut-bean-paths.json (made by cut-bean.mjs).
//   node docs/brand/source/icons.mjs        (needs the project's Playwright and Google Chrome)
// Every icon uses the bean: the browser tab (favicon.ico, icon.svg), the phone home screen (apple-icon.png) and the admin app
// (admin-icon-*.png). At 16 px the teeth soften and it reads as a bean, which is right for a browser tab.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, '');
const BEAN = JSON.parse(readFileSync(root + '/docs/brand/source/cut-bean-paths.json', 'utf8')).bean;
// Site icons: the orange bean on a navy tile (brand colours). Admin icons stay ink with a white bean.
const NAVY = '#0b1f4f', ORANGE = '#f7901e', INK = '#1d1d1f';
// the bean 74% of the tile height, centred
const svg = (bg, rx, size = 64, fg = '#fff') => { const P = BEAN, [bx, by, bw, bh] = P.bounds; const s = (size * 0.74) / Math.max(bw, bh), cx = bx + bw / 2, cy = by + bh / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${rx}" fill="${bg}"/><path transform="translate(${size / 2} ${size / 2}) scale(${+s.toFixed(4)}) translate(${-cx} ${-cy})" d="${P.d}" fill="${fg}" fill-rule="evenodd"/></svg>`; };
writeFileSync(root + '/src/app/icon.svg', svg(NAVY, 14, 64, ORANGE) + '\n');
const b = await chromium.launch({ channel: 'chrome' });
const png = async (markup, px) => { const p = await b.newPage({ viewport: { width: px, height: px } });
  await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${px}px;height:${px}px}</style>${markup}`);
  const buf = await p.screenshot({ omitBackground: true }); await p.close(); return buf; };
writeFileSync(root + '/src/app/apple-icon.png', await png(svg(NAVY, 0, 64, ORANGE), 180));
for (const n of [180, 192, 512]) writeFileSync(`${root}/public/admin-icon-${n}.png`, await png(svg(INK, n === 180 ? 0 : 14, 64), n));
// favicon.ico: 16, 32 and 48 px PNGs packed into one ICO
const imgs = await Promise.all([16, 32, 48].map((n) => png(svg(NAVY, 14, 64, ORANGE), n)));
const head = Buffer.alloc(6 + 16 * imgs.length); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
let off = head.length;
imgs.forEach((im, i) => { const n = [16, 32, 48][i], o = 6 + 16 * i; head[o] = n; head[o + 1] = n; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(im.length, o + 8); head.writeUInt32LE(off, o + 12); off += im.length; });
writeFileSync(root + '/src/app/favicon.ico', Buffer.concat([head, ...imgs]));
await b.close(); console.log('ok');
