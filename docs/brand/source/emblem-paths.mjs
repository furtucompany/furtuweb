// Turns the emblem construction in emblem.mjs into real compound paths (no masks, no strokes) and saves them to
// emblem-paths.json. Printers, design apps and PDF renderers all handle plain paths reliably; masks they do not.
// Needs paper.js once, outside the project:
//   npm i --prefix /tmp/furtu-geo paper@0.12.18 paperjs-offset@1.0.8
//   NODE_PATH=/tmp/furtu-geo/node_modules node docs/brand/source/emblem-paths.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TILT, BEAN, STEM, STEM_D, BAR, ORBITS, ORBIT_W, LATS, MERIDIAN, GLOBE_W, cutPolys } from './emblem.mjs';
const require = createRequire(import.meta.url);
const paper = require('paper');
const { PaperOffset } = require('paperjs-offset');
paper.setup(new paper.Size(400, 400));
const { Path } = paper;

const thick = (d, w) => PaperOffset.offsetStroke(new Path(d), w / 2, { cap: 'butt', join: 'miter' });
const tilted = (item) => { item.rotate(TILT, [0, 0]); return item; };
const beanAt = (grow = 0) => tilted(new Path.Ellipse({ center: [0, 0], radius: [BEAN.rx + grow, BEAN.ry + grow] }));

const build = ({ globe = false, orbits = false } = {}) => {
  const bean = beanAt();
  // cuts in the bean's frame
  let cuts = thick(STEM_D, STEM.w).unite(new Path.Rectangle({ from: [BAR.x1, BAR.y - BAR.w / 2], to: [BAR.x2, BAR.y + BAR.w / 2] }));
  if (globe) {
    for (const y of LATS) cuts = cuts.unite(new Path.Rectangle({ from: [-BEAN.rx - 4, y - GLOBE_W / 2], to: [BEAN.rx + 4, y + GLOBE_W / 2] }));
    cuts = cuts.unite(thick(`M0 ${-BEAN.ry - 1}A${MERIDIAN.rx} ${BEAN.ry + 1} 0 0 0 0 ${BEAN.ry + 1}`, GLOBE_W));
  }
  tilted(cuts);
  // orbit fronts are not tilted with the bean: they have their own angles
  if (orbits) for (const o of ORBITS) { const f = thick(`M${-o.rx} 0A${o.rx} ${o.ry} 0 0 0 ${o.rx} 0`, ORBIT_W); f.rotate(o.rot, [0, 0]); cuts = cuts.unite(f); }
  let shape = bean.subtract(cuts);
  // the key cuts' teeth, added back inside the bean
  for (const k of cutPolys()) { const t = tilted(new Path({ segments: k.pts, closed: true })); shape = shape.unite(t.intersect(bean)); }
  // the rings outside the bean, hidden just around it where they pass behind
  if (orbits) { const halo = beanAt(1.2);
    for (const o of ORBITS) { const ring = PaperOffset.offsetStroke(new Path.Ellipse({ center: [0, 0], radius: [o.rx, o.ry] }), ORBIT_W / 2, { join: 'round' });
      ring.rotate(o.rot, [0, 0]); shape = shape.unite(ring.subtract(halo)); } }
  const d = shape.pathData.replace(/-?\d+\.\d+/g, (n) => String(+(+n).toFixed(3)));
  const b = shape.bounds;
  return { d, bounds: [b.x, b.y, b.width, b.height].map((n) => +n.toFixed(2)) };
};

const out = { core: build(), A: build({ orbits: true }), B: build({ globe: true }) };
const file = fileURLToPath(new URL('./emblem-paths.json', import.meta.url));
writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
for (const [k, v] of Object.entries(out)) console.log(k, v.bounds, v.d.length, 'chars');
