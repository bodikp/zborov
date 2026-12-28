import * as T from 'three';
import { clamp, random, byCover } from './catalog.js';
import { windSurface } from './geometry.js';
import { emptyBeds, sow, batchPlants, grassForm } from './sward.js';
import { terrainProfile } from '../scenes/orchard-earth.js';
import { insideBed } from '../scenes/plots.js';
import { species } from '../vegetation/catalog.js';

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
    beds = emptyBeds();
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
  const low = random(7743),
    flowers = random(4423);
  const mix = byCover.get(layout.definition.cover);
  const mixes = new Set(),
    deck = random(6823);
  const surface =
    layout.plot || layout.managedCover
      ? (x, z) => (garden && insideBed(x, z) ? null : terrainProfile(layout, x, z))
      : null;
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
    const form = grassForm(mix, deck);
    const before = beds[form].length;
    sow(beds, {
      form,
      x,
      z,
      height,
      dx,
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
    });
    if (beds[form].length > before) mixes.add(mix.id);
  }
  batchPlants(root, wind, cpu)(beds);
  const stats = { blades: 0, clumps: 0, triangles: 0 };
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
    covers: mixes,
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
