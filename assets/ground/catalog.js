// Dimensions in metres. Heights include flowering stems on uncut plants.
export const grasses = [
  {
    id: 'bluegrass',
    sk: 'Lipnica lúčna',
    en: 'Meadow bluegrass',
    latin: 'Poa pratensis',
    height: 0.19,
    width: 0.0045,
    droop: 1.25,
    color: 0x639046,
  },
  {
    id: 'fescue',
    sk: 'Kostrava červená',
    en: 'Red fescue',
    latin: 'Festuca rubra',
    height: 0.3,
    width: 0.0024,
    droop: 0.85,
    color: 0x608245,
  },
  {
    id: 'cocksfoot',
    sk: 'Reznačka laločnatá',
    en: 'Cocksfoot',
    latin: 'Dactylis glomerata',
    height: 0.56,
    width: 0.009,
    droop: 1.6,
    color: 0x72905a,
  },
  {
    id: 'oatgrass',
    sk: 'Ovsík obyčajný',
    en: 'Tall oatgrass',
    latin: 'Arrhenatherum elatius',
    height: 0.85,
    width: 0.006,
    droop: 1.36,
    color: 0x879341,
  },
  {
    id: 'timothy',
    sk: 'Timotejka lúčna',
    en: 'Timothy',
    latin: 'Phleum pratense',
    height: 0.68,
    width: 0.006,
    droop: 1.12,
    color: 0x839e48,
  },
  {
    id: 'canary',
    sk: 'Chrastnica trsťovníkovitá',
    en: 'Reed canary grass',
    latin: 'Phalaris arundinacea',
    height: 1.05,
    width: 0.016,
    droop: 1.47,
    color: 0x679044,
  },
];

// A weighted deck of species indices lets patches and streamed fields use the same recipes.
export const covers = [
  {
    id: 'lawn',
    sk: 'Kosený trávnik',
    en: 'Mown lawn',
    height: 0.065,
    mix: [0, 0, 0, 1, 1],
    extras: ['clover'],
  },
  {
    id: 'yard',
    sk: 'Dvor',
    en: 'Village yard',
    height: 0.17,
    mix: [0, 0, 1, 1, 2],
    extras: ['clover', 'clover', 'dandelion'],
  },
  {
    id: 'rough',
    sk: 'Zarastená záhrada',
    en: 'Overgrown garden',
    height: 0.39,
    mix: [2, 2, 1, 4, 3, 0],
    extras: ['dandelion', 'litter', 'clover'],
  },
  {
    id: 'meadow',
    sk: 'Kvetnatá lúka',
    en: 'Wildflower meadow',
    height: 0.76,
    mix: [3, 3, 4, 4, 2, 1],
    extras: ['daisy', 'clover', 'daisy', 'dandelion'],
  },
  {
    id: 'verge',
    sk: 'Krajnica',
    en: 'Roadside verge',
    height: 0.57,
    mix: [2, 2, 3, 1, 4],
    extras: ['dandelion', 'litter', 'daisy'],
  },
  {
    id: 'bank',
    sk: 'Breh potoka',
    en: 'Stream bank',
    height: 1.08,
    mix: [5, 5, 5, 5, 2, 4],
    extras: ['moss', 'litter', 'moss'],
  },
  {
    id: 'forest',
    sk: 'Lesná pôda',
    en: 'Forest floor',
    height: 0.16,
    mix: [1, 1, 2, 0],
    extras: ['litter', 'moss', 'moss', 'litter', 'clover'],
  },
];
export const byCover = new Map(covers.map((c) => [c.id, c]));
export const clamp = (f, hi = 1) => Math.min(hi, Math.max(0, f));
export const tau = 2 * Math.PI;
export function random(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Continuous value noise in metres. No texture period or tile-local seed.
// Use independent octaves for leaf-scale colour and parcel-scale moisture.
export function patchNoise(x,z,scale,seed=0){
  const X=x/scale,Z=z/scale,i=Math.floor(X),j=Math.floor(Z);
  const a=X-i,b=Z-j,u=a*a*(3-2*a),v=b*b*(3-2*b);
  function value(i,j){
    let h=Math.imul(i,1597334677)^Math.imul(j,3812015801)^Math.imul(seed,71432981);
    h=Math.imul(h^(h>>>15),2246822519);
    return ((h^(h>>>13))>>>0)/4294967296;
  }
  return (1-v)*((1-u)*value(i,j)+u*value(i+1,j))+v*((1-u)*value(i,j+1)+u*value(i+1,j+1));
}
