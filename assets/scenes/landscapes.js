import { farmPlot } from './farm-plots.js';
import { streetLayout } from './streets.js';
import { species, sizes, specimen } from '../vegetation/catalog.js';
import { random } from '../vegetation/geometry.js';

// Axes: X across, Z along the route. Each recipe has an inspectable starting
// view and a high overview. These are scale studies, not survey coordinates.
export const scenes = [
  ['garden', 'Záhrada', 'Village garden', 20, 20, 5, 'yard', [1.55, 3.6, 13, 0, 2.2, 0]],
  ['grove', 'Háj', 'Mixed grove · meadow and verge', 48, 48, 30, 'meadow', [1, 5.8, 26, -2, 3, -1]],
  ['orchard', 'Ovocný sad', 'Orchard', 80, 80, 50, 'meadow', [0.7, 4.5, 36, 0, 2, 7]],
  [
    'street',
    'Dedinská ulica',
    'Village street',
    60,
    250,
    100,
    'verge',
    [2.1, 2.5, 64, -1, 2.3, 22],
  ],
  ['river', 'Kamenec', 'Riverbank', 150, 400, 500, 'bank', [18.4, 3.35, 22, 9, 1.1, 4]],
  ['forest', 'Hradný les', 'Castle forest', 500, 500, 5000, 'forest', [5.6, 7.65, 52, 9.4, 8.45, 39]],
  [
    'valley',
    'Zborovská dolina',
    'Zborov valley',
    2000,
    2000,
    50000,
    'meadow',
    [90, 180, 465, 0, 30, -60],
  ],
].map(([id, sk, en, width, length, count, cover, start]) => ({
  id,
  sk,
  en,
  width,
  length,
  count,
  cover,
  start,
}));

const orchard = ['apple', 'cherry', 'pear'],
  stream = ['willow', 'alder', 'alder', 'birch', 'lime'],
  woods = ['beech', 'beech', 'beech', 'fir', 'oak', 'spruce', 'spruce', 'hornbeam', 'birch'],
  garden = ['apple', 'cherry', 'pear', 'lime', 'birch'],
  street = ['lime', 'pear', 'apple', 'cherry', 'birch', 'hornbeam'];
