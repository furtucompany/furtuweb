import * as THREE from 'three';
import { BEAN_LEFT, BEAN_RIGHT, WORD } from '@/components/Logo';

// A filled 60 kg jute export sack with the Furtu logo stencilled on the front, drawn live with
// three.js. Everything is generated here, nothing is downloaded: the sack is a grid bent into a
// pillowy block whose top is sewn shut between two "ears", pushed in and out by noise for the
// soft dents, the creases and the beans pressing through the cloth; the jute weave is a small
// generated bump tile repeated over it, and the print is drawn on a canvas. The sack turns with
// the scroll and can be spun by dragging. Loaded only when the coffee story comes near (see
// CoffeeSack.tsx), so no other page pays for three.js.

/* ---------- noise ---------- */

function hash3(x: number, y: number, z: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** smooth value noise in 0..1 */
function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
}

function fbm(x: number, y: number, z: number, octaves: number): number {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * f, y * f, z * f);
    norm += amp;
    amp *= 0.5;
    f *= 2.03;
  }
  return sum / norm;
}

/** sharp ridges where the noise crosses its middle: the look of folded cloth */
const ridge = (x: number, y: number, z: number) => 1 - Math.abs(noise3(x, y, z) * 2 - 1);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ---------- the sack's shape ---------- */

const H = 1.5; // height
const A = 0.46; // half width
const B = 0.3; // half depth
const M = 2.7; // squareness of the cross-section (2 = ellipse)
const SU = 220, SV = 170; // grid around and up

const squash = (t: number) => Math.sign(t) * Math.abs(t) ** (2 / M);

/** the angle round the sack for each step of u, so that equal steps of u are equal distances
    along the cloth (an even split by angle would stretch the print across the middle of the
    flat faces and squeeze it at the corners) */
const THETA = (() => {
  const K = 2048, len = [0];
  let px = A * squash(Math.cos(-Math.PI / 2)), pz = B * squash(Math.sin(-Math.PI / 2));
  for (let k = 1; k <= K; k++) {
    const th = (2 * Math.PI * k) / K - Math.PI / 2;
    const x = A * squash(Math.cos(th)), z = B * squash(Math.sin(th));
    len.push(len[k - 1] + Math.hypot(x - px, z - pz));
    px = x;
    pz = z;
  }
  const total = len[K], out = new Float64Array(K + 1);
  let k = 0;
  for (let i = 0; i <= K; i++) {
    const want = (i / K) * total;
    while (k < K - 1 && len[k + 1] < want) k++;
    const t = (want - len[k]) / (len[k + 1] - len[k] || 1);
    out[i] = (2 * Math.PI * (k + t)) / K - Math.PI / 2;
  }
  return out;
})();
const thetaOf = (u: number) => {
  const f = u * (THETA.length - 1), i = Math.min(THETA.length - 2, Math.floor(f));
  return THETA[i] + (THETA[i + 1] - THETA[i]) * (f - i);
};

/** an opened sack has its top rolled down, so it stands this much of the full height */
const OPEN_H = 0.8;

/** where the sack's surface is, before the cloth is creased: u goes round (0.5 = front), v goes up.
    A closed sack is sewn shut at the top between two ears; an open one stays open at the top. */
function body(u: number, v: number, open = false) {
  const th = thetaOf(u);
  const c = Math.cos(th), s = Math.sin(th);
  const ce = squash(c), se = squash(s);
  const bulge = Math.sin(Math.PI * Math.min(1, v / 0.84));
  let a = A * (0.93 + 0.1 * bulge);
  let b = B * (0.8 + 0.3 * bulge);
  if (v < 0.08) {
    // the bottom rounds under, where the beans sit
    const k = Math.sqrt(1 - (1 - v / 0.08) ** 2);
    a *= 0.6 + 0.4 * k;
    b *= 0.45 + 0.55 * k;
  }
  if (open) {
    const t = smooth(0.8, 1, v);
    a *= 1 - 0.03 * t;
    b *= 1 - 0.05 * t;
    return { x: a * ce, y: v * H * OPEN_H, z: b * se, a, b, th, top: t * 0.6 };
  }
  // towards the top the cloth is drawn together to the sewn seam; the corners stick out as ears
  const top = smooth(0.76, 1, v);
  b *= Math.cos((top * Math.PI) / 2);
  a *= 1 + 0.08 * top * top;
  const ear = Math.abs(ce) ** 4;
  const y = v * H + top * top * (0.035 * ear - 0.08 * (1 - ear));
  return { x: a * ce, y, z: b * se, a, b, th, top };
}

