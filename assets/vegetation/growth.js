import { Color, Matrix4, InstancedMesh, Mesh, Group, Box3 } from 'three';
import {
  Surface,
  fruitCluster,
  leafGeometry,
  shootGeometry,
  needlesPerShoot,
  radial,
  v,
  up,
  random,
  turn,
} from './geometry.js';
import { specimen } from './catalog.js';

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sample = (line, t) => {
  const index = Math.min(line.length - 2, Math.floor(t * (line.length - 1)));
  return line[index].clone().lerp(line[index + 1], t * (line.length - 1) - index);
};

// Habit is independent of the specimen seed. A leader is a fraction of
// total height, the first limb starts at a fraction of that leader, and
// lower tips are measured from ground level. Breadth is sampled at five
// levels of the crown, from the lowest limbs to the apex.
const habits = {
  beech: {
    leader: 0.84,
    first: 0.22,
    lower: 0.31,
    breadth: [0.85, 1, 0.93, 0.7, 0.18],
    rise: 0.042,
    arch: 0.008,
    arm: 0.35,
    fan: 0.55,
  },
  lime: {
    leader: 0.85,
    first: 0.17,
    lower: 0.28,
    breadth: [0.72, 1, 0.94, 0.64, 0.12],
    rise: 0.067,
    arch: -0.028,
    arm: 0.36,
    fan: 0.87,
  },
  hornbeam: {
    leader: 0.89,
    first: 0.11,
    lower: 0.24,
    breadth: [0.77, 0.98, 0.99, 0.78, 0.23],
    rise: 0.093,
    arch: -0.017,
    arm: 0.29,
    fan: 0.8,
  },
  alder: {
    leader: 0.93,
    first: 0.27,
    lower: 0.32,
    breadth: [0.97, 0.91, 0.77, 0.48, 0.08],
    rise: 0.052,
    arch: 0.022,
    arm: 0.26,
    fan: 0.74,
  },
  willow: {
    leader: 0.57,
    first: 0.17,
    lower: 0.44,
    breadth: [0.87, 1, 0.96, 0.78, 0.29],
    rise: 0.063,
    arch: 0.068,
    arm: 0.45,
    fan: 0.83,
  },
  apple: {
    leader: 0.57,
    first: 0.41,
    lower: 0.39,
    breadth: [0.93, 1, 0.98, 0.76, 0.34],
    rise: 0.045,
    arch: 0.015,
    arm: 0.46,
    fan: 1,
  },
  cherry: {
    leader: 0.74,
    first: 0.4,
    lower: 0.49,
    breadth: [0.69, 0.93, 1, 0.71, 0.27],
    rise: 0.061,
    arch: -0.018,
    arm: 0.35,
    fan: 0.9,
  },
  pear: {
    leader: 0.91,
    first: 0.22,
    lower: 0.34,
    breadth: [0.91, 1, 0.8, 0.48, 0.1],
    rise: 0.094,
    arch: -0.035,
    arm: 0.3,
    fan: 0.76,
  },
};

