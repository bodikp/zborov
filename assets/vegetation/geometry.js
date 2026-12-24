import { BufferGeometry, Float32BufferAttribute, Vector3, Color } from 'three';

export const v = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const up = v(0, 1, 0);
export const radial = (angle, r, h = 0) => v(Math.cos(angle) * r, h, Math.sin(angle) * r);
export const turn = Math.PI * (3 - Math.sqrt(5));
export function random(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + ((b - a) * seed) / 4294967296;
  };
}

// Shared indexing for the connected branch tubes and each reusable foliage mesh.
export class Surface {
  pos = [];
  uv = [];
  colors = [];
  indices = [];
  vertex(p, u, t, c) {
    this.pos.push(p.x, p.y, p.z);
    this.uv.push(u, t);
    this.colors.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
    return this.pos.length / 3 - 1;
  }
  finish() {
    const geom = new BufferGeometry();
    geom.setAttribute('position', new Float32BufferAttribute(this.pos, 3));
    geom.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    geom.setAttribute('color', new Float32BufferAttribute(this.colors, 3));
    geom.setIndex(this.indices);
    geom.computeVertexNormals();
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
    return geom;
  }

  // Parallel-transport the cross-section. Never reorient it from world up at a bend.
  tube(points, base, tip, sides, tint, phase = 0, flare = 0) {
    let tangent = points[1].clone().sub(points[0]).normalize();
    let axis = Math.abs(tangent.x) < 0.9 ? v(1) : v(0, 0, 1);
    let length = 0;
    const seam = sides >= 8;
    const stride = sides + (seam ? 1 : 0);
    const n = points.length - 1;
    const repeats = Math.max(0.22, Math.round((2 * Math.PI * base) / 0.59));
    for (let i = 0; i <= n; i++) {
      const p = points[i],
        t = i / n;
      if (i) length += p.distanceTo(points[i - 1]);
      tangent = points[Math.min(i + 1, n)]
        .clone()
        .sub(points[Math.max(i - 1, 0)])
        .normalize();
      axis.addScaledVector(tangent, -axis.dot(tangent)).normalize();
      const other = v().crossVectors(tangent, axis);
      const rad = tip + (base - tip) * Math.pow(1 - t, 0.86);
      for (let j = 0; j < stride; j++) {
        const a = (2 * Math.PI * j) / sides;
        const folds = 0.042 * Math.cos(5 * a + phase + t * 2) + 0.028 * Math.sin(7 * a - t * 3);
        const r =
          rad * (1 + folds + flare * Math.pow(1 - t, 7) * (0.7 + 0.3 * Math.cos(6 * a + phase)));
        const q = p
          .clone()
          .addScaledVector(axis, r * Math.cos(a))
          .addScaledVector(other, r * Math.sin(a));
        const k = this.vertex(
          q,
          phase + (j / sides) * repeats,
          phase + length / 0.96,
          tint.clone().multiplyScalar((1 + folds * 3) * (1 - flare * 0.48 * Math.pow(1 - t, 10))),
        );
        if (i && j < sides) {
          const next = j + 1 === stride ? k + 1 - stride : k + 1;
          this.indices.push(k - stride, next - stride, k, k, next - stride, next);
        }
      }
    }
  }
}

// Dimensions relative to petiole-to-tip length. Positive skew shifts the
// widest part toward the tip. The cordate lime and long willow use separate
// power curves, and alder ends in a much blunter, nearly flat edge.
const profiles = {
  beech: { base: 0.14, width: 0.272, power: 0.77, skew: -0.12, teeth: 9, tooth: 0.007 },
  lime: { base: 0.24, width: 0.263, power: 0.48, skew: -1.12, teeth: 21, tooth: 0.014 },
  hornbeam: { base: 0.13, width: 0.228, power: 0.65, skew: -0.62, teeth: 26, tooth: 0.016 },
  alder: { base: 0.21, width: 0.295, power: 0.44, skew: 0.65, teeth: 17, tooth: 0.014 },
  willow: { base: 0.1, width: 0.083, power: 0.77, skew: -0.27, teeth: 18, tooth: 0.003 },
  apple: { base: 0.22, width: 0.234, power: 0.64, skew: -0.39, teeth: 19, tooth: 0.011 },
  cherry: { base: 0.19, width: 0.211, power: 0.83, skew: -0.26, teeth: 23, tooth: 0.013 },
  pear: { base: 0.29, width: 0.258, power: 0.57, skew: -0.33, teeth: 16, tooth: 0.006 },
};

