// Metres. Crown radii and leader heights guide growth, measured bounds come from the mesh.
// The small, medium and large forms have separate skeletons. Blade size is species-specific.

function crown(seed, height, radius, trunk, limbs, forks, fans, twigs) {
  return { seed, height, radius, trunk, limbs, forks, fans, twigs };
}
export const species = {
  oak: {
    sk: 'Dub letný',
    en: 'Pedunculate oak',
    latin: 'Quercus robur',
    color: 0x587b2c,
    conifer: false,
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
    color: 0x809d32,
    conifer: false,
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
    color: 0x426434,
    conifer: true,
    blade: 0.024,
    forms: [
      { seed: 209, height: 2.32, radius: 0.85, trunk: 0.045, tiers: 10, arms: 5 },
      { seed: 654, height: 5.34, radius: 1.72, trunk: 0.112, tiers: 15, arms: 6 },
      { seed: 652, height: 9.48, radius: 2.58, trunk: 0.217, tiers: 21, arms: 7 },
    ],
  },

  beech: {
    sk: 'Buk lesný',
    en: 'European beech',
    latin: 'Fagus sylvatica',
    color: 0x567b31,
    conifer: false,
    blade: 0.094,
    forms: [
      crown(422, 2.8, 1.17, 0.039, 11, 4, 4, 3),
      crown(832, 6.85, 3.12, 0.15, 16, 6, 5, 4),
      crown(358, 11.95, 5.65, 0.313, 21, 7, 7, 5),
    ],
  },
  fir: {
    sk: 'Jedľa biela',
    en: 'Silver fir',
    latin: 'Abies alba',
    color: 0x385d47,
    conifer: true,
    blade: 0.031,
    forms: [
      { seed: 319, height: 2.42, radius: 0.97, trunk: 0.044, tiers: 10, arms: 5 },
      { seed: 147, height: 5.97, radius: 2.04, trunk: 0.128, tiers: 15, arms: 6 },
      { seed: 605, height: 10.91, radius: 3.07, trunk: 0.247, tiers: 20, arms: 7 },
    ],
  },
  lime: {
    sk: 'Lipa malolistá',
    en: 'Small-leaved lime',
    latin: 'Tilia cordata',
    color: 0x749237,
    conifer: false,
    blade: 0.105,
    forms: [
      crown(586, 2.58, 0.9, 0.044, 11, 4, 4, 3),
      crown(811, 5.96, 2.83, 0.156, 17, 6, 5, 4),
      crown(443, 10.85, 5.12, 0.319, 23, 7, 7, 5),
    ],
  },
  hornbeam: {
    sk: 'Hrab obyčajný',
    en: 'European hornbeam',
    latin: 'Carpinus betulus',
    color: 0x668634,
    conifer: false,
    blade: 0.103,
    forms: [
      crown(971, 2.36, 0.72, 0.035, 12, 4, 3, 3),
      crown(672, 5.85, 2.25, 0.125, 17, 6, 5, 4),
      crown(915, 9.24, 4.03, 0.247, 22, 7, 6, 5),
    ],
  },
  alder: {
    sk: 'Jelša lepkavá',
    en: 'Black alder',
    latin: 'Alnus glutinosa',
    color: 0x476a36,
    conifer: false,
    blade: 0.096,
    forms: [
      crown(124, 2.82, 0.84, 0.036, 12, 4, 3, 3),
      crown(555, 6.42, 2.43, 0.12, 19, 5, 5, 4),
      crown(946, 11.34, 4.42, 0.24, 24, 7, 6, 5),
    ],
  },
  willow: {
    sk: 'Vŕba krehká',
    en: 'Crack willow',
    latin: 'Salix × fragilis',
    color: 0x789452,
    conifer: false,
    blade: 0.139,
    forms: [
      crown(425, 2.63, 1.26, 0.057, 10, 5, 4, 3),
      crown(491, 5.6, 3.28, 0.185, 16, 6, 6, 4),
      crown(649, 9.8, 5.97, 0.355, 19, 8, 7, 5),
    ],
  },
  apple: {
    sk: 'Jabloň domáca',
    en: 'Domestic apple',
    latin: 'Malus domestica',
    color: 0x658339,
    conifer: false,
    blade: 0.091,
    forms: [
      crown(261, 1.93, 0.84, 0.041, 7, 4, 3, 3),
      crown(825, 3.42, 2.22, 0.124, 11, 5, 5, 4),
      crown(333, 5.29, 3.68, 0.22, 15, 6, 6, 5),
    ],
  },
  cherry: {
    sk: 'Čerešňa vtáčia',
    en: 'Sweet cherry',
    latin: 'Prunus avium',
    color: 0x537830,
    conifer: false,
    blade: 0.125,
    forms: [
      crown(779, 2.38, 0.88, 0.04, 8, 4, 3, 3),
      crown(346, 4.94, 2.42, 0.132, 13, 5, 5, 4),
      crown(758, 8.24, 4.31, 0.231, 17, 7, 6, 5),
    ],
  },
  pear: {
    sk: 'Hruška obyčajná',
    en: 'European pear',
    latin: 'Pyrus communis',
    color: 0x4c7433,
    conifer: false,
    blade: 0.094,
    forms: [
      crown(486, 2.27, 0.71, 0.038, 9, 4, 3, 3),
      crown(699, 4.7, 1.94, 0.116, 15, 5, 5, 4),
      crown(515, 7.8, 3.25, 0.209, 20, 6, 6, 5),
    ],
  },
};

export const sizes = ['small', 'medium', 'large'];
export const variants = ['natural', 'upright', 'irregular'];
export const trees = Object.entries(species).flatMap(([kind, { forms, ...info }]) =>
  variants.flatMap((shape, variant) =>
    forms.map((form, i) => ({
      id: kind + '-' + sizes[i] + ['', '-b', '-c'][variant],
      kind,
      size: sizes[i],
      variant,
      shape,
      ...info,
      ...form,
      seed: form.seed + 10000 * variant,
    })),
  ),
);

export function specimen(kind, size, variant = 0) {
  const entry = trees.find(
    (tree) => tree.kind === kind && tree.size === size && tree.variant === variant,
  );
  if (!entry) throw new RangeError('Unknown tree ' + kind + '-' + size + ' variant ' + variant);
  return entry;
}
