// Generates docs/brand/emblem-breakdown.html: an in-depth design breakdown of the two final emblem versions
// (A "Two orbits" and B "Globe lines"). Every drawing comes from emblem.mjs, so the document cannot drift from the mark.
// Run: node docs/brand/source/breakdown.mjs   then   node docs/brand/source/breakdown-pdf.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ROAST, INK, WHITE, TILT, BEAN, STEM, STEM_D, BAR, CUTS, ROOT, ORBITS, ORBIT_W, LATS, MERIDIAN, GLOBE_W,
  emblem, VERSIONS, vb, tilt, stroke, latPath, merPath, cutPolys, stemPoint } from './emblem.mjs';
import { wordG } from './build.mjs';

const ROOT_DIR = fileURLToPath(new URL('../../../', import.meta.url)).replace(/\/$/, '');
const OUT = ROOT_DIR + '/docs/brand';
const GREY = '#d2d2d7', SOFT = '#f5f5f7', MUTE = '#6e6e73', GUIDE = '#0a84ff';

const svg = (box, body, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${Array.isArray(box) ? vb(box) : box}" ${attrs}>${body}</svg>`;
const mark = (v, c = ROAST, attrs = '') => svg(VERSIONS[v].box, emblem(c, VERSIONS[v].opts), attrs);
const rad = (d) => (d * Math.PI) / 180;
const rot = ([x, y], a = TILT) => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))];
const f2 = (n) => +n.toFixed(2);
const T = (x, y, t, o = {}) => `<text x="${f2(x)}" y="${f2(y)}" font-size="${o.s ?? 3.2}" fill="${o.c ?? INK}" text-anchor="${o.a ?? 'start'}" font-weight="${o.w ?? 500}">${t}</text>`;
const L = (pts, c = INK, w = 0.3, dash = '') => `<path d="M${pts.map((p) => p.map(f2).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
const dot = ([x, y], r = 0.8, c = INK) => `<circle cx="${f2(x)}" cy="${f2(y)}" r="${r}" fill="${c}"/>`;
const sq = ([x, y], s = 1.4, c = GUIDE) => `<rect x="${f2(x - s / 2)}" y="${f2(y - s / 2)}" width="${s}" height="${s}" fill="white" stroke="${c}" stroke-width="0.35"/>`;

// Lockup: emblem left of the approved wordmark, gap 12, emblem centred on the word's height
const lockup = (v, ce = ROAST, cw = INK, attrs = '') => {
  const b = VERSIONS[v].box; const tx = -12 - (b[0] + b[2]);
  const x0 = tx + b[0] - 1, y0 = Math.min(-2, 30 + b[1] - 1), y1 = Math.max(62, 30 + b[1] + b[3] + 1);
  return svg(`${x0} ${y0} ${183 - x0} ${y1 - y0}`, `${wordG(cw)}<g transform="translate(${tx} 30)">${emblem(ce, VERSIONS[v].opts)}</g>`, attrs);
};

// ---------- figures ----------
// The four ideas, shown apart
const partBox = [-34, -34, 68, 68];
const parts = [
  [svg(partBox, tilt(`<ellipse rx="${BEAN.rx}" ry="${BEAN.ry}" fill="${ROAST}"/>`)), 'Coffee', 'A coffee bean, solid, tilted as beans are usually drawn.'],
  [svg(partBox, tilt(`<path d="${STEM_D}" ${stroke(STEM.w)} stroke="${INK}"/><path d="M${BAR.x1} ${BAR.y}H${BAR.x2}" ${stroke(BAR.w)} stroke="${INK}"/>`)), 'Furtu', 'The f of the name, drawn as the bean\'s S-shaped crease.'],
  [(() => { const k = cutPolys(); const c = k[1].C; const box = [c[0] - 9, c[1] - 9, 18, 18];
    return svg(box, `<rect x="${box[0]}" y="${box[1]}" width="18" height="18" fill="${ROAST}"/><path d="${STEM_D}" ${stroke(STEM.w)} stroke="white"/>${k.map((p) => `<path d="M${p.pts.map((q) => q.map(f2).join(' ')).join('L')}Z" fill="${ROAST}"/>`).join('')}`); })(),
  'Key', 'Furtu means key. Three real key cuts in the foot of the f.'],
  [svg(partBox, `${ORBITS.map((o) => `<ellipse rx="${o.rx * 0.8}" ry="${o.ry * 0.8}" transform="rotate(${o.rot})" fill="none" stroke="${INK}" stroke-width="1.4"/>`).join('')}`), 'World', 'Import and export: routes around the world, or the lines of a globe.'],
];

// Anatomy: labelled emblem (version A)
const anatomy = (() => {
  const k = cutPolys()[1]; const keyPt = rot(k.root);
  const stemMid = rot(stemPoint(0.55)); const beanPt = rot([BEAN.rx * Math.cos(rad(-20)), BEAN.ry * Math.sin(rad(-20))]);
  const o = ORBITS[0]; const orbPt = rot([o.rx * Math.cos(rad(200)), o.ry * Math.sin(rad(200))], o.rot);
  const barPt = rot([BAR.x1 + 2, BAR.y]);
  const lab = (p, q, t, a) => L([p, q], INK, 0.25) + dot(p, 0.7) + T(q[0] + (a === 'end' ? -1 : 1), q[1] + 1.5, t, { a, s: 4.6 });
  return svg('-74 -40 148 80', `<g opacity=".95">${emblem(ROAST, { orbits: true })}</g>
    ${lab(beanPt, [44, -26], 'Bean', 'start')}${lab(stemMid, [44, 4], 'Crease, the f', 'start')}
    ${lab(keyPt, [-30, 34], 'Key cuts', 'end')}${lab(orbPt, [-50, 18], 'Orbit', 'end')}${lab(barPt, [-44, -26], 'Crossbar', 'end')}`, 'class="fig"');
})();

// The bean: ellipse 44 × 60, tilted 23.5°
const beanFig = (() => {
  const top = rot([0, -BEAN.ry - 6]), bot = rot([0, BEAN.ry + 6]);
  const l = rot([-BEAN.rx, 0]), r = rot([BEAN.rx, 0]);
  const arc = (rr) => { const a = rot([0, -rr]); return `<path d="M0 ${-rr}A${rr} ${rr} 0 0 1 ${f2(a[0])} ${f2(a[1])}" fill="none" stroke="${GUIDE}" stroke-width="0.4"/>`; };
  return svg('-44 -42 88 84', `${tilt(`<ellipse rx="${BEAN.rx}" ry="${BEAN.ry}" fill="${ROAST}" opacity=".14"/><ellipse rx="${BEAN.rx}" ry="${BEAN.ry}" fill="none" stroke="${ROAST}" stroke-width="0.5"/>`)}
    ${L([[0, -38], [0, 38]], MUTE, 0.25, '1 1')}${L([top, bot], GUIDE, 0.35)}${L([l, r], GUIDE, 0.35)}${arc(24)}
    ${T(6.4, -28.5, '23.5°', { c: GUIDE, s: 3.4, w: 600, a: 'middle' })}${T(bot[0] + 1.5, bot[1] - 1, '60', { c: GUIDE, s: 3.2 })}${T(r[0] + 1.5, r[1] + 3.5, '44', { c: GUIDE, s: 3.2 })}
    ${dot([0, 0], 0.8, GUIDE)}`, 'class="fig"');
})();

// The f: one curve + a quarter circle
const fFig = (() => {
  const [p0, p1, p2, p3] = [STEM.p0, STEM.p1, STEM.p2, STEM.p3].map((p) => rot(p));
  const hc = rot([7, -12]); const hookEnd = rot([7, -21]); const barEnd = rot([STEM.end, -21]);
  const centre = tilt(`<path d="${STEM_D}" fill="none" stroke="${GUIDE}" stroke-width="0.45"/><circle cx="7" cy="-12" r="9" fill="none" stroke="${GUIDE}" stroke-width="0.25" stroke-dasharray="1 1"/>`);
  return svg('-40 -40 80 80', `<g opacity=".16">${emblem(ROAST)}</g>${centre}
    ${L([p0, p1], GUIDE, 0.25)}${L([p2, p3], GUIDE, 0.25)}${[p0, p1, p2, p3].map((p) => sq(p)).join('')}${dot(hc, 0.6, GUIDE)}
    ${T(p0[0] - 2, p0[1] + 4.5, 'start', { s: 2.8, c: GUIDE, a: 'end' })}${T(p3[0] - 2.2, p3[1] + 1, 'join', { s: 2.8, c: GUIDE, a: 'end' })}
    ${T(hc[0] + 2, hc[1] + 3.5, 'r 9', { s: 2.8, c: GUIDE })}${T(barEnd[0] + 1.5, barEnd[1] + 1, 'end', { s: 2.8, c: GUIDE })}`, 'class="fig"');
})();

// The key cuts, close up, in the bean's own frame
const keyFig = (() => {
  const k = cutPolys(); const xs = k.flatMap((c) => c.pts.map((p) => p[0])), ys = k.flatMap((c) => c.pts.map((p) => p[1]));
  const box = [Math.min(...xs) - 6, Math.min(...ys) - 4, 0, 0]; box[2] = Math.max(...xs) + 10 - box[0]; box[3] = Math.max(...ys) + 4 - box[1];
  const r = Math.max(box[2], box[3]); box[2] = r; box[3] = r;
  let labels = '';
  k.forEach((c, i) => { const out = [c.root[0] - c.N[0] * 4.2, c.root[1] - c.N[1] * 4.2];
    labels += L([[c.root[0] - c.N[0] * 0.3, c.root[1] - c.N[1] * 0.3], out], GUIDE, 0.12) + T(out[0] + 0.5, out[1] + 0.55, CUTS[i][1].toFixed(1), { s: 1.5, c: GUIDE, a: 'start', w: 600 }); });
  const c0 = k[2]; const tip = c0.root;
  return svg(box, `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="${ROAST}"/>
    <path d="${STEM_D}" ${stroke(STEM.w)} stroke="white"/>${k.map((p) => `<path d="M${p.pts.map((q) => q.map(f2).join(' ')).join('L')}Z" fill="${ROAST}"/>`).join('')}${labels}`, 'class="fig"');
})();

// Version construction drawings
const orbitFig = svg('-52 -36 104 72', `<g opacity=".16">${emblem(ROAST, { f: true })}</g>${ORBITS.map((o, i) => `<ellipse rx="${o.rx}" ry="${o.ry}" transform="rotate(${o.rot})" fill="none" stroke="${GUIDE}" stroke-width="0.4"/>
  ${L([rot([-o.rx - 3, 0], o.rot), rot([o.rx + 3, 0], o.rot)], GUIDE, 0.2, '1 1')}${T(...rot([o.rx + 4, i ? 3 : -1], o.rot), `${o.rot}°`, { s: 3, c: GUIDE, w: 600 })}`).join('')}
  ${L([[-44, 0], [44, 0]], MUTE, 0.2, '1 1')}`, 'class="fig"');
const globeFig = svg('-34 -36 68 72', `<g opacity=".16">${emblem(ROAST)}</g>${tilt(`<ellipse rx="${BEAN.rx}" ry="${BEAN.ry}" fill="none" stroke="${GUIDE}" stroke-width="0.25"/>${LATS.map((y) => `<path d="${latPath(y)}" stroke="${GUIDE}" stroke-width="0.4"/>`).join('')}<path d="${merPath}" fill="none" stroke="${GUIDE}" stroke-width="0.4"/>`)}
  ${LATS.map((y) => T(...rot([BEAN.rx + 5, y + 1]), String(y), { s: 2.8, c: GUIDE })).join('')}${T(...rot([-MERIDIAN.rx - 6, 0]), 'r 13', { s: 2.8, c: GUIDE, a: 'end' })}`, 'class="fig"');

// Sizes: full detail down to 64 px, the core below
const sizes = (v) => [128, 64, 40, 24, 16].map((px) => { const use = px >= 64 ? v : 'core'; const b = VERSIONS[use].box; const w = (b[2] / b[3]) * px;
  return `<div><svg viewBox="${vb(b)}" style="height:${px * 0.2646 * 0.5}mm;width:${w * 0.2646 * 0.5}mm">${emblem(ROAST, VERSIONS[use].opts)}</svg><span>${px} px${px < 64 ? '<br>core' : ''}</span></div>`; }).join('');

// Clear space: X = 14 units (two f-line widths)
const X = 14;
const clear = (v) => { const b = VERSIONS[v].box; const bb = [b[0] - X, b[1] - X, b[2] + 2 * X, b[3] + 2 * X];
  return svg([bb[0] - 2, bb[1] - 2, bb[2] + 4, bb[3] + 4], `<rect x="${bb[0]}" y="${bb[1]}" width="${bb[2]}" height="${bb[3]}" fill="none" stroke="${GUIDE}" stroke-width="0.4" stroke-dasharray="1.2 1.2"/>
    <rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" fill="none" stroke="${GREY}" stroke-width="0.3"/>${emblem(ROAST, VERSIONS[v].opts)}
    ${L([[bb[0], b[1] - X / 2], [b[0], b[1] - X / 2]], GUIDE, 0.4)}${T(b[0] - X / 2, b[1] - X / 2 - 1.5, 'X', { s: 5, c: GUIDE, a: 'middle', w: 600 })}`, 'class="fig"'); };

const colourTiles = (v) => [[WHITE, ROAST], [ROAST, WHITE], [WHITE, INK], [INK, WHITE]].map(([bg, fg]) =>
  `<div style="background:${bg}">${mark(v, fg)}</div>`).join('');

const proc = [
  ['round5-concepts.png', 'Round 5', 'Four solid concepts. You chose the cut bean.', '0% 86%'],
  ['round7-bean-f.png', 'Round 7', 'The bean tilts and its crease becomes an f. You liked this most.', '0% 6%'],
  ['round14-key-foot-closeup.png', 'Round 14', 'The key moves inside the f\'s foot, as you asked.'],
  ['round22-curvy-key-closeup.png', 'Round 22', 'Real key V-cuts. You picked three small cuts.'],
  ['round26-smooth-s-closeup.png', 'Round 26', 'The stem becomes one smooth S.'],
  ['round27-orbits-closeup.png', 'Round 27', 'Fine lines for import and export.'],
];

// ---------- the document ----------
const page = (body, cls = '') => `<section class="page ${cls}">${body}</section>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Furtu emblem design breakdown</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><style>
  @font-face { font-family: Inter; font-weight: 100 900; src: url(fonts/inter-latin.woff2) format("woff2"); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
  @font-face { font-family: Inter; font-weight: 100 900; src: url(fonts/inter-latin-ext.woff2) format("woff2"); unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF; }
  @page { size: 88mm 156mm; margin: 8mm 6mm 10mm; }
  * { box-sizing: border-box; }
  html { font: 9.4pt/1.5 Inter, -apple-system, "Helvetica Neue", Arial, sans-serif; letter-spacing: -0.006em; color: ${INK}; }
  body { margin: 0; }
  .page { break-after: page; height: 137mm; overflow: hidden; display: flex; flex-direction: column; }
  .page:last-child { break-after: auto; }
  h1 { font-size: 25pt; line-height: 1.05; letter-spacing: -0.035em; font-weight: 700; margin: 0 0 3mm; }
  h2 { font-size: 17pt; line-height: 1.12; letter-spacing: -0.025em; font-weight: 680; margin: 0 0 2.5mm; }
  h3 { font-size: 10pt; font-weight: 650; margin: 3.5mm 0 1mm; letter-spacing: -0.01em; }
  p { margin: 0 0 2mm; }
  .lead { font-size: 10.4pt; line-height: 1.45; color: ${MUTE}; }
  .small { font-size: 7.8pt; line-height: 1.45; color: ${MUTE}; }
  .stage { flex: none; display: flex; align-items: center; justify-content: center; margin: 2.5mm 0 3mm; }
  .stage svg { width: 100%; height: 60mm; }
  .stage.short svg { height: 44mm; }
  .soft { background: ${SOFT}; border-radius: 2mm; padding: 4mm; }
  .fig { width: 100%; display: block; }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin: 3mm 0; }
  .pair > div { background: ${SOFT}; border-radius: 2mm; padding: 4mm 3mm 2.5mm; text-align: center; }
  .pair svg { width: 100%; height: 26mm; }
  .pair b { display: block; font-size: 8.6pt; margin-top: 1.5mm; }
  .pair span { font-size: 7.4pt; color: ${MUTE}; }
  .parts { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin-top: 2mm; }
  .parts div { background: ${SOFT}; border-radius: 2mm; padding: 3mm; }
  .parts svg { width: 100%; height: 24mm; display: block; margin-bottom: 1.5mm; }
  .parts b { font-size: 9pt; } .parts p { font-size: 7.6pt; line-height: 1.4; color: ${MUTE}; margin: 0.5mm 0 0; }
  .spec { width: 100%; border-collapse: collapse; font-size: 8pt; margin: 2mm 0 1mm; }
  .spec td { padding: 1.3mm 0; border-bottom: 0.25mm solid ${GREY}; vertical-align: top; }
  .spec td:first-child { color: ${MUTE}; width: 40%; padding-right: 2mm; }
  .sizes { display: flex; align-items: flex-end; justify-content: space-between; gap: 2mm; background: ${SOFT}; border-radius: 2mm; padding: 3mm 3mm 2mm; margin: 1mm 0 2mm; }
  .sizes div { text-align: center; } .sizes span { display: block; font-size: 6.4pt; color: ${MUTE}; margin-top: 1mm; white-space: nowrap; }
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; margin: 2mm 0 3mm; }
  .tiles div { height: 19mm; border-radius: 2mm; display: flex; align-items: center; justify-content: center; border: 0.25mm solid ${GREY}; }
  .tiles svg { height: 14mm; width: auto; max-width: 90%; }
  .lock { background: ${SOFT}; border-radius: 2mm; padding: 4mm; margin: 2mm 0 2.5mm; }
  .lock svg.fig { height: 40mm; }
  .lock.dark { background: ${ROAST}; }
  .lock svg { width: 100%; display: block; }
  .proc { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm 3mm; margin-top: 1mm; }
  .proc img { width: 100%; height: 14mm; object-fit: cover; border-radius: 1.2mm; border: 0.25mm solid ${GREY}; display: block; margin-bottom: 1.2mm; background: white; }
  .proc b { font-size: 8.4pt; } .proc p { font-size: 7.6pt; line-height: 1.4; color: ${MUTE}; margin: 0; }
  .cover { justify-content: space-between; height: 137mm; }
  .cover .marks { display: grid; grid-template-columns: 1.55fr 1fr; gap: 7mm; align-items: center; }
  .cover .marks svg { width: 100%; }
  ul { margin: 0 0 2mm; padding-left: 4.2mm; } li { margin-bottom: 1mm; }
