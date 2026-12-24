import { point, tint } from './geometry.js';
import { tau } from './catalog.js';

const offset = (p, a, r, h) => point(p.x + Math.sin(a) * r, p.y + h, p.z + Math.cos(a) * r);

// Integrate the leaf's tangent along its length. Outer, older leaves bend
// farther than the central shoots. A raised midrib runs along each blade.
export function blade(g, rand, base, species, length, angle, moisture, mown, age, ground = base.y) {
  const width = species.width * (0.72 + rand() * 0.65);
  const tip = tint(species.color, 0.71 + 0.5 * rand()).lerp(tint(0xb9b053), 0.23 * (1 - moisture));
  const dry = rand() < 0.025 + 0.29 * (1 - moisture) ** 3;
  if (dry) tip.lerp(tint(0xb99a58), 0.73);
  const bottom = tint(species.id === 'fescue' ? 0x69392b : 0x433a1c).lerp(tip, 0.16);
  const start = 0.08 + age * 0.71;
  const bend = (0.56 + age * 0.83) * species.droop * (0.82 + 0.31 * rand()) * (mown ? 0.41 : 1);
  const spin = (rand() - 0.5) * 2.7,
    twist = (rand() - 0.5) * 1.13;
  const p = base.clone();
  const steps = mown ? 3 : 7;
  let inspection;
  for (let step = 0; step <= steps; step++) {
    const t = step / steps;
    const a = angle + twist * t * t;
    const tilt = start + bend * t ** 1.55;
    if (step > 0) {
      const d = length / steps;
      const slope = start + bend * ((step - 0.5) / steps) ** 1.55;
      p.x += Math.sin(a) * Math.sin(slope) * d;
      p.y += Math.cos(slope) * d;
      p.z += Math.cos(a) * Math.sin(slope) * d;
    }
    const axis = point(Math.sin(a) * Math.sin(tilt), Math.cos(tilt), Math.cos(a) * Math.sin(tilt));
    const n = point(Math.cos(a), 0, -Math.sin(a)).applyAxisAngle(axis, spin * t);
    const w = 0.5 * width * (0.68 + 0.32 * Math.min(t * 4, 1)) * (mown ? 1 : 1 - 0.98 * t ** 2.4);
    const color = bottom
      .clone()
      .lerp(tip, Math.sqrt(t))
      .multiplyScalar(0.61 + 0.56 * t);
    if (step === steps && (mown || age > 0.83)) color.lerp(tint(0xe0c374), mown ? 0.32 : 0.56);
    const h = p.y - ground;
    if (step === steps - 1) inspection = p.clone();
    const i = g.vertex(p.clone().addScaledVector(n, w), tint(color, 0.85), h, 0);
    g.vertex(p.clone().addScaledVector(n.clone().cross(axis), 0.34 * w), tint(color, 1.21), h, 0.5);
    g.vertex(p.clone().addScaledVector(n, -w), color, h, 1);
    if (step) g.join(i - 3, i, 3);
  }
  return inspection;
}

export function culm(g, rand, base, species, H, angle, moisture) {
  const id = species.id;
  const color = tint(0xbbbe6b).lerp(tint(species.color), 0.3 + 0.37 * moisture);
  const at = (t) => offset(base, angle, t ** 1.65 * H * 0.19, t * H);
  const start = id === 'timothy' ? 0.88 : id === 'oatgrass' ? 0.68 : 0.77;
  let from = base;
  for (const t of [0.31, 0.57, start, 1]) {
    const p = at(t);
    g.stem(from, p, Math.min(0.0021, H * 0.004) * (1 - t * 0.47), color, base.y);
    if (t < start)
      blade(
        g,
        rand,
        p,
        species,
        H * (0.52 - 0.41 * t),
        angle + (t < 0.5 ? 0 : Math.PI),
        moisture,
        false,
        0.38,
        base.y,
      );
    from = p;
  }
  const spike = tint(
    id === 'fescue' ? 0x995b42 : id === 'canary' ? 0xb69c82 : id === 'oatgrass' ? 0xe4c478 : 0xb4be66,
  );
  if (id === 'timothy') {
    // Cylindrical spike with a compact spiral of short bristles.
    const h = H * (1 - start);
    g.stem(at(start), at(1), 0.0027, spike, base.y, 0.9);
    for (let j = 0; j < 94; j++) {
      const p = at(start).lerp(at(1), j / 94);
      const a = angle + j * 2.4;
      const q = offset(p, a, 0.0047, 0.005 + 0.033 * h * rand());
      const tone = tint(spike, 0.67 + 0.55 * rand());
      g.leaf(p, q, 0.0026, tone, base.y, j);
      if (j % 2 === 0) g.stem(q, offset(q, a, 0.0012, 0.003), 0.00024, tone, base.y, 0.08);
    }
    return at(start).lerp(at(1), 0.5);
  }
  const dense = id === 'canary' || id === 'cocksfoot';
  const branches = id === 'canary' ? 24 : id === 'oatgrass' ? 17 : id === 'cocksfoot' ? 8 : 12;
  for (let j = 0; j < branches; j++) {
    const t = j / branches;
    const a = angle + j * 2.4 + rand() * 0.28;
    const p = at(start).lerp(at(1), t);
    const reach = H * (0.38 + 0.42 * rand()) * (1 - t * 0.81);
    const q = offset(
      p,
      a,
      reach * (id === 'canary' ? 0.046 : dense ? 0.09 : 0.16),
      reach * (dense ? 0.11 : 0.12),
    );
    g.stem(p, q, 0.00052, color, base.y, 0.42);
    for (let k = 0; k < (dense ? 7 : 3); k++) {
      const b = a + 2.4 * k;
      const u = p.clone().lerp(q, dense ? 0.65 + 0.35 * rand() : 1 - k * 0.24);
      const length = Math.min(0.018, 0.026 * H) * (0.74 + 0.49 * rand());
      const s = offset(u, b, length * (0.3 + rand() * 0.38), length);
      const tone = tint(spike, 0.54 + 0.74 * rand());
      g.leaf(u, s, length * (dense ? 0.18 : 0.13), tone, base.y, b);
      if (dense && k % 2 === 1)
        g.leaf(
          u,
          offset(u, b - 0.44, length * 0.5, length * 0.8),
          length * 0.12,
          tint(tone, 0.75),
          base.y,
          b,
        );
      if (id === 'oatgrass' || id === 'fescue')
        g.stem(s, offset(s, b, 0.003, 0.011), 0.00029, spike, base.y, 0.1);
    }
  }
  return at(start).lerp(at(1), 0.6);
}

