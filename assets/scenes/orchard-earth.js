import { irregularGrain } from '../ground/grain.js';
import * as T from 'three';
import { random } from '../vegetation/geometry.js';
import { coverAt } from './plots.js';

// Coordinates in metres. Both the tree rows and the grass stay in world space.
// Noise is sampled before tessellation so changing mesh resolution never
// moves the wheel tracks relative to their planting mask.
const tile = 4;
const smooth = (v) => v * v * (3 - 2 * v);
const ramp = (a, b, v) => smooth(Math.min(1, Math.max(0, (v - a) / (b - a))));
function value(x, z) {
  let n = Math.imul(x, 0x83d2e9ef) ^ Math.imul(z, 0x26125ee9);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) / 2147483648;
}
function noise(x, z, period = 0) {
  const i = Math.floor(x),
    j = Math.floor(z),
    s = smooth(x - i),
    t = smooth(z - j);
  const k = period && i + 1 === period ? 0 : i + 1;
  const l = period && j + 1 === period * 2 ? 0 : j + 1;
  return (
    (1 - t) * ((1 - s) * value(i, j) + s * value(k, j)) +
    t * ((1 - s) * value(i, l) + s * value(k, l))
  );
}

export function terrainProfile(layout, x, z) {
  const half = layout.halfRoad;
  const base = layout.elevation(x, z);
  const dx = (x - layout.route(z)) / half;
  const hummock = noise(x * 1.7, z * 1.7) * 0.009 + noise(x * 5, z * 5) * 0.004;
  const fade =
    1 - ramp(layout.definition.length / 2 + 4, layout.definition.length / 2 + 24, Math.abs(z));
  const cover = coverAt(layout, x, z);
  if (Math.abs(dx) > 1.65 || !fade) return { height: base + hummock, ...cover };
  const drift =
    0.087 * Math.sin(0.27 * z + 0.3) +
    0.048 * Math.sin(0.81 * z + 0.8) +
    0.019 * Math.sin(1.92 * z);
  const spacing = 0.64 + 0.03 * Math.sin(z * 0.39 - 1.3);
  const offset = Math.abs(dx - drift);
  if (layout.plot && layout.definition.id === 'garden') {
    const foot = (1 - ramp(0.28, 0.97, offset + noise(x * 6, z * 3) * 0.12)) * fade;
    return {
      ...cover,
      height: base + hummock - 0.025 * foot,
      wear: Math.max(foot * 0.93, cover.wear),
    };
  }
  const distance = Math.abs(offset - spacing);
  const broken = noise(x * 5.1, z * 2.8) * 0.062 + noise(x * 13, z * 9.3) * 0.043;
  const width = 0.39 + 0.09 * noise(Math.sign(dx - drift), z * 0.63);
  const wear = (1 - ramp(0.104, width, distance + broken)) * fade;
  const wheel = 1 - ramp(0, 0.365, distance + 0.25 * broken);
  const rut = (0.034 + 0.017 * noise(dx, z * 0.57)) * wheel;
  const ridge =
    0.009 * (1 - ramp(0.1, 0.45, offset)) + 0.008 * (1 - ramp(0, 0.22, Math.abs(offset - 1)));
  return {
    ...cover,
    height: base + hummock * (1 - 0.72 * wear) + fade * (ridge - rut),
    wear: Math.max(cover.wear, wear),
  };
}