// Each half is a strip between the arched midrib and a lobed or toothed margin.
// The same coordinates drive both the physical edge and the vein pattern.
export function margin(kind, side) {
  const edge = [
    [0, 0.009],
    [0.095, 0.009],
  ];
  if (kind === 'oak') {
    const lobes = [
      [0.122, 0.09],
      [0.168, 0.125],
      [0.205, 0.078],
      [0.244, 0.145],
      [0.286, 0.203],
      [0.324, 0.207],
      [0.353, 0.182],
      [0.365, 0.117],
      [0.389, 0.119],
      [0.433, 0.214],
      [0.47, 0.259],
      [0.513, 0.264],
      [0.54, 0.234],
      [0.553, 0.159],
      [0.574, 0.153],
      [0.613, 0.224],
      [0.655, 0.293],
      [0.712, 0.302],
      [0.742, 0.268],
      [0.75, 0.165],
      [0.775, 0.156],
      [0.826, 0.207],
      [0.87, 0.202],
      [0.891, 0.171],
      [0.889, 0.091],
      [0.914, 0.075],
      [0.958, 0.086],
      [0.987, 0.057],
      [1, 0],
    ];
    for (const [y, x] of lobes) {
      const offset = side * Math.sin(Math.PI * y);
      edge.push([y + 0.016 * offset, x * (1 + offset * 0.056 * Math.cos(13 * y))]);
    }
  } else if (kind === 'birch') {
    edge.push([0.195, 0.01], [0.22, 0.095], [0.263, 0.197]);
    const width = (t) =>
      t < 0.399 ? 0.197 + (t - 0.263) * 0.87 : 0.318 * Math.pow((1 - t) / 0.601, 1.39);
    for (let i = 0; i < 20; i++) {
      const t = 0.29 + i * 0.034 + 0.004 * side;
      const tooth =
        (0.008 + 0.009 * (i % 2) + 0.004 * Math.sin(7 * i + side)) * Math.min(1, (1 - t) * 6);
      edge.push([t, width(t) - tooth * 0.42], [t + 0.031, width(t + 0.018) + tooth]);
    }
    edge.push([1, 0]);
  } else {
    const { base, width, power, skew, teeth, tooth } = profiles[kind];
    edge.push([base, 0.008]);
    // Teeth remain explicit in the silhouette, even when seen edge on.
    for (let j = 1; j < 2 * teeth; j++) {
      const f = (j + 0.16 * side) / (teeth * 2);
      const wave = Math.sin(f * Math.PI);
      const taper = kind === 'lime' ? 1 - 0.78 * f ** 4 : kind === 'alder' ? 1 + 0.33 * f ** 7 : 1;
      const toothHeight = j % 2 ? tooth * (kind === 'hornbeam' && j % 4 === 1 ? 0.4 : 1) : 0;
      const asymmetry = 1 + side * (0.023 * Math.cos(8 * f) + (kind === 'lime' ? 0.045 : 0));
      const half = width * wave ** power * (1 + skew * (f - 0.5)) * taper;
      edge.push([base + (1 - base) * f, half * asymmetry + toothHeight]);
    }
    edge.push([1, 0]);
  }
  return edge;
}

// Round oak lobes with a cubic interpolation of the sampled
// sinus and lobe pairs. Keep the petiole straight and birch teeth sharp.
export function outline(kind, side) {
  const raw = margin(kind, side);
  if (kind !== 'oak') return raw;
  const out = [raw[0]];
  for (let i = 1; i < raw.length - 1; i++) {
    const a = raw[i - 1],
      b = raw[i],
      c = raw[i + 1],
      d = raw[i + 2] ?? [0.987, -0.057];
    out.push(b);
    if (i === 1) continue;
    const blend = (j) => (9 * (b[j] + c[j]) - a[j] - d[j]) / 16;
    out.push([blend(0), blend(1)]);
  }
  out.push(raw.at(-1));
  return out;
}

