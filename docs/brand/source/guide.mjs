// Generates docs/brand/brand-guidelines.html. Every picture is drawn from the same geometry
// as the logo files (build.mjs), so the guide and the files cannot drift apart.
// Run: node docs/brand/source/guide.mjs   (writes docs/brand/brand-guidelines.html; print it to PDF at 88 × 156 mm)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ROAST, INK, WHITE, G, EXTENT, markG, EXPORT_KEY, IMPORT_KEY, wordG, WORD_W, LOGO_VB, STACK_VB, MARK_VB, WORD_VB, logoBody, stackBody, iconBody, stencilG } from './build.mjs';
// Project root, three folders up from docs/brand/source/
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)).replace(/\/$/, '');

const OUT = ROOT + '/docs/brand';
const LEAF = '#3f6b3a', PAPER = '#f5f5f7', GREY = '#d2d2d7';
const PHOTO = '../../public/images/slide-coffee.jpg';

const svg = (vb, body, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${attrs}>${body}</svg>`;
const logo = (m, t, attrs = '') => svg(LOGO_VB, logoBody(m, t), attrs);
const stacked = (m, t, attrs = '') => svg(STACK_VB, stackBody(m, t), attrs);
const mark = (c, attrs = '') => svg(MARK_VB, markG(c), attrs);
const word = (c, attrs = '') => svg(WORD_VB, wordG(c), attrs);
const icon = (attrs = '', rx = 22) => svg('0 0 100 100', iconBody(rx), attrs);
const st = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="miter"`;

// Contrast ratio (WCAG) for the palette table
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + 0.05) / (y + 0.05)).toFixed(1); };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ');
const cmyk = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const k = 1 - Math.max(r, g, b);
  return [r, g, b].map((v) => Math.round(((1 - v - k) / (1 - k)) * 100)).concat(Math.round(k * 100)).join(' ');
};

// ---------- figures ----------
const story = [
  [svg(MARK_VB, markG(ROAST, GREY), 'class="part"'), '<b>Export.</b> One key goes out: coffee, tea and food from Ethiopia.'],
  [svg(MARK_VB, markG(GREY, ROAST), 'class="part"'), '<b>Import.</b> The same key, turned round, comes in.'],
  [svg(MARK_VB, markG(ROAST), 'class="part"'), '<b>Furtu.</b> Two equal keys: trade that opens both ways.'],
];

const grid = (() => {
  let g = '';
  for (let i = 0; i <= 100; i += 10) g += `<path d="M${i} 10V90M0 ${i}H100" stroke="${i % 50 ? '#e6e6eb' : '#c7c7cc'}" stroke-width="${i % 50 ? 0.3 : 0.5}"/>`.replace(/M0 (0|100)H100/, 'M0 -1H0');
  const lab = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" font-size="3.4" fill="${INK}" text-anchor="${a}">${t}</text>`;
  const dim = (d) => `<path d="${d}" stroke="${ROAST}" stroke-width="0.45" fill="none"/>`;
  const line = `fill="none" stroke="${INK}" stroke-width="0.5"`;
  return svg('-2 8 104 92',
    `${g}<g opacity=".2">${markG(ROAST)}</g><path ${line} d="${EXPORT_KEY}"/><path ${line} d="${IMPORT_KEY}"/>
    <circle cx="50" cy="50" r="1" fill="${ROAST}"/><path d="M45 50A5 5 0 0 1 55 50" fill="none" stroke="${ROAST}" stroke-width="0.5"/>
    ${lab(30, 87, 'key 2 = key 1 turned 180° about 50, 50', 'middle')}
    ${dim(`M${G.bowX} ${G.bowY}H${G.bowX + G.bowR}`)}${lab(G.bowX, 15, 'ring r 15, hole r 5', 'middle')}
    ${dim(`M${G.shaftEnd + 1.5} ${G.shaftY}V${G.shaftY + G.shaftH}`)}${lab(62, 26.5, 'shaft 10', 'middle')}
    ${lab(27, 55.5, 'teeth 8 wide,')}${lab(27, 59.5, '9 and 6 deep')}`,
    'class="grid"');
})();

const wordGuide = svg('-10 -8 210 80',
  [[0, 'ascender'], [16, 'x-height'], [60, 'baseline']].map(([y, t]) => `<path d="M-10 ${y}H190" stroke="${ROAST}" stroke-width="0.4" stroke-dasharray="1.5 1.5"/><text x="190" y="${y - 1.5}" font-size="4.2" text-anchor="end" fill="${ROAST}">${t}</text>`).join('') +
  `<g opacity=".9">${wordG(INK)}</g>${wordG(ROAST).replace(`stroke-width="${WORD_W}"`, 'stroke-width="0.5"')}`,
  'class="wguide"');

