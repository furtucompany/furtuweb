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
const C = {
  A: {
    name: 'A · Bean key', note: 'A solid key; its bow is a coffee bean. Key and coffee in one shape.',
    box: [-21, -31, 102, 62],
    emblem: (c) => cut(
      `<ellipse cx="0" cy="0" rx="20" ry="30"/><rect x="12" y="-5" width="68" height="10"/><rect x="58" y="5" width="9" height="12"/><rect x="71" y="5" width="9" height="8"/>`,
      `<path d="M1 -21C-9 -8 9 8 -1 21" fill="none" stroke-width="5"/>`, c),
    lock: 'translate(-94 30)',
  },
  B: {
    name: 'B · Keyhole bean', note: 'A solid bean with a keyhole where the crease would be.',
    box: [-23, -31, 46, 62],
    emblem: (c) => cut(`<ellipse cx="0" cy="0" rx="22" ry="30"/>`,
      `<circle cx="0" cy="-7" r="8"/><path d="M-4 -2H4L7 16H-7Z"/>`, c),
    lock: 'translate(-36 30)',
  },
  C: {
    name: 'C · Bold bow', note: 'Your option B, made solid: a heavy key bow; the f\'s crossbar is its shaft.',
    box: [-49, 1, 54, 38],
    emblem: (c) => cut(`<circle cx="-30" cy="20" r="18"/><rect x="-14" y="15" width="19.5" height="10"/>`, `<circle cx="-30" cy="20" r="6"/>`, c),
    lock: '', inline: true,
  },
  D: {
    name: 'D · Cut bean', note: 'The bean\'s crease is a key\'s cut: two halves, import and export, one key.',
    box: [-23, -31, 46, 62],
    emblem: (c) => cut(`<ellipse cx="0" cy="0" rx="22" ry="30"/>`,
      `<path d="M2 -32V-15H-5V-3H4V9H-3V32" fill="none" stroke-width="5" stroke-linejoin="miter"/>`, c),
    lock: 'translate(-36 30)',
  },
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

writeFileSync('/private/tmp/claude-501/s/574365502147/scratchpad/logo/r5.html', `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:40px 48px;font:15px/1.4 -apple-system,Inter,sans-serif;color:#1d1d1f;background:#fff}
section{padding:28px 0 36px;border-bottom:1px solid #e5e5ea}
h2{margin:0;font-size:20px} p{margin:4px 0 20px;color:#6e6e73}
.big{padding:10px 0 24px}.strip{display:flex;gap:28px;align-items:center;flex-wrap:wrap}
.cell{display:flex;gap:12px;align-items:center}.roast{background:${ROAST};padding:16px 20px;border-radius:10px}
.hdr .bar{display:flex;align-items:center;gap:22px;padding:12px 18px;border:1px solid #e5e5ea;border-radius:10px;font-size:13px}
</style>${rows}`);
console.log('ok');
