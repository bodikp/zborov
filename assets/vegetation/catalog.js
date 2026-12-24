// Metres. Crown radii and leader heights guide growth, measured bounds come from the mesh.
// The small, medium and large forms have separate skeletons. Blade size is species-specific.
export const species = {
  oak: {
    sk: 'Dub letný',
    en: 'Pedunculate oak',
    latin: 'Quercus robur',
    blade: 0.139,
    forms: [
      { seed: 417, height: 2.65, radius: 1.1, trunk: 0.053, limbs: 8, forks: 4, fans: 4, twigs: 3 },
      { seed: 937, height: 6.05, radius: 3.51, trunk: 0.175, limbs: 13, forks: 6, fans: 6, twigs: 4 },
      { seed: 206, height: 10.4, radius: 6.31, trunk: 0.353, limbs: 18, forks: 8, fans: 8, twigs: 5 },
    ],
  },
  birch: {
    sk: 'Breza previsnutá',
    en: 'Silver birch',
    latin: 'Betula pendula',
    blade: 0.079,
    forms: [
      { seed: 759, height: 2.95, radius: 0.79, trunk: 0.034, limbs: 12, forks: 4, fans: 3, twigs: 2 },
      { seed: 240, height: 6.7, radius: 2.18, trunk: 0.092, limbs: 21, forks: 6, fans: 5, twigs: 3 },
      { seed: 746, height: 11.6, radius: 3.75, trunk: 0.181, limbs: 28, forks: 7, fans: 6, twigs: 4 },
    ],
  },
  spruce: {
    sk: 'Smrek obyčajný',
    en: 'Norway spruce',
    latin: 'Picea abies',
    blade: 0.024,
    forms: [
      { seed: 209, height: 2.32, radius: 0.85, trunk: 0.045, tiers: 10, arms: 5 },
      { seed: 654, height: 5.34, radius: 1.72, trunk: 0.112, tiers: 15, arms: 6 },
      { seed: 652, height: 9.48, radius: 2.58, trunk: 0.217, tiers: 21, arms: 7 },
    ],
  },
};

export const sizes = ['small', 'medium', 'large'];
export const trees = Object.entries(species).flatMap(([kind, info]) =>
  info.forms.map((form, i) => ({
    id: kind + '-' + sizes[i],
    kind,
    size: sizes[i],
    sk: info.sk,
    en: info.en,
    latin: info.latin,
    blade: info.blade,
    ...form,
  })),
);

export function specimen(kind, size) {
  const entry = trees.find((tree) => tree.kind === kind && tree.size === size);
  if (!entry) throw new RangeError('Unknown tree ' + kind + '-' + size);
  return entry;
}
