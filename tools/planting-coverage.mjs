import { cameras } from '../assets/scenes/viewpoints.js';
// Count the installed layout separately from the ground within reach of the
// review cameras. Neither number claims that every instance is visible.
import { scenes, landscape } from '../assets/scenes/landscapes.js';
import { streetStudies } from '../assets/scenes/streets.js';
import { plotLayout } from '../assets/scenes/plots.js';
import { plantMargins } from '../assets/scenes/plot-edges.js';
import { createUnderstory } from '../assets/ground/understory.js';
import { createGroundCover } from '../assets/ground/field.js';
import { species, trees, sizes, specimen } from '../assets/vegetation/catalog.js';
import { gardenForms } from '../assets/vegetation/garden.js';
import { covers, grasses } from '../assets/ground/catalog.js';
import { frontages } from '../assets/scenes/frontages.js';
import { streetSurface } from '../assets/scenes/street-surface.js';
import { Group } from 'three';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const studies = ['garden', 'orchard', 'grove', 'river', 'forest', 'snp'];
const unique = (values) => [...new Set(values)].sort();
export function studyLayout(id) {
  const def = [...scenes, ...streetStudies].find((s) => s.id === id);
  if (id === 'garden' || id === 'orchard') return plotLayout(def);
  const l = landscape(def);
  if (id === 'grove') l.managedCover = true;
  return l;
}
export async function coverage(id) {
  const l = studyLayout(id),
    views = cameras(l),
    fixed = l.plot || l.managedCover;
  const group = new Group();
  if (l.definition.street) {
    await streetSurface(group, l, true);
    frontages(group, l, true);
  } else group.add(plantMargins(l));
  const field = fixed ? createUnderstory(l) : createGroundCover({ sample: l.sample });
  const plants = new Set(),
    surfaces = new Set(),
    shrubs = [];
  const treeIds = unique(l.entries.map((t) => specimen(t.kind, sizes[t.form], t.variant).id));
  group.traverse((o) => {
    if (o.userData.shrubs) shrubs.push(...o.userData.shrubs);
    if (o.isMesh && o.name) surfaces.add(o.name);
  });
  for (const [x, y, z] of Object.values(views)) {
    if (!fixed) field.update({ position: { x, y, z } });
    for (const mesh of field.root.children) if (mesh.count) plants.add(mesh.name);
  }
  field.dispose();
  group.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  const forms = ['Meadow grass', 'Fescue', 'Cocksfoot', ...grasses.slice(3).map((g) => g.en)];
  return {
    id,
    views,
    trees: l.entries.length,
    treeIds,
    species: unique(l.entries.map((t) => t.kind)),
    shrubs: unique(shrubs),
    plants: unique(plants),
    grasses: grasses.filter((g, i) => plants.has(forms[i])).map((g) => g.id),
    mixes: unique(field.covers ?? []),
    placement: fixed ? 'continuous wear, mowing and moisture' : 'sampled cover mixes',
    materials: unique(surfaces),
  };
}
export async function report() {
  const rows = [];
  for (const id of studies) rows.push(await coverage(id));
  const catalogs = {
    species: Object.keys(species),
    treeIds: trees.map((t) => t.id),
    shrubs: gardenForms.map((s) => s.id),
    grasses: grasses.map((g) => g.id),
    mixes: covers.map((c) => c.id),
  };
  const totals = {};
  for (const [key, all] of Object.entries(catalogs)) {
    const used = unique(rows.flatMap((r) => r[key]));
    totals[key] = {
      used: used.length,
      available: all.length,
      missing: all.filter((k) => !used.includes(k)),
    };
  }
  return {
    scope:
      'Placed trees and margin shrubs, generated plant batches around the review cameras, and named surface batches. Mix counts reflect species decks used to generate plants, not pixel visibility.',
    totals,
    rows,
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = await report();
  mkdirSync('exports/planting', { recursive: true });
  writeFileSync('exports/planting/coverage.json', JSON.stringify(data, null, 2));
  console.table(data.totals);
}