// One seamless 4 × 8 m detail map per surface. A shared strip at both edges
// keeps the material boundary outside the wheel ruts invisible. Large colour
// patches, the irregular track and the root stains are painted on the vertices.
function grains(cpu) {
  const w = cpu ? 256 : 768,
    h = w * 2;
  const rand = random(8034);
  function surface() {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    return { ctx, pixels: ctx.createImageData(w, h) };
  }
  const ground = surface(),
    lane = surface();
  const turf = ground.pixels.data,
    grit = lane.pixels.data;
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p += 4) {
      const u = x / w,
        v = y / w;
      const field =
        noise(u * 26, v * 26, 26) * 17 +
        noise(u * 71, v * 71, 71) * 24 +
        noise(u * 172, v * 172, 172) * 23;
      const fleck = 216 + field + rand(-31, 31);
      turf[p] = fleck + rand(-4, 4);
      turf[p + 1] = fleck + rand(-6, 4);
      turf[p + 2] = fleck - rand(3, 16);
      turf[p + 3] = 255;
    }
  }
  grit.set(turf);
  // Elliptical deposits have a light edge and a narrow occlusion skirt.
  // Wrap even the smallest marks at the tile boundaries.
  function mark(data, x, y, rx, ry, angle, light, straw) {
    const a = Math.cos(angle),
      b = Math.sin(angle);
    const r = Math.ceil(Math.max(rx, ry) * 1.22);
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const u = (i * a + j * b) / rx,
          v = (-i * b + j * a) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.46) continue;
        const p = 4 * (((x + i + w) % w) + ((y + j + h) % h) * w);
        const opacity = Math.min(1, (1.46 - d2) * 2.3);
        const c = light - d2 * 28 + v * 29;
        data[p] += opacity * (c + straw - data[p]);
        data[p + 1] += opacity * (c - data[p + 1]);
        data[p + 2] += opacity * (c - straw * 1.9 - data[p + 2]);
      }
  }
  const scale = w / tile;
  for (let n = 0; n < (cpu ? 4400 : 28000); n++) {
    const x = Math.floor(rand(0, w)),
      y = Math.floor(rand(0, h));
    const heading = noise((13 * x) / w, (13 * y) / w, 13) * 3 + rand(-1.4, 1.4);
    mark(
      turf,
      x,
      y,
      scale * rand(0.005, 0.035),
      scale * rand(0.0017, 0.0054),
      heading,
      rand(129, 262),
      rand(-9, 30),
    );
  }
  for (let n = 0; n < (cpu ? 2800 : 14600); n++) {
    const x = Math.floor(rand(0, w)),
      y = Math.floor(rand(0, h));
    const r = 0.55 + scale * (0.002 + 0.014 * rand() ** 4);
    mark(grit, x, y, r, r * rand(0.43, 0.91), rand(0, Math.PI), rand(124, 272), rand(-14, 12));
    if (n % 16 === 0)
      mark(grit, x, y, scale * rand(0.012, 0.044), 0.55, rand(1.26, 1.82), rand(160, 205), 5);
  }
  for (let x = 0; x < w; x++) {
    const dx = Math.abs(x / w - 0.5) * tile;
    const road = ramp(0.08, 0.46, dx) * (1 - ramp(0.91, 1.4, dx));
    for (let p = x * 4; p < grit.length; p += 4 * w) {
      for (let i = 0; i < 3; i++) grit[p + i] = turf[p + i] + road * (grit[p + i] - turf[p + i]);
    }
  }
  return [ground, lane].map(({ ctx, pixels }) => {
    ctx.putImageData(pixels, 0, 0);
    const map = new T.CanvasTexture(ctx.canvas);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    return new T.MeshStandardMaterial({
      map,
      bumpMap: cpu ? null : map,
      bumpScale: 0.26,
      vertexColors: true,
      roughness: 0.96,
    });
  });
}

function axis(start, step, limit) {
  const pts = [start];
  const count = Math.ceil((limit - start) / step);
  for (let i = 1; i <= count; i++) pts.push(start + ((limit - start) * i) / count);
  for (let stride = step * 1.24; pts.at(-1) < 350; stride = Math.min(28, stride * 1.22))
    pts.push(pts.at(-1) + stride);
  return pts;
}