function sackGeometry(open: boolean): THREE.BufferGeometry {
  const pos = new Float32Array((SU + 1) * (SV + 1) * 3);
  const uv = new Float32Array((SU + 1) * (SV + 1) * 2);
  for (let j = 0; j <= SV; j++) {
    const v = j / SV;
    for (let i = 0; i <= SU; i++) {
      const u = i / SU;
      const p = body(u % 1, v, open);
      // the outward direction of the cross-section, to push the cloth in and out along
      let nx = p.x / (p.a * p.a + 1e-4), nz = p.z / (p.b * p.b + 1e-4);
      const nl = Math.hypot(nx, nz) || 1;
      nx /= nl;
      nz /= nl;
      // sample the noise on a cylinder so it joins up at the back seam
      const cx = Math.cos(p.th), cz = Math.sin(p.th);
      let d = (fbm(cx * 1.5, cz * 1.5, v * 2.2, 3) - 0.5) * 0.03; // soft dents
      d += (noise3(cx * 16, cz * 16, v * 26) - 0.5) * 0.005 + (noise3(cx * 31, cz * 31, v * 52) - 0.5) * 0.0025; // beans under the cloth
      // creases: long diagonal folds, strongest where the cloth is gathered at the top and bottom
      const fold = ridge(cx * 2.4 + v * 2.6, cz * 2.4 - v * 1.4, v * 3.2) ** 7 + 0.6 * ridge(cx * 4.1 - v * 3, cz * 4.1 + v * 2, v * 5.5 + 7) ** 9;
      const where = 0.3 + 1.1 * p.top + 0.8 * Math.max(0, 1 - v / 0.14);
      d -= fold * 0.015 * where;
      if (!open) d *= 1 - 0.85 * smooth(0.95, 1, v); // keep the seam closed
      const k = (j * (SU + 1) + i) * 3;
      pos[k] = p.x + nx * d;
      pos[k + 1] = p.y + d * 0.3 * (fold - 0.5);
      pos[k + 2] = p.z + nz * d;
      uv[(j * (SU + 1) + i) * 2] = 1 - u;
      uv[(j * (SU + 1) + i) * 2 + 1] = v;
    }
  }
  const idx: number[] = [];
  for (let j = 0; j < SV; j++)
    for (let i = 0; i < SU; i++) {
      const a = j * (SU + 1) + i, b = a + 1, c = a + SU + 1, d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the first and last columns are the same place (the back seam): give them one normal
  const n = g.getAttribute('normal') as THREE.BufferAttribute;
  for (let j = 0; j <= SV; j++) {
    const a = j * (SU + 1), b = a + SU;
    const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b);
    const l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l);
    n.setXYZ(b, x / l, y / l, z / l);
  }
  return g;
}

