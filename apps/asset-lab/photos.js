// The photographs are for visual comparison only. They never enter a material
// or GLB. Keep source and license links with each Wikimedia Commons thumbnail.
export const photos = {
  oak: {
    tree: [
      'Quercus_robur_-_alone_tree.jpg',
      'Bartosz Cuber',
      '3.0',
      'Look at the broad crown, gaps between heavy limbs and the uneven lower edge.',
    ],
    leaf: [
      'Quercus_robur_-_leaves.jpg',
      '4nuc (uploader)',
      '3.0',
      'Compare the rounded lobes and short stalk. Side veins run from the midrib toward the lobe tips.',
    ],
  },
  birch: {
    tree: [
      'Betula_Pendula_at_Stockholm_University_2005-07-01.jpg',
      'Jordgubbe',
      '2.0',
      'Look for the pale trunk behind the canopy and the long, hanging ends of the branches.',
    ],
    leaf: [
      'Betula_pendula_leaves.jpg',
      'Nefronus',
      'CC0',
      'Compare the long stalk, triangular blade, fine double teeth and tapered tip.',
    ],
  },
  spruce: {
    tree: [
      'Picea_abies_tree.JPG',
      'Gmihail at Serbian Wikipedia',
      '3.0/rs',
      'Follow a bough from the trunk. The smaller branchlets hang below it and the tip turns upward.',
    ],
    leaf: [
      'Picea-abies-needles-buds-2010-02-11.jpg',
      'Sten Porse',
      '3.0',
      'Compare the angle and spacing of individual needles around the woody shoot.',
    ],
  },
};
export function showPhoto(info, view, more) {
  const $ = (id) => document.getElementById(id);
  const key = view === 'tree' ? 'tree' : 'leaf';
  const [file, credit, license, caption] = photos[info.kind][key];
  const name = info.kind + '-' + key;
  $('photo').src = './photos/' + name + (name === 'birch-leaf' ? '.png' : '.jpg');
  $('photo').alt = info.en + (key === 'tree' ? ' in summer' : ' foliage') + ' by ' + credit;
  $('caption').textContent = caption;
  $('credit').textContent = credit;
  $('credit').href = 'https://commons.wikimedia.org/wiki/File:' + file;
  $('license').textContent = license === 'CC0' ? license : 'CC BY-SA ' + license.replace('/rs', ' RS');
  $('license').href =
    'https://creativecommons.org/' +
    (license === 'CC0' ? 'publicdomain/zero/1.0/' : 'licenses/by-sa/' + license + '/');
  $('more').href = more;
  $('photoName').textContent = info.sk;
}
