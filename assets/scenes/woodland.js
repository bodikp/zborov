import * as T from 'three';
import { random } from '../vegetation/geometry.js';
import { Strips, point, tint } from '../ground/geometry.js';

const tau = Math.PI * 2;
// One fixed three-dimensional silhouette for each stand. Branches carry fans
// of small facets. Gaps between the fans allow backlight through the treetops.
function silhouette(rng, shape, cpu) {
  const g = new Strips();
  const bark = tint(0x473d2d),
    conifer = shape === 2;
  const green = tint([0x4a5d2b, 0x394f26, 0x304838, 0x6b762f, 0x4a6132][shape]);
  const tip = point(rng(-0.7, 0.7), 10, rng(-0.45, 0.45));
  const radius = [3.4, 2.75, 1.88, 4.6, 3.1][shape];
  const origin = point(0, -0.32, 0);
  const count = cpu ? 18 : conifer ? 67 : 42;
  g.stem(origin, tip, 0.27, bark, 0, 0.06);
  for (let k = 0; k < count; k++) {
    const t = (k + 0.7) / count,
      a = tau * k * 0.3819 + rng(-0.26, 0.26);
    const y = conifer ? 0.12 + 0.88 * t : 0.21 + 0.77 * t;
    const p = origin.clone().lerp(tip, y);
    const r = radius * rng(0.64, 1.19) * (conifer ? 1.2 - t : Math.sqrt(1 - (t - 0.28) ** 2));
    const end = p.clone().add(point(Math.cos(a) * r, conifer ? -0.49 : 1.15 - t, Math.sin(a) * r));
    const elbow = p.clone().lerp(end, 0.56);
    elbow.y -= 0.49;
    g.stem(p, elbow, 0.086, bark, 0);
    g.stem(elbow, end, 0.052, bark, 0);
    const bunches = cpu ? 2 : conifer ? 4 : 7;
    for (let j = 0; j < bunches; j++) {
      const e = elbow.clone().lerp(end, rng(-0.31, 1.1));
      const extent = conifer ? 0.56 : 0.94;
      const c = e
        .clone()
        .add(
          point(rng(-0.85, 0.85) * extent, rng(-0.39, 0.92) * extent, rng(-0.85, 0.85) * extent),
        );
      if (!cpu) g.stem(e, c, 0.024, bark, 0);
      const tone = tint(green, (0.54 + 0.72 * t) * rng(0.58, 1.25));
      const sprays = cpu ? 5 : 11;
      for (let s = 0; s < sprays; s++) {
        const u = (s / sprays) * tau + 0.23 * j,
          w = extent * rng(0.43, 1.01) * (cpu ? 1.48 : 1);
        const q = c.clone().add(point(w * Math.cos(u), w * rng(-0.71, 1.31), w * Math.sin(u)));
        g.leaf(c, q, w * rng(0.21, 0.52), tint(tone, rng(0.76, 1.37)), 0, rng(-1.5, 1.5));
      }
    }
  }
  return g.geometry();
}

export function shelterbelt(root, layout, cpu) {
  const rng = random(3764),
    small = layout.definition.id === 'garden';
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const forests = Array.from({ length: 5 }, (_, i) => ({
    geo: silhouette(rng, i, cpu),
    trees: [],
  }));
  const inner = small ? 32 : 63;
  const n = cpu ? 142 : 352;
  for (let j = 0; j < n; j++) {
    const a = j * 2.39996;
    const wave = Math.sin(a * 5 + 0.28) + 0.42 * Math.sin(a * 13);
    // A meadow opens beyond the far gate. Adjacent patches of tall trees
    // share growing conditions but vary in age, breadth and angle.
    const clearing = Math.exp(-((Math.cos(a) + 1) ** 2) * 57);
    const d = inner + rng(0, 58) + 9 * wave + clearing * 37;
    const x = Math.sin(a) * d,
      z = Math.cos(a) * d;
    const y = layout.elevation(x, z);
    const h = rng(0.64, 1.39) * (0.96 + 0.28 * wave + (0.29 * (d - inner)) / 58);
    const w = rng(0.74, 1.17) * h;
    const rot = new T.Quaternion().setFromEuler(new T.Euler(0, rng(0, tau), rng(-0.081, 0.081)));
    const stand = rng() < 0.62 && Math.sin(a * 9) > 0 ? 2 : Math.floor(rng(0, 5));
    forests[stand].trees.push([
      new T.Matrix4().compose(point(x, y, z), rot, point(w, h, w)),
      tint(0xffffff, rng(0.72, 1.18)),
    ]);
  }
  for (const { geo, trees } of forests) {
    const o = new T.InstancedMesh(geo, mat, trees.length);
    o.name = 'Distant woodland';
    trees.forEach(([m, c], i) => {
      o.setMatrixAt(i, m);
      o.setColorAt(i, c);
    });
    root.add(o);
  }
}