// Each random stream belongs to a specimen. No dependence on frame rate or generation order.
export function grow(spec) {
  const { kind, height: H, trunk, seed, conifer: evergreen } = spec;
  const habit = habits[kind];
  const birch = kind === 'birch',
    fir = kind === 'fir',
    willow = kind === 'willow';
  const upright = spec.variant === 1,
    irregular = spec.variant === 2;
  const R = spec.radius * (upright ? 0.71 : irregular ? 1.07 : 1);
  // A shorter windward crown, asymmetric downwind reach and a dogleg
  // through the trunk distinguish exposed trees from sheltered ones.
  const wind = seed % 6.28;
  const exposure = (angle) =>
    irregular ? 0.94 + 0.31 * Math.cos(angle - wind) + 0.12 * Math.sin(3 * (angle - wind)) : 1;
  const fruit = ['apple', 'cherry', 'pear'].includes(kind) ? new Surface() : null;
  const crop = random(seed + 704);
  let fruitCount = 0;
  const rng = random(seed),
    detail = random(seed + 12);
  const bark = new Surface(),
    wood = new Surface();
  const transforms = [],
    colors = [];
  const shootColor = new Color();
  const mat = new Matrix4();
  const twigBrown = new Color(birch ? '#685039' : evergreen ? '#734832' : '#75553a');
  const set = (position, direction, face, scale, tint) => {
    const x = v().crossVectors(direction, face).normalize();
    const normal = v().crossVectors(x, direction).normalize();
    mat.makeBasis(x, direction, normal).scale(scale).setPosition(position);
    transforms.push(...mat.elements);
    colors.push(tint.r, tint.g, tint.b);
  };

  function woodLine(line, a, b, flare = 0) {
    const textured = a >= (birch ? 0.021 : 0.018) || flare > 0;
    const sides = flare > 0 ? 28 : a > 0.087 ? 16 : a > 0.044 ? 11 : textured ? 8 : a > 0.009 ? 6 : 4;
    const tone = textured ? new Color(0xffffff) : twigBrown.clone();
    tone.multiplyScalar(rng(0.78, 1.06));
    (textured ? bark : wood).tube(line, a, b, sides, tone, rng(0, 2), flare);
    return line;
  }

  // Bent centreline with smooth bias and smaller offset bends. Child branches
  // start at an interpolated point on these same paths.
  function branch(start, end, r0, r1, arch, curve, steps) {
    const delta = end.clone().sub(start);
    const span = delta.length();
    const side = v(delta.z, 0, -delta.x).normalize().multiplyScalar(curve);
    const line = range(steps + 1, (i) => {
      const t = i / steps,
        s = Math.sin(Math.PI * t);
      const p = start.clone().addScaledVector(delta, t).addScaledVector(side, s);
      p.y += arch * s;
      if (i && i < steps)
        p.addScaledVector(radial(rng(0, 6.28), 1, rng(-0.66, 0.66)), rng(0.01, 0.049) * span * s);
      return p;
    });
    return woodLine(line, r0, r1);
  }

  // Slender tapering twigs. Blades grow alternately, with independent pitch,
  // roll and length. They attach at the petiole, never by the blade centre.
  function spray(start, end, droop) {
    const stem = branch(start, end, 0.0024, 0.00072, droop, rng(-0.024, 0.024), 3);
    const count = Math.round(kind === 'beech' ? rng(11, 17) : rng(8, 14));
    const angle = rng(0, 6.28);
    const flat = kind === 'beech' || kind === 'hornbeam';
    const axis = end.clone().sub(start).normalize();
    for (let i = 0; i < count; i++) {
      const t = i === count - 1 ? 0.999 : 0.04 + (0.93 * (i + rng(0, 0.7))) / count;
      const p = sample(stem, t);
      const a = flat
        ? Math.atan2(axis.z, axis.x) + (i % 2 ? 1 : -1) * rng(0.76, 1.51)
        : angle + i * turn + rng(-0.25, 0.25);
      const d = radial(a, 1, rng(birch ? -0.85 : -0.69, 0.56))
        .addScaledVector(axis, 0.27 + t * 0.54)
        .normalize();
      const spin = flat ? rng(-0.63, 0.63) : rng(-1.02, 1.02);
      const face = up.clone().applyAxisAngle(d, spin);
      const length = spec.blade * rng(0.78, 1.16) * (1 - 0.16 * t ** 5);
      const tint = shootColor.setRGB(rng(0.76, 1.16), rng(0.91, 1.08), rng(0.66, 1.08));
      tint.multiplyScalar(rng(0.67, 1.16) + 0.15 * t);
      set(p, d, face, v(length * rng(0.82, 1.18), length, length * rng(0.55, 1.65)), tint);
    }
  }

  const lean = irregular
    ? radial(wind, H * (evergreen ? 0.053 : 0.093))
    : radial(rng(0, 6.28), H * (evergreen ? 0.008 : birch ? 0.039 : 0.026) * (upright ? 0.36 : 1));
  const leader = evergreen ? 0.991 : birch ? 0.93 : (habit?.leader ?? 0.655);
  const mainHeight = H * (upright ? Math.min(0.99, leader + 0.11) : leader);
  const bend = irregular ? 1.9 : upright ? 0.45 : 1;
  const main = range(24, (i) => {
    const t = i / 23;
    return v(0, t * mainHeight, 0)
      .addScaledVector(lean, t)
      .add(
        radial(t * 8 + seed, (evergreen ? 0.001 : birch ? 0.012 : 0.019) * bend * H * Math.sin(t * 5)),
      )
      .add(radial(t * 19 + seed, (evergreen ? 0.0004 : birch ? 0.002 : 0.004) * bend * H * t));
  });
  woodLine(main, trunk, evergreen ? 0.003 : leader >= 0.83 ? 0.009 : trunk * 0.225, 0.69);
  for (let i = 0; i < 9; i++) {
    const a = i * turn + rng(-0.25, 0.25);
    woodLine(
      [
        sample(main, 0.019),
        radial(a, trunk * 1.02, trunk * 0.41),
        radial(a + 0.11, trunk * 1.86, 0.008),
        radial(a, trunk * rng(2.3, 3.6), -trunk * 0.22),
      ],
      trunk * 0.48,
      0.003,
    );
  }

  function broadleaf() {
    // Oak builds a spreading, irregular dome. Birch keeps a dominant leader,
    // a smaller crown radius and pendent, fine terminal branchlets.
    const phase = rng(0, 6.28);
    const young = spec.size === 'small';
    const offset = (habit?.first ?? (birch ? 0.21 : young ? 0.295 : 0.254)) + (upright ? 0.045 : 0);
    const scale = habit ? Math.min(1, H / 3.1) : 1;
    const ends = spec.limbs;
    for (let i = 0; i < ends; i++) {
      const t = (i + rng(0.1, 0.85)) / ends;
      const a = i * turn + phase + rng(-0.22, 0.22);
      const foot = sample(main, offset + t * (habit ? 0.935 - offset : birch ? 0.686 : 0.676));
      const level = Math.floor(t * 4);
      const envelope = habit
        ? habit.breadth[level] + (habit.breadth[level + 1] - habit.breadth[level]) * (t * 4 - level)
        : birch
          ? Math.pow(1 - t, 0.55) * (0.83 + 0.41 * Math.sin(t * 3.55))
          : Math.sqrt(1 - Math.pow(t, young ? 1.55 : 2.1));
      const spread = R * envelope * rng(0.76, 1.04) * exposure(a);
      const lower = habit?.lower ?? (birch ? 0.423 : young ? 0.41 : 0.265);
      const span = habit ? (willow ? 0.965 : 0.938) - lower : birch ? 0.558 : young ? 0.53 : 0.655;
      const y =
        H *
        (lower +
          span * t +
          rng(-0.042, 0.042) +
          (upright ? 0.1 * (1 - t) : irregular ? 0.056 * Math.cos(3 * a) * (1 - t) : 0));
      const end = radial(a, spread * 0.79, y).addScaledVector(lean, t);
      const strength = (1 - 0.55 * t) * rng(0.86, 1.15);
      const radius = trunk * (habit?.arm ?? (birch ? 0.222 : 0.432)) * strength;
      const limb = branch(
        foot,
        end,
        radius,
        radius * 0.23,
        H *
          (habit
            ? habit.arch + rng(-0.026, 0.026)
            : rng(birch ? 0.062 : -0.005, birch ? 0.119 : 0.074)),
        rng(-0.14, 0.14) * R * (irregular ? 1.4 : 1),
        8,
      );
      const forks = spec.forks;
      for (let j = 0; j < forks; j++) {
        const f = (j + rng(0.12, 0.88)) / forks,
          u = (birch ? 0.41 : 0.23) + (birch ? 0.59 : 0.77) * f;
        const start = sample(limb, u);
        const s = j % 2 ? 1 : -1;
        const dir = a + s * rng(0.43, 1.36) * (1 - 0.55 * f);
        const len = R * rng(0.26, 0.53) * (1 - (birch ? 0.44 : 0.28) * t) * (1 - 0.36 * f);
        const delta = radial(
          dir,
          len,
          H *
            (habit
              ? habit.rise + rng(-0.078, 0.078)
              : rng(birch ? 0.013 : -0.049, birch ? 0.098 : 0.177)) *
            (1 - 0.43 * f),
        );
        const goal = start.clone().add(delta);
        const r = Math.max(0.005, radius * (1 - 0.56 * u) * 0.56);
        const fork = branch(
          start,
          goal,
          r,
          r * 0.18,
          rng(-0.011, 0.041) * H,
          rng(-0.27, 0.27) * len,
          5,
        );
        for (let k = 0; k < spec.fans; k++) {
          const w = (k + rng(0.1, 0.8)) / spec.fans,
            u = 0.28 + 0.72 * w;
          const base = sample(fork, u);
          const phi = dir + (k % 2 ? 1 : -1) * rng(0.33, 1.55);
          const width = (birch ? 0.122 : 0.153) * R * rng(0.57, 1.32) + 0.092;
          const rise =
            H * (habit?.fan ?? 1) * (birch || willow ? rng(-0.064, 0.047) : rng(-0.061, 0.102));
          const out = base.clone().add(radial(phi, width, rise));
          const fan = branch(
            base,
            out,
            Math.max(0.0036, r * (1 - 0.67 * u) * 0.55),
            0.0018,
            birch ? width * 0.28 : rng(0.005, 0.114),
            rng(-0.076, 0.076),
            4,
          );
          if (fruit && (crop() < (kind === 'cherry' ? 0.51 : 0.31) || !fruitCount)) {
            fruitCluster(fruit, kind, sample(fan, crop(0.45, 0.98)), crop);
            fruitCount += kind === 'cherry' ? 2 : 1;
          }
          for (let l = 0; l < spec.twigs; l++) {
            const start = sample(
              fan,
              l === spec.twigs - 1 ? 1 : 0.14 + (0.86 * (l + 0.55)) / spec.twigs,
            );
            const omega = phi + l * turn + rng(-0.49, 0.49);
            const target = start
              .clone()
              .add(
                radial(
                  omega,
                  rng(0.11, 0.345) * (birch ? 0.41 : willow ? 0.65 : scale),
                  willow
                    ? rng(-0.46, 0.16) * scale - rng(0.007, 0.047) * H * (1 - t)
                    : birch
                      ? -rng(0.14, 0.28) - rng(0.025, 0.106) * H * (1 - t * 0.83)
                      : rng(-0.154, 0.339) * scale,
                ),
              );
            target.addScaledVector(radial(phi, 1), birch ? rng(0.02, 0.12) : rng(0.03, 0.175));
            spray(start, target, willow ? 0.069 : birch ? 0.026 : rng(-0.022, 0.046));
            if (!young && l === spec.twigs - 1) {
              // An extra upright or outward-facing tip closes the gap
              // between adjacent sprays on the shoulders of older trees.
              const rise = birch ? detail(-0.24, 0.16) : detail(-0.19, 0.32);
              spray(start, start.clone().add(radial(phi + 0.7, detail(0.14, 0.34), rise)), 0.054);
            }
          }
        }
      }
    }
    if (birch || leader >= 0.83) {
      const top = main.at(-1);
      for (let j = 0; j < 15; j++) {
        const base = sample(main, rng(0.89, 1));
        const tip = top.clone().add(radial(turn * j, rng(0.03, 0.33), rng(0.03, 0.066) * H));
        spray(base, tip, 0.035);
      }
    }
  }

  function shoot(start, vector, length, light) {
    const d = vector.normalize();
    const face =
      fir && Math.abs(d.y) < 0.96
        ? up.clone().applyAxisAngle(d, rng(-0.28, 0.28))
        : v(1, 0.14, 0).applyAxisAngle(d, rng(0, 6.28));
    const tint = shootColor
      .setRGB(rng(0.81, 1.19), rng(0.89, 1.04), rng(0.9, 1.18))
      .multiplyScalar(light);
    set(start, d, face, v(length, length, length), tint);
  }
  function conifer() {
    // Whorls of drooping boughs, upturned ends and paired, feathered side sprays.
    const n = spec.tiers;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.37) / n,
        a0 = rng(0, 6.28);
      const arms = Math.round(spec.arms + rng(-1, 1));
      for (let j = 0; j < arms; j++) {
        const a = a0 + (6.283 * j) / arms + rng(-0.16, 0.16);
        const base = sample(
          main,
          (spec.size === 'small' ? 0.165 : 0.166) +
            (spec.size === 'small' ? 0.783 : 0.79) * t +
            (fir ? rng(-0.31, 0.31) : rng(-0.14, 0.14)) / n,
        );
        // Fir keeps longer, flatter shelves high up the trunk, whereas
        // spruce tapers more quickly and carries hanging side branchlets.
        const length = R * Math.pow(1 - t, fir ? 0.62 : 0.83) * rng(0.81, 1.12) * exposure(a) + 0.05;
        const side = rng(-0.097, 0.097);
        const rise =
          (fir ? rng(-0.082, 0.136) + 0.12 * t : rng(-0.125, 0.006) + 0.28 * t) + (upright ? 0.125 : 0);
        const line = range(10, (k) => {
          const f = k / 9;
          return base
            .clone()
            .add(
              radial(
                a + side * Math.sin(f * 3),
                length * f,
                length *
                  (rise * f +
                    (fir ? 0.05 : 0.169) * f ** 6 -
                    (fir ? 0.022 : 0.054) * Math.sin(f * 3.14)) +
                  0.054 * f,
              ),
            );
        });
        woodLine(line, 0.004 + trunk * 0.14 * (1 - t), 0.0016);
        const count = Math.max(4, Math.floor(length * (fir ? 8 : 11)) + 2);
        for (let b = 0; b < count; b++) {
          const f = (b + rng(0.15, 0.82)) / count;
          const start = sample(line, f);
          const angle = a + (b % 2 ? 1 : -1) * rng(0.65, 1.36);
          const span = rng(0.19, 0.48) * Math.pow(length, 0.8) * (1 - 0.79 * f);
          const down = span * (fir ? rng(-0.27, 0.27) : rng(-0.91, -0.27)) * (1 - 0.64 * t);
          const end = start.clone().add(radial(angle, span * 0.82, down));
          const twig = branch(start, end, 0.0038, 0.0012, 0.044, 0.02, 3);
          const fans = Math.floor(span * (fir ? 11 : 15)) + 4;
          for (let q = 0; q < fans; q++) {
            const w = (q + 0.4) / fans;
            const p = sample(twig, w);
            const direction = angle + (q % 2 ? 1 : -1) * rng(0.38, 1.36);
            shoot(
              p,
              radial(
                direction,
                1,
                fir ? rng(-0.55, 0.42) + 0.28 * w : rng(-1.87, 0.39) + 0.42 * w + 0.42 * t,
              ),
              fir ? rng(0.147, 0.202) : rng(0.125, 0.19),
              rng(0.58, 1.01) + 0.27 * w,
            );
          }
          shoot(end, radial(angle, 1, rng(-0.5, 0.52)), rng(0.132, 0.188), rng(0.91, 1.37));
          shoot(
            start,
            radial(a + rng(-0.43, 0.43), 1, rng(-0.64, 0.88)),
            rng(0.127, 0.171),
            rng(0.66, 1.01),
          );
        }
        shoot(line.at(-1), radial(a, 1, 0.44), 0.155, 1.42);
      }
    }
    for (let i = 0; i < 42; i++) {
      const t = i / 41;
      shoot(
        sample(main, 0.918 + 0.082 * t),
        radial(i * turn, 0.88 * (1 - t), 0.62),
        rng(0.09, 0.162),
        0.85 + 0.45 * t,
      );
    }
  }
  if (evergreen) conifer();
  else broadleaf();
  return {
    bark: bark.finish(),
    wood: wood.finish(),
    foliage: evergreen ? shootGeometry(kind) : leafGeometry(kind),
    fruit: fruit?.finish(),
    fruitCount,
    matrices: new Float32Array(transforms),
    colors: new Float32Array(colors),
  };
}

