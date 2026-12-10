// Round 5: solid emblems next to the approved wordmark
import { writeFileSync } from 'node:fs';
import { wordG, ROAST, INK } from '/Users/mac/Desktop/wako/docs/brand/source/build.mjs';
const W = '#ffffff';
let n = 0;
// mask helper: solid shapes (white) minus cuts (black)
const cut = (solid, cuts, c, box = '-200 -200 400 400', back = '') => {
  const id = 'm' + n++; const [x, y, w, h] = box.split(' ');
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="black"/><g fill="white">${solid}</g><g fill="black" stroke="black">${cuts}</g><g fill="white">${back}</g></mask><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" mask="url(#${id})"/>`;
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
// The f's foot is a straight key blade along the bean's axis, teeth on the left like Y1.
const STEMX = `<path d="M1 33V6C1 0 -2 -4 -2 -12A9 9 0 0 1 7 -21H13" fill="none" stroke-width="7"/>`;
const STEMY1 = `<path d="M1 33V12C1 4 -2 0 -2 -12A9 9 0 0 1 7 -21H13" fill="none" stroke-width="7"/>`;
const y1teeth = [[5, 7], [5, 3], [5, 5.5]].reduce((a, [l, d]) => { a.r += `<rect x="${-2.5 - d}" y="${a.y - l}" width="${d + 0.5}" height="${l}"/>`; a.y -= l; return a; }, { y: 27, r: '' }).r;
// Modern blade: width W left of the stem, V-cuts with flat lands between, chamfer back to the stem inside the bean.
const blade = ({ W = 4, top = 5, cuts, pitch, half, flat = 0.35, tipFrom, tipTo }) => {
  const L = -2.5 - W; const p = [[-2, top - 1.5], [L, top - 1.5]]; let y = top;
  for (const d of cuts) { const c = y + pitch / 2; p.push([L, c - half], [L + d, c - flat], [L + d, c + flat], [L, c + half]); y += pitch; }
  p.push([L, tipFrom ?? y + 0.5], [-2, tipTo ?? y + 0.5 + W]);
  return `<path d="M${p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z"/>`;
};
// The f keeps E1's S-curve. Real-key V-cuts (two sloping sides, small flat root, ~90° included angle)
// are cut INTO the left edge of the stem, each one square to the curve at that point.
// Stronger S-curves for the f (the bean's crease). Stem = cubic up to (-2,-12), then a smooth cubic hook to (7,-21), then H13.
const mk = (P, rest = '') => {
  const [P0, P1, P2, P3] = P; const k = 0.55; const H1 = [P3[0] + k*(P3[0]-P2[0]), P3[1] + k*(P3[1]-P2[1])];
  const d = `M${P0}C${P1} ${P2} ${P3}${rest}A9 9 0 0 1 7 -21H13`.replace(/,/g, ' ');
  const bzp = (t) => { const u = 1 - t, kk = [u*u*u, 3*u*u*t, 3*u*t*t, t*t*t]; return [0, 1].map((i) => kk.reduce((a, c, j) => a + c * P[j][i], 0)); };
  const PTS = Array.from({ length: 801 }, (_, i) => bzp(i / 800));
  const LEN = PTS.reduce((a, p, i) => (a.push(i ? a[i-1] + Math.hypot(p[0]-PTS[i-1][0], p[1]-PTS[i-1][1]) : 0), a), []);
  const S0 = LEN[PTS.findIndex(([x, y]) => x*x/484 + y*y/900 < 1)];
  const frame = (s) => { const i = Math.max(1, Math.min(LEN.findIndex((l) => l >= s), 799)); const a = PTS[i-1], b = PTS[i+1];
    const dd = Math.hypot(b[0]-a[0], b[1]-a[1]); const T = [(b[0]-a[0])/dd, (b[1]-a[1])/dd]; return { C: PTS[i], T, N: [T[1], -T[0]] }; };
  const vc = (cuts, root = 0.35) => cuts.map(([at, dep]) => { const { C, T, N } = frame(S0 + at); const h = dep + root;
    const Q = (u, v) => [C[0] + u*T[0] + v*N[0], C[1] + u*T[1] + v*N[1]].map((n) => n.toFixed(2)).join(' ');
    return `<path d="M${Q(-h, 4)}L${Q(-root, 3.5 - dep)}L${Q(root, 3.5 - dep)}L${Q(h, 4)}Z"/>`; }).join('');
  return { d, vc };
};
const OUTSIDE = tilt(`<path fill="black" fill-rule="evenodd" d="M-200 -200H200V200H-200ZM22 0A22 30 0 1 0 -22 0A22 30 0 1 0 22 0Z"/>`);
const CUTS3 = [[2, 1.8], [6, 1.1], [10, 2]];
const V = (P, rest) => { const { d, vc } = mk(P, rest); return (c) => cut(BEAN, tilt(`<path d="${d}" fill="none" stroke-width="7"/>` + BAR(7)), c, undefined, tilt(vc(CUTS3)) + OUTSIDE); };
const U2P = [[0, 33], [14, 14], [-2, 2], [-2, -12]];
const U2 = mk(U2P);
const FSTEM = `<path d="${U2.d}" fill="none" stroke-width="7"/>`;
let on = 0;
// An orbit: thin ring around the bean. Outside the bean it is a coloured line; across the front of the bean it is a fine cut;
// behind the bean it is hidden. rot = ring angle, w = line width.
const orbit = (rx, ry, rot, w = 1.6) => ({
  outside: (c) => { const id = 'o' + on++; return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="400"><rect x="-200" y="-200" width="400" height="400" fill="white"/>${tilt('<ellipse rx="23.2" ry="31.2" fill="black"/>')}</mask><g mask="url(#${id})"><ellipse rx="${rx}" ry="${ry}" transform="rotate(${rot})" fill="none" stroke="${c}" stroke-width="${w}"/></g>`; },
  front: `<path d="M${-rx} 0A${rx} ${ry} 0 0 0 ${rx} 0" transform="rotate(${rot})" fill="none" stroke-width="${w}"/>`,
});
const beanWith = (extraCuts = '', after = '') => (c) => cut(BEAN, tilt(FSTEM + BAR(7)) + extraCuts, c, undefined, tilt(U2.vc(CUTS3)) + OUTSIDE) + after;
const ob1 = orbit(40, 11, -14), obA = orbit(40, 11, -14), obB = orbit(40, 11, 30);
const dot = (c, rx, ry, rot, deg) => { const t = deg * Math.PI / 180, x = rx * Math.cos(t), y = ry * Math.sin(t), r = rot * Math.PI / 180;
  return `<circle cx="${(x*Math.cos(r) - y*Math.sin(r)).toFixed(2)}" cy="${(x*Math.sin(r) + y*Math.cos(r)).toFixed(2)}" r="2.6" fill="${c}"/>`; };
const obox = [-42, -33, 84, 66], olock = 'translate(-54 30)';
const C = {
  U2: { name: 'U2 · As picked', note: 'Smooth S, three key cuts.', box, lock, emblem: beanWith() },
  O1: { name: 'O1 · One orbit', note: 'A thin ring circles the bean like a trade route around the world: behind the bean, then across its front as a fine cut.', box: obox, lock: olock,
    emblem: (c) => beanWith(ob1.front)(c) + ob1.outside(c) },
  O2: { name: 'O2 · Orbit with a shipment', note: 'The same ring with one small dot travelling on it, like an electron: goods on the move.', box: obox, lock: olock,
    emblem: (c) => beanWith(ob1.front)(c) + ob1.outside(c) + dot(c, 40, 11, -14, 160) },
  O3: { name: 'O3 · Two orbits', note: 'Two crossing rings: import and export.', box: obox, lock: olock,
    emblem: (c) => beanWith(obA.front + obB.front)(c) + obA.outside(c) + obB.outside(c) },
  G1: { name: 'G1 · Fine globe lines', note: 'Hairline latitudes and one meridian inside the bean; the f and the key stay untouched.', box, lock,
    emblem: beanWith(tilt('<path d="M-26 9H26M-26 20H26M-26 -18H26" fill="none" stroke-width="1.2"/><path d="M0 -31A13 31 0 0 0 0 31" fill="none" stroke-width="1.2"/>')) },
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
  <div class="big" style="display:flex;gap:48px;align-items:center">${emblemOnly(k, ROAST, 220)}${lockup(k, true, ROAST, INK, 120)}</div>
  <div class="strip">
    <div class="cell">${emblemOnly(k, ROAST, 96)}</div>
    <div class="cell">${icon(k, 96)}${icon(k, 64)}${icon(k, 32)}${icon(k, 16)}</div>
    <div class="cell">${lockup(k, true, INK, INK, 40)}</div>
    <div class="cell roast">${lockup(k, true, W, W, 40)}</div>
    <div class="cell hdr"><div class="bar">${lockup(k, true, ROAST, INK, 28)}<span>Products</span><span>Export</span><span>Contact</span></div></div>
    <div class="cell"><div style="filter:blur(3px)">${emblemOnly(k, INK, 48)}</div></div>
  </div>
</section>`).join('');

writeFileSync('/private/tmp/claude-501/s/574365502147/scratchpad/logo/r27.html', `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:40px 48px;font:15px/1.4 -apple-system,Inter,sans-serif;color:#1d1d1f;background:#fff}
section{padding:28px 0 36px;border-bottom:1px solid #e5e5ea}
h2{margin:0;font-size:20px} p{margin:4px 0 20px;color:#6e6e73}
.big{padding:10px 0 24px}.strip{display:flex;gap:28px;align-items:center;flex-wrap:wrap}
.cell{display:flex;gap:12px;align-items:center}.roast{background:${ROAST};padding:16px 20px;border-radius:10px}
.hdr .bar{display:flex;align-items:center;gap:22px;padding:12px 18px;border:1px solid #e5e5ea;border-radius:10px;font-size:13px}
</style>${rows}`);
console.log('ok');