/** the bottom: a slightly domed cap closing the ring the sack stands on */
function bottomGeometry(): THREE.BufferGeometry {
  const pos: number[] = [0, 0.012, 0];
  const uv: number[] = [0.5, 0.02];
  for (let i = 0; i <= SU; i++) {
    const p = body((i / SU) % 1, 0);
    pos.push(p.x, p.y, p.z);
    uv.push(1 - i / SU, 0.002);
  }
  const idx: number[] = [];
  for (let i = 1; i <= SU; i++) idx.push(0, i + 1, i);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** the outward direction of the cross-section at (u, v) */
function outward(p: ReturnType<typeof body>) {
  const nx = p.x / (p.a * p.a + 1e-4), nz = p.z / (p.b * p.b + 1e-4);
  const l = Math.hypot(nx, nz) || 1;
  return [nx / l, nz / l];
}

/** an opened sack's top: the cloth rolled into a thick cuff round the rim, with a flap of it
    folded down over the outside to a wavy hem */
function cuffGeometries(): THREE.BufferGeometry[] {
  const top = H * OPEN_H;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 180; i++) {
    const p = body(i / 180, 1, true);
    const [nx, nz] = outward(p);
    pts.push(new THREE.Vector3(p.x + nx * 0.03, top + 0.01, p.z + nz * 0.03));
  }
  const roll = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 360, 0.042, 14, true);
  // a lumpy roll, not a perfect tube
  const rp = roll.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i);
    const k = 1 + (noise3(x * 9, y * 9, z * 9) - 0.5) * 0.35;
    const cx = x, cz = z, len = Math.hypot(cx, cz) || 1;
    rp.setXYZ(i, x + (cx / len) * 0.01 * (k - 1) * 4, top + 0.01 + (y - top - 0.01) * k, z + (cz / len) * 0.01 * (k - 1) * 4);
  }
  roll.computeVertexNormals();

  const FV = 26, drop = 0.17; // the flap hangs this far down the sack
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= FV; j++) {
    const f = j / FV; // 0 = hem, 1 = up at the roll
    for (let i = 0; i <= SU; i++) {
      const u = i / SU;
      const p = body(u % 1, 1 - (drop / (H * OPEN_H)) * (1 - f), true);
      const [nx, nz] = outward(p);
      const cx = Math.cos(p.th), cz = Math.sin(p.th);
      const fold = ridge(cx * 3.1 + f, cz * 3.1, f * 2 + 3) ** 6;
      const off = 0.02 + 0.025 * f + 0.012 * fold;
      const hem = j === 0 ? (noise3(cx * 5, cz * 5, 1) - 0.5) * 0.05 : 0;
      pos.push(p.x + nx * off, p.y + hem * (1 - f), p.z + nz * off);
      uv.push(1 - u, 0.04 + f * 0.12);
    }
  }
  for (let j = 0; j < FV; j++)
    for (let i = 0; i < SU; i++) {
      const a = j * (SU + 1) + i, b = a + 1, c = a + SU + 1, d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  const flap = new THREE.BufferGeometry();
  flap.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  flap.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  flap.setIndex(idx);
  flap.computeVertexNormals();
  return [roll, flap];
}

/** the beans in an opened sack: a full, lumpy mound of green coffee rising above the rolled rim,
    each bean its own little shape */
function beanHeap(): { floor: THREE.BufferGeometry; bean: THREE.BufferGeometry; matrices: THREE.Matrix4[]; colors: THREE.Color[] } {
  const top = H * OPEN_H;
  const rim = body(0.5, 1, true);
  const ra = rim.a * 0.93, rb = rim.b * 0.9;
  const heapY = (r: number, x: number, z: number) => top - 0.02 + 0.12 * (1 - r * r) ** 1.2 + (noise3(x * 6, z * 6, 2) - 0.5) * 0.03 * (1 - r * r);
  // the heap under the beans, so no gaps show through
  const NR = 20, NU = 120, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NR; j++) {
    const r = j / NR;
    for (let i = 0; i <= NU; i++) {
      const th = thetaOf(i / NU);
      const x = ra * r * squash(Math.cos(th)), z = rb * r * squash(Math.sin(th));
      pos.push(x, heapY(r, x, z) - 0.008, z);
    }
  }
  for (let j = 0; j < NR; j++)
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
      idx.push(a, d, b, a, c, d);
    }
  const floor = new THREE.BufferGeometry();
  floor.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  floor.setIndex(idx);
  floor.computeVertexNormals();
  // the beans: a squashed sphere each, lying mostly flat, a little bigger than life so they read;
  // two or three deep, so the floor under them only shows as shadow
  const bean = new THREE.SphereGeometry(1, 10, 7);
  const r = rand(23), matrices: THREE.Matrix4[] = [], colors: THREE.Color[] = [];
  const tints = ['#8f9470', '#7f8a62', '#a19f7d', '#748058', '#999a74', '#a8a283'].map((c) => new THREE.Color(c));
  const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(0.019, 0.0092, 0.0134), at = new THREE.Vector3();
  for (let k = 0; k < 2200; k++) {
    const rr = Math.sqrt(r()) * 0.98, th = thetaOf(r());
    const x = ra * rr * squash(Math.cos(th)), z = rb * rr * squash(Math.sin(th));
    at.set(x, heapY(rr, x, z) + (r() - 0.3) * 0.008, z);
    e.set((r() - 0.5) * 0.9, r() * Math.PI * 2, (r() - 0.5) * 0.9);
    q.setFromEuler(e);
    matrices.push(new THREE.Matrix4().compose(at, q, sc));
    colors.push(tints[Math.floor(r() * tints.length)].clone().multiplyScalar(0.62 + r() * 0.14)); // the sky light is strong on the top of the heap
  }
  return { floor, bean, matrices, colors };
}

