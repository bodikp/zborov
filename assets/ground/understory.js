import * as T from 'three';
import { clamp, random, tau } from './catalog.js';
import { Strips, point, tint, windSurface } from './geometry.js';
import { accent } from './plants.js';
import { terrainProfile } from '../scenes/orchard-earth.js';
import { insideBed } from '../scenes/plots.js';
import { species } from '../vegetation/catalog.js';

const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const offset = (p, a, r, h) => point(p.x + r * Math.sin(a), p.y + h, p.z + r * Math.cos(a));

// Curved strap leaves rise together then bend independently towards their tips.
// Root darkening simulates the occlusion of many stems inside the tussock.
function tuft(g, rng, form, cpu) {
  const blades = cpu ? 8 : 7 + (form % 3);
  const dry = form === 3;
  const color = [0x869943, 0x648343, 0x9fa953, 0xc6a85e][form];
  for (let j = 0; j < blades; j++) {
    const angle = 2.4 * j + 0.4 * rng();
    const spread = (j + rng()) / blades;
    const height = (0.19 + 0.1 * rng()) * (1 - 0.35 * spread);
    const reach = 0.016 + (0.088 + 0.12 * rng()) * spread;
    const origin = offset(point(0, 0, 0), angle + 0.71, 0.045 * rng(), 0);
    const twist = (rng() - 0.5) * 1.4;
    const green = tint(rng() < 0.09 ? 0xc0a15c : color, 0.68 + 0.54 * rng());
    const width = (cpu ? 0.021 : 0.0052) * (0.78 + rng() * 0.75);
    const steps = cpu ? 1 : j === blades - 1 ? 3 : 2;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const radius = reach * (0.29 * t + 0.71 * t * t);
      const p = offset(
        origin,
        angle + twist * t * 0.28,
        radius,
        height * t * (1 + 1.09 * spread * (1 - t)),
      );
      const c = tint(green, 0.21 + 1.09 * Math.sqrt(t));
      if (k === steps) {
        c.lerp(tint(0xeed18d), dry ? 0.4 : 0.08);
        const i = g.vertex(p, c, p.y, 0.5);
        g.face(i - 2, i - 1, i);
        break;
      }
      const edge = angle + Math.PI / 2 + twist * t;
      const extent = width * (1 - 0.49 * t * t);
      const i = g.vertex(offset(p, edge, extent, 0), tint(c, 0.77), p.y, 0);
      g.vertex(offset(p, edge, -extent, 0), c, p.y, 1);
      if (k) g.join(i - 2, i);
    }
  }
  return blades;
}

// Two flowering grass silhouettes: loose, drooping panicles and compact spikes.
function seedHead(g, rng, loose) {
  const gold = tint(loose ? 0xd7c280 : 0xb9bb70);
  const hay = tint(0x969c4d);
  const p = point(0, 0, 0),
    knee = point(0.011, 0.24, 0.023),
    head = point(0.034, 0.47, 0.084);
  g.stem(p, knee, 0.0026, hay, 0);
  g.stem(knee, head, 0.0018, hay, 0, 0.8);
  g.leaf(p.clone().lerp(knee, 0.44), point(0.09, 0.21, -0.048), 0.005, hay, 0);
  g.leaf(knee, point(-0.074, 0.34, 0.101), 0.004, hay, 0);
  const tip = offset(head, 0.23, loose ? 0.096 : 0.036, loose ? 0.097 : 0.076);
  g.stem(head, tip, loose ? 0.0013 : 0.0049, gold, 0, 0.65);
  for (let j = 0; j < 9; j++) {
    const a = j * 2.4,
      t = j / 9;
    const base = head.clone().lerp(tip, t);
    const spike = offset(
      base,
      a,
      loose ? (0.051 + 0.026 * rng()) * (1 - t) : 0.006,
      0.01 + 0.017 * rng(),
    );
    if (loose) g.stem(base, spike, 0.0008, hay, 0);
    const end = offset(spike, a, 0.012, loose ? -0.018 : 0.009);
    g.leaf(
      loose ? spike : base,
      loose ? end : spike,
      0.0031,
      tint(gold, 0.72 + 0.46 * rng()),
      0,
      a,
    );
  }
  return 2;
}

