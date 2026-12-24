import * as T from 'three';
import { random } from '../vegetation/geometry.js';

const point = (x, y, z) => new T.Vector3(x, y, z);
const X = point(1, 0, 0),
  Y = point(0, 1, 0);
const tau = 2 * Math.PI;
const shade = (hex, value) => new T.Color(hex).multiplyScalar(value);

// Grain runs along local X on each sawn piece. Warp the fibres around knots.
// Keep it independent of canvas and browser colour conversion.
function timberGrain() {
  const w = 512,
    h = 256,
    pixels = new Uint8Array(w * h * 4);
  const pick = random(156);
  const fibres = Float32Array.from({ length: h }, () => pick(-0.08, 0.1));
  const knots = [
    [0.21, 0.23],
    [0.65, 0.78],
    [0.88, 0.37],
  ];
  for (let i = 0; i < h; i++)
    for (let j = 0; j < w; j++) {
      const u = j / w,
        v = i / h;
      let warp = v + 0.006 * Math.cos(u * 8 + v * 5) + 0.012 * Math.sin(v * 16 + u * 5);
      let dark = 0;
      for (const [a, b] of knots) {
        const dx = (u - a) * 3.5,
          dy = v - b,
          d = dx * dx + dy * dy;
        warp -= (0.0013 * dy) / (d + 0.0008);
        dark += 0.58 * Math.exp(-d * 820);
      }
      const band = Math.abs(Math.sin((warp + 0.004 * Math.cos(123 * warp)) * 111));
      const k =
        0.83 +
        fibres[(Math.floor(warp * h) + h) % h] -
        0.21 * band ** 12 -
        dark +
        pick(-0.06, 0.06);
      const n = 4 * (i * w + j);
      pixels[n] = pixels[n + 1] = pixels[n + 2] = 255 * T.MathUtils.clamp(k, 0.16, 1);
      pixels[n + 3] = 255;
    }
  const tex = new T.DataTexture(pixels, w, h);
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Slightly irregular turned fruit with dark hollows at the stem and blossom.
function fruitShape(pear, coarse) {
  const geometry = new T.SphereGeometry(1, coarse ? 6 : 10, coarse ? 5 : 9);
  const p = geometry.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const az = Math.atan2(z, x);
    const r =
      (pear ? 0.87 - 0.36 * y + 0.13 * Math.cos(4 * y + 1.6) : 1 + 0.105 * y) *
      (1 + 0.04 * Math.cos(5 * az) * y * y);
    const neck = (pear ? 0.1 : -0.23) * Math.max(y, 0) ** 9;
    p.setXYZ(i, x * r + 0.058 * y * y, y + neck + 0.09 * Math.max(-y, 0) ** 8, z * r);
    const c = 0.83 + 0.16 * y - 0.32 * Math.abs(y) ** 9;
    colors.push(c, 0.88 * c + 0.19 * x, c * 0.91);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function leafShape() {
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -0.5, 0.08, 0, -0.16, 0.1, -0.22, -0.14, 0.02, 0, -0.16, 0.07, 0.21, 0.2, 0.12, -0.17, 0.2,
        0.02, 0, 0.2, 0.06, 0.14, 0.5, 0.16, 0.04,
      ],
      3,
    ),
  );
  g.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 5, 1, 5, 2, 2, 5, 6, 2, 6, 3, 4, 7, 5, 5, 7, 6]);
  g.computeVertexNormals();
  return g;
}

