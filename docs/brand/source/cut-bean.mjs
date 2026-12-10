// The Cut Bean mark, version 03A "F Key" with the real-bean crease: one flat path for the website (no clip path needed).
//   node docs/brand/source/cut-bean.mjs      → writes docs/brand/source/cut-bean-paths.json and prints the path
// Geometry (same numbers as the official logo files):
//   bean   ellipse 60 × 80 units on a 100-unit grid, leaning 24° to the right
//   crease runs tip to tip on the bean's centre line: a long, almost straight middle that hooks to opposite sides at the tips;
//          4.4 units at its widest, a 1-unit notch at both tips
//   cut    right side: two teeth level with the ground (the arms of an italic F), then a taper back to the edge
// The crease splits the bean in two; the result is those two pieces, outlined by true ellipse arcs along the bean's edge and
// by the crease and cut lines inside it. Nothing overlaps, so no hairlines appear at any size.
// Output is centred on (0, 0), in grid units.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CX = 50, CY = 50, RX = 30, RY = 40, TILT = 24, rad = (d) => (d * Math.PI) / 180;

// crease centreline: tip → hook → straight middle → hook → tip, point-symmetric; edges offset by a tapered half-width
function crease({ k = 1, L = 20, hook = 11, tip = 6, wmax = 4.4, g = 1, over = 2, n = 160 } = {}) {
  const bez = (p0, p1, p2, p3) => Array.from({ length: n }, (_, j) => { const t = j / n, u = 1 - t;
    return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]); });
  const T = [CX, CY - RY - over], M1 = [CX - k, CY - L], M2 = [CX + k, CY + L];
  const dx = M2[0] - M1[0], dy = M2[1] - M1[1], ln = Math.hypot(dx, dy), ux = dx / ln, uy = dy / ln;
  const top = bez(T, [T[0] - tip, T[1] + 6], [M1[0] - ux * hook, M1[1] - uy * hook], M1);
  const mid = Array.from({ length: n }, (_, j) => [M1[0] + (dx * j) / n, M1[1] + (dy * j) / n]);
  const bot = [...top].reverse().map(([x, y]) => [2 * CX - x, 2 * CY - y]);
  const c = [...top, ...mid, ...bot, [CX, CY + RY + over]];
  const s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const Ls = [], Rs = [];
  c.forEach(([x, y], i) => {
    const [x0, y0] = c[Math.max(i - 1, 0)], [x1, y1] = c[Math.min(i + 1, c.length - 1)];
    const m = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / m, ny = (x1 - x0) / m;
    const h = g / 2 + ((wmax - g) / 2) * Math.sin((Math.PI * s[i]) / s.at(-1)) ** 0.7;
    Ls.push([x + nx * h, y + ny * h]); Rs.push([x - nx * h, y - ny * h]);
  });
  return [Ls, Rs]; // both edges run top to bottom
}

// the cut, drawn upright then kept level in the world while the bean leans
const PROFILE = [[96, 27], [78, 27], [78, 37], [62, 37], [62, 43], [72, 43], [72, 51], [64, 51], [64, 60], [90, 80], [96, 80]];
const RADII = [0, 1.3, 1.3, 2.2, 2.2, 1.3, 1.3, 2.2, 3, 0, 0];
const LIFT = -4, REF_Y = 47;
function edgeWorld(y) { // right-most x of the leaning bean at world height y (sampled, as in the logo source)
  const t = rad(TILT); let best = null;
  for (let i = 0; i < 3600; i++) { const a = (2 * Math.PI * i) / 3600, x0 = RX * Math.cos(a), y0 = RY * Math.sin(a);
    const xw = CX + x0 * Math.cos(t) - y0 * Math.sin(t), yw = CY + x0 * Math.sin(t) + y0 * Math.cos(t);
    if (Math.abs(yw - y) < 0.35 && (best === null || xw > best)) best = xw; }
  return best;
}
function cut() {
  const shift = edgeWorld(REF_Y + LIFT) - (CX + RX * Math.sqrt(1 - ((REF_Y - CY) / RY) ** 2)), t = rad(-TILT);
  const pts = PROFILE.map(([x, y]) => { const xw = x + shift - CX, yw = y + LIFT - CY;
    return [CX + xw * Math.cos(t) - yw * Math.sin(t), CY + xw * Math.sin(t) + yw * Math.cos(t)]; });
  const out = []; // rounded corners (quadratic), flattened
  pts.forEach((p1, i) => {
    const p0 = pts.at(i - 1), p2 = pts[(i + 1) % pts.length];
    const toward = (a, b, r) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; r = Math.min(r, L / 2); return [a[0] + ((b[0] - a[0]) / L) * r, a[1] + ((b[1] - a[1]) / L) * r]; };
    const a = toward(p1, p0, RADII[i]), b = toward(p1, p2, RADII[i]);
    for (let j = 0; j <= 12; j++) { const s = j / 12, u = 1 - s; out.push([0, 1].map((k) => u * u * a[k] + 2 * u * s * p1[k] + s * s * b[k])); }
  });
  return out;
}

