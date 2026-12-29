import {createPlantStream} from '../../packages/renderer/vegetation.js';
import * as T from 'three';
import { clamp, random, tau, grasses, patchNoise } from './catalog.js';
import { Strips, point, tint } from './geometry.js';
import { accent } from './plants.js';
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const offset = (p, a, r, h) => point(p.x + r * Math.sin(a), p.y + h, p.z + r * Math.cos(a));

// Curved strap leaves rise together then bend independently towards their tips.
// Root darkening simulates the occlusion of many stems inside the tussock.
function tuft(g, rng, form, cpu) {
  const blades = cpu ? 8 : form >= 10 ? 7 : 7 + (form % 3);
  const dry = form === 3;
  const species = form >= 10 ? grasses[form - 7] : null;
  const reed = species?.id === "canary";
  const color = species?.color ?? [0x869943, 0x648343, 0x9fa953, 0xc6a85e][form];
  for (let j = 0; j < blades; j++) {
    const angle = 2.4 * j + 0.4 * rng();
    const spread = (j + rng()) / blades;
    const height = (0.19 + 0.1 * rng()) * (1 - 0.35 * spread);
    const reach = 0.016 + (0.088 + 0.12 * rng()) * spread * (species?.droop ?? 1);
    const origin = offset(point(0, 0, 0), angle + 0.71, 0.045 * rng(), 0);
    const twist = (rng() - 0.5) * 1.4;
    const green = tint(rng() < 0.09 ? 0xc0a15c : color, 0.68 + 0.54 * rng());
    const width = (cpu ? 0.021 : (species?.width ?? 0.0052)) * (0.78 + rng() * 0.75);
    const steps = cpu && !reed ? 1 : j === blades - 1 ? 3 : 2;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const radius = reach * (reed ? 1.9 : 1) * (0.29 * t + 0.71 * t * t);
      const p = offset(
        origin,
        angle + twist * t * 0.28,
        radius,
        height * t * (1 + 1.09 * spread * (1 - t) - (reed ? .43 * spread * t : 0)),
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
  ...grasses.slice(3).map((g) => g.en),
  'Leaf litter',
  'Moss',
];
function shape(kind, cpu) {
  const g = new Strips(),
    rng = random(1723 + kind);
  let blades = 0;
  if (kind === 13 || kind === 14) {
    accent(g, rng, point(0, 0, 0), kind === 13 ? 'litter' : 'moss', 0.04);
  } else if (kind === 9) {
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
  } else if (kind < 4 || kind >= 10) blades = tuft(g, rng, kind, cpu);
  else if (kind < 6) blades = seedHead(g, rng, kind === 4);
  else if (kind === 8) blades = yarrow(g, rng);
  else {
    accent(g, rng, point(0, 0, 0), kind === 6 ? 'daisy' : 'clover', 0.33);
    blades = kind === 6 ? 6 : 3;
  }
  return { geometry: g.geometry(), blades };
}

export const emptyBeds = () => names.map(() => []);

// Grass forms 3–9 are companion plants and short shoots. Taller grasses
// occupy the remaining slots. Both placement modes use the catalog deck.
export function grassForm(cover, rng) {
  const species = cover.mix[Math.floor(rng() * cover.mix.length)];
  return species < 3 ? species : species + 7;
}

// One placement rule for fixed plots and streamed tiles. The caller supplies
// terrain contact, shade, management and independent deterministic streams.
export function sow(
  beds,
  {
    x,
    z,
    height,
    dx = 0,
    edge,
    mow,
    wet,
    rough,
    shade,
    clearing,
    garden,
    cpu,
    rng,
    low,
    flowers,
    surface,
    sink = 1,
    growth = 1,
    stand,
    stress = 0,
    form,
    blooming = true,
  },
) {
  // A parched patch has short, straw-coloured tips above exposed soil.
  // Keep each root in place when changing moisture or the mowing height.
  const heightScale = growth * (1 - .49 * stress);
  const wave = patchNoise(x,z,1.7,74)*2-1;
  const patch = clamp(.54+.33*wave+.54*(patchNoise(x,z,.48,13)-.5)+.23*(patchNoise(x,z,.17,31)-.5));
  const trim = smooth((edge - 0.7) / 0.88);
  if (surface && !cpu && low() < clearing * (1 - 0.58 * shade) * (0.7 + 0.3 * trim)) {
    const count = garden ? 4 : 1;
    for (let k = 0; k < count; k++) {
      const u = x + (low() - 0.5) * (garden ? 0.29 : 0.09),
        v = z + (low() - 0.5) * (garden ? 0.29 : 0.09);
      const base = surface(u, v);
      if (!base || base.wear > 0.45) continue;
      const green = (0.72 + 0.37 * low()) * (1 - 0.32 * shade);
      beds[9].push(
        u,
        base.height - sink * 0.009,
        v,
        tau * low(),
        0.85 + 0.55 * low(),
        (0.57 + 0.86 * patch) * (1 - 0.37 * mow + 0.27 * rough) * (garden ? heightScale : 1),
        green * (1 - 0.22 * mow + .4 * stress),
        green * (1 - .13 * stress),
        green * (1 + 0.13 * wet + 0.15 * mow - .34 * stress),
      );
    }
  }
  if (rng() > clearing * (0.63 + 0.48 * patch) * (1 - 0.66 * shade) * (0.68 + 0.32 * trim)) return;
  const dry = clamp(
    0.39 -
      0.29 * mow +
      0.6 * (patchNoise(x,z,5.1,11)-.5) +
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
  const y = height - sink * (trim * 0.005 + 0.008);
  const angle = rng() * tau;
  // Keep root sampling independent of cultivation. Use the existing
  // meadow forms, with shorter blades between passes and taller spikes
  // among the standing grasses. No additional draws from the tile RNG.
  const worked = stand !== undefined;
  const growthScale = worked ? .47 + 1.56 * stand : 1;
  beds[form].push(
    x,
    y,
    z,
    angle,
    span,
    stage * heightScale * growthScale,
    light * (0.92 + dry * 0.29 - 0.16 * mow + .43 * stress),
    light * (1 - .14 * stress),
    light * (1.05 - dry * 0.26 - .32 * stress),
  );
  if (worked && stand > .34 && !cpu) {
    const size = (.42 + .87 * stand) * (.79 + .34 * patch);
    beds[5].push(x, y, z, angle, size, size, light, light, light);
  }
  // Short flowers survive mowing in small colonies. Their own random
  // stream leaves every grass root and the older meadow colonies in place.
  if (!cpu && stress < .64 && edge > 1 && shade < 0.66 && mow > 0.63 && patch > 0.53 && flowers() < 0.052) {
    const scale = 0.33 + 0.24 * flowers();
    beds[flowers() < 0.8 ? 6 : 7].push(x, y, z, flowers() * tau, scale, scale, light, light, light);
  }
  if (!blooming || edge < 0.94 || shade > 0.8 || mow > 0.63) return;
  const bloom = Math.sin(1.31 * x + 0.74 * z) * Math.cos(z * 1.11 - x * 0.87);
  const chance = rng() * (cpu ? 3.5 : 1.23);
  // Blossom colour and density follow distinct colonies rather than independent confetti.
  let kind;
  if (bloom > 0.57 && chance < 0.095) kind = Math.sin(x + z * 0.8) > 0.16 ? 8 : 6;
  else if (bloom < -0.32 && chance < 0.16) kind = 7;
  else if (chance < 0.035 + 0.086 * patch * patch && !garden) kind = dry > 0.51 ? 4 : 5;
  else return;
  const size = kind === 7 ? 1.3 + 0.68 * rng() : Math.max(0.54, stage) * (0.88 + 0.3 * rng());
  beds[kind].push(x, y, z, rng() * tau, size, size, light, light, light);
}

export function batchPlants(root, wind, cpu, dynamic = false) {
  const matrix = new T.Matrix4(),
    scale = new T.Vector3(),
    tinting = new T.Color();
  const meshes = new Map();
  const stream = dynamic ? createPlantStream() : null;
  function upload(beds) {
    for (const [kind, items] of beds.entries()) {
      let mesh = meshes.get(kind);
      const count = dynamic ? items.count : items.length / 9;
      if (!count && !mesh) continue;
      if (!mesh || count > mesh.instanceMatrix.count) {
        if (mesh) {
          mesh.removeFromParent();
          mesh.dispose();
          mesh.geometry.dispose();
        }
        const { geometry, blades } = shape(kind, cpu);
        mesh = new T.InstancedMesh(
          geometry,
          wind.material,
          dynamic ? 2 ** Math.ceil(Math.log2(count)) : count,
        );
        if (dynamic) {
          mesh.setColorAt(0,tinting);
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
          mesh.instanceColor.setUsage(T.DynamicDrawUsage);
        }
        mesh.name = names[kind];
        mesh.userData.blades = blades;
        mesh.castShadow = kind >= 4 && kind !== 9;
        mesh.receiveShadow = true;
        mesh.customDepthMaterial = wind.depth;
        meshes.set(kind, mesh);
        root.add(mesh);
      }
      mesh.count = count;
      mesh.visible = count > 0;
      if (!count) continue;
      if (dynamic) {
        stream(mesh,items.runs);
        // The streaming field is already centred on the camera. Three
        // otherwise rescans every root to reject the entire batch at once.
        mesh.frustumCulled=false;
        continue;
      }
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
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }
  }
  return upload;
}