// A scale-study shed inspired by a Slovak fruit store. Single bays, loose
// fieldstone footing, vertical boards, ventilated gables and a split shingle roof.
export function createLife(layout, { cpu = false } = {}) {
  const root = new T.Group();
  root.name = 'Ovocný sad · Harvest';
  if (layout.definition.id !== 'orchard') return root;
  const rng = random(913723),
    height = layout.elevation;
  const batches = [];
  const woodMap = cpu ? null : timberGrain();
  function batch(name, geometry, options = {}, cast = true) {
    const instances = [];
    batches.push({ name, geometry, options, cast, instances });
    return (position, rotation, size, color) =>
      instances.push([new T.Matrix4().compose(position, rotation, size), color]);
  }
  const timber = batch('Split timber', new T.BoxGeometry(), {
    map: woodMap,
    bumpMap: woodMap,
    bumpScale: 0.0005,
  });
  const hardware = batch('Iron fittings', new T.BoxGeometry(), {
    metalness: 0.42,
    roughness: 0.63,
  });
  const stone = batch('Fieldstone', new T.DodecahedronGeometry(1));
  const apples = batch('Windfalls', fruitShape(false, cpu), {
    vertexColors: true,
    roughness: 0.49,
  });
  const pears = batch('Pears in crates', fruitShape(true, cpu), {
    vertexColors: true,
    roughness: 0.51,
  });
  const leaves = batch('Leaf litter', leafShape(), { side: T.DoubleSide }, false);
  const identity = new T.Quaternion();
  const turn = (angle) => new T.Quaternion().setFromAxisAngle(Y, angle);
  const mottled = (base, spread = 0.25) => shade(base, rng(1 - spread, 1 + spread));
  const wallTurn = 0.14;
  const gable = point(Math.sin(wallTurn), 0, Math.cos(wallTurn));
  function beam(a, b, h, w, tint, roll = 0, put = timber) {
    const dir = b.clone().sub(a);
    const size = point(dir.length(), h, w);
    // Lock the cross-slope axis to horizontal even on the opposite roof face.
    // Rotating the long axis alone would let one half of the roof twist.
    dir.normalize();
    const side = new T.Vector3().crossVectors(dir, Y);
    if (side.lengthSq() < 1e-10) side.copy(gable);
    else side.normalize();
    const normal = new T.Vector3().crossVectors(side, dir);
    const rot = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().makeBasis(dir, normal, side),
    );
    if (roll) rot.multiply(new T.Quaternion().setFromAxisAngle(X, roll));
    put(a.clone().lerp(b, 0.5), rot, size, tint);
  }
  function place(x, z, yaw, lift = 0) {
    const origin = point(x, height(x, z) + lift, z),
      twist = turn(yaw);
    return (dx, y, dz) => point(dx, y, dz).applyQuaternion(twist).add(origin);
  }
  function fruit(put, at, r, angle, color, stem) {
    const rot = new T.Quaternion().setFromEuler(new T.Euler(angle, rng(0, tau), rng(-0.55, 0.55)));
    const h = put === pears ? r * 1.34 : r * 0.94;
    put(at, rot, point(r, h, r), color);
    if (stem) {
      const tip = (k) =>
        point(0.13 * r * k, h * k, 0)
          .applyQuaternion(rot)
          .add(at);
      beam(tip(0.72), tip(put === pears ? 1.36 : 1.09), 0.003, 0.003, new T.Color(0x503820));
    }
  }

  // Split rails follow the terrain rather than floating on a flat foundation.
  for (const side of [-1, 1]) {
    let prev;
    for (let i = 0; i <= 32; i++) {
      const z = -37 + i * 2.31 + rng(-0.17, 0.17),
        x = side * (37.3 + 0.36 * Math.sin(z * 0.18) + rng(-0.08, 0.08));
      const base = point(x, height(x, z), z);
      const axis = point(rng(-0.085, 0.085), 1, rng(-0.07, 0.07));
      const post = (y) => base.clone().addScaledVector(axis, y);
      const cap = rng(1.04, 1.32);
      beam(post(-0.16), post(cap), rng(0.102, 0.139), 0.135, mottled(0x80705a), rng(-0.25, 0.25));
      if (!cpu) {
        // Flecks of pale grey-green lichen on the inward face.
        for (let k = 0; k < 6; k++) {
          const centre = post(rng(0.05, cap - 0.08));
          centre.x -= 0.064 * side;
          centre.z += rng(-0.036, 0.036);
          stone(
            centre,
            identity,
            point(0.011, rng(0.02, 0.055), rng(0.012, 0.036)),
            mottled(0x95956a),
          );
        }
      }
      const rails = [0.4, 0.84].map((y) =>
        post(y + rng(-0.052, 0.052)).add(point(-side * 0.077, 0, 0)),
      );
      if (prev)
        rails.forEach((end, j) => {
          const start = prev[j],
            extra = end.clone().sub(start).normalize().multiplyScalar(0.056);
          beam(
            start.clone().sub(extra),
            end.clone().add(extra),
            rng(0.084, 0.143),
            0.056,
            mottled(0x907d61),
            rng(-0.08, 0.08),
          );
        });
      prev = rails;
    }
  }

  const wall = place(4.28, -33, wallTurn, 0.31);
  const dark = () => mottled(0x584434),
    timberTint = () => mottled(0x886544, 0.38);
  // Bed stones and low recessed wall core to keep genuine cracks dark.
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const length = j ? 1.8 : 2.25;
      for (let i = -length; i <= length + 0.01; i += 0.38) {
        const p = j ? wall(sign * 2.2, -0.21, i) : wall(i, -0.21, sign * 1.8);
        stone(p, turn(rng(-0.2, 0.2)), point(0.33, rng(0.22, 0.31), 0.32), mottled(0x867e6b));
      }
    }
  }
  beam(wall(-2.22, 1.1, 0), wall(2.22, 1.1, 0), 2.46, 3.52, new T.Color(0x241d19));
  beam(wall(-2.33, 0.08, 0), wall(2.33, 0.08, 0), 0.18, 3.78, dark());

  const pitch = 0.88,
    top = 4.42;
  const roofY = (x) => top - Math.abs(x) * pitch;
  for (const sign of [-1, 1]) {
    // Side walls and gable ends. Central vent, door and small utility window.
    for (let j = 0; j < 22; j++) {
      const z = -1.8 + (3.6 * (j + 0.5)) / 22;
      beam(
        wall(sign * 2.25, rng(0.035, 0.11), z),
        wall(sign * 2.25, 2.41, z),
        0.155,
        0.072,
        timberTint(),
        Math.PI * 0.5,
      );
    }
    const z = sign * 1.8;
    for (let j = -13; j <= 13; j++) {
      const x = j / 6;
      let bottom = rng(0.038, 0.094);
      const board = (a, b) =>
        beam(wall(x, a, z), wall(x, b, z), 0.159, 0.068, timberTint(), rng(-0.018, 0.018));
      if (sign === 1 && j >= -7 && j <= -1) bottom = 2.13;
      if (sign === 1 && j >= 4 && j <= 8) {
        board(bottom, 0.98);
        bottom = 1.8;
      }
      if (Math.abs(j) <= 1) {
        board(bottom, 3.04);
        bottom = 3.6;
      }
      board(bottom, roofY(x));
    }
    beam(wall(-2.4, 2.29, sign * 1.86), wall(2.4, 2.29, sign * 1.86), 0.164, 0.103, dark());
    for (const x of [-2.22, 2.22]) beam(wall(x, 0.09, z), wall(x, 2.38, z), 0.17, 0.17, dark());
    // Attic louvres.
    for (let j = 0; j < 5; j++)
      beam(
        wall(-0.27, 3.08 + j * 0.115, z),
        wall(0.27, 3.08 + j * 0.115, z),
        0.07,
        0.08,
        dark(),
        0.4,
      );
  }
  // Front door. Mortised bracing and two dark wrought straps with bolts.
  for (let i = 0; i < 7; i++) {
    const x = -1.17 + i * 0.167;
    beam(wall(x, 0.12, 1.822), wall(x, 2.11, 1.822), 0.159, 0.052, mottled(0x63523e));
  }
  for (const x of [-1.27, -0.067, 0.56, 1.44]) {
    const door = x < 0;
    beam(
      wall(x, door ? 0.09 : 0.91, 1.865),
      wall(x, door ? 2.17 : 1.84, 1.865),
      0.102,
      0.09,
      dark(),
    );
  }
  for (const y of [0.48, 1.81]) {
    beam(wall(-1.2, y, 1.862), wall(-0.128, y, 1.862), 0.126, 0.051, timberTint());
    beam(
      wall(-1.31, y, 1.922),
      wall(-0.72, y, 1.922),
      0.046,
      0.018,
      new T.Color(0x382f2a),
      0,
      hardware,
    );
    for (const x of [-1.24, -1.13, -0.88, -0.77])
      stone(wall(x, y, 1.938), identity, point(0.011, 0.011, 0.012), new T.Color(0x282724));
  }
  beam(wall(-1.165, 0.55, 1.86), wall(-0.186, 1.745, 1.86), 0.103, 0.048, timberTint());
  beam(wall(-1.38, 2.15, 1.87), wall(0.027, 2.15, 1.87), 0.12, 0.12, dark());
  beam(
    wall(-0.33, 1.014, 1.924),
    wall(-0.04, 1.014, 1.924),
    0.055,
    0.02,
    new T.Color(0x342c21),
    0,
    hardware,
  );
  for (const y of [0.954, 1.39, 1.817]) {
    beam(
      wall(0.46, y, 1.855),
      wall(1.54, y, 1.855),
      y === 1.39 ? 0.042 : 0.089,
      y === 0.954 ? 0.19 : 0.065,
      dark(),
    );
  }
  beam(wall(1, 0.94, 1.85), wall(1, 1.82, 1.85), 0.046, 0.049, dark());
  for (const x of [0.795, 1.205])
    for (const y of [1.17, 1.6])
      beam(wall(x - 0.18, y, 1.79), wall(x + 0.18, y, 1.79), 0.38, 0.024, mottled(0x475152));
  for (let i = -1; i <= 1; i++) {
    stone(
      wall(-0.67 + i * 0.48, -0.15, 2.05),
      turn(0.1),
      point(0.45, 0.27, 0.44),
      mottled(0x837962),
    );
    stone(
      wall(-0.67 + i * 0.47, -0.28, 2.45),
      turn(0.15),
      point(0.45, 0.25, 0.42),
      mottled(0x79715e),
    );
  }

  // Each row overlaps its predecessor. The timber ends project beyond the
  // wall by a half metre to shelter the gable and expose the rafters.
  const shingle = () => mottled(0x665949, 0.32);
  for (const side of [-1, 1]) {
    const slope = (x, z, lift = 0) => wall(side * x, roofY(x) + lift, z);
    for (let j = 0; j <= 8; j++) {
      const z = -2.18 + 0.545 * j;
      beam(slope(0, z, -0.035), slope(2.77, z, -0.035), 0.14, 0.115, dark());
    }
    for (const sign of [-1, 1]) {
      const z = 2.244 * sign;
      beam(slope(0, z, 0.06), slope(2.82, z, 0.06), 0.168, 0.087, timberTint());
    }
    const n = cpu ? 8 : 14;
    for (let j = 0; j < n; j++) {
      const lo = (j * 2.78) / n,
        hi = ((j + 1) * 2.78) / n;
      beam(slope(lo, 0, 0.023), slope(hi, 0, 0.023), 0.081, 4.44, dark());
      for (let z = -2.24; z < 2.23; ) {
        const w = Math.min(2.245 - z, cpu ? rng(0.28, 0.42) : rng(0.118, 0.195));
        beam(
          slope(lo, z + w * 0.5, 0.105),
          slope(hi + rng(0.025, 0.054), z + w * 0.5, 0.152),
          0.043,
          w * 0.987,
          shingle(),
        );
        z += w;
      }
    }
  }
  beam(wall(0, top + 0.148, -2.34), wall(0, top + 0.148, 2.34), 0.145, 0.2, dark());
  // Slender gathering ladder leaning against the wall outside the door.
  const rung = (x, t) => wall(x, 0.31 * t - 0.34, 2.55 - 0.079 * t);
  for (const x of [-2.16, -1.67]) beam(rung(x, 0), rung(x, 8.8), 0.062, 0.068, timberTint());
  for (let i = 1; i <= 8; i++)
    beam(rung(-2.18, i), rung(-1.65, i), 0.039, 0.057, mottled(0xad8861));

  // Slatted reusable harvest boxes with weathered corner blocks and nail heads.
  function crate(x, z, yaw, lift, filled) {
    const local = place(x, z, yaw, lift);
    const pine = () => mottled(0x977247, 0.21);
    for (let j = -2; j <= 2; j++)
      beam(local(-0.31, 0.018, j * 0.084), local(0.31, 0.018, j * 0.084), 0.035, 0.08, pine());
    for (const s of [-1, 1]) {
      for (const e of [-1, 1]) {
        const block = (y) => local(0.277 * s, y, e * 0.176);
        beam(block(0.02), block(0.314), 0.045, 0.044, pine());
      }
      for (let j = 0; j < 4; j++) {
        const y = 0.066 + 0.069 * j;
        beam(local(-0.31, y, 0.209 * s), local(0.31, y, 0.209 * s), 0.052, 0.019, pine());
        beam(local(s * 0.302, y, -0.2), local(s * 0.302, y, 0.2), 0.052, 0.018, pine());
        if (!cpu)
          for (const e of [-1, 1]) {
            const nail = local(0.277 * e, y, 0.22 * s);
            stone(nail, turn(yaw), point(0.0045, 0.0045, 0.0028), new T.Color(0x443931));
          }
      }
    }
    if (filled)
      for (let layer = 0; layer < 4; layer++)
        for (let i = -3; i <= 3; i++)
          for (let j = -2; j <= 2; j++) {
            // The two bottom layers are only visible through the slats.
            if (layer < 2 && Math.abs(i) < 3 && Math.abs(j) < 2) continue;
            if (layer === 3 && ((Math.abs(i) === 3 && Math.abs(j) === 2) || rng() < 0.11)) continue;
            const p = local(
              i * 0.073 + rng(-0.004, 0.004),
              0.077 + 0.074 * layer + rng(-0.006, 0.006),
              j * 0.067 + rng(-0.005, 0.005),
            );
            fruit(
              pears,
              p,
              rng(0.03, 0.035),
              rng(-1.24, 1.24),
              mottled(rng() < 0.36 ? 0xb8973c : 0xacac49),
              layer === 3,
            );
          }
  }
  crate(1.91, 26.39, -0.16, -0.008, false);
  crate(1.91, 26.39, -0.11, 0.306, true);
  crate(2.08, 27.0, 0.39, -0.009, true);
  crate(layout.route(-12.35) - 1.92, -12.35, 0.45, -0.008, false);

  // Windfalls and curled leaves collect in streaks on the leeward side.
  const scatter = random(21351);
  const tones = [0x95782d, 0x735634, 0x86753f, 0xab783e, 0x6e6c2d];
  for (const tree of layout.entries) {
    const count = cpu ? 10 : 51;
    for (let i = 0; i < count; i++) {
      const a = scatter(0, tau),
        dist = scatter(0.27, 2.44);
      const x = tree.x + 0.23 + dist * Math.cos(a),
        z = tree.z + dist * Math.sin(a);
      if (Math.abs(x - layout.route(z)) < 1.18) continue;
      const p = point(x, height(x, z), z);
      if (i < 5 && tree.kind === 'apple') {
        const r = scatter(0.031, 0.048);
        p.y += r * 0.81;
        fruit(apples, p, r, scatter(-2, 2), mottled(scatter() < 0.7 ? 0xac3b21 : 0xb68532), !cpu);
      } else {
        const length = scatter(0.065, 0.155);
        p.y += scatter(0.002, 0.009);
        leaves(
          p,
          turn(scatter(-1, 1) * 1.82),
          point(length, length, length),
          mottled(tones[Math.floor(scatter() * tones.length)]),
        );
      }
    }
  }
  for (const { name, geometry, options, cast, instances } of batches) {
    const material = new T.MeshStandardMaterial({ roughness: 0.89, ...options });
    const mesh = new T.InstancedMesh(geometry, material, instances.length);
    mesh.name = name;
    instances.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  return root;
}