const clamp = (x) => Math.min(1, Math.max(0, x));
export function landscape(definition) {
  const { id, width, length, count, cover } = definition;
  const river = id === 'river',
    valley = id === 'valley',
    forest = id === 'forest';
  function route(z) {
    if (river) return Math.sin(z * 0.043) * 10 + Math.sin(z * 0.091) * 1.7;
    if (valley) return Math.sin(z * 0.006) * 67 + Math.sin(z * 0.018) * 12;
    if (forest) return Math.sin(z * 0.049) * 10;
    return 0;
  }
  function elevation(x, z) {
    const dx = Math.abs(x - route(z));
    const swell = Math.sin(x * 0.12 + z * 0.055) * 0.19 + Math.cos(z * 0.09 - x * 0.06) * 0.22;
    if (river) return Math.min(3, (dx - 6) * 0.28) + clamp((dx - 5) * 0.12) * swell;
    if (valley)
      return (
        clamp((dx - 80) / 420) *
          (94 +
            32 * Math.sin(x * 0.018 + z * 0.005) +
            24 * Math.cos(z * 0.02) +
            12 * Math.cos(x * 0.04 - z * 0.03)) +
        8 * Math.sin(z * 0.009) +
        swell
      );
    if (forest)
      return (
        23 * Math.exp(-((x + 8) ** 2 + (z + 29) ** 2) / 4600) +
        3 * Math.sin(x * 0.024) * Math.cos(z * 0.056) +
        swell
      );
    return id === 'grove' || id === 'orchard' ? swell : 0;
  }
  const halfRoad = {
    street: 3.25,
    valley: 5,
    forest: 1.45,
    garden: 0.68,
    orchard: 1.05,
    grove: 1.1,
  }[id];
  const sample = (x, z) => {
    const dist = Math.abs(x - route(z));
    const edge = river ? 6.6 : halfRoad;
    const cut = clamp((dist - edge) * 0.75);
    const bank = river && dist < 13;
    return {
      height: elevation(x, z),
      cover: !cut
        ? null
        : bank
          ? 'bank'
          : river
            ? 'rough'
            : valley && dist > 145
              ? 'forest'
              : cover,
      density: cut,
      cut: 0.45 + 0.55 * cut,
      moisture: bank ? 0.98 : forest ? 0.68 : 0.45,
    };
  };
  const rng = random(3512 + count),
    entries = [],
    cells = new Map();
  // The blue-noise rejection distance depends on the planting, with a fixed
  // clear strip along the water, road or path. Changing density retains seeds.
  const study = definition.street ? streetLayout(definition) : null;
  function plant(i, x, z, kind, form, variant = i % 3) {
    const spec = specimen(kind, sizes[form], variant),
      scale = rng(0.87, 1.13);
    const tree = {
      x,
      y: study ? study.elevation(x,z) : elevation(x, z),
      z,
      kind,
      form,
      variant,
      scale,
      turn: rng(0, Math.PI * 2),
      height: spec.height * scale,
      rank: i,
      shade: rng(0.83, 1.16),
    };
    entries.push(tree);
    const cellSize = 32,
      cx = Math.floor(x / cellSize),
      cz = Math.floor(z / cellSize),
      key = cx * 4096 + cz;
    if (!cells.has(key))
      cells.set(key, {
        x: cx * 32 + 16,
        z: cz * 32 + 16,
        min: Infinity,
        max: -Infinity,
        trees: [],
      });
    const cell = cells.get(key);
    cell.min = Math.min(cell.min, tree.y);
    cell.max = Math.max(cell.max, tree.y + tree.height * 1.3);
    cell.trees.push(tree);
  }
  if (definition.study) {
    const plot = farmPlot(definition, plant);
    return {...plot, entries, cells:[...cells.values()]};
  }
  if (study) {
    study.plantStreet(plant);
    return {...study, entries, cells:[...cells.values()]};
  }
  if (id === 'garden')
    [
      [-3, 4],
      [2.9, 1.5],
      [-4, -2.2],
      [5.8, -6.7],
      [-7, -6.5],
    ].forEach(([x, z], i) => plant(i, x, z, garden[i], i === 3 ? 2 : 1, 0));
  else if (id === 'orchard')
    for (let i = 0; i < count; i++) {
      const j = (i * 23) % count,
        row = j % 10;
      plant(
        i,
        (row - 4.5) * 7.6 + rng(-0.5, 0.5),
        (Math.floor(j / 10) - 2) * 13 + rng(-0.7, 0.7),
        orchard[row % 3],
        rng() < 0.32 ? 2 : 1,
        Math.floor(rng(0, 3)),
      );
    }
  else if (id === 'street')
    for (let i = 0; i < count; i++) {
      const j = (i * 37) % count;
      plant(
        i,
        (j % 2 ? -1 : 1) * (j % 4 < 2 ? 5.6 : 21.8) + rng(-0.67, 0.67),
        Math.floor(j / 2) * 5 - 122.5 + rng(-1, 1),
        street[j % street.length],
        j % 4 === 0 ? 2 : 1,
      );
    }
  else {
    const r = river ? 4.1 : valley ? 4.1 : forest ? 3.15 : 4.45;
    const bins = new Map();
    for (let tries = 0; entries.length < count; tries++) {
      if (tries > count * 100) throw Error('Planting exhausted for ' + id);
      const x = rng(-width / 2, width / 2),
        z = rng(-length / 2, length / 2);
      const d = Math.abs(x - route(z));
      if (d < (river ? 7.5 : valley ? 12 : 3.4)) continue;
      if (forest && (x + 8) ** 2 + (z + 29) ** 2 < 18 ** 2) continue;
      if (valley && d < 140 && rng() > 0.12) continue;
      const a = Math.floor(x / r),
        b = Math.floor(z / r);
      let occupied = false;
      for (let u = a - 1; u <= a + 1; u++)
        for (let v = b - 1; v <= b + 1; v++) {
          const bin = bins.get(u * 4096 + v);
          if (bin?.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < r * r)) occupied = true;
        }
      if (occupied) continue;
      const options =
        river && d < 35
          ? stream
          : valley && d < 100
            ? street
            : id === 'grove'
              ? Object.keys(species)
              : woods;
      plant(
        entries.length,
        x,
        z,
        options[Math.floor(rng(0, options.length))],
        rng() < 0.12 ? 0 : rng() < 0.57 ? 2 : 1,
        Math.floor(rng(0, 3)),
      );
      const key = a * 4096 + b;
      if (!bins.has(key)) bins.set(key, []);
      bins.get(key).push(entries.at(-1));
    }
  }
  return { definition, route, elevation, sample, halfRoad, entries, cells: [...cells.values()] };
}