</style></head><body>

${page(`<div><h1>The Furtu emblem</h1><p class="lead">A design breakdown of the two final versions: what each part means, how it is built, and how to use it.</p></div>
  <div class="marks">${mark('A')}${mark('B')}</div>
  <p class="small">December 2026. Version A, two orbits, left. Version B, globe lines, right. The lowercase wordmark is unchanged.</p>`, 'cover')}

${page(`<h2>Four ideas, one shape</h2><p class="lead">Each part of the emblem says one thing about the business. Together they make a single solid silhouette.</p>
  <div class="parts">${parts.map(([s, t, d]) => `<div>${s}<b>${t}</b><p>${d}</p></div>`).join('')}</div>`)}

${page(`<h2>Anatomy</h2><p class="lead">One piece of Roast, with everything else cut out of it. Nothing is outlined or added on top, except the orbits outside the bean.</p>
  <div class="stage soft">${anatomy}</div>
  <p class="small">The bean stays in one piece: the f's stem enters from the bottom edge, but its hook ends inside the bean, so a cut stencil never falls apart.</p>`)}

${page(`<h2>The bean</h2><p class="lead">A plain ellipse, 44 by 60 units, tilted 23.5°.</p>
  <div class="stage soft">${beanFig}</div>
  <p>The tilt does two jobs. It is how a coffee bean is usually drawn, and 23.5° is the tilt of the Earth's axis, which links the bean to the world lines of both versions.</p>
  <p class="small">Every other measurement in this document is in the same units. The bean is 60 units long.</p>`)}

