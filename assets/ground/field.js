import * as T from 'three';
import { byCover, clamp, grasses, random } from './catalog.js';
import { turfStress } from './turf.js';
import { windSurface } from './geometry.js';
import { emptyBeds, sow, batchPlants, grassForm } from './sward.js';

const tileSize = 2;
const ranges = [3.25, 8.25, 22];
const detailed = [156, 54, 10];
const compact = [34, 12, 3];

// Tiles retain an immutable prefix of roots per plant batch. Rebuild the
// instance buffers only when the camera crosses a metre or density changes.
export function createField({ sample, seed = 23, samples = compact, cpu = false }) {
  if (
    samples.length !== ranges.length ||
    samples.some(
      (n, i) => !Number.isSafeInteger(n) || n < 1 || n > 256 || (i && n > samples[i - 1]),
    )
  )
    throw RangeError('Expected decreasing grass sample counts');
  const root = new T.Group(),
    wind = windSurface(),
    tiles = new Map();
  const upload = batchPlants(root, wind, cpu, true);
  root.name = 'Ground cover';
  const stats = { blades: 0, clumps: 0, tiles: 0, triangles: 0, rebuilt: false, bandChanges: 0 };
  const covers = new Set(),
    species = new Set();

  function plant(tile, i, j) {
    const { rng, low, flowers, beds } = tile;
    const x = (i + rng()) * tileSize,
      z = (j + rng()) * tileSize;
    const info = sample(x, z);
    const cover = byCover.get(info?.cover);
    if (!cover || rng() >= (info.density ?? 1)) return;
    const form = grassForm(cover, rng);
    const kind = form < 3 ? form : form - 7;
    const wet = clamp(info.moisture ?? 0.5),
      cut = info.cut ?? 1;
    const garden = cover.id === 'lawn' || cover.id === 'yard';
    const wooded = cover.id === 'forest';
    const mow = garden ? (cover.id === 'lawn' ? 0.94 : 0.68) : clamp(1 - cut);
    const rough = clamp(cover.height * 0.85);
    const shade = info.shade ?? (wooded ? 0.69 : 0.1);
    // Leave wet margins, rough meadows and woodland on their own regimes.
    const managed = garden || cover.id === 'verge';
    const stress = managed ? turfStress(x,z) : 0;
    const wear = clamp(info.wear ?? 0);
    const before = beds[form].length;
    if (
      !cpu &&
      samples[0] >= 100 &&
      (wooded || cover.id === 'bank') &&
      low() < (wooded ? 0.69 : 0.11)
    ) {
      const size = 0.72 + low() * 0.74;
      beds[low() < 0.055 ? 14 : 13].push(
        x,
        info.height + 0.004,
        z,
        low() * Math.PI * 2,
        size,
        size,
        0.87,
        0.87,
        0.87,
      );
    }
    sow(beds, {
      x,
      z,
      height: info.height,
      edge: 2,
      wet,
      mow,
      rough,
      shade,
      clearing: 1 - .67 * wear,
      stress,
      garden,
      cpu,
      rng,
      low,
      flowers,
      sink: 0,
      growth: cut * (kind === 5 ? 1.6 : 1) * (1 - .44 * wear),
      form,
      stand: info.stand,
      blooming: !wooded,
      surface:
        samples[0] >= 100
          ? (u, v) => {
              const b = sample(u, v);
              return b?.cover === info.cover ? { height: b.height, wear: b.wear ?? 0 } : null;
            }
          : null,
    });
    if (beds[form].length > before) {
      tile.covers.add(cover.id);
      tile.species.add(grasses[kind].id);
    }
  }

  let last;
  function update(camera, seconds = 0, strength = 0, density = 1, freeze = false) {
    wind.update(seconds, strength);
    stats.rebuilt = false;
    stats.bandChanges = 0;
    if (freeze && last) return;
    const cx = Math.round(camera.position.x),
      cz = Math.round(camera.position.z),
      cy = Math.round(camera.position.y);
    density = clamp(density, 2);
    const state = [cx, cz, cy, density].join();
    if (state === last) return;
    last = state;
    stats.rebuilt = stats.clumps > 0;
    stats.clumps = stats.tiles = stats.triangles = stats.blades = 0;
    const altitude = density ? Math.max(0, cy - (sample(cx, cz)?.height ?? 0) - 2) : Infinity;
    const far = ranges.at(-1),
      radius = Math.ceil(far / tileSize);
    const ix = Math.floor(cx / tileSize),
      iz = Math.floor(cz / tileSize);
    const beds = emptyBeds().map(() => ({count:0, runs:[]})),
      active = new Set();
    if (altitude < far)
      for (let i = ix - radius; i <= ix + radius; i++)
        for (let j = iz - radius; j <= iz + radius; j++) {
          const dist = Math.hypot((i + 0.5) * tileSize - cx, (j + 0.5) * tileSize - cz, altitude);
          if (dist >= far) continue;
          const lod = ranges.findIndex((r) => dist < r);
          const key = [i, j].join();
          active.add(key);
          let tile = tiles.get(key);
          if (!tile) {
            const id = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ seed;
            tile = {
              rng: random(id),
              low: random(id ^ 7743),
              flowers: random(id ^ 4423),
              beds: emptyBeds(),
              count: 0,
              lod,
              ends: new Map(),
              covers: new Set(),
              species: new Set(),
            };
            tiles.set(key, tile);
          }
          if (tile.lod !== lod) stats.bandChanges++;
          tile.lod = lod;
          const limit = samples[lod] * 2;
          // Save exact tier boundaries so revisiting a tile after a closer
          // approach gives the same plants as first visiting it from afar.
          while (tile.count < limit) {
            plant(tile, i, j);
            tile.count++;
            if (samples.includes(tile.count / 2))
              tile.ends.set(
                tile.count,
                tile.beds.map((b) => b.length / 9),
              );
          }
          const fade = clamp((ranges[lod] - dist) / (lod === 2 ? 5 : 1.7));
          const outer = tile.ends.get(2 * samples[lod + 1]),
            inner = tile.ends.get(limit);
          let occupied = false;
          for (const [kind, items] of tile.beds.entries()) {
            const end =
              9 *
              Math.round(((inner[kind] * fade + (outer?.[kind] ?? 0) * (1 - fade)) * density) / 2);
            if (!end) continue;
            occupied = true;
            beds[kind].count += end / 9;
            beds[kind].runs.push({items, count:end / 9});
          }
          if (occupied) {
            stats.tiles++;
            for (const id of tile.covers) covers.add(id);
            for (const id of tile.species) species.add(id);
          }
        }
    for (const key of tiles.keys()) if (!active.has(key)) tiles.delete(key);
    upload(beds);
    for (const mesh of root.children) {
      stats.clumps += mesh.count;
      stats.blades += mesh.userData.blades * mesh.count;
      stats.triangles += (mesh.geometry.index.count * mesh.count) / 3;
    }
  }
  return {
    root,
    stats,
    update,
    covers,
    species,
    dispose() {
      root.removeFromParent();
      for (const m of root.children) {
        m.dispose();
        m.geometry.dispose();
      }
      tiles.clear();
      wind.dispose();
    },
  };
}

export function createGroundCover({ sample, cpu = false }) {
  return createField({ sample, cpu, samples: cpu ? compact : detailed });
}
