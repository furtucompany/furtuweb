// Round 5: solid emblems next to the approved wordmark
import { writeFileSync } from 'node:fs';
import { wordG, ROAST, INK } from '/Users/mac/Desktop/wako/docs/brand/source/build.mjs';
const W = '#ffffff';
let n = 0;
// mask helper: solid shapes (white) minus cuts (black)
const cut = (solid, cuts, c, box = '-200 -200 400 400') => {
  const id = 'm' + n++; const [x, y, w, h] = box.split(' ');
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="black"/><g fill="white">${solid}</g><g fill="black" stroke="black">${cuts}</g></mask><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" mask="url(#${id})"/>`;
};

// Each concept: emblem(c) drawn in local coords, its box [x,y,w,h], and lockup transform next to the word.
const T = 23.5; // tilt: a coffee bean's lean, and the Earth's axial tilt
const tilt = (x) => `<g transform="rotate(${T})">${x}</g>`;
const BEAN = tilt(`<ellipse cx="0" cy="0" rx="22" ry="30"/>`);
const STEM = (w) => `<path d="M2 33C8 16 -2 4 -2 -12A9 9 0 0 1 7 -21H13" fill="none" stroke-width="${w}"/>`;
const BAR = (w, full) => `<path d="${full ? 'M-26 -6H26' : 'M-13 -6H9'}" fill="none" stroke-width="${w}"/>`;
const LATS = `<path d="M-26 9H26M-26 21H26" fill="none" stroke-width="2.5"/>`;
const MER = `<path d="M-2 -31A13 31 0 0 0 -2 31M-2 -31A13 31 0 0 1 -2 31" fill="none" stroke-width="2.5"/>`;
const box = [-26, -31, 52, 62], lock = 'translate(-38 30)';
const F1 = tilt(STEM(7) + BAR(7));
const dbox = [-26, -31, 84, 62], dlock = 'translate(-70 30)';
const C = {
  V1: { name: 'V1 · The crossbar is the key', note: 'The f\'s crossbar runs out of the bean and becomes the key\'s blade, at the bean\'s tilt. One gesture: f, bean, key.', box: dbox, lock: dlock,
    emblem: (c) => cut(BEAN + tilt(`<rect x="18" y="-11" width="38" height="10"/><rect x="47" y="-1" width="9" height="10"/>`), tilt(STEM(7) + `<path d="M-13 -6H15" fill="none" stroke-width="7"/>`), c) },
  V2: { name: 'V2 · Plain blade', note: 'As V1 with no tooth: just the crossbar carried out of the bean.', box: dbox, lock: dlock,
    emblem: (c) => cut(BEAN + tilt(`<rect x="18" y="-11" width="38" height="10"/>`), tilt(STEM(7) + `<path d="M-13 -6H15" fill="none" stroke-width="7"/>`), c) },
  V3: { name: 'V3 · Key-cut bean', note: 'No blade at all: the bean\'s own edge is cut like a key. Compact, one shape.', box, lock,
    emblem: (c) => cut(BEAN, tilt(STEM(7) + BAR(7) + `<rect x="15" y="5" width="12" height="6"/><rect x="11" y="16" width="16" height="6"/>`), c) },
};
const sv = (vb, body, h, style = '') => `<svg viewBox="${vb}" style="height:${h}px;${style}">${body}</svg>`;
const lockup = (k, word, emblemC, wordC, h) => {
  const [x] = k.box; const left = k.inline ? x - 2 : +k.lock.match(/-?\d+/)[0] + x - 2;
  return sv(`${left} -2 ${183 - left} 64`, `${wordG(wordC)}<g transform="${k.lock}">${k.emblem(emblemC)}</g>`, h);
};
const emblemOnly = (k, c, h) => { const [x, y, w, hh] = k.box; return sv(`${x} ${y} ${w} ${hh}`, k.emblem(c), h); };
const icon = (k, px) => { const [x, y, w, hh] = k.box; const s = 62 / Math.max(w, hh);
  const cx = x + w / 2, cy = y + hh / 2;
  return sv('0 0 100 100', `<rect width="100" height="100" rx="22" fill="${ROAST}"/><g transform="translate(50 50) scale(${s}) translate(${-cx} ${-cy})">${k.emblem(W)}</g>`, px, 'width:' + px + 'px'); };

const rows = Object.values(C).map((k) => `
<section>
  <h2>${k.name}</h2><p>${k.note}</p>
  <div class="big">${lockup(k, true, ROAST, INK, 120)}</div>
  <div class="strip">
    <div class="cell">${emblemOnly(k, ROAST, 96)}</div>
    <div class="cell">${icon(k, 96)}${icon(k, 64)}${icon(k, 32)}${icon(k, 16)}</div>
    <div class="cell">${lockup(k, true, INK, INK, 40)}</div>
    <div class="cell roast">${lockup(k, true, W, W, 40)}</div>
    <div class="cell hdr"><div class="bar">${lockup(k, true, ROAST, INK, 28)}<span>Products</span><span>Export</span><span>Contact</span></div></div>
    <div class="cell"><div style="filter:blur(3px)">${emblemOnly(k, INK, 48)}</div></div>
  </div>
</section>`).join('');

writeFileSync('/private/tmp/claude-501/s/574365502147/scratchpad/logo/r10.html', `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:40px 48px;font:15px/1.4 -apple-system,Inter,sans-serif;color:#1d1d1f;background:#fff}
section{padding:28px 0 36px;border-bottom:1px solid #e5e5ea}
h2{margin:0;font-size:20px} p{margin:4px 0 20px;color:#6e6e73}
.big{padding:10px 0 24px}.strip{display:flex;gap:28px;align-items:center;flex-wrap:wrap}
.cell{display:flex;gap:12px;align-items:center}.roast{background:${ROAST};padding:16px 20px;border-radius:10px}
.hdr .bar{display:flex;align-items:center;gap:22px;padding:12px 18px;border:1px solid #e5e5ea;border-radius:10px;font-size:13px}
</style>${rows}`);
console.log('ok');