${page(`<h2>The f is the crease</h2><p class="lead">A real coffee bean has an S-shaped crease. Here the crease is the f of Furtu.</p>
  <div class="stage soft">${fFig}</div>
  <p>The stem is a single curve, so it can bend only once. It arrives exactly vertical at the join, where a quarter circle of radius 9 takes over as the hook. The result is one unbroken line, 7 units wide, with no kinks.</p>
  <p class="small">Earlier versions joined two curves and looked harsh. One curve plus one circle is what makes it smooth.</p>`)}

${page(`<h2>The key</h2><p class="lead">Furtu means key in Afaan Oromoo. The foot of the f is cut like a real key.</p>
  <div class="stage soft short">${keyFig}</div>
  <p>On a real key, each cut is a V: two sloping sides that meet at a small flat bottom, called the root. The cuts vary in depth; the pattern of depths is the key's bitting. The emblem uses three cuts, 1.8, 1.1 and 2.0 units deep, with 45° sides and a 0.7-unit root, each square to the curve of the stem.</p>
  <p class="small">Below about 40 px the cuts are too small to see, and the core still reads as bean and f. That is intended.</p>`)}

${page(`<h2>Version A: two orbits</h2><p class="lead">Two thin rings circle the bean: one route out, one route in. Import and export.</p>
  <div class="stage soft">${orbitFig}</div>
  <table class="spec"><tr><td>Rings</td><td>ellipses 80 × 22, line 1.6</td></tr><tr><td>Angles</td><td>${ORBITS.map((o) => o.rot + '°').join(' and ')}, unequal on purpose</td></tr>
  <tr><td>Depth</td><td>each ring passes behind the bean, then crosses its front as a fine cut</td></tr></table>`)}