// A flat corymb of small ivory flower heads on a common stem.
function yarrow(g, rng) {
  const p = point(0, 0, 0),
    apex = point(-0.048, 0.29, 0.034);
  const green = tint(0x7b944f);
  g.stem(p, apex, 0.0026, green, 0);
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4;
    const start = p.clone().lerp(apex, 0.12 + j * 0.125);
    g.leaf(start, offset(start, a, 0.056, 0.034), 0.007, green, 0);
    const cluster = offset(apex, a, 0.051 * Math.sqrt(j / 7), 0.067 - 0.001 * j);
    g.stem(apex, cluster, 0.0011, green, 0);
    for (let k = 0; k < 6; k++) {
      const tone = tint(k === 0 ? 0xd1ae55 : 0xf6edca, 0.78 + rng() * 0.22);
      g.leaf(
        cluster,
        offset(cluster, k * 2.4, 0.012 + rng() * 0.006, 0.003 + rng() * 0.009),
        0.0055,
        tone,
        0,
      );
    }
  }
  return 7;
}

const names = [
  'Meadow grass',
  'Fescue',
  'Cocksfoot',
  'Straw',
  'Panicles',
  'Spikes',
  'Daisies',
  'Clover',
  'Yarrow',
  'Short sward',
];
function shape(kind, cpu) {
  const g = new Strips(),
    rng = random(1723 + kind);
  let blades = 0;
  if (kind === 9) {
    // Short shoots fill the spaces between larger tufts. Keep the spread much
    // wider than a tuft so the boundaries of the planted groups disappear.
    blades = 42;
    for (let i = 0; i < blades; i++) {
      const p = point((rng() - 0.5) * 0.37, 0, (rng() - 0.5) * 0.37),
        a = rng() * tau;
      const length = 0.044 + rng() * 0.075;
      const w = 0.0035 + 0.005 * rng();
      const tone = tint(rng() < 0.19 ? 0xa9934e : 0x7e953d, 0.69 + 0.56 * rng());
      const j = g.vertex(offset(p, a, w, 0), tint(tone, 0.49), 0, 0);
      g.vertex(offset(p, a, -w, 0), tint(tone, 0.66), 0, 1);
      const q = offset(p, a + Math.PI / 2, length * (0.2 + 0.77 * rng()), length);
      g.vertex(q, tint(tone, 1.17), q.y, 0.5);
      g.face(j, j + 1, j + 2);
    }
  } else if (kind < 4) blades = tuft(g, rng, kind, cpu);
  else if (kind < 6) blades = seedHead(g, rng, kind === 4);
  else if (kind === 8) blades = yarrow(g, rng);
  else {
    accent(g, rng, point(0, 0, 0), kind === 6 ? 'daisy' : 'clover', 0.33);
    blades = kind === 6 ? 6 : 3;
  }
  return { geometry: g.geometry(), blades };
}