/* ---------- the cloth: colour, print and weave ---------- */

/** the perimeter half way up, so the print can be drawn without being stretched round the sack */
function perimeter(): number {
  let len = 0, prev = body(0, 0.5);
  for (let i = 1; i <= 400; i++) {
    const p = body((i / 400) % 1, 0.5);
    len += Math.hypot(p.x - prev.x, p.z - prev.z);
    prev = p;
  }
  return len;
}

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
    return s / 4294967296;
  };
}

/** clean natural jute: a pale tan, faint blotches and loose fibres, the sewn top and side seams */
function juteBase(): HTMLCanvasElement {
  const W = 2048, Hh = 1024;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = Hh;
  const g = cv.getContext('2d')!;
  const r = rand(7);
  g.fillStyle = '#cbb083';
  g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 120; i++) {
    const x = r() * W, y = r() * Hh, rad = 60 + r() * 240;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    grd.addColorStop(0, r() > 0.5 ? 'rgba(226,200,150,.14)' : 'rgba(140,108,66,.1)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 4500; i++) {
    const x = r() * W, y = r() * Hh, len = 4 + r() * 18, horiz = r() > 0.5;
    g.strokeStyle = r() > 0.5 ? `rgba(230,208,166,${0.05 + r() * 0.1})` : `rgba(110,82,46,${0.05 + r() * 0.12})`;
    g.lineWidth = 0.6 + r();
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (horiz ? len : (r() - 0.5) * 3), y + (horiz ? (r() - 0.5) * 3 : len));
    g.stroke();
  }
  // the sewn top: a darker hem and a line of stitches; the side seams down the ears
  g.fillStyle = 'rgba(90,66,36,.18)';
  g.fillRect(0, 0, W, 30);
  g.strokeStyle = 'rgba(70,50,28,.6)';
  g.lineWidth = 4;
  g.setLineDash([16, 12]);
  g.beginPath();
  g.moveTo(0, 20);
  g.lineTo(W, 20);
  g.stroke();
  g.lineWidth = 3;
  for (const x of [W * 0.25, W * 0.75]) {
    g.beginPath();
    g.moveTo(x, 28);
    g.lineTo(x, Hh);
    g.stroke();
  }
  g.setLineDash([]);
  return cv;
}

// the brand colours as printed on jute (a light surface, so the logo's light-background version):
// the bean's plain half and the wordmark in brand green, the F-cut half in brand brown
const GREEN = '#0c4a27', BROWN = '#7b4a2a', CREAM = '#f6f0e4';