${page(`<h2>Version B: globe lines</h2><p class="lead">Fine lines turn the bean itself into a globe. Coffee and the world in one shape.</p>
  <div class="stage soft">${globeFig}</div>
  <table class="spec"><tr><td>Latitudes</td><td>three, at ${LATS.join(', ')} units, in the bean's frame</td></tr><tr><td>Meridian</td><td>one half-ellipse, 13 units wide</td></tr>
  <tr><td>Line</td><td>1.2 units, finer than the f (7), so the f always leads</td></tr></table>`)}

${page(`<h2>Side by side</h2><p class="lead">Same bean, same f, same key. They differ only in how they show the world.</p>
  <div class="pair"><div>${mark('A')}<b>Version A</b><span>Two orbits: wide, energetic</span></div><div>${mark('B')}<b>Version B</b><span>Globe lines: compact, calm</span></div></div>
  <table class="spec"><tr><td>Shape</td><td>A is wide (82 × 64); B fits a near-square (50 × 62)</td></tr>
  <tr><td>Best for</td><td>A: website header, signage, packaging fronts, presentations. B: app icon, stamps, sack stencils, social avatars.</td></tr>
  <tr><td>Story</td><td>A: goods moving both ways. B: the bean as the world.</td></tr>
  <tr><td>Recommendation</td><td>Use both as one family: A as the main logo, B where space is square.</td></tr></table>`)}

