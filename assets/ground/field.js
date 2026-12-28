import * as T from 'three';
import { byCover, clamp, grasses, random, tau } from './catalog.js';
import { point, Strips, tint, windSurface } from './geometry.js';

const TILE = 2;
const layers = [
  { range: 3.25, samples: 48, width: 0.14, blades: 6, segments: 3 },
  { range: 8.25, samples: 21, width: 0.23, blades: 5, segments: 2 },
  { range: 22, samples: 7, width: 0.41, blades: 4, segments: 1 },
];

// Cheap silhouettes for the streamed scene. The lab specimens instead use
// fully folded leaves, stems and individual spikelets. Keep the anchor at y=0.
function cluster(species, lod, flower) {
  const rand = random(241 + species);
  const s = grasses[species],
    g = new Strips();
  const { blades, segments } = layers[lod];
  const spread = lod === 0 ? 0.038 : lod === 1 ? 0.082 : 0.16;
  for (let j = 0; j < blades; j++) {
    const heading = j * 2.4 + rand() * 0.7;
    const ax = Math.cos(heading),
      az = Math.sin(heading);
    const reach = 0.27 + 0.64 * rand();
    const H = 0.43 + 0.51 * rand();
    const width = spread * (0.77 + rand() * 0.5) * (0.77 + s.width / 0.025);
    const green = tint(s.color, 0.76 + 0.53 * rand());
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const r = reach * (0.25 + 0.75 * t ** 1.7);
      const h = H * t * (1 - 0.1 * reach * t ** 2);
      const col = i === 0 ? tint(green, 0.25) : tint(green, 0.71 + t * 0.54);
      const w = width * (1 - 0.36 * t);
      if (i === segments) {
        const idx = g.vertex(point(ax * r, h, az * r), col, h);
        g.face(idx - 2, idx - 1, idx);
      } else {
        const idx = g.vertex(point(ax * r - az * w, h, az * r + ax * w), col, h);
        g.vertex(point(ax * r + az * w, h, az * r - ax * w), col, h);
        if (i) g.join(idx - 2, idx);
      }
    }
  }
  if (flower) {
    const top = point(0.12, 0.83, 0.18);
    g.stem(point(0, 0, 0), top, 0.012, tint(0x959654), 0);
    const head = tint(s.id === 'timothy' ? 0xc9c575 : 0xc3ab69);
    const width = s.id === 'timothy' ? 0.037 : 0.075;
    g.leaf(top, point(0.15, 1, 0.215), width, head, 0);
    g.leaf(top, point(0.15, 1, 0.215), width, head, 0, Math.PI / 2);
  }
  return g.geometry();
}

function candidate(sample, rand, x0, z0) {
  const x = x0 + rand() * TILE,
    z = z0 + rand() * TILE;
  const info = sample(x, z);
  const cover = byCover.get(info?.cover);
  if (!cover) return null;
  const species = cover.mix[Math.floor(rand() * cover.mix.length)];
  const s = grasses[species];
  const wet = clamp(info.moisture ?? 0.5);
  const mown = cover.id === 'lawn' || info.cut < 0.62;
  const size =
    Math.min(cover.height, s.height * 1.13) *
    (info.cut ?? 1) *
    (0.73 + 0.44 * rand()) *
    (0.81 + 0.31 * wet);
  const width = 0.67 + 0.63 * rand();
  const hue = tint(0xffcb83)
    .lerp(tint(0xddeed9), wet)
    .multiplyScalar(0.79 + rand() * 0.42);
  const weight = (info.density ?? 1) * (cover.id === 'forest' ? 0.29 : 1);
  const flower = !mown && cover.id !== 'forest' && rand() < 0.28;
  const yaw = rand() * tau;
  return { x, y: info.height, z, species, size, width, hue, weight, flower, yaw };
}

/**
 * Stream a bounded camera neighbourhood. sample(x,z) is immutable per field
 * and returns {height,cover,moisture?,cut?,density?}. A null cover is bare.
 * Each LOD is a prefix of the same deterministic set of positions per tile.
 */