// The entire planting is resident. Density changes reveal a deterministic
// prefix of each batch, with no camera-driven edits to roots or silhouettes.
export function createUnderstory(layout, { cpu = false } = {}) {
  const {
    definition: { width, length, id },
    entries,
    route,
    halfRoad,
  } = layout;
  const root = new T.Group(),
    wind = windSurface();
  root.name = 'Grasses and flowers';
  const rng = random(9127 + entries.length),
    beds = names.map(() => []);
  const trees = entries.map((t) => {
    const form = species[t.kind].forms[t.form];
    const r = t.scale * form.radius;
    return { x: t.x, z: t.z, base: (t.scale * form.trunk * 1.32 + 0.11) ** 2, range: 1 / (r * r) };
  });
  const garden = id === 'garden',
    orchard = id === 'orchard';
  // More small plants beside the wheel tracks and larger meadow tufts farther out.
  // Both populations overlap. Their mix is a property of the ground, fixed in space.
  const broad = (width + 6) * (length + 8) * 10;
  const verge = (length + 8) * 520;
  const total = Math.floor((broad + verge) * (cpu ? 0.056 : 1));
  const low = random(7743), flowers = random(4423);
  for (let i = 0; i < total; i++) {
    const z = (rng() - 0.5) * (length + 8);
    const dx =
      rng() < broad / (broad + verge)
        ? (rng() - 0.5) * (width + 6)
        : (rng() + rng() + rng() - 1.5) * 7.4;
    const x = route(z) + dx,
      edge = Math.abs(dx) / halfRoad;
    if (garden && (Math.abs(x) > 9 || z < -9 || z > 9)) continue;
    if (layout.plot && garden && insideBed(x, z)) continue;
    if (
      layout.plot &&
      orchard &&
      Math.abs(x - route(-12.35) + 1.92) < 0.49 &&
      Math.abs(z + 12.35) < 0.49
    )
      continue;
    if (
      orchard &&
      ((x > 1.25 && x < 6.7 && z > -35.4 && z < -30.1) ||
        (x > 1.4 && x < 2.6 && z > 26 && z < 27.5))
    )
      continue;
    const { height, wear, mow, wet, rough } = terrainProfile(layout, x, z);
    if (wear > 0.56 || rng() < wear * 1.63) continue;
    let shade = 0,
      clearing = 1;
    for (const tree of trees) {
      const dist = (tree.x - x) ** 2 + (tree.z - z) ** 2;
      if (dist < tree.base) {
        clearing = 0;
        break;
      }
      clearing = Math.min(clearing, 0.3 + (dist - tree.base) * 1.8);
      shade = Math.max(shade, 1 - dist * tree.range);
    }
    const wave = Math.sin(x * 0.94 + z * 1.31 + Math.cos(x * 1.37)) * Math.cos(x * 0.82 - z * 0.39);
    const patch = clamp(
      0.54 + 0.31 * wave + 0.22 * Math.sin(2.31 * x - z * 1.65) + 0.12 * Math.cos(z * 7 + x * 3),
    );
    const trim = smooth((edge - 0.7) / 0.88);
    if ((layout.plot || layout.managedCover) && !cpu && low() < clearing * (1 - 0.58 * shade) * (0.7 + 0.3 * trim)) {
      const count = garden ? 4 : 1;
      for (let k = 0; k < count; k++) {
        const u = x + (low() - 0.5) * (garden ? 0.29 : 0.09),
          v = z + (low() - 0.5) * (garden ? 0.29 : 0.09);
        const base = terrainProfile(layout, u, v);
        if (base.wear > 0.45 || (garden && insideBed(u, v))) continue;
        const green = (0.72 + 0.37 * low()) * (1 - 0.32 * shade);
        beds[9].push(
          u,
          base.height - 0.009,
          v,
          tau * low(),
          0.85 + 0.55 * low(),
          (0.57 + 0.86 * patch) * (1 - 0.37 * mow + 0.27 * rough),
          green * (1 - 0.22 * mow),
          green,
          green * (1 + 0.13 * wet + 0.15 * mow),
        );
      }
    }
    if (rng() > clearing * (0.63 + 0.48 * patch) * (1 - 0.66 * shade) * (0.68 + 0.32 * trim))
      continue;
    const dry = clamp(
      0.39 - 0.29 * mow +
        0.3 * Math.cos(x * 0.42 + z * 0.24) +
        0.23 * wave -
        0.48 * shade -
        0.55 * wet +
        0.28 * rough,
    );
    const stage =
      (garden ? 0.66 : 1) *
      (1 - 0.63 * mow + 0.82 * rough + 0.52 * wet) *
      (0.28 + 0.72 * trim) *
      (0.56 + 0.78 * patch) *
      (1 - 0.31 * shade) *
      (0.75 + 0.53 * rng());
    const span =
      (0.58 + 0.42 * trim) * (0.85 + 0.47 * rng()) * (1 + 0.89 * smooth((Math.abs(dx) - 2) / 6));
    const light = (0.81 + 0.39 * rng()) * (1 - 0.34 * shade);
    const form =
      rng() < 0.26 * dry * dry ? 3 : rng() < 0.24 + shade * 0.37 ? 1 : rng() < 0.5 ? 2 : 0;
    const y = height - (trim * 0.005 + 0.008);
    beds[form].push(
      x,
      y,
      z,
      rng() * tau,
      span,
      stage,
      light * (0.92 + dry * 0.29 - 0.16 * mow),
      light,
      light * (1.05 - dry * 0.26),
    );
    // Short flowers survive mowing in small colonies. Their own random
    // stream leaves every grass root and the older meadow colonies in place.
    if (!cpu && edge > 1 && shade < .66 && mow > .63 && patch > .53 && flowers() < .052) {
      const scale=.33+.24*flowers();
      beds[flowers()<.8?6:7].push(x,y,z,flowers()*tau,scale,scale,light,light,light);
    }
    if (edge < 0.94 || shade > 0.8 || mow > 0.63) continue;
    const bloom = Math.sin(1.31 * x + 0.74 * z) * Math.cos(z * 1.11 - x * 0.87);
    const chance = rng() * (cpu ? 3.5 : 1.23);
    // Blossom colour and density follow distinct colonies rather than independent confetti.
    let kind;
    if (bloom > 0.57 && chance < 0.095) kind = Math.sin(x + z * 0.8) > 0.16 ? 8 : 6;
    else if (bloom < -0.32 && chance < 0.16) kind = 7;
    else if (chance < 0.035 + 0.086 * patch * patch && !garden) kind = dry > 0.51 ? 4 : 5;
    else continue;
    const size = kind === 7 ? 1.3 + 0.68 * rng() : Math.max(0.54, stage) * (0.88 + 0.3 * rng());
    beds[kind].push(x, y, z, rng() * tau, size, size, light, light, light);
  }
  const matrix = new T.Matrix4(),
    scale = new T.Vector3(),
    tinting = new T.Color();
  const stats = { blades: 0, clumps: 0, triangles: 0 };
  for (const [kind, items] of beds.entries()) {
    if (!items.length) continue;
    const { geometry, blades } = shape(kind, cpu);
    const mesh = new T.InstancedMesh(geometry, wind.material, items.length / 9);
    mesh.name = names[kind];
    mesh.userData.blades = blades;
    mesh.castShadow = kind >= 4 && kind !== 9;
    mesh.receiveShadow = true;
    mesh.customDepthMaterial = wind.depth;
    for (let j = 0; j < items.length; j += 9) {
      matrix
        .makeRotationY(items[j + 3])
        .scale(scale.set(items[j + 4], items[j + 5], items[j + 4]))
        .setPosition(items[j], items[j + 1], items[j + 2]);
      mesh.setMatrixAt(j / 9, matrix);
      mesh.setColorAt(j / 9, tinting.fromArray(items, j + 6));
    }
    mesh.computeBoundingSphere();
    mesh.boundingSphere.radius += 0.35;
    root.add(mesh);
  }

  let previous;
  function update(timeSeconds = 0, strength = 0, density = 1) {
    wind.update(timeSeconds, strength);
    density = clamp(density, 2);
    if (density === previous) return;
    previous = density;
    stats.clumps = stats.blades = stats.triangles = 0;
    for (const mesh of root.children) {
      mesh.count = Math.round((mesh.instanceMatrix.count * density) / 2);
      mesh.visible = mesh.count > 0;
      stats.clumps += mesh.count;
      stats.blades += mesh.userData.blades * mesh.count;
      stats.triangles += (mesh.geometry.index.count * mesh.count) / 3;
    }
  }
  update();
  return {
    root,
    stats,
    update,
    dispose() {
      root.removeFromParent();
      for (const mesh of root.children) {
        mesh.geometry.dispose();
        mesh.dispose();
      }
      wind.dispose();
    },
  };
}
