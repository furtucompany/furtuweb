// The Furtu emblem: one source of truth for its geometry. Used by breakdown.mjs (the design breakdown document)
// and, once a final version is chosen, by build.mjs (the logo files).
//
// All numbers are in emblem units. The bean is 60 units long. Everything inside the bean is drawn in the bean's own
// frame and then tilted 23.5°, the lean of a coffee bean and the tilt of the Earth's axis.

import { existsSync, readFileSync } from 'node:fs';
// Real compound paths made by emblem-paths.mjs. When present they are used instead of the masked drawing below,
// because PDF printers and design apps mishandle SVG masks.
const PATHS_FILE = new URL('./emblem-paths.json', import.meta.url);
export const PATHS = existsSync(PATHS_FILE) ? JSON.parse(readFileSync(PATHS_FILE, 'utf8')) : null;

export const ROAST = '#a4471f', INK = '#1d1d1f', WHITE = '#ffffff';
export const TILT = 23.5;
export const BEAN = { rx: 22, ry: 30 };

// The f. Its stem is ONE cubic curve (so it can only bend once: smooth, never wobbly) that arrives vertical at
// (-2,-12), exactly where the hook, a quarter circle of radius 9, begins. One unbroken 7-unit line.
export const STEM = { p0: [0, 33], p1: [14, 14], p2: [-2, 2], p3: [-2, -12], hookR: 9, end: 13, w: 7 };
export const STEM_D = `M${STEM.p0}C${STEM.p1} ${STEM.p2} ${STEM.p3}A9 9 0 0 1 7 -21H${STEM.end}`.replace(/,/g, ' ');
export const BAR = { x1: -13, x2: 9, y: -6, w: 7 };

// The key: three V-cuts in the left edge of the f's foot, the way a real key is cut. Each cut has two 45° sides
// meeting at a small flat root, and sits square to the stem at that point. [distance above the bean's edge, depth]
export const CUTS = [[2, 1.8], [6, 1.1], [10, 2]];
export const ROOT = 0.35; // half the flat root

// Version A, "Two orbits": two thin rings, one for import, one for export. Not tilted with the bean.
export const ORBITS = [{ rx: 40, ry: 11, rot: -14 }, { rx: 40, ry: 11, rot: 30 }];
export const ORBIT_W = 1.6;
// Version B, "Globe lines": three latitudes and one meridian, in the bean's frame.
export const LATS = [-18, 9, 20];
export const MERIDIAN = { rx: 13 };
export const GLOBE_W = 1.2;

// ---------- geometry helpers ----------
const P = [STEM.p0, STEM.p1, STEM.p2, STEM.p3];
const bz = (t) => { const u = 1 - t, k = [u*u*u, 3*u*u*t, 3*u*t*t, t*t*t]; return [0, 1].map((i) => k.reduce((a, c, j) => a + c * P[j][i], 0)); };
const PTS = Array.from({ length: 1201 }, (_, i) => bz(i / 1200));
const LEN = PTS.reduce((a, p, i) => (a.push(i ? a[i-1] + Math.hypot(p[0]-PTS[i-1][0], p[1]-PTS[i-1][1]) : 0), a), []);
const inBean = ([x, y]) => (x*x) / (BEAN.rx ** 2) + (y*y) / (BEAN.ry ** 2) < 1;
const S0 = LEN[PTS.findIndex(inBean)];
export const frameAt = (s) => { const i = Math.max(1, Math.min(LEN.findIndex((l) => l >= s), 1199)); const a = PTS[i-1], b = PTS[i+1];
  const d = Math.hypot(b[0]-a[0], b[1]-a[1]); const T = [(b[0]-a[0])/d, (b[1]-a[1])/d]; return { C: PTS[i], T, N: [T[1], -T[0]] }; };
// Each cut as a polygon in the bean's frame: [outer-low, root-low, root-high, outer-high], plus its centre and depth.
export const cutPolys = () => CUTS.map(([at, d]) => { const { C, T, N } = frameAt(S0 + at); const h = d + ROOT;
  const pt = (u, v) => [C[0] + u*T[0] + v*N[0], C[1] + u*T[1] + v*N[1]];
  return { pts: [pt(-h, 4), pt(-ROOT, 3.5 - d), pt(ROOT, 3.5 - d), pt(h, 4)], edge: [pt(-h, 3.5), pt(h, 3.5)], root: pt(0, 3.5 - d), C, T, N, d }; });