export function createEarth(layout, { cpu = false } = {}) {
  const { width, length, id } = layout.definition;
  const root = new T.Group();
  root.name = 'Sod and cart track';
  const [field, road] = grains(cpu);
  irregularGrain(field);
  const verge = tile / 2;
  const bank = axis(verge, cpu ? 0.93 : 0.38, width / 2 + 4);
  const half = axis(0, cpu ? 0.76 : 0.2, length / 2 + 5);
  const rows = half
    .slice(1)
    .reverse()
    .map((z) => -z)
    .concat(half);
  const n = cpu ? 26 : 80;
  const track = Array.from({ length: n + 1 }, (_, i) => (tile * i) / n - verge);
  const color = new T.Color();
  const turf = new T.Color(id === 'garden' ? 0x557839 : 0x748343);
  const olive = new T.Color(0x4b612e),
    straw = new T.Color(0xbdac5e);
  const earth = new T.Color(0xa07c5b),
    dry = new T.Color(0xddc397);
  const mulch = new T.Color(0x746044);
  const trunks = layout.entries.map((t) => ({
    x: t.x,
    z: t.z,
    r: Math.min(4.2, 0.45 + t.height * 0.37),
  }));
  const soil = new T.Color();

  function strip(columns, mat) {
    const nx = columns.length,
      nz = rows.length,
      total = nx * nz;
    const xyz = new Float32Array(total * 3),
      rgb = new Float32Array(total * 3),
      uv = new Float32Array(total * 2);
    const triangles = new (total < 65536 ? Uint16Array : Uint32Array)((nx - 1) * (nz - 1) * 6);
    let k = 0;
    for (let j = 0; j < nz; j++) {
      const z = rows[j];
      const nearby = trunks.filter((t) => Math.abs(t.z - z) < t.r);
      for (let i = 0; i < nx; i++) {
        const x = columns[i] + layout.route(z),
          v = j * nx + i;
        const { height, wear, wet: moist, mow, rough } = terrainProfile(layout, x, z);
        const fine = noise(x * 3.5, z * 3.5);
        const wet =
          0.5 + noise(x * 0.23, z * 0.24) * 0.32 + noise(x * 0.85, z * 0.68) * 0.16 + fine * 0.16;
        const warm = ramp(0.42, 0.85, wet);
        color
          .copy(olive)
          .lerp(turf, ramp(0.1, 0.54, wet))
          .lerp(straw, warm * (0.85 - 0.46 * mow));
        color.lerp(olive, 0.61 * moist).lerp(straw, 0.06 * mow + 0.21 * rough);
        let shade = 1;
        if (layout.plot && id === 'orchard') {
          const dx = x - 1.99,
            dz = z - 26.68;
          shade *= 1 - 0.62 * Math.exp(-dx * dx * 3.75 - dz * dz * 1.89);
          const h = Math.hypot(
            Math.max(0, Math.abs(x - 4.28) - 2.2),
            Math.max(0, Math.abs(z + 33) - 1.7),
          );
          shade *= 1 - 0.6 * Math.exp(-h * h * 0.93);
        }
        for (const trunk of nearby) {
          const d2 = (trunk.x - x) ** 2 + (trunk.z - z) ** 2;
          const r2 = trunk.r * trunk.r;
          if (d2 > r2) continue;
          shade *= 0.98 - 0.4 * (1 - d2 / r2) ** 2;
          const rootPatch = 1 - ramp(0.03, 0.8 + fine * 0.24, d2);
          shade *= 1 - 0.41 * rootPatch;
          color.lerp(mulch, rootPatch * 0.88);
        }
        if (wear > 0) {
          const dust = 0.51 + noise(x * 2.4, z * 0.81) * 0.33 + fine * 0.28;
          color.lerp(soil.copy(earth).lerp(dry, ramp(0, 1, dust)), Math.sqrt(wear));
        }
        color.multiplyScalar(shade * (1.04 + 0.13 * fine + 0.19 * noise(x * 0.092, z * 0.088)));
        color.toArray(rgb, v * 3);
        xyz[3 * v] = x;
        xyz[3 * v + 1] = height;
        xyz[3 * v + 2] = z;
        uv[2 * v] = 0.5 + columns[i] / tile;
        uv[2 * v + 1] = -z / (tile * 2);
        if (i && j) {
          const a = v - nx - 1;
          triangles[k++] = a;
          triangles[k++] = v - 1;
          triangles[k++] = v;
          triangles[k++] = v;
          triangles[k++] = a + 1;
          triangles[k++] = a;
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(xyz, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    g.setIndex(new T.BufferAttribute(triangles, 1));
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, mat);
    mesh.name = mat === road ? 'Wheel tracks' : 'Orchard floor';
    mesh.receiveShadow = true;
    root.add(mesh);
    return g.attributes.normal;
  }
  const left = strip(
    bank
      .slice()
      .reverse()
      .map((x) => -x),
    field,
  );
  const middle = strip(track, road);
  const right = strip(bank, field);
  // The wheel track has its own UV island. Average neighbouring normals
  // explicitly where the two densities of triangles meet.
  const normal = new T.Vector3(),
    other = new T.Vector3();
  function join(a, i, b, j) {
    normal.fromBufferAttribute(a, i).add(other.fromBufferAttribute(b, j)).normalize();
    a.setXYZ(i, normal.x, normal.y, normal.z);
    b.setXYZ(j, normal.x, normal.y, normal.z);
  }
  for (let j = 0; j < rows.length; j++) {
    join(left, (j + 1) * bank.length - 1, middle, j * track.length);
    join(middle, (j + 1) * track.length - 1, right, j * bank.length);
  }
  return root;
}