export function leafGeometry(kind) {
  const s = new Surface();
  const color = new Color(0xffffff);
  function vertex(t, x) {
    const fold = kind === 'hornbeam' ? 0.071 * Math.sin((t - 0.13) * Math.PI * 30) * Math.abs(x) : 0;
    const curl = kind === 'willow' ? 0.129 : kind === 'cherry' ? 0.095 : 0.061;
    const bump = fold + 0.12 * Math.abs(x) + 0.038 * Math.sin(t * 34 + 0.7) * x + 0.29 * x * (t - 0.5);
    const p = v(
      x + 0.021 * Math.sin(t * Math.PI),
      t,
      bump + 0.078 * Math.sin(Math.PI * t) - curl * t * t,
    );
    return s.vertex(p, 0.5 + x / 0.72, t, color);
  }
  const centers =
    kind === 'oak'
      ? [0, 0.095, 0.195, 0.32, 0.392, 0.47, 0.538, 0.585, 0.61, 0.74, 0.87, 0.93, 1]
      : kind === 'birch'
        ? [0, 0.095, 0.2, 0.32, 0.47, 0.61, 0.74, 0.87, 0.942, 1]
        : [
            0,
            0.095,
            ...[0, 0.03, 0.06, 0.1, 0.15, 0.21, 0.29, 0.38, 0.47, 0.57, 0.68, 0.79, 0.88, 0.95].map(
              (t) => profiles[kind].base + (1 - profiles[kind].base) * t,
            ),
            1,
          ];
  const middle = centers.map((t) => vertex(t, 0));
  for (const side of [-1, 1]) {
    const edge = outline(kind, side);
    let m = 0;
    let last = vertex(0, side * edge[0][1]);
    const tri = (a, b, c) => (side > 0 ? s.indices.push(a, b, c) : s.indices.push(a, c, b));
    for (let i = 1; i < edge.length; i++) {
      const [t, x] = edge[i];
      while (m < centers.length - 2 && centers[m + 1] <= t) {
        tri(middle[m], last, middle[m + 1]);
        m++;
      }
      const k = i === edge.length - 1 ? middle.at(-1) : vertex(t, side * x);
      tri(middle[m], last, k);
      last = k;
    }
  }
  return s.finish();
}

export const needlesPerShoot = 88;
// One spruce instance is a short, tapering woody shoot plus individually
// modelled four-sided needles. Grouping avoids a transform per needle.
export function shootGeometry(kind = 'spruce') {
  const s = new Surface(),
    rng = random(874);
  const stem = (t) => v(0.042 * Math.sin(t * 3.4), t, 0.092 * t * t);
  s.tube([0, 0.25, 0.5, 0.75, 1].map(stem), 0.014, 0.006, 6, new Color('#966138'), 0.3);
  // The terminal bud closes the end of the shoot.
  s.tube([stem(0.985), stem(1.006), stem(1.034)], 0.012, 0.0006, 6, new Color('#904925'), 0.1);
  for (let i = 0; i < needlesPerShoot; i++) {
    const t = (i + 0.35) / needlesPerShoot;
    if (kind === 'fir') {
      // Flat, blunt needles in two opposing ranks. The lighter underside
      // catches the sky through gaps in the horizontal tiers.
      const sign = i % 2 ? 1 : -1;
      const dir = v(sign, rng(0.15, 0.52) + 0.24 * t, rng(-0.14, 0.24)).normalize();
      const lateral = v(-dir.y, dir.x, 0).normalize();
      const start = stem(t);
      const len = rng(0.166, 0.245) * (1 - 0.26 * t ** 6);
      const green = new Color(0x30563f).multiplyScalar(rng(0.69, 1.32) + 0.32 * t);
      const silver = new Color(0x82947f).multiplyScalar(rng(0.72, 1.05));
      const point = (u, across, z, color) => {
        const p = start
          .clone()
          .addScaledVector(dir, len * u)
          .addScaledVector(lateral, across);
        p.z += 0.024 * u * u + z;
        return s.vertex(p, 0.5 + across * 50, u, color);
      };
      const a = point(0, 0, 0, green);
      const b = point(0.36, -0.008, 0, green);
      const c = point(0.36, 0.008, 0, green);
      const d = point(0.97, -0.007, 0, green);
      const e = point(0.97, 0.007, 0, green);
      const f = point(1, 0, 0, green);
      const g = point(0.47, 0, -0.004, silver);
      s.indices.push(
        a,
        b,
        c,
        b,
        d,
        c,
        d,
        e,
        c,
        d,
        f,
        e,
        b,
        a,
        g,
        a,
        c,
        g,
        c,
        e,
        g,
        e,
        f,
        g,
        f,
        d,
        g,
        d,
        b,
        g,
      );
      continue;
    }
    const angle = i * turn + rng(-0.15, 0.15);
    const lateral = v(Math.sin(angle), 0, Math.cos(angle));
    const start = stem(t);
    const dir = lateral
      .clone()
      .multiplyScalar(rng(0.86, 1.12))
      .addScaledVector(up, 0.36 + t * 0.45)
      .normalize();
    const x = v().crossVectors(dir, lateral).normalize(),
      z = v().crossVectors(dir, x).normalize();
    const len = rng(0.149, 0.214) * (1 - 0.27 * t ** 9);
    const tip = start.clone().addScaledVector(dir, len).addScaledVector(up, 0.016);
    const c = new Color().setHSL(
      rng(0.202, 0.296),
      rng(0.4, 0.55),
      rng(0.236, 0.332) + t * 0.091,
      'srgb',
    );
    const root = s.vertex(
      start.clone().addScaledVector(dir, -0.01),
      0.5,
      0,
      c.clone().multiplyScalar(0.56),
    );
    const end = s.vertex(tip, 0.5, 1, c.clone().multiplyScalar(1.3));
    const mid = start.clone().addScaledVector(dir, len * 0.41);
    for (let j = 0; j < 4; j++) {
      const a = (Math.PI * j) / 2;
      const q = mid
        .clone()
        .addScaledVector(x, 0.0108 * Math.sin(a))
        .addScaledVector(z, 0.0077 * Math.cos(a));
      s.vertex(q, j % 2, 0.41, c.clone().multiplyScalar(j % 2 ? 0.82 : 1.17));
      const b = end + j + 1,
        next = end + 1 + ((j + 1) % 4);
      s.indices.push(root, b, next, next, b, end);
    }
  }
  return s.finish();
}