// Approximate diffuse sky visibility from the actual density of foliage overhead.
// Kept in instance colours so exports retain the canopy's interior shading.
function shade(data, spec) {
  const { matrices: m, colors: c } = data;
  const step = Math.max(spec.height / 32, 0.22);
  const side = 80,
    stride = side * side;
  const grid = new Float32Array(stride * 50);
  const cell = (i) =>
    40 +
    Math.floor(m[i + 12] / step) +
    side * (40 + Math.floor(m[i + 14] / step)) +
    stride * (3 + Math.floor(m[i + 13] / step));
  for (let i = 0; i < m.length; i += 16) grid[cell(i)]++;
  const weights = [0, 1, -1, side, -side, side + 1, 1 - side, side - 1, -side - 1];
  for (let y = 47; y >= 1; y--) {
    for (let k = y * stride; k < (y + 1) * stride; k++) grid[k] += grid[k + stride] * 0.89;
  }
  for (let i = 0, k = 0; i < m.length; i += 16, k += 3) {
    const id = cell(i);
    let crowd = 0;
    for (const d of weights) crowd += grid[id + stride + d] * (d === 0 ? 2 : 1);
    const factor =
      spec.kind === 'birch' ? 0.0022 : spec.conifer ? 0.007 : spec.kind === 'willow' ? 0.0028 : 0.0056;
    const visibility = 0.32 + 0.68 * Math.exp((-crowd * factor) / (10 * step * step));
    c[k] *= visibility;
    c[k + 1] *= visibility;
    c[k + 2] *= 0.28 + 0.72 * visibility;
  }
}