/** the Furtu lockup (bean beside the word, as in Logo.tsx, viewBox -86 -1.5 267 62), `w` wide, centred on (0, y) */
function lockup(p: CanvasRenderingContext2D, y: number, w: number) {
  const s = w / 267;
  p.save();
  p.translate(0, y);
  p.scale(s, s);
  p.translate(-(267 / 2) + 86, -31 + 1.5);
  p.save();
  p.translate(-60, 29.5);
  p.scale(0.8, 0.8);
  p.fillStyle = GREEN;
  p.fill(new Path2D(BEAN_LEFT));
  p.fillStyle = BROWN;
  p.fill(new Path2D(BEAN_RIGHT));
  p.restore();
  p.strokeStyle = GREEN;
  p.lineWidth = 10;
  p.lineCap = 'butt';
  p.lineJoin = 'miter';
  p.stroke(new Path2D(WORD));
  p.restore();
}

/** the sack's print, laid out top to bottom in texture pixels (y = 0 is the sewn top). The print
    is the brand's: the lockup, a woven dark green band reading ETHIOPIA edged with a tibeb-style
    row of brown and cream diamonds (the woven borders of Ethiopian cloth), a label for the origin
    that changes as you scroll through the origins, and the coffee trade name in a smaller line at
    the foot. Few words, set large, so it reads at the size it is shown. */
