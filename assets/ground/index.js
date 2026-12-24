import * as T from 'three';
import { byCover, clamp, grasses, random, tau } from './catalog.js';
import { point, Strips, tint, windSurface } from './geometry.js';
import { accent, blade, culm } from './plants.js';
export { grasses, covers } from './catalog.js';
export { createField } from './field.js';

const elevation = (x, z) =>
  0.009 * Math.sin(x * 12) * Math.cos(z * 6) + 0.005 * Math.sin(17 * z - 6 * x);

function soil(radius, moisture, id, rand) {
  const g = new Strips();
  const rings = 34,
    slices = 120;
  const brown = tint(0x947048).lerp(tint(0x35281b), moisture);
  const green = tint(0x726f2e).lerp(tint(0x273f15), moisture);
  const sod = id === 'lawn' || id === 'bluegrass' || id === 'fescue';
  g.vertex(point(0, 0, 0), brown);
  for (let ring = 1; ring <= rings + 2; ring++) {
    for (let j = 0; j < slices; j++) {
      const a = (j * tau) / slices;
      const t = Math.min(1, ring / rings);
      const r =
        radius *
        t *
        (1 + 0.021 * Math.sin(a * 5) + 0.016 * Math.cos(a * 11)) *
        (ring > rings ? 0.93 : 1);
      const x = r * Math.sin(a),
        z = r * Math.cos(a);
      const y = elevation(x, z) - Math.max(0, ring - rings) * 0.033;
      const moss = clamp(
        (0.38 + 0.22 * Math.sin(x * 13 + z * 7) + 0.23 * rand()) * (id === 'forest' ? 0.68 : 1) +
          (sod ? 0.42 : 0),
      );
      const tone = ring > rings ? tint(brown, 0.49) : brown.clone().lerp(green, moss);
      const i = g.vertex(point(x, y, z), tone.multiplyScalar(0.6 + rand() * 0.65));
      const next = j === slices - 1 ? i - slices + 1 : i + 1;
      if (ring === 1) g.face(0, i, next);
      else {
        g.face(i - slices, i, next);
        g.face(i - slices, next, next - slices);
      }
    }
  }
  const bottom = g.vertex(point(0, -0.071, 0), tint(brown, 0.38));
  for (let j = 0; j < slices; j++)
    g.face(bottom, bottom - slices + ((j + 1) % slices), bottom - slices + j);
  const mesh = new T.Mesh(
    g.geometry(),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  );
  mesh.name = 'Turf and soil';
  mesh.receiveShadow = true;
  return mesh;
}

export function buildPatch(id, { seed = 17, density = 1, moisture = 0.5, cut = 1 } = {}) {
  const species = grasses.find((s) => s.id === id),
    cover = byCover.get(id);
  if (!species && !cover) throw new RangeError('Unknown ground asset ' + id);
  moisture = clamp(moisture);
  density = clamp(density, 2);
  cut = clamp(cut, 2);
  const forest = id === 'forest';
  const radius = cover ? 0.91 : 0.68;
  const root = new T.Group();
  root.name = (cover || species).en;
  const rand = random(seed);
  root.add(soil(radius, moisture, id, rand));
  const g = new Strips(),
    wind = windSurface();
  const mown = id === 'lawn' || cut < 0.62;
  const size = (cover || species).height;
  const perM2 = forest
    ? 79
    : mown
      ? 631
      : cover
        ? Math.min(281, 76 / size + 28)
        : Math.min(484, 100 / size + 32);
  const total = cut === 0 ? 0 : Math.round(Math.PI * radius ** 2 * density * perM2);
  let count = 0,
    focus = point(0, 0, 0),
    best = -Infinity;
  function position() {
    const a = rand() * tau,
      r = radius * 0.958 * Math.sqrt(rand());
    const x = r * Math.cos(a),
      z = r * Math.sin(a);
    return point(x, elevation(x, z), z);
  }
  for (let i = 0; i < total; i++) {
    const p = position();
    const s = species || grasses[cover.mix[Math.floor(rand() * cover.mix.length)]];
    const wet = clamp(moisture + 0.12 * Math.cos(7 * p.x + 9 * p.z));
    const vigour = (0.68 + rand() * 0.41) * (0.81 + 0.31 * wet);
    const H = Math.min(s.height * 1.13, size) * cut * vigour;
    const heading = rand() * tau;
    const flowering =
      !mown && !forest && (i === 0 || rand() < (id === 'yard' ? 0.06 : species ? 0.18 : 0.19));
    const shoots = 5 + Math.floor(rand() * 6);
    for (let j = 0; j < shoots; j++) {
      const angle = heading + j * 2.4 + rand() * 0.43;
      const age = j / shoots;
      const base = p.clone();
      base.x += Math.sin(angle) * age * 0.015;
      base.z += Math.cos(angle) * age * 0.015;
      base.y = elevation(base.x, base.z) - 0.002;
      const length = H * (mown ? 1.09 : 0.38 + rand() * 0.44);
      const tip = blade(g, rand, base, s, length, angle, wet, mown, age);
      count++;
      const score = tip.y + tip.z * 0.55 - Math.abs(tip.x);
      if (score > best) {
        focus = tip;
        best = score;
      }
    }
    if (flowering) {
      const tip = culm(g, rand, p, s, H, heading, wet);
      count += 2;
      const score = tip.y + tip.z * 0.63 - Math.abs(tip.x);
      if (score > best) {
        best = score;
        focus = tip;
      }
    }
  }
  if (cover) {
    const n = Math.round((forest ? 221 : id === 'lawn' ? 21 : 86) * density);
    for (let j = 0; j < n; j++) {
      const kind = cover.extras[Math.floor(rand() * cover.extras.length)];
      if (mown && kind !== 'clover') continue;
      if (cut > 0) accent(g, rand, position(), kind, size * cut * (0.41 + 0.43 * rand()));
    }
  }
  if (g.xyz.length) {
    const blades = new T.Mesh(g.geometry(), wind.material);
    blades.name = root.name + ' · foliage';
    blades.customDepthMaterial = wind.depth;
    blades.castShadow = true;
    blades.receiveShadow = true;
    root.add(blades);
  }
  const bounds = new T.Box3().setFromObject(root);
  return {
    root,
    height: bounds.max.y,
    bounds,
    count,
    focus,
    update: wind.update,
    dispose() {
      root.removeFromParent();
      for (const mesh of root.children) mesh.geometry.dispose();
      root.children[0].material.dispose();
      wind.dispose();
    },
  };
}