export function buildTree(kind, size, materials, variant = 0) {
  const info = specimen(kind, size, variant);
  const data = grow(info);
  shade(data, info);
  const root = new Group();
  root.name = info.id;
  const bark = new Mesh(data.bark, materials.bark);
  const twigs = new Mesh(data.wood, materials.wood);
  const leaves = new InstancedMesh(data.foliage, materials.foliage, data.matrices.length / 16);
  leaves.instanceMatrix.array.set(data.matrices);
  const color = new Color();
  for (let i = 0; i < leaves.count; i++) leaves.setColorAt(i, color.fromArray(data.colors, 3 * i));
  bark.name = 'Bark';
  twigs.name = 'Branches';
  leaves.name = info.conifer ? 'Needle shoots' : 'Leaves';
  root.add(bark, twigs, leaves);
  if (data.fruit) {
    const crop = new Mesh(data.fruit, materials.fruit ?? materials.wood);
    crop.name = 'Fruit';
    root.add(crop);
  }
  root.children.forEach((mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
  const bounds = new Box3().setFromObject(root);
  const triangles = root.children.reduce(
    (n, m) => n + (m.geometry.index.count / 3) * (m.count ?? 1),
    0,
  );
  root.userData = {
    id: info.id,
    sk: info.sk,
    en: info.en,
    latin: info.latin,
    seed: info.seed,
    variant: info.variant,
    fruitCount: data.fruitCount,
    count: leaves.count * (info.conifer ? needlesPerShoot : 1),
    height: bounds.max.y,
    triangles,
  };
  return { root, bounds, leaves, info };
}

export function disposeTree(tree) {
  // Materials belong to the caller and can be shared by many specimens.
  tree.root.removeFromParent();
  tree.root.children.forEach((m) => {
    m.geometry.dispose();
    if (m.isInstancedMesh) m.dispose();
  });
}