${page(`<h2>Sizes</h2><p class="lead">Fine lines need room. Below 64 px the emblem switches to its core: bean, f and key cuts.</p>
  <h3>Version A</h3><div class="sizes">${sizes('A')}</div><h3>Version B</h3><div class="sizes">${sizes('B')}</div>
  <table class="spec"><tr><td>Full detail</td><td>64 px tall or more on screen; 15 mm or more in print</td></tr><tr><td>Core</td><td>below that, including the favicon</td></tr><tr><td>Smallest</td><td>16 px; 6 mm in print</td></tr></table>`)}

${page(`<h2>With the wordmark</h2><p class="lead">The emblem sits left of the approved lowercase furtu, centred on its height, 12 units away.</p>
  <div class="lock">${lockup('A')}</div><div class="lock">${lockup('B')}</div><div class="lock dark">${lockup('A', WHITE, WHITE)}</div>`)}

${page(`<h2>Colour</h2><p class="lead">One colour at a time. Roast on white is the default; white on Roast is the reverse.</p>
  <div class="tiles">${colourTiles('A')}</div><div class="tiles">${colourTiles('B')}</div>
  <p class="small">Roast ${ROAST}, Ink ${INK}, White. Never two colours inside the emblem, no gradients, no outlines, no shadows.</p>`)}

${page(`<h2>Clear space</h2><p class="lead">Keep a margin of X on every side. X is 14 units: twice the width of the f.</p>
  <div class="lock">${clear('A')}</div><div class="lock" style="padding:4mm 14mm">${clear('B')}</div>
  <p class="small">At 32 mm tall, X is about 7 mm. Text, edges and other logos stay outside the dashed line.</p>`)}
</body></html>`;

writeFileSync(`${OUT}/emblem-breakdown.html`, html);
console.log('wrote docs/brand/emblem-breakdown.html');