// Clear space: X = the radius of a key's ring (15 units)
const X = 15;
const clear = (() => {
  const [x0, y0, w, h] = [0, 0, 223, 62]; // visible extent of the primary logo
  const box = (x, y, bw, bh, extra) => `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="none" ${extra}/>`;
  const xs = (x, y) => `<g><rect x="${x}" y="${y}" width="${X}" height="${X}" fill="${ROAST}" opacity=".14"/><text x="${x + X / 2}" y="${y + X / 2 + 2.4}" font-size="7" text-anchor="middle" fill="${ROAST}" font-weight="600">X</text></g>`;
  const ox = x0 - X, oy = y0 - X, ow = w + 2 * X, oh = h + 2 * X;
  return svg(`${ox - 1} ${oy - 1} ${ow + 2} ${oh + 2}`,
    `${box(ox, oy, ow, oh, `fill="${PAPER}"`)}${box(ox, oy, ow, oh, `stroke="${ROAST}" stroke-width="0.6" stroke-dasharray="2 2"`)}${box(x0, y0, w, h, `stroke="${GREY}" stroke-width="0.5"`)}
     ${xs(ox, 23)}${xs(x0 + w, 23)}${xs(104, oy)}${xs(104, y0 + h)}
     ${logoBody(ROAST, INK)}`, 'class="clear"');
})();
const xDef = svg('0 8 100 80', `${markG(GREY)}<path d="${`M${G.bowX} ${G.bowY}H${G.bowX + G.bowR}`}" stroke="${ROAST}" stroke-width="2"/><circle cx="${G.bowX}" cy="${G.bowY}" r="1.6" fill="${ROAST}"/><text x="${G.bowX}" y="14" font-size="7" text-anchor="middle" fill="${ROAST}" font-weight="600">X = 15</text>`, 'class="xdef"');

// Don'ts: each is the real logo, misused
const dont = (body, cap, bg = '#fff') => `<figure class="dont"><div class="tile" style="background:${bg}">${body}</div><figcaption><b>✕</b> ${cap}</figcaption></figure>`;
const L = (m = ROAST, t = INK, style = '') => logo(m, t, `class="tl" style="${style}"`);
const outline = svg(LOGO_VB, `<g transform="translate(${-EXTENT.x} ${-EXTENT.y})" fill="none" stroke="${ROAST}" stroke-width="1.2"><path d="${EXPORT_KEY}"/><path d="${IMPORT_KEY}"/></g><g transform="translate(114 8) scale(.6)">${wordG(INK).replace(`stroke-width="${WORD_W}"`, 'stroke-width="3"')}</g>`, 'class="tl"');
const donts = [
  dont(L(ROAST, INK, 'transform:scaleX(1.45)'), 'Don’t stretch or squash it.'),
  dont(L(LEAF, '#2b6cb0'), 'Don’t change its colours.'),
  dont(L(ROAST, INK, 'filter:drop-shadow(1.5mm 1.5mm 1mm rgba(0,0,0,.45))'), 'Don’t add shadows, glows or bevels.'),
  dont(outline, 'Don’t draw it as an outline or thinner.'),
  dont(L(ROAST, INK, 'transform:rotate(-14deg)'), 'Don’t rotate it.'),
  dont(L(), 'Don’t put it on a busy photo.', `url(${PHOTO}) center/cover`),
  dont(`<div class="fake">${mark(ROAST, 'style="height:6mm"')}<span>Furtu</span></div>`, 'Don’t retype the name in a font.'),
  dont(`<div class="fake">${svg(MARK_VB, `<path fill="${ROAST}" d="${EXPORT_KEY}"/>`, 'style="height:6mm"')}${word(INK, 'style="height:4.5mm"')}</div>`, 'Don’t use one key alone, or rearrange the parts.'),
].join('');

// Concepts explored, in three rounds
const C = {
  A: '<g fill="none" stroke="#1d1d1f" stroke-width="8"><ellipse cx="45" cy="66" rx="18" ry="24"/><path d="M73 10H45V42C35 56 55 76 45 90"/><path d="M45 26H65"/></g>',
  S: '<path fill="#1d1d1f" fill-rule="evenodd" d="M50 2A48 48 0 1 1 50 98A48 48 0 1 1 50 2ZM34 18H70V29H46V37H64V48H46V57.94A14 14 0 1 1 34 57.94ZM45 70A5 5 0 1 0 35 70A5 5 0 1 0 45 70Z"/>',
  E: markG('#1d1d1f'),
  K: '<circle cx="50" cy="50" r="46" fill="#1d1d1f"/><path d="M0 47H46V57H57V39H68V51H78V47H100" fill="none" stroke="#fff" stroke-width="5"/>',
  T: '<path fill="#1d1d1f" d="M24 34A16 16 0 1 1 24 66A16 16 0 1 1 24 34ZM24 43.5A6.5 6.5 0 1 0 24 56.5A6.5 6.5 0 1 0 24 43.5ZM38 45H92V55H38ZM64 36H72V45H64ZM82 38H90V45H82ZM73 55H81V64H73Z"/>',
};
const concept = (id, title, verdict, chosen = false) => `<div class="concept${chosen ? ' chosen' : ''}"><div class="cimgs">${svg('0 0 100 100', C[id], 'class="cbig"')}<div>${svg('0 0 100 100', C[id], 'class="c32"')}${svg('0 0 100 100', C[id], 'class="c16"')}</div></div><div><h4>${title}${chosen ? ' <span class="pill">chosen</span>' : ''}</h4><p>${verdict}</p></div></div>`;