export function createField({ sample, seed = 23, samples } = {}) {
  const bands = layers.map((layer,i)=>({...layer,samples:samples?.[i]??layer.samples}));
  if (bands.some(({samples},i)=>!Number.isSafeInteger(samples)||samples<1||samples>256||
    (i>0&&samples>bands[i-1].samples))) throw RangeError('Expected decreasing grass sample counts');
  const root = new T.Group(),
    wind = windSurface(),
    tiles = new Map();
  const matrix = new T.Matrix4(),
    scale = new T.Vector3();
  root.name = 'Ground cover';
  const stats = { blades: 0, clumps: 0, tiles: 0, triangles: 0, rebuilt: false, bandChanges: 0 };
  const pools = new Map();
  function batch(lod, species, flower) {
    const key = species + grasses.length * (flower ? layers.length : lod);
    let b = pools.get(key);
    if (!b) {
      const geo = cluster(species, lod, flower);
      // Upper bound even if a single species occupies the entire ring.
      const limit = 2 * bands[lod].samples * (Math.ceil(layers[lod].range) + 1) ** 2;
      const mesh = new T.InstancedMesh(geo, wind.material, limit);
      mesh.name = grasses[species].en + ' · LOD ' + lod + (flower ? ' in bloom' : '');
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.setColorAt(0, tint(0xffffff));
      mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      mesh.customDepthMaterial = wind.depth;
      mesh.castShadow = lod === 0;
      mesh.receiveShadow = true;
      mesh.count = 0;
      b = { mesh, cost: geo.index.count / 3 };
      root.add(mesh);
      pools.set(key, b);
    }
    return b;
  }

  let lastX, lastZ, lastY, lastDensity;
  function update(camera, seconds = 0, strength = 0, density = 1, freeze = false) {
    wind.update(seconds, strength);
    stats.rebuilt = false;
    stats.bandChanges = 0;
    if (freeze && lastDensity !== undefined) return;
    const cx = Math.round(camera.position.x),
      cz = Math.round(camera.position.z);
    const cy = Math.round(camera.position.y);
    density = clamp(density, 2);
    if (cx === lastX && cz === lastZ && cy === lastY && density === lastDensity) return;
    stats.rebuilt = stats.clumps > 0;
    lastX = cx;
    lastZ = cz;
    lastY = cy;
    lastDensity = density;
    for (const { mesh } of pools.values()) mesh.count = 0;
    stats.clumps = stats.blades = stats.triangles = stats.tiles = 0;
    const active = new Set();
    const altitude = density ? Math.max(0, cy - (sample(cx, cz)?.height ?? 0) - 2) : Infinity;
    const far = layers.at(-1).range;
    const radius = Math.ceil(far / TILE);
    const ix = Math.floor(cx / TILE),
      iz = Math.floor(cz / TILE);
    if (altitude < far) {
      for (let i = ix - radius; i <= ix + radius; i++)
        for (let j = iz - radius; j <= iz + radius; j++) {
          const x0 = i * TILE,
            z0 = j * TILE;
          const dist = Math.hypot(x0 + TILE / 2 - cx, z0 + TILE / 2 - cz, altitude);
          if (dist >= far) continue;
          const lod = layers.findIndex((layer) => dist < layer.range);
          const layer = bands[lod];
          const key = i + ',' + j;
          let tile = tiles.get(key);
          if (!tile) {
            const rand = random(Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ seed);
            tile = { rand, items: [] };
            tiles.set(key, tile);
          }
          active.add(key);
          const before = stats.clumps;
          // Fade out extra clumps before dropping a level, leaving the
          // smaller deterministic subset to anchor the next silhouette.
          const next = bands[lod + 1];
          const edge = clamp((layer.range - dist) / (next ? 1.7 : 5));
          const maxItems = layer.samples * 2;
          // Extend on first approach only. Subsequent movement reuses terrain samples.
          for (let k = 0; k < maxItems; k++) {
            if (k === tile.items.length) tile.items.push(candidate(sample, tile.rand, x0, z0));
            const p = tile.items[k];
            if (!p || k + 0.5 > layer.samples * density * p.weight || p.size <= 0) continue;
            const { mesh, cost } = batch(lod, p.species, lod === 0 && p.flower);
            const keep = next && k + 0.5 <= next.samples * density * p.weight;
            const fade = keep ? 1 : edge;
            const span = keep ? layer.width * edge + next.width * (1 - edge) : layer.width;
            const width = span * p.width * Math.min(1.35, 0.67 + p.size);
            matrix
              .makeRotationY(p.yaw)
              .scale(scale.set(width, p.size * fade, width))
              .setPosition(p.x, p.y, p.z);
            mesh.setMatrixAt(mesh.count, matrix);
            mesh.setColorAt(mesh.count, p.hue);
            mesh.count++;
            stats.clumps++;
            stats.blades += layer.blades;
            stats.triangles += cost;
          }
          if (stats.clumps > before) {
            stats.tiles++;
            if (tile.lod != null && tile.lod !== lod) stats.bandChanges++;
            tile.lod = lod;
          } else tile.lod = null;
        }
    }
    for (const key of tiles.keys()) if (!active.has(key)) tiles.delete(key);
    for (const { mesh } of pools.values()) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) {
        for (const a of [mesh.instanceMatrix, mesh.instanceColor]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, mesh.count * a.itemSize);
          a.needsUpdate = true;
        }
        mesh.computeBoundingSphere();
      }
    }
  }
  return {
    root,
    stats,
    update,
    dispose() {
      root.removeFromParent();
      for (const { mesh } of pools.values()) {
        mesh.dispose();
        mesh.geometry.dispose();
      }
      tiles.clear();
      pools.clear();
      wind.dispose();
    },
  };
}