export const stemPoint = bz;

// ---------- drawing ----------
let uid = 0;
const tilt = (x) => `<g transform="rotate(${TILT})">${x}</g>`;
const beanE = (extra = '') => `<ellipse rx="${BEAN.rx}" ry="${BEAN.ry}" ${extra}/>`;
const stroke = (w) => `fill="none" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="miter"`;
const latPath = (y) => `M${-BEAN.rx - 4} ${y}H${BEAN.rx + 4}`;
const merPath = `M0 ${-BEAN.ry - 1}A${MERIDIAN.rx} ${BEAN.ry + 1} 0 0 0 0 ${BEAN.ry + 1}`;
const orbitFront = (o, w) => `<path d="M${-o.rx} 0A${o.rx} ${o.ry} 0 0 0 ${o.rx} 0" transform="rotate(${o.rot})" ${stroke(w)}/>`;
const poly = (pts) => `<path d="M${pts.map((p) => p.map((n) => n.toFixed(2)).join(' ')).join('L')}Z"/>`;

// opts: { f: true, key: true, orbits: false, globe: false } — parts can be switched off for the exploded diagrams.
export const emblem = (c = ROAST, opts = {}) => {
  const o = { f: true, key: true, orbits: false, globe: false, ...opts };
  const which = o.f && o.key ? (o.orbits && !o.globe ? 'A' : o.globe && !o.orbits ? 'B' : !o.orbits && !o.globe ? 'core' : null) : null;
  if (PATHS && which) return `<path d="${PATHS[which].d}" fill="${c}" fill-rule="evenodd"/>`;
  const id = 'e' + uid++;
  const B = '-120 -120 240 240';
  let cuts = '';
  if (o.f) cuts += tilt(`<path d="${STEM_D}" ${stroke(STEM.w)}/><path d="M${BAR.x1} ${BAR.y}H${BAR.x2}" ${stroke(BAR.w)}/>`);
  if (o.globe) cuts += tilt(`${LATS.map((y) => `<path d="${latPath(y)}" ${stroke(GLOBE_W)}/>`).join('')}<path d="${merPath}" ${stroke(GLOBE_W)}/>`);
  if (o.orbits) cuts += ORBITS.map((ob) => orbitFront(ob, ORBIT_W)).join('');
  const back = o.f && o.key ? tilt(cutPolys().map((k) => poly(k.pts)).join('')) : '';
  const outside = tilt(`<path fill="black" fill-rule="evenodd" d="M-120 -120H120V120H-120ZM${BEAN.rx} 0A${BEAN.rx} ${BEAN.ry} 0 1 0 ${-BEAN.rx} 0A${BEAN.rx} ${BEAN.ry} 0 1 0 ${BEAN.rx} 0Z"/>`);
  let out = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="240" height="240"><rect x="-120" y="-120" width="240" height="240" fill="black"/>`
    + `<g fill="white">${tilt(beanE())}</g><g fill="black" stroke="black">${cuts}</g><g fill="white">${back}</g>${outside}</mask>`
    + `<rect x="-120" y="-120" width="240" height="240" fill="${c}" mask="url(#${id})"/>`;
  if (o.orbits) {
    const id2 = 'o' + uid++; // the rings outside the bean; hidden where they pass behind it
    out += `<mask id="${id2}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="240" height="240"><rect x="-120" y="-120" width="240" height="240" fill="white"/>${tilt(`<ellipse rx="${BEAN.rx + 1.2}" ry="${BEAN.ry + 1.2}" fill="black"/>`)}</mask>`
      + `<g mask="url(#${id2})">${ORBITS.map((ob) => `<ellipse rx="${ob.rx}" ry="${ob.ry}" transform="rotate(${ob.rot})" fill="none" stroke="${c}" stroke-width="${ORBIT_W}"/>`).join('')}</g>`;
  }
  return out;
};
export const VERSIONS = {
  A: { name: 'Two orbits', opts: { orbits: true }, box: [-41, -32, 82, 64] },
  B: { name: 'Globe lines', opts: { globe: true }, box: [-25, -31, 50, 62] },
  core: { name: 'Core', opts: {}, box: [-25, -31, 50, 62] },
};
export const vb = (box) => box.join(' ');
export { tilt, stroke, latPath, merPath, poly };
