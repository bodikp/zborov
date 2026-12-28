import { landscape } from './landscapes.js';

// Hand-planted sites for visual comparisons. Keep the device benchmark's
// original regular orchard as a separate, repeatable workload.
const garden = {
  apple: [[-2.05, 3.7]],
  pear: [[-5.75, -1.9]],
  cherry: [[3.15, -2.7]],
  lime: [[6.74, -7.4]],
  birch: [[-7.15, 6.1]],
};
// Old fruit trees stand on the banks. Shorter replacements fill gaps near
// the track. Leave room to turn a cart by the shed and to cut the hay.
const orchard = {
  apple: [
    [-3.1, 24.3],
    [-1.08, 14.2],
    [-9.35, 21.7],
    [-12.8, 13.1],
    [-16.6, 27.8],
    [-21.7, 17.1],
    [-6.4, 6.9],
    [6.25, 9.8],
    [-5.7, 29.9],
    [-7.3, 15.4],
    [-15.4, 20],
    [-21.1, 24.3],
    [-25.6, 13.2],
    [-11.9, 6.7],
    [-17.7, 10.3],
    [-4.9, -1.3],
    [1.41, -2.5],
    [8.8, 4.1],
    [23.7, -20.8],
    [29.1, -24.7],
  ],
  pear: [
    [4.25, 26.05],
    [5.46, 18.25],
    [12.4, 23.5],
    [17.9, 16.7],
    [21.6, 8.25],
    [25.6, 24.8],
    [13.75, 7.5],
    [11.3, 16.02],
    [17.1, 24.3],
    [25.8, 16.35],
    [30.7, 10.2],
    [29.9, 19.82],
    [34.1, 14.36],
    [-7.28, -25.8],
    [-12.3, -29.5],
  ],
  cherry: [
    [-8.6, -9.6],
    [-15.91, -13.2],
    [-24.8, -11.5],
    [-27.9, -20.3],
    [-17.76, -22.1],
    [3.11, -14.5],
    [9.1, -21.38],
    [17.6, -25.4],
    [-22.16, -17.13],
    [-31.92, -14.62],
    [-27.5, -5.11],
    [-19.4, -6.41],
    [8.5, -9.16],
    [14.18, -15.65],
    [20.66, -12.6],
  ],
};
export const beds = [
  { x: 3.85, z: 4.8, w: 1.28, l: 3.9, turn: -0.1 },
  { x: 5.93, z: 4.22, w: 1.34, l: 4.5, turn: -0.09 },
  { x: 2.37, z: 5.28, w: 0.86, l: 2.92, turn: -0.13 },
];
export function insideBed(x, z) {
  return beds.some((b) => {
    const c = Math.cos(b.turn),
      s = Math.sin(b.turn),
      dx = x - b.x,
      dz = z - b.z;
    return Math.abs(c * dx - s * dz) < b.w / 2 + 0.08 && Math.abs(c * dz + s * dx) < b.l / 2 + 0.08;
  });
}
const sat = (x) => Math.max(0, Math.min(1, x));
const hump = (x, z, a, b) => Math.exp(-((x * x) / (a * a) + (z * z) / (b * b)));
const bend = (z) =>
  2.55 * Math.sin((z - 1) * 0.123) * Math.exp(-((z - 2) ** 2) / 640) -
  0.64 * Math.sin(0.275 * z + 0.28);
const path = (z) => 0.93 * Math.sin(0.34 * z - 0.65) + 0.11 * Math.cos(z * 0.65);