// A single indexed surface per crop. Blossom ends and stems share the same
// vertex-coloured material as the fruit. The longitudinal profiles include a
// slight indentation around the stalk of each apple and cherry.
const crops = {
  apple: {
    radius: 0.04,
    length: 0.071,
    stem: 0.026,
    colors: [0xb52e15, 0xe4b149],
    profile: [
      [0, 0.13],
      [0.25, 0.04],
      [0.53, 0],
      [0.83, 0.08],
      [1, 0.3],
      [0.96, 0.59],
      [0.78, 0.86],
      [0.47, 1],
      [0, 0.92],
    ],
  },
  cherry: {
    radius: 0.012,
    length: 0.023,
    stem: 0.047,
    colors: [0x770d20, 0xee3416],
    profile: [
      [0, 0.1],
      [0.38, 0],
      [0.8, 0.13],
      [1, 0.4],
      [0.89, 0.71],
      [0.57, 0.92],
      [0, 1],
    ],
  },
  pear: {
    radius: 0.036,
    length: 0.109,
    stem: 0.03,
    colors: [0x92a435, 0xe6bd4d],
    profile: [
      [0, 0],
      [0.27, 0.03],
      [0.39, 0.18],
      [0.51, 0.35],
      [0.82, 0.52],
      [1, 0.69],
      [0.92, 0.87],
      [0.53, 0.98],
      [0, 1],
    ],
  },
};

export function fruitCluster(surface, kind, attachment, rng) {
  const { radius, length, stem, colors, profile } = crops[kind];
  const count = kind === 'cherry' ? 2 : 1;
  const rotation = rng(0, Math.PI * 2);
  const sides = count === 2 ? 8 : 14;
  for (let i = 0; i < count; i++) {
    const angle = rotation + Math.PI * i;
    const scale = rng(0.77, 1.15);
    const top = attachment
      .clone()
      .add(radial(angle, radius * (count === 2 ? 1.24 : 0.28), -stem * scale));
    const stemEnd = top.clone().addScaledVector(up, -0.16 * length * scale);
    surface.tube(
      [attachment, attachment.clone().lerp(stemEnd, 0.5).add(radial(angle, 0.003)), stemEnd],
      count === 2 ? 0.0007 : 0.0015,
      0.0009,
      4,
      new Color(0x676126),
    );
    const blush = rng(0, 6.28);
    const ripe = rng(0.04, 0.66);
    const warm = new Color(colors[1]);
    const skin = new Color(colors[0]);
    let previous;
    for (const [r, h] of profile) {
      const ring = [];
      for (let j = 0; j < (r === 0 ? 1 : sides); j++) {
        const phi = (Math.PI * 2 * j) / sides;
        const point = top
          .clone()
          .add(radial(phi, r * radius * scale * (1 + 0.018 * Math.cos(5 * phi)), -length * h * scale));
        point.add(radial(angle, radius * h * 0.11));
        const pigment = skin.clone().lerp(warm, ripe * (0.54 + 0.43 * Math.cos(phi - blush)));
        pigment.multiplyScalar(rng(0.89, 1.06) * (0.88 + Math.sin(h * Math.PI) * 0.22 - 0.17 * h));
        ring.push(surface.vertex(point, j / sides, h, pigment));
      }
      if (previous) {
        for (let j = 0; j < sides; j++) {
          const next = (j + 1) % sides;
          const a = previous[j] ?? previous[0],
            b = previous[next] ?? previous[0];
          const c = ring[j] ?? ring[0],
            d = ring[next] ?? ring[0];
          if (a !== b) surface.indices.push(a, b, c);
          if (c !== d) surface.indices.push(c, b, d);
        }
      }
      previous = ring;
    }
  }
}