export function accent(g, rand, p, kind, height) {
  const angle = rand() * tau;
  const green = tint(0x649031, 0.63 + 0.53 * rand());
  if (kind === 'litter') {
    const brown = tint(0x6d401e).lerp(tint(0xab7134), rand());
    const q = offset(p, angle, 0.047 + 0.066 * rand(), 0.009);
    g.leaf(p, q, 0.018 + 0.016 * rand(), brown, p.y, 0.45 * rand());
    g.stem(p, q, 0.0018, tint(brown, 1.42), p.y);
    return;
  }
  if (kind === 'moss') {
    for (let k = 0; k < 38; k++) {
      const a = angle + 2.4 * k;
      const b = offset(p, a, 0.06 * Math.sqrt(k / 38), -0.006);
      const q = offset(b, a, 0.009, 0.016 + 0.023 * rand());
      g.leaf(b, q, 0.011, tint(green, 0.47 + 0.44 * rand()), p.y, a);
    }
    return;
  }
  if (kind === 'clover') {
    const top = offset(p, angle, 0.038, 0.039 + rand() * 0.034);
    g.stem(p, top, 0.0012, green, p.y);
    for (let k = 0; k < 3; k++) {
      const a = angle + (tau * k) / 3;
      // Paired rounded lobes, sharing a stem.
      for (const side of [-1, 1]) {
        const center = offset(top, a + side * 0.32, 0.014, 0.005);
        const c = g.vertex(center, tint(green, 0.93), center.y - p.y);
        for (let j = 0; j <= 9; j++) {
          const t = (tau * j) / 9;
          const b = offset(
            offset(center, a, 0.015 * Math.cos(t), 0.004 * Math.cos(t)),
            a + Math.PI / 2,
            0.008 * Math.sin(t),
            0,
          );
          const i = g.vertex(b, tint(green, 0.77 + 0.36 * Math.cos(t)), b.y - p.y);
          if (j > 0) g.face(c, i - 1, i);
        }
      }
    }
    return;
  }
  const daisy = kind === 'daisy';
  const top = offset(p, angle, height * 0.14, height);
  g.stem(p, top, 0.00165, green, p.y);
  for (let j = 0; j < 6; j++) {
    const b = p.clone().lerp(top, daisy ? 0.11 * j : 0.02);
    g.leaf(b, offset(b, angle + j * 2.4, 0.075, 0.035), 0.011, green, p.y, 0.29);
  }
  for (let j = 0; j < (daisy ? 25 : 55); j++) {
    const a = angle + j * 2.4,
      inner = daisy ? j > 14 : j > 35;
    const tip = offset(
      top,
      a,
      (inner ? 0.008 : 0.024) * (0.8 + 0.43 * rand()),
      0.002 + 0.007 * rand() + (inner ? 0.007 : 0),
    );
    g.leaf(
      top,
      tip,
      daisy ? 0.0037 : 0.0019,
      tint(daisy && !inner ? 0xfff9e6 : inner ? 0xffac0f : 0xffd82b, 0.74 + 0.3 * rand()),
      p.y,
    );
  }
}
