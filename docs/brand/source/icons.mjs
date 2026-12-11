// Makes the website and admin icons from the Cut Bean mark in cut-bean-paths.json (made by cut-bean.mjs).
//   node docs/brand/source/icons.mjs        (needs the project's Playwright and Google Chrome)
// Every icon uses the bean: the browser tab (favicon.ico, icon.svg), the phone home screen (apple-icon.png) and the admin app
// (admin-icon-*.png). At 16 px the teeth soften and it reads as a bean, which is right for a browser tab.
// Colours (owner, 11 Dec): the bean in two halves split along the crease. Site icons: the light-background version (green left
// half, brown right half) on a cream tile: both halves stay clearly apart from the tile at 16 px (green 9.0:1, brown 6.4:1 on
// cream) and the cream tile shows on both light and dark browser tab bars. Admin icons: the dark-background version (cream and
// light brown) on a brand-green tile, so the admin app is told apart from the website at a glance.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, '');
const BEAN = JSON.parse(readFileSync(root + '/docs/brand/source/cut-bean-paths.json', 'utf8')).bean;
const CREAM = '#f2eee6', GREEN = '#0c4a27', BROWN = '#7b4a2a', DARK_BROWN = '#a0683d';
const SITE = [CREAM, GREEN, BROWN], ADMIN = [GREEN, CREAM, DARK_BROWN];
// the two halves: the first subpath of the bean is the left (plain) half, the second the right half with the F cut
const [LEFT, RIGHT] = BEAN.d.split(/Z(?=M)/).map((d, i) => (i === 0 ? d + 'Z' : d));
// the bean 74% of the tile height, centred
const svg = ([bg, left, right], rx, size = 64) => { const [bx, by, bw, bh] = BEAN.bounds; const s = (size * 0.74) / Math.max(bw, bh), cx = bx + bw / 2, cy = by + bh / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${rx}" fill="${bg}"/><g transform="translate(${size / 2} ${size / 2}) scale(${+s.toFixed(4)}) translate(${-cx} ${-cy})"><path d="${LEFT}" fill="${left}"/><path d="${RIGHT}" fill="${right}"/></g></svg>`; };
writeFileSync(root + '/src/app/icon.svg', svg(SITE, 14, 64) + '\n');
const b = await chromium.launch({ channel: 'chrome' });
const png = async (markup, px) => { const p = await b.newPage({ viewport: { width: px, height: px } });
  await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${px}px;height:${px}px}</style>${markup}`);
  const buf = await p.screenshot({ omitBackground: true }); await p.close(); return buf; };
writeFileSync(root + '/src/app/apple-icon.png', await png(svg(SITE, 0, 64), 180));
for (const n of [180, 192, 512]) writeFileSync(`${root}/public/admin-icon-${n}.png`, await png(svg(ADMIN, n === 180 ? 0 : 14, 64), n));
// favicon.ico: 16, 32 and 48 px PNGs packed into one ICO
const imgs = await Promise.all([16, 32, 48].map((n) => png(svg(SITE, 14, 64), n)));
const head = Buffer.alloc(6 + 16 * imgs.length); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
let off = head.length;
imgs.forEach((im, i) => { const n = [16, 32, 48][i], o = 6 + 16 * i; head[o] = n; head[o + 1] = n; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(im.length, o + 8); head.writeUInt32LE(off, o + 12); off += im.length; });
writeFileSync(root + '/src/app/favicon.ico', Buffer.concat([head, ...imgs]));
await b.close(); console.log('ok');