// clip a polygon to the (upright) bean ellipse: exact crossings, outside runs replaced by the ellipse arc between them
const inside = ([x, y]) => ((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2 <= 1;
const ang = ([x, y]) => Math.atan2((y - CY) / RY, (x - CX) / RX);
function cross(p, q) { // point where segment p→q meets the ellipse
  const ax = (p[0] - CX) / RX, ay = (p[1] - CY) / RY, bx = (q[0] - CX) / RX - ax, by = (q[1] - CY) / RY - ay;
  const A = bx * bx + by * by, B = 2 * (ax * bx + ay * by), C = ax * ax + ay * ay - 1, d = Math.sqrt(Math.max(B * B - 4 * A * C, 0));
  const t = [(-B - d) / (2 * A), (-B + d) / (2 * A)].find((v) => v >= -1e-9 && v <= 1 + 1e-9) ?? 0;
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
}
// a run of points that starts or ends outside the bean, cut down to its part inside (exact crossings at both ends)
function inner(line) {
  const out = [];
  for (let i = 0; i < line.length - 1; i++) {
    const p = line[i], q = line[i + 1], pi = inside(p), qi = inside(q);
    if (!pi && qi) out.push(cross(p, q));
    if (qi) out.push(q);
    if (pi && !qi) { out.push(cross(p, q)); break; }
  }
  return out;
}
// the cut is a closed outline with one excursion outside the bean: return its inside part, from where it enters to where it leaves
function cutInside(poly) {
  const n = poly.length, start = poly.findIndex((p, i) => !inside(p) && inside(poly[(i + 1) % n]));
  return inner(Array.from({ length: n + 1 }, (_, j) => poly[(start + j) % n]));
}

// simplify (Ramer–Douglas–Peucker) an open run of points
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  let idx = 0, dmax = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + b[0] * a[1] - b[1] * a[0]) / L; if (d > dmax) { dmax = d; idx = i; } }
  return dmax > eps ? [...rdp(pts.slice(0, idx + 1), eps).slice(0, -1), ...rdp(pts.slice(idx), eps)] : [a, b];
}
const lean = ([x, y]) => { const t = rad(TILT), u = x - CX, v = y - CY; return [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)]; };
const f = (v) => +v.toFixed(3);
const pt = (p) => { const [x, y] = lean(p); return `${f(x)} ${f(y)}`; };
const lines = (pts) => rdp(pts, 0.004).slice(1).map((p) => 'L' + pt(p)).join('');
// arc along the bean's edge from a to b, going the way that avoids angle `avoid` (radians, upright frame)
function edge(a, b, avoid) {
  const norm = (v) => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const a0 = ang(a), up = norm(ang(b) - a0); // sweep in the direction of increasing angle (clockwise on screen)
  const sweep = norm(avoid - a0) < up ? 0 : 1, span = sweep ? up : 2 * Math.PI - up;
  return `A${RX} ${RY} ${TILT} ${span > Math.PI ? 1 : 0} ${sweep} ${pt(b)}`;
}

const { 0: E1, 1: E2 } = crease().map(inner);
const [left, right] = E1[Math.floor(E1.length / 2)][0] < E2[Math.floor(E2.length / 2)][0] ? [E1, E2] : [E2, E1];
let k = cutInside(cut());
const RIGHT_SIDE = Math.PI; // the right-hand piece's edge arcs never pass the bean's left-most point (angle pi)
// walking down the crease's right edge, then up the bean's right side: meet the cut's lower crossing first
if (ang(k[0]) < ang(k.at(-1))) k = [...k].reverse();
const leftPiece = 'M' + pt(left[0]) + lines(left) + edge(left.at(-1), left[0], 0) + 'Z';
const rightPiece = 'M' + pt(right[0]) + lines(right) + edge(right.at(-1), k[0], RIGHT_SIDE) + 'L' + pt(k[0]) + lines(k)
  + edge(k.at(-1), right[0], RIGHT_SIDE) + 'Z';
const d = leftPiece + rightPiece;
const t = rad(TILT), hw = Math.hypot(RX * Math.cos(t), RY * Math.sin(t)), hh = Math.hypot(RX * Math.sin(t), RY * Math.cos(t));
const result = { bean: { d, bounds: [f(-hw), f(-hh), f(2 * hw), f(2 * hh)] } };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(fileURLToPath(new URL('./cut-bean-paths.json', import.meta.url)), JSON.stringify(result, null, 1) + '\n');
  console.log(`${d.length} chars, bounds ${result.bean.bounds.join(' ')}`);
}
export default result;