// Cover is driven by land use, drainage and shelter. Both the ground shader's
// vertex colours and the planting generator sample these same fields.
export function coverAt(layout, x, z) {
  if (!layout.plot && !layout.managedCover) return { mow: 0, wet: 0, rough: 0, wear: 0 };
  if (layout.definition.id === 'garden') {
    const edge = Math.max(Math.abs(x), -z);
    const lawn = sat((8.1 - edge) / 1.8);
    const toBeds = hump(x - 2.8, z - 6.95, 2.5, 0.41);
    return {
      mow: lawn * 0.89,
      wet: hump(x + 6, z + 2, 4, 6),
      rough: 1 - lawn,
      wear: toBeds * 0.68,
    };
  }
  if(layout.definition.id==='grove'){
    const edge=Math.abs(x-layout.route(z))-layout.halfRoad;
    const mow=sat((1.06-edge+.18*Math.sin(z*1.25))/.75);
    return {mow,wet:hump(x-3,z-9,2,11),rough:.63*(1-mow),wear:0};
  }
  const moist = hump(x + 16, z + 6.2 + Math.sin(x * 0.21) * 3, 14, 6);
  const bank = sat((Math.abs(x) + 0.96 * Math.sin(z * 0.4) - 28) / 6);
  const turn = hump(x - 2.9, z + 29.4, 4.3, 3.5);
  const cross = hump(x - 9, z - 1.8 + Math.sin(x * 0.24) * 2.4, 13, 1.54);
  const mow = hump(x - 17, z + 3.1, 12, 8);
  const unload = hump(x - 1.65, z - 26.62, 1.5, 1.44);
  return {
    mow: sat(mow + turn + cross + unload),
    wet: moist,
    rough: sat(bank + 0.89 * moist + 0.72 * hump(x + 12, z - 10, 8, 4)),
    wear: sat(0.94 * turn + 0.56 * unload + 0.33 * cross),
  };
}

export function plotLayout(def) {
  const small = def.id === 'garden',
    sites = small ? garden : orchard;
  const layout = landscape(def);
  const route = small ? path : bend;
  const elevation = small
    ? (x, z) => 0.088 * Math.sin(x * 0.41 + z * 0.16) + 0.06 * Math.sin(0.47 * z)
    : (x, z) =>
        1.57 * Math.sin(0.057 * x + 0.025 * z) +
        0.67 * Math.sin(0.115 * z - 0.062 * x) +
        0.9 * hump(x - 24, z - 18, 14, 17) -
        0.94 * hump(x + 17, z + 9, 10, 12) +
        0.16 * Math.cos(z * 0.24 + x * 0.08);
  const cells = new Map();
  for (const [kind, points] of Object.entries(sites)) {
    const trees = layout.entries.filter((t) => t.kind === kind).sort((a, b) => b.height - a.height);
    if (points.length !== trees.length) throw Error('Invalid planting for ' + kind);
    for (const [i, [x, z]] of points.entries()) {
      const t = trees[i];
      t.x = x;
      t.z = z;
      t.y = elevation(x, z);
      // Young replacements along the outside of the old rows.
      if (!small && i >= trees.length - 3) {
        const age = i === trees.length - 1 ? 0.58 : 0.74;
        t.height *= age;
        t.scale *= age;
      }
      const cx = Math.floor(x / 32) * 32 + 16,
        cz = Math.floor(z / 32) * 32 + 16,
        key = cx + ',' + cz;
      if (!cells.has(key))
        cells.set(key, { x: cx, z: cz, min: Infinity, max: -Infinity, trees: [] });
      const cell = cells.get(key);
      cell.trees.push(t);
      cell.min = Math.min(cell.min, t.y);
      cell.max = Math.max(cell.max, t.y + 1.3 * t.height);
    }
  }
  return {
    plot: true,
    definition: def,
    entries: layout.entries,
    cells: [...cells.values()],
    route,
    elevation,
    halfRoad: small ? 0.55 : 1.05,
  };
}

// An interactive benchmark and its offline geometry audit use identical
// metre coordinates. Include the approach to a low apple bough and a hold.
export function orchardWalk(layout, u) {
  const t = Math.min(1, u / 0.88);
  const z = 31.4 - t * 19.3;
  const reach = Math.exp(-(((z - 15.6) / 3.65) ** 2));
  const x = layout.route(z) - reach * 1.71;
  const y = layout.elevation(x, z) + 1.65;
  return [x, y, z, layout.route(z - 6) - reach * 3.4, y - 0.44 + 1.32 * reach, z - 6];
}