const palette = [
  ['Roast', ROAST, 'The mark, links, highlights, the app icon. Named after ripe coffee cherry and Ethiopian soil.'],
  ['Ink', INK, 'The wordmark, headings and body text. Use it instead of pure black.'],
  ['Leaf', LEAF, 'Tea materials only, as a second accent. Never in the logo.'],
  ['Paper', PAPER, 'Panels and backgrounds behind the logo. Pure white is also fine.'],
];

// ---------- page ----------
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Furtu brand guidelines</title>
<style>
  @font-face { font-family: Inter; font-weight: 100 900; src: url(fonts/inter-latin.woff2) format("woff2"); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
  @font-face { font-family: Inter; font-weight: 100 900; src: url(fonts/inter-latin-ext.woff2) format("woff2"); unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF; }
  /* A phone-sized page (88 × 156 mm), so the PDF reads on a phone without zooming */
  @page { size: 88mm 156mm; margin: 7mm 6mm 9mm; }
  :root { --ink: ${INK}; --mute: #6e6e73; --line: ${GREY}; --soft: ${PAPER}; --accent: ${ROAST}; }
  * { box-sizing: border-box; }
  html { font: 9.5pt/1.5 Inter, -apple-system, "Helvetica Neue", Arial, sans-serif; letter-spacing: -0.006em; color: var(--ink); -webkit-text-size-adjust: 100%; }
  body { margin: 0; }
  h1, h2, h3, h4 { line-height: 1.2; margin: 0; font-weight: 650; letter-spacing: -0.02em; break-after: avoid; }
  h2 { font-size: 16pt; margin: 0 0 3mm; }
  h3 { font-size: 11pt; margin: 5mm 0 2mm; }
  h4 { font-size: 9.5pt; margin: 0 0 1mm; }
  p { margin: 0 0 2.2mm; }
  ul { margin: 0 0 2.5mm; padding-left: 4.5mm; }
  li { margin-bottom: 0.9mm; }
  code { font: 7.8pt/1.4 "SF Mono", Menlo, monospace; background: var(--soft); padding: 0.1mm 0.8mm; border-radius: 0.8mm; overflow-wrap: anywhere; }
  table { width: 100%; border-collapse: collapse; margin: 1mm 0 3.5mm; font-size: 8.4pt; }
  th, td { text-align: left; vertical-align: top; padding: 1.3mm 1.5mm 1.3mm 0; border-bottom: 0.25mm solid var(--line); }
  th { font-weight: 600; color: var(--mute); font-size: 7.6pt; border-bottom-color: var(--ink); }
  tr { break-inside: avoid; }
  .lead { font-size: 10.5pt; color: var(--mute); }
  .kicker { font-size: 7.5pt; font-weight: 600; color: var(--accent); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 1.5mm; }
  .chapter { break-before: page; }
  .keep { break-inside: avoid; }
  .note { font-size: 7.8pt; line-height: 1.45; color: var(--mute); }
  figure { margin: 2.5mm 0 4mm; break-inside: avoid; }
  figcaption { font-size: 7.8pt; line-height: 1.45; color: var(--mute); margin-top: 1.2mm; }
  .panel { background: var(--soft); border-radius: 1.5mm; padding: 4mm; display: flex; align-items: center; justify-content: center; }
  .panel svg { display: block; }
  img.shot { display: block; width: 100%; border: 0.25mm solid var(--line); border-radius: 1.2mm; }

  .cover { height: 138mm; display: flex; flex-direction: column; justify-content: space-between; }
  .cover h1 { font-size: 24pt; letter-spacing: -0.03em; margin: 0 0 2.5mm; }
  .cover .hero { background: var(--accent); border-radius: 2mm; height: 62mm; display: flex; align-items: center; justify-content: center; }
  .meta { font-size: 7.8pt; line-height: 1.45; margin: 0; }
  .meta dt { color: var(--mute); float: left; width: 17mm; }
  .meta dd { margin: 0 0 0.8mm 17mm; }
  .toc ol { padding-left: 7mm; margin: 0; font-size: 9.5pt; line-height: 1.65; }

  .word { font-size: 13pt; font-weight: 650; letter-spacing: -0.02em; }
  .story { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; margin: 3mm 0 1mm; }
  .story div { text-align: center; font-size: 7.4pt; line-height: 1.35; color: var(--mute); }
  .story svg { width: 100%; background: var(--soft); border-radius: 1.5mm; padding: 2mm; margin-bottom: 1.2mm; }
  .grid { width: 100%; max-height: 72mm; display: block; }
  .wguide { width: 100%; display: block; }
  .lockups { display: grid; gap: 2.5mm; }
  .lock { display: grid; grid-template-columns: 30mm 1fr; gap: 3mm; align-items: center; border-bottom: 0.25mm solid var(--line); padding-bottom: 2.5mm; }
  .lock .panel { height: 20mm; padding: 2.5mm; }
  .lock p { font-size: 8pt; line-height: 1.4; margin: 0; }
  .versions { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; }
  .versions div { height: 17mm; border-radius: 1.5mm; display: flex; align-items: center; justify-content: center; border: 0.25mm solid var(--line); }
  .versions svg { height: 7mm; width: auto; }
  .versions span { display: block; font-size: 7.2pt; color: var(--mute); margin: 0.8mm 0 1.2mm; }
  .swatch { display: grid; grid-template-columns: 13mm 1fr; gap: 3mm; padding: 1.6mm 0; border-bottom: 0.25mm solid var(--line); break-inside: avoid; }
  .swatch i { display: block; height: 13mm; border-radius: 1.5mm; border: 0.25mm solid rgba(0,0,0,.06); }
  .swatch b { font-size: 9.5pt; }
  .swatch p { font-size: 7.8pt; line-height: 1.4; margin: 0.5mm 0 0; }
  .swatch code { font-size: 7pt; }
  .spec { border-top: 0.25mm solid var(--ink); }
  .spec div { padding: 2mm 0; border-bottom: 0.25mm solid var(--line); }
  .spec small { display: block; font-size: 7pt; color: var(--mute); margin-bottom: 0.5mm; }
  .clear { width: 100%; display: block; }
  .xdef { width: 26mm; display: block; }
  .minis { display: flex; gap: 6mm; align-items: flex-end; margin: 2mm 0; }
  .minis div { font-size: 7.2pt; color: var(--mute); }
  .donts { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; }
  .dont { margin: 0; }
  .dont .tile { height: 17mm; border-radius: 1.5mm; border: 0.25mm solid var(--line); display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .dont .tl { height: 6.5mm; width: auto; }
  .dont figcaption { margin-top: 0.8mm; font-size: 7.2pt; line-height: 1.3; }
  .dont b { color: #c62828; }
  .fake { display: flex; align-items: center; gap: 1.5mm; }
  .fake span { font: 600 15pt Georgia, "Times New Roman", serif; }

  /* applications */
  .tabbar { background: #e8e8ed; border-radius: 1.5mm 1.5mm 0 0; padding: 2mm 2mm 0; display: flex; gap: 1mm; }
  .tab { background: #fff; border-radius: 1.2mm 1.2mm 0 0; padding: 1.6mm 2.4mm; font: 6.6pt -apple-system, Helvetica, Arial; display: flex; gap: 1.4mm; align-items: center; width: 48mm; white-space: nowrap; overflow: hidden; }
  .tab.off { background: transparent; color: var(--mute); width: 24mm; }
  .tab svg { width: 4mm; height: 4mm; flex: none; }
  .urlbar { background: #fff; border: 0.25mm solid var(--line); border-top: 0; padding: 1.5mm 2mm; font: 6.4pt -apple-system, Helvetica, Arial; color: var(--mute); border-radius: 0 0 1.5mm 1.5mm; }
  .home { display: flex; gap: 4mm; justify-content: center; background: #2c2c2e; border-radius: 2mm; padding: 4mm; margin-top: 2.5mm; }
  .home div { text-align: center; font: 6pt -apple-system, Helvetica, Arial; color: #fff; }
  .home i { display: block; width: 12mm; height: 12mm; border-radius: 2.7mm; margin: 0 auto 1mm; background: #48484a; }
  .home svg { width: 12mm; height: 12mm; display: block; margin: 0 auto 1mm; }
  .card { width: 76mm; height: 49.2mm; border-radius: 1mm; box-shadow: 0 0 0 0.25mm var(--line); position: relative; margin: 0 auto 2.5mm; }
  .card.front { background: var(--accent); display: flex; align-items: center; justify-content: center; }
  .card.back { background: #fff; padding: 5mm 5.5mm; }
  .card.back .name { font-size: 9pt; font-weight: 650; margin-top: 7mm; }
  .card.back .role { font-size: 7pt; color: var(--mute); margin-bottom: 3mm; }
  .card.back .contact { font-size: 6.6pt; line-height: 1.5; }
  .letter { background: #fff; box-shadow: 0 0 0 0.25mm var(--line); border-radius: 1mm; padding: 6mm 6mm; height: 70mm; font-size: 6pt; color: var(--mute); }
  .letter .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 0.25mm solid var(--line); padding-bottom: 3mm; margin-bottom: 4mm; }
  .letter .lines i { display: block; height: 1mm; background: #ececf0; border-radius: 0.5mm; margin-bottom: 2mm; }
  .sack { background: repeating-linear-gradient(0deg, rgba(0,0,0,.045) 0 0.35mm, transparent 0.35mm 1mm), repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 0.35mm, transparent 0.35mm 1mm), #c7ae82; height: 74mm; border-radius: 3mm 3mm 1.5mm 1.5mm; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2.5mm; color: #1d1d1f; font: 700 7.5pt "Helvetica Neue", Arial; letter-spacing: 0.18em; text-transform: uppercase; opacity: .95; }
  .sack svg { height: 30mm; opacity: .88; }
  .avatar { display: flex; gap: 2.5mm; align-items: center; border: 0.25mm solid var(--line); border-radius: 1.5mm; padding: 2.5mm; }
  .avatar svg { width: 11mm; height: 11mm; border-radius: 50%; flex: none; }
  .avatar b { font-size: 8.5pt; display: block; }
  .avatar span { font-size: 7pt; color: var(--mute); }

  .concept { display: grid; grid-template-columns: 24mm 1fr; gap: 2.5mm; padding: 2mm 0; border-bottom: 0.25mm solid var(--line); break-inside: avoid; }
  .concept.chosen h4 { color: var(--accent); }
  .cimgs { display: flex; gap: 1.2mm; align-items: flex-start; }
  .cbig { width: 15mm; height: 15mm; background: var(--soft); border-radius: 1.2mm; }
  .c32 { width: 32px; height: 32px; display: block; margin-bottom: 1mm; border: 0.2mm solid var(--line); }
  .c16 { width: 16px; height: 16px; display: block; border: 0.2mm solid var(--line); }
  .concept p { font-size: 7.8pt; line-height: 1.4; margin: 0; }
  .pill { font-size: 6.4pt; font-weight: 600; color: #fff; background: var(--accent); border-radius: 2mm; padding: 0.3mm 1.6mm; vertical-align: 0.4mm; }
  .files { border-top: 0.25mm solid var(--ink); margin-bottom: 3mm; }
  .files div { padding: 1.4mm 0; border-bottom: 0.25mm solid var(--line); font-size: 8pt; line-height: 1.35; }
  .files b { display: block; font-weight: 600; }
  .files code { font-size: 6.8pt; background: none; padding: 0; color: var(--mute); }
  .steps { counter-reset: s; list-style: none; padding: 0; }
  .steps li { counter-increment: s; padding-left: 6mm; position: relative; }
  .steps li::before { content: counter(s); position: absolute; left: 0; top: 0.3mm; width: 4.2mm; height: 4.2mm; border-radius: 50%; background: var(--ink); color: #fff; font-size: 7pt; font-weight: 600; display: grid; place-items: center; }
  @media screen { body { max-width: 120mm; margin: 6mm auto; padding: 0 5mm; } .chapter { margin-top: 12mm; border-top: 0.3mm solid var(--line); padding-top: 6mm; } .cover { height: auto; gap: 6mm; } }
</style>
</head>
<body>

<section class="cover">
  <div>
    <div class="kicker">Brand guidelines</div>
    <h1>Furtu</h1>
    <p class="lead">The Furtu logo: what it means, how it is built, and how to use it on the website, in documents, on cards and on sacks.</p>
  </div>
  <div class="hero">${mark(WHITE, 'style="width:52mm"')}</div>
  <dl class="meta">
    <dt>For</dt><dd>The people who run Furtu, and the designers, printers and developers who work for it</dd>
    <dt>Version</dt><dd>3.0 · 5 December 2026</dd>
    <dt>Files</dt><dd><code>public/brand/</code> in the website project</dd>
  </dl>
</section>

<section class="chapter toc">
  <h2>Contents</h2>
  <ol>
    <li>The idea</li><li>The mark and its grid</li><li>The wordmark</li><li>Lockups</li><li>Colour versions</li><li>Palette</li><li>Typography</li><li>Clear space and minimum size</li><li>What not to do</li><li>On the website</li><li>Icons</li><li>Print</li><li>Concepts explored</li><li>How it was made</li><li>Files</li>
  </ol>
</section>

<section class="chapter">
  <div class="kicker">1 · The idea</div>
  <h2>A key that opens trade</h2>
  <p><span class="word">Furtu</span> means <b>key</b> in Afaan Oromoo. Furtu exports Ethiopian coffee, tea and food, and imports goods into Ethiopia. The mark says both in one picture.</p>
  <div class="story">${story.map(([g, t]) => `<div>${g}${t}</div>`).join('')}</div>
  <p>The two keys are the same shape, one turned 180° from the other, so neither direction is bigger: export and import as equals. The mark is solid and built from one simple module, so it reads on a sack in a warehouse and on a 16-pixel browser tab.</p>
</section>

<section class="chapter">
  <div class="kicker">2 · The mark</div>
  <h2>Built on a 100-unit grid</h2>
  <p>Every measure is a whole number on a 100 × 100 grid, so anyone can redraw the mark exactly.</p>
  <figure>${grid}<figcaption>One module of 10 runs through the key: the shaft is 10 high and the ring is 10 thick (radius 15, hole radius 5). The teeth are 8 wide and 9 and 6 deep. The second key is the first turned 180° about the centre of the grid, so the mark is perfectly balanced.</figcaption></figure>
</section>

<section class="chapter">
  <div class="kicker">3 · The wordmark</div>
  <h2>Drawn, not typed</h2>
  <p>The name is drawn with one 10-unit line and square ends, the same square-ended, geometric style as the keys, so the two read as one family. Lowercase keeps it approachable; the round arches echo the key rings.</p>
  <figure class="panel">${wordGuide}</figure>
  <p>It is drawn, not typed, so it looks the same on every computer and never depends on a font being installed. The letters are spaced by eye. Don’t retype “furtu” in a font to stand in for the logo; use the files.</p>
</section>

<section class="chapter">
  <div class="kicker">4 · Lockups</div>
  <h2>Four ways to show it</h2>
  <div class="lockups">
    <div class="lock"><div class="panel">${logo(ROAST, INK, 'style="width:100%"')}</div><p><b>Primary.</b> The default: website header, letterheads, invoices, email signatures.</p></div>
    <div class="lock"><div class="panel">${stacked(ROAST, INK, 'style="height:100%"')}</div><p><b>Stacked.</b> Square or tall spaces: sacks, cartons, the cover of a brochure, stands at trade fairs.</p></div>
    <div class="lock"><div class="panel">${mark(ROAST, 'style="height:100%"')}</div><p><b>Mark only.</b> Once the name is already visible nearby, or where space is tiny: favicon, app icon, stamps, social posts.</p></div>
    <div class="lock"><div class="panel">${word(INK, 'style="width:80%"')}</div><p><b>Wordmark only.</b> Very wide, short spaces, such as a footer line or the spine of a folder.</p></div>
  </div>
</section>

<section class="chapter">
  <div class="kicker">5 · Colour versions</div>
  <h2>Colour, black or white</h2>
  <p>Use the full-colour logo wherever you can. When only one colour is available, use all-black or all-white. Never split the logo into other colours.</p>
  <div class="versions">
    <div>${logo(ROAST, INK)}</div><div style="background:${INK};border-color:${INK}">${logo(WHITE, WHITE)}</div>
  </div>
  <div class="versions"><span>Full colour, on white or Paper</span><span>White, on Ink</span></div>
  <div class="versions">
    <div style="background:${ROAST};border-color:${ROAST}">${logo(WHITE, WHITE)}</div><div>${logo(INK, INK)}</div>
  </div>
  <div class="versions"><span>White, on Roast</span><span>Black, for one-colour print, fax, stamps</span></div>
  <div class="versions">
    <div style="background:url(${PHOTO}) center 70%/cover;border:0">${logo(WHITE, WHITE)}</div><div style="background:${PAPER};border-color:${PAPER}">${logo(ROAST, INK)}</div>
  </div>
  <div class="versions"><span>White, on a dark, calm part of a photo</span><span>Full colour, on Paper</span></div>
</section>

<section class="chapter">
  <div class="kicker">6 · Palette</div>
  <h2>Four colours</h2>
  <p>The same colours as the website. Roast and Ink make up the logo; Leaf and Paper support it.</p>
  ${palette.map(([n, hex, role]) => `<div class="swatch"><i style="background:${hex}"></i><div><b>${n}</b><p>${role}</p><p><code>${hex.toUpperCase()}</code> <code>RGB ${rgb(hex)}</code> <code>CMYK ${cmyk(hex)}</code></p></div></div>`).join('')}
  <p class="note" style="margin-top:2mm">Contrast on white: Roast ${ratio(ROAST, '#ffffff')}, Ink ${ratio(INK, '#ffffff')}, Leaf ${ratio(LEAF, '#ffffff')} to 1; all pass WCAG AA for text. CMYK values are conversions: ask for a proof or a Pantone match before a large run.</p>
</section>

<section class="chapter">
  <div class="kicker">7 · Typography</div>
  <h2>Inter for all text</h2>
  <p>The website is set in <b>Inter</b>, a free, open-source typeface (SIL Open Font License). Use it for documents, brochures and signs too, so that everything matches the site.</p>
  <div class="spec">
    <div><small>Headings · Inter Semibold 600 · tight letter spacing</small><span style="font-size:17pt;font-weight:650;letter-spacing:-0.03em;line-height:1.1">One trading house. Two directions.</span></div>
    <div><small>Body · Inter Regular 400</small><span>Ethiopian coffee, tea and food, trucked from Addis Ababa to Djibouti port and shipped to you.</span></div>
    <div><small>Labels · Inter Semibold, capitals, wide letter spacing</small><span style="font-size:7.5pt;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${ROAST}">Coffee export</span></div>
    <div><small>When Inter is not available</small><span>-apple-system (San Francisco), Helvetica Neue, Arial</span></div>
  </div>
  <p class="note" style="margin-top:2.5mm">Inter is only for text. The name “furtu” in the logo is always the drawn wordmark.</p>
</section>

<section class="chapter">
  <div class="kicker">8 · Clear space and minimum size</div>
  <h2>Room to breathe</h2>
  <div style="display:flex;gap:3mm;align-items:center">${xDef}<p style="margin:0">The unit <b>X</b> is the radius of a key’s ring: 15 units, a quarter of the mark’s height.</p></div>
  <figure>${clear}<figcaption>Keep at least X of empty space on every side of the logo. No text, edges or other logos inside the dashed line.</figcaption></figure>
  <h3>Smallest sizes</h3>
  <div class="minis">
    <div>${logo(ROAST, INK, 'style="width:25mm;display:block;margin-bottom:1mm"')}Primary: 25 mm / 96 px wide</div>
    <div>${stacked(ROAST, INK, 'style="height:14mm;display:block;margin-bottom:1mm"')}Stacked: 14 mm high</div>
    <div>${mark(ROAST, 'style="width:7mm;display:block;margin-bottom:1mm"')}Mark: 7 mm / 20 px wide</div>
  </div>
  <p class="note">Below these sizes the holes in the rings and the teeth close up.</p>
</section>

<section class="chapter">
  <div class="kicker">9 · What not to do</div>
  <h2>Keep it as drawn</h2>
  <div class="donts">${donts}</div>
</section>

<section class="chapter">
  <div class="kicker">10 · On the website</div>
  <h2>White on photos, colour on white</h2>
  <p>The website header sits over a photo, then turns white as you scroll. The logo follows it.</p>
  <figure><img class="shot" src="img/web-hero.jpg" alt="The Furtu home page header over the hero photo, with the white logo"><figcaption>Over the hero photo: white logo, like the menu text.</figcaption></figure>
  <figure><img class="shot" src="img/web-solid.jpg" alt="The Furtu header after scrolling, with the colour logo"><figcaption>After scrolling, on the white header: full colour. Shown at the size it would have on the site, 28 px high.</figcaption></figure>
  <p class="note">These pictures are the real site with the logo placed in the header. The site itself still shows the name as text until the logo is switched on.</p>
</section>

<section class="chapter">
  <div class="kicker">11 · Icons</div>
  <h2>Favicon, app icon, avatar</h2>
  <p>The icon is the mark in white on a Roast square. It is the same file for the browser tab, the phone home screen and social profiles.</p>
  <figure>
    <div class="tabbar"><div class="tab">${icon()}Furtu Export &amp; Import</div><div class="tab off">New tab</div></div>
    <div class="urlbar">furtutrading.com/coffee</div>
    <figcaption>Browser tab, 16 px.</figcaption>
  </figure>
  <figure>
    <div class="home"><div><i></i>Mail</div><div>${icon('', 27)}Furtu</div><div><i></i>Maps</div><div><i></i>Notes</div></div>
    <figcaption>Saved to a phone’s home screen (180 px icon).</figcaption>
  </figure>
  <figure>
    <div class="avatar">${icon('', 0)}<div><b>Furtu Export &amp; Import</b><span>Ethiopian coffee, tea and food · import and export</span></div></div>
    <figcaption>Social profile picture: the square icon, which the platform crops to a circle.</figcaption>
  </figure>
</section>

<section class="chapter">
  <div class="kicker">12 · Print</div>
  <h2>Cards and paper</h2>
  <figure>
    <div class="card front">${mark(WHITE, 'style="width:30mm"')}</div>
    <div class="card back">${logo(ROAST, INK, 'style="height:7mm"')}<div class="name">Full name</div><div class="role">Job title</div><div class="contact">info@furtutrading.com<br>Addis Ababa, Ethiopia</div></div>
    <figcaption>Business card, 85 × 55 mm. Front: the mark in white on Roast. Back: primary logo, name and contact details in Inter.</figcaption>
  </figure>
</section>

<section class="chapter">
  <figure>
    <div class="letter"><div class="top">${logo(ROAST, INK, 'style="height:6mm"')}<div style="text-align:right">Furtu Export &amp; Import<br>Addis Ababa, Ethiopia<br>info@furtutrading.com</div></div><div class="lines">${'<i></i>'.repeat(3)}<i style="width:60%"></i><br>${'<i></i>'.repeat(4)}<i style="width:40%"></i></div></div>
    <figcaption>Letterhead, quotation or invoice: primary logo top left at 25–35 mm wide, details top right in Inter.</figcaption>
  </figure>
  <figure>
    <div class="sack">${svg(STACK_VB, `<g transform="translate(13.35 0) translate(${-EXTENT.x} ${-EXTENT.y})">${stencilG(INK, 'sk')}</g><g transform="translate(0 82) scale(.7)">${wordG(INK)}</g>`)}<div>Coffee of Ethiopia</div><div style="font-size:6pt">Lot ______ · 60 kg net</div></div>
    <figcaption>Jute sack: the stacked logo in one colour. The stencil file has a thin bridge into each key’s ring, so the disc inside does not fall out of the cut stencil.</figcaption>
  </figure>
</section>

<section class="chapter">
  <div class="kicker">13 · Concepts explored</div>
  <h2>Three rounds</h2>
  <p>Every sketch was checked at 240, 32 and 16 px (the small sizes are beside it).</p>
  ${concept('A', 'Round 1 · key and bean in a line', 'A key whose bow was a coffee bean, drawn as a thin line. The owner found it too thin and hard to read.')}
  ${concept('S', 'Round 2 · F key seal', 'Bold and readable, but it said “key” and “F” and nothing about trade in both directions.')}
  ${concept('E', 'Round 3 · exchange', 'Two equal keys, out and in. The only idea that says key, export and import at once. Approached as a large tech company would: one idea, one module, built for the app icon first.', true)}
  ${concept('K', 'Round 3 · key-cut circle', 'A circle in two halves joined by a key-shaped seam. The seam read as a heartbeat line; in two colours it looked like a well-known game ball.')}
  ${concept('T', 'Round 3 · two-way key', 'A double-bit key that turns either way. Clear, but it is the generic key icon.')}
  <p class="note" style="margin-top:2mm">Other sketches were dropped on the way: a bean with a keyhole, an F with a keyhole, a plain key, a bean with a key inside, a key pictogram with a bean head, a keyhole of a bean and a leaf, a key-shaped “f” (looked like an ankh) and an F tile. Crossed keys were avoided because they are a religious symbol.</p>
</section>

<section class="chapter">
  <div class="kicker">14 · How it was made</div>
  <h2>A studio process</h2>
  <ol class="steps">
    <li><b>Method.</b> A logo-design skill was installed for Claude Code, following a studio’s order of work: brief, concepts, construction, testing, system, guidelines.</li>
    <li><b>Brief.</b> The name’s meaning (key), the business, and the website’s colours, typeface and plain style.</li>
    <li><b>Concepts, three rounds.</b> Line drawings, then solid shapes, then a brief from the owner: key, import and export, approached the way Apple or a big tech company would.</li>
    <li><b>Construction.</b> The two keys built from one module on a whole-number grid; the wordmark made heavier to sit beside them.</li>
    <li><b>Testing.</b> Checked from 16 to 512 px, in every colour, on a photo, blurred, and in the real site header.</li>
    <li><b>System.</b> Lockups, colours, icons, a stencil and this guide, all generated from the same geometry.</li>
  </ol>
  <figure style="margin-top:1mm"><img class="shot" src="img/tests.jpg" alt="Test sheet: the logo on white, black, Roast and a photo, the icon from 128 to 16 px, and a blurred copy"><figcaption>The test sheet. The header test showed that the colour logo competes with the hero photo, which is why the website uses the white version there.</figcaption></figure>
</section>

<section class="chapter">
  <div class="kicker">15 · Files</div>
  <h2>What to use where</h2>
  <p>All files are in <code>public/brand/</code>. SVG files are sharp at any size; use them wherever possible.</p>
<div class="files"><div><b>Primary lockup</b><code>furtu-logo.svg · -black · -white</code></div><div><b>Stacked lockup</b><code>furtu-logo-stacked.svg · -black · -white</code></div><div><b>Mark only</b><code>furtu-mark.svg · -black · -white</code></div><div><b>Wordmark only</b><code>furtu-wordmark.svg · -black · -white</code></div><div><b>Sacks and other stencils</b><code>furtu-stencil.svg</code></div><div><b>App icon, favicon, social profile</b><code>furtu-icon.svg<br>furtu-icon-512.png · -192.png · -32.png<br>furtu-mark-920.png</code></div><div><b>iPhone and iPad home screen (the system rounds the corners)</b><code>furtu-icon-square.svg · furtu-icon-180.png</code></div><div><b>Where SVG is not accepted (some email and office programs)</b><code>furtu-logo-1344.png · furtu-logo-white-1344.png</code></div></div>
  <h3>Before printing or registering</h3>
  <ul class="note">
    <li>The mark is a filled shape; the wordmark is drawn as lines. Some sign makers want everything filled: they can convert the lines in one step (Illustrator: Object › Path › Outline Stroke; Inkscape: Path › Stroke to Path).</li>
    <li>Ask for a printed proof to check Roast on paper.</li>
    <li>Have a trademark search done in Ethiopia and in your main export markets before registering the logo.</li>
  </ul>
</section>

</body>
</html>
`;
writeFileSync(`${OUT}/brand-guidelines.html`, html);
console.log('written', html.length);