function printedCloth(base: HTMLCanvasElement, origin: string, originLabel: string, height = H, trade = ''): HTMLCanvasElement {
  const W = base.width, Hh = base.height;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = Hh;
  const g = cv.getContext('2d')!;
  g.drawImage(base, 0, 0);
  const ink = document.createElement('canvas');
  ink.width = W;
  ink.height = Hh;
  const p = ink.getContext('2d')!;

  // the band runs all the way round the sack
  const diamonds = (yc: number) => {
    const n = 86, step = W / n;
    for (let k = 0; k < n; k++) {
      const x = k * step + step / 2;
      p.fillStyle = k % 2 ? BROWN : CREAM;
      p.beginPath();
      p.moveTo(x, yc - 8);
      p.lineTo(x + 9, yc);
      p.lineTo(x, yc + 8);
      p.lineTo(x - 9, yc);
      p.closePath();
      p.fill();
    }
  };
  diamonds(424);
  p.fillStyle = GREEN;
  p.fillRect(0, 440, W, 86);
  diamonds(542);

  const sx = W / perimeter() / (Hh / height); // horizontal texture pixels per vertical one
  const text = (t: string, y: number, size: number, spacing: number, color: string, maxW = 1e9) => {
    p.font = `bold ${size}px Arial, sans-serif`;
    p.letterSpacing = `${spacing}px`;
    let w = p.measureText(t).width;
    if (w > maxW) {
      size = Math.floor((size * maxW) / w);
      p.font = `bold ${size}px Arial, sans-serif`;
      w = p.measureText(t).width;
    }
    p.fillStyle = color;
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    // canvas letter-spacing adds space after the last letter too: shift back by half of it
    p.fillText(t, spacing / 2, y);
  };
  const at = (cx: number, draw: () => void) => {
    p.save();
    p.translate(cx, 0);
    p.scale(sx, 1);
    draw();
    p.restore();
  };
  // front (u = 0.5)
  at(W / 2, () => {
    lockup(p, 330, 470);
    text('ETHIOPIA', 485, 54, 20, CREAM);
    if (origin) {
      text((originLabel || 'Origin').toUpperCase(), 604, 28, 9, '#6b3f22'); // a deeper brown, to read on jute
      text(origin.toUpperCase(), 668, 92, 6, GREEN, 520);
      p.fillStyle = GREEN;
      p.fillRect(-170, 726, 340, 4);
    }
    text('GREEN COFFEE  ·  NET 60 KG', origin ? 770 : 640, 28, 6, GREEN);
    // the trade name the coffee is sold under: smaller than the lockup, in brown
    if (trade) text(trade.toUpperCase(), origin ? 814 : 684, 21, 8, '#6b3f22', 520);
  });
  // back (u = 0 and 1 are the same place, so draw it at both edges)
  for (const cx of [0, W])
    at(cx, () => {
      lockup(p, 330, 470);
      text('ETHIOPIA', 485, 54, 20, CREAM);
    });

  // a little wear, so it reads as ink on cloth without losing any letters
  const r = rand(origin.length * 31 + 5);
  p.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 16000; i++) {
    p.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.35})`;
    p.fillRect(r() * W, 260 + r() * 580, 1 + r() * 2, 1 + r() * 2);
  }
  g.globalAlpha = 0.95;
  g.drawImage(ink, 0, 0);
  g.globalAlpha = 1;
  return cv;
}

/** a plain-weave tile (threads over and under) as a normal map; jute threads are uneven, so each
    thread gets its own thickness and wanders a little */
function weaveNormals(): THREE.DataTexture {
  const S = 256, N = 8, pitch = S / N;
  const r = rand(11);
  const thick = Array.from({ length: N * 2 }, () => 0.34 + r() * 0.16);
  const h = new Float32Array(S * S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const wx = x + (noise3(0.5, y / 21, 3) - 0.5) * 5, wy = y + (noise3(x / 23, 0.5, 9) - 0.5) * 5;
      const cx = ((wx / pitch) % N + N) % N, cy = ((wy / pitch) % N + N) % N;
      const i = Math.floor(cx), j = Math.floor(cy);
      const fx = cx - i - 0.5, fy = cy - j - 0.5;
      const over = (i + j) % 2 === 0 ? 1 : -1;
      const warp = Math.max(0, 1 - (fx / thick[i]) ** 2) * (0.55 + 0.45 * over * Math.cos(Math.PI * fy));
      const weft = Math.max(0, 1 - (fy / thick[N + j]) ** 2) * (0.55 - 0.45 * over * Math.cos(Math.PI * fx));
      h[y * S + x] = Math.max(warp, weft) + (noise3(x / 3, y / 3, 1) - 0.5) * 0.25;
    }
  const data = new Uint8Array(S * S * 4);
  const at = (x: number, y: number) => h[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * 1.6, dy = (at(x, y + 1) - at(x, y - 1)) * 1.6;
      const l = Math.hypot(dx, dy, 1);
      const k = (y * S + x) * 4;
      data[k] = ((-dx / l) * 0.5 + 0.5) * 255;
      data[k + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      data[k + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      data[k + 3] = 255;
    }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(34, 19);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/* ---------- the scene ---------- */

export type SackOptions = {
  /** 'story': sewn shut, swaying with the coffee story's scroll, printed with each origin in turn.
      'hero': opened, beans showing, swaying by itself; scrolling down the page lifts the camera to
      look into it. */
  variant: 'story' | 'hero';
  origins?: string[];
  originLabel?: string;
  /** the coffee trade name, printed small under the net weight on the front */
  trade?: string;
};

/** builds the sack in `el` and returns a function that takes it all down again */
export function mountSack(el: HTMLElement, opts: SackOptions): () => void {
  const hero = opts.variant === 'hero';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'sack__canvas';
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    throw new Error('no webgl');
  }
  // phones: a little under their full pixel density, which they cannot tell apart at this size
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = hero ? 1.2 : 1.12;
  el.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
  const look = new THREE.Vector3(0, hero ? 0.52 : 0.8, 0);
  // the hero can be pinned (see .hero-pin in site.css): it then holds still while the page scrolls
  // on, and that scroll brings the camera in close to the sack
  const pin = hero ? el.closest<HTMLElement>('.hero-pin') : null;
  const heroBox = hero ? el.closest<HTMLElement>('.hero') : null;
  let pinned = false;
  // how the pinned hero frames the sack, set in site.css: 'side' (the right half, large screens)
  // or 'center' (phones and tablets: small above the headline, then large in the middle)
  let framing: 'side' | 'center' = 'side';
  const view = { w: 1, h: 1 };
  /** how far the camera has come in, 0 to 1, over the first fifth of the pinned scroll */
  const zoomAt = (p: number) => {
    const z = Math.min(1, p / 0.2);
    return pinned ? z * z * (3 - 2 * z) : 0;
  };
  /** the camera: fixed for the story; in the hero it rises to look into the sack as the page
      scrolls, or, when pinned, comes down and in until the print fills the right of the screen */
  const place = (p: number) => {
    if (hero && pinned && framing === 'center') {
      const z = zoomAt(p), d = 11 - 4.9 * z, up = ((30 - 10 * z) * Math.PI) / 180;
      look.y = 0.56 + 0.06 * z;
      camera.position.set(0, look.y + d * Math.sin(up), d * Math.cos(up));
      // the sack's middle: a fifth of the way down at rest, just past half way once close
      const cy = 0.22 + 0.31 * z;
      camera.setViewOffset(view.w, view.h, 0, (0.5 - cy) * view.h, view.w, view.h);
    } else if (hero && pinned) {
      const z = zoomAt(p), d = 5.7 - 2.4 * z, up = ((33 - 12 * z) * Math.PI) / 180;
      look.y = 0.52 + 0.12 * z;
      camera.position.set(0, look.y + d * Math.sin(up), d * Math.cos(up));
      // at rest the sack stands further right, clear of the headline; it moves to the middle of
      // its half as the camera comes in
      camera.setViewOffset(view.w, view.h, -(1 - z) * 0.15 * view.w, 0, view.w, view.h);
    } else if (hero) {
      camera.clearViewOffset();
      look.y = 0.52;
      camera.position.set(0, 2.8 + p * 1.1, 3.45 - p * 0.9);
    } else camera.position.set(0, 1.4, 4.7);
    camera.lookAt(look);
  };

  scene.add(new THREE.HemisphereLight(0xfffaf2, 0x8a7458, 1.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-2.2, 3.2, 3);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfdcff, 1.1);
  rim.position.set(2.6, 1.6, -2.4);
  scene.add(rim);
  const pool = new THREE.PointLight(0xc8935f, hero ? 0.45 : 0.8, 2.4, 1.6); // a hint of the warm brown pool on the floor
  pool.position.set(0, 0.05, 0.9);
  scene.add(pool);

  const base = juteBase();
  const names = !hero && opts.origins?.length ? opts.origins : [''];
  const height = hero ? H * OPEN_H : H;
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const maps: (THREE.CanvasTexture | undefined)[] = [];
  const mapFor = (i: number) => {
    if (!maps[i]) {
      const t = new THREE.CanvasTexture(printedCloth(base, names[i], opts.originLabel ?? '', height, opts.trade ?? ''));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = anisotropy;
      maps[i] = t;
    }
    return maps[i]!;
  };
  const normalMap = weaveNormals();
  normalMap.anisotropy = anisotropy;
  const cloth = (map: THREE.Texture) =>
    new THREE.MeshStandardMaterial({ map, normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughness: 0.97, metalness: 0, side: THREE.DoubleSide });
  const material = cloth(mapFor(0));
  const geometries = [sackGeometry(hero), bottomGeometry()];
  const materials: THREE.Material[] = [material];
  const textures: THREE.Texture[] = [normalMap];
  const sack = new THREE.Group();
  for (const g of geometries) sack.add(new THREE.Mesh(g, material));
  if (hero) {
    // the rolled top in plain jute, and the beans
    const plain = new THREE.CanvasTexture(base);
    plain.colorSpace = THREE.SRGBColorSpace;
    plain.anisotropy = anisotropy;
    textures.push(plain);
    const jute = cloth(plain);
    materials.push(jute);
    for (const g of cuffGeometries()) {
      geometries.push(g);
      sack.add(new THREE.Mesh(g, jute));
    }
    const heap = beanHeap();
    geometries.push(heap.floor, heap.bean);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x3f4430, roughness: 0.95 });
    const beanMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 });
    materials.push(floorMat, beanMat);
    sack.add(new THREE.Mesh(heap.floor, floorMat));
    const beans = new THREE.InstancedMesh(heap.bean, beanMat, heap.matrices.length);
    heap.matrices.forEach((m, k) => {
      beans.setMatrixAt(k, m);
      beans.setColorAt(k, heap.colors[k]);
    });
    sack.add(beans);
  }
  scene.add(sack);

  // turning. Story: the scroll sways it from side to side, one sway per origin. Hero: it sways
  // slowly by itself. Either way a drag spins it, and once let go it drifts back.
  const story = el.closest<HTMLElement>('.story');
  const steps = Math.max(1, Number(story ? getComputedStyle(story).getPropertyValue('--n') : 1) || 1);
  const progress = () => {
    if (hero) {
      const run = pin && heroBox ? pin.offsetHeight - heroBox.offsetHeight : 0;
      pinned = run > 20;
      if (pinned) return Math.min(1, Math.max(0, -pin!.getBoundingClientRect().top / run));
      return Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
    }
    if (!story) return 0;
    const r = story.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
  };
  const stepAt = (p: number) => Math.min(names.length - 1, Math.floor(p * steps));
  const scrollYaw = (p: number) => {
    const x = p * steps, i = Math.min(steps - 1, Math.floor(x)), t = x - i;
    const from = i % 2 ? 0.55 : -0.55;
    return from + (-2 * from) * (t * t * (3 - 2 * t));
  };
  const t0 = performance.now();
  // in the hero the idle sway dies away as the camera comes in, and the scroll turns it a little
  const heroYaw = (p: number, now: number) =>
    -0.3 + (pinned ? 0.6 * p : 0) + (still ? 0 : 0.38 * (1 - zoomAt(p)) * Math.sin((now - t0) / 2600));
  const baseYaw = (p: number, now: number) => (hero ? heroYaw(p, now) : scrollYaw(p));

  let spin = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, idleSince = 0;
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const down = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastT = performance.now();
    vel = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-dragging');
    wake();
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX;
    spin += dx * 0.012;
    vel = (dx * 0.012) / Math.max(1, now - lastT);
    lastX = e.clientX;
    lastT = now;
    wake();
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    idleSince = performance.now();
    canvas.classList.remove('is-dragging');
    wake();
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  let raf = 0, visible = false, lastKey = '', prev = performance.now();
  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(64, now - prev);
    prev = now;
    if (!dragging && Math.abs(vel) > 1e-5) {
      // carry on spinning after a flick, slowing down
      spin += vel * dt;
      vel *= Math.pow(0.0025, dt / 1000);
      idleSince = now;
    } else if (!dragging && spin !== 0 && now - idleSince > 1200) {
      spin = wrap(spin);
      spin *= Math.pow(0.04, dt / 1000);
      if (Math.abs(spin) < 1e-3) spin = 0;
    }
    const p = progress();
    const want = mapFor(stepAt(p));
    if (material.map !== want) {
      material.map = want;
      lastKey = '';
    }
    const yaw = baseYaw(p, now) + spin;
    const key = `${yaw.toFixed(4)} ${hero ? p.toFixed(4) : ''}`;
    if (key !== lastKey) {
      sack.rotation.y = yaw;
      place(p);
      renderer.render(scene, camera);
      lastKey = key;
    }
    if (visible && ((hero && !still) || dragging || Math.abs(vel) > 1e-5 || spin !== 0)) wake();
  };
  const wake = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };
  const onScroll = () => wake();
  window.addEventListener('scroll', onScroll, { passive: true });

  const size = () => {
    framing = getComputedStyle(el).getPropertyValue('--frame').trim() === 'center' ? 'center' : 'side';
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    view.w = w;
    view.h = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    lastKey = '';
    wake();
  };
  const ro = new ResizeObserver(size);
  ro.observe(el);
  const io = new IntersectionObserver((es) => {
    visible = es.some((e) => e.isIntersecting);
    wake();
  });
  io.observe(el);
  visible = true;
  size();
  place(progress());
  sack.rotation.y = baseYaw(progress(), performance.now());
  renderer.render(scene, camera);
  // print the other origins' sacks while nothing else is happening, so the first swap does not stall
  const pre = window.setTimeout(() => names.forEach((_, i) => renderer.initTexture(mapFor(i))), 400);

  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(pre);
    window.removeEventListener('scroll', onScroll);
    ro.disconnect();
    io.disconnect();
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of maps) t?.dispose();
    for (const t of textures) t.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
