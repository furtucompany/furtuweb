// Builds the Furtu logo files.
// Run: node docs/brand/source/build.mjs   (writes public/brand/*.svg)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// Project root, three folders up from docs/brand/source/
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)).replace(/\/$/, '');
const OUT = ROOT + '/public/brand';
export const ROAST = '#a4471f', INK = '#1d1d1f', WHITE = '#ffffff';

// ---------- the wordmark ----------
// Lowercase "furtu", drawn with one 10-unit line and square ends on a 60-unit letter height:
// ascender 0, x-height 16, baseline 60. Arcs have a radius of 12.
export const WORD_W = 10;
const line = (c) => `fill="none" stroke="${c}" stroke-width="${WORD_W}" stroke-linecap="butt" stroke-linejoin="miter"`;
export const LETTERS = {
  f: 'M10 60V16A12 12 0 0 1 22 4H28M0 20H24',
  u1: 'M40 16V44A12 12 0 0 0 64 44M64 16V60',
  r: 'M86 60V16M86 32A12 12 0 0 1 98 20H102',
  t: 'M122 6V44A12 12 0 0 0 134 56H138M114 20H136',
  u2: 'M152 16V44A12 12 0 0 0 176 44M176 16V60',
};
export const wordG = (c) => `<g ${line(c)}>${Object.values(LETTERS).map((d) => `<path d="${d}"/>`).join('')}</g>`;

// ---------- the key ----------
// The f's crossbar runs on to the left and ends in a key ring: the key opens the word,
// and the f is the key's bit. Same line, same ends, same radius as the letters.
export const KEY = { cx: -34, cy: 20, r: 12, join: 5 }; // ring centre and radius (centre line); colour changes at x = 5, the f's stem
export const RING_D = `M${KEY.cx + KEY.r} ${KEY.cy}A${KEY.r} ${KEY.r} 0 1 0 ${KEY.cx - KEY.r} ${KEY.cy}A${KEY.r} ${KEY.r} 0 1 0 ${KEY.cx + KEY.r} ${KEY.cy}Z`;
export const SHAFT_D = `M${KEY.cx + KEY.r} ${KEY.cy}H${KEY.join}`;
export const keyG = (c) => `<g ${line(c)}><path d="${RING_D}"/><path d="${SHAFT_D}"/></g>`;

// ---------- lockups ----------
// The logo: key (Roast) + word (Ink). The key is drawn last so its colour runs up to the f's stem.
export const LOGO_VB = '-51 -1 232 61';
export const logoBody = (k, w) => `${wordG(w)}${keyG(k)}`;
// The monogram: the key and the f alone, for small and square spaces
export const MONO_VB = '-51 -1 79 61';
export const monoBody = (k, w) => `<g ${line(w)}><path d="${LETTERS.f}"/></g>${keyG(k)}`;
export const WORD_VB = '0 -1 181 61';
// Icon: the monogram in white on a Roast square
export const iconBody = (rx, bg = ROAST, fg = WHITE) => `<rect width="100" height="100" rx="${rx}" fill="${bg}"/><g transform="translate(50 50) scale(.8) translate(11.5 -29.5)">${monoBody(fg, fg)}</g>`;
// Stencil: one bridge across the ring, so the disc inside does not fall out of the cut stencil
export const stencilBody = (c, id = 'b') => `<mask id="${id}"><rect x="-60" y="-10" width="250" height="80" fill="white"/><path d="M${KEY.cx - KEY.r - 6} ${KEY.cy}H${KEY.cx - KEY.r + 6}" stroke="black" stroke-width="3"/></mask><g mask="url(#${id})">${logoBody(c, c)}</g>`;

const svg = (vb, body, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>\n`;
export const files = {};
const add = (name, vb, body, title = 'Furtu') => { files[name] = svg(vb, body, title); writeFileSync(`${OUT}/${name}`, files[name]); };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const colours = { '': [ROAST, INK], '-black': [INK, INK], '-white': [WHITE, WHITE] };
  for (const [suffix, [k, w]] of Object.entries(colours)) {
    add(`furtu-logo${suffix}.svg`, LOGO_VB, logoBody(k, w));
    add(`furtu-monogram${suffix}.svg`, MONO_VB, monoBody(k, w));
    add(`furtu-wordmark${suffix}.svg`, WORD_VB, wordG(w));
  }
  add('furtu-icon.svg', '0 0 100 100', iconBody(22));
  add('furtu-icon-square.svg', '0 0 100 100', iconBody(0)); // iOS rounds the corners itself
  add('furtu-stencil.svg', LOGO_VB, stencilBody(INK));
  console.log(Object.keys(files).join('\n'));
}
