// Design envelopes in metres. These are illustrative model-year choices,
// not evidence of operation by a particular owner or local transport company.
// title, era, body type, length, width, height, wheelbase, front overhang,
// rolling radius, paint, rear radius (if different).
const rows={
  octavia:['Škoda Octavia III Combi',2026,'estate',4.659,1.814,1.465,2.686,.89,.316,0xb5babe],
  fabia:['Škoda Fabia II',2026,'hatch',4,1.642,1.498,2.46,.82,.293,0x275e9a],
  t5:['Volkswagen Transporter T5',2026,'van',4.892,1.904,1.99,3,.91,.34,0xe8e4d6],
  duster:['Dacia Duster II',2026,'suv',4.32,1.822,1.69,2.673,.84,.355,0xb95a29],
  proxima:['Zetor Proxima',2026,'tractor',4.18,2.13,2.74,2.44,1.02,.54,0xc62e21,.77],
  crossway:['Iveco Crossway 12',2026,'coach',12.097,2.55,3.37,6.2,2.605,.5,0xe6e7df],
  golf:['Volkswagen Golf VI',2026,'hatch',4.199,1.779,1.479,2.578,.87,.315,0xe3e3dd],
  sprinter:['Mercedes-Benz Sprinter',2026,'van',5.93,2.02,2.63,3.665,1.02,.36,0xe9e4d7],
  kodiaq:['Škoda Kodiaq',2026,'suv',4.697,1.882,1.676,2.791,.90,.365,0x274d60],
  tgs:['MAN TGS tipper',2026,'tipper',7.4,2.5,3.26,3.86,1.45,.535,0xe47728],
  tudor:['Škoda 1101 Tudor',1955,'saloon',4.05,1.5,1.52,2.485,.72,.33,0x635945],
  jawa:['Jawa 250 Pérák',1955,'moto',2.04,.71,1.04,1.32,.36,.337,0x7d1820],
  z25:['Zetor 25',1955,'tractor',3.2,1.78,1.86,1.92,.59,.37,0x3c735e,.695],
  praga:['Praga RN',1955,'lorry',6.78,2.2,2.185,4.2,.89,.46,0x485e46],
  tatra:['Tatra 111',1955,'lorry',8.55,2.50,2.57,4.8,1.14,.545,0x666b4e],
  trailer:['Farm trailer',1955,'trailer',3.9,1.86,1.406,2.46,.72,.401,0x446a54],
  sk1200:['Škoda 1200',1955,'saloon',4.5,1.68,1.52,2.685,.82,.34,0x6e8796],
  carriage:['Passenger carriage',1910,'carriage',3.22,1.62,2.34,2.31,.497,.43,0x233763,.55],
  market:['Covered market wagon',1910,'market',3.4,1.61,2.35,2.21,.6,.46,0x976333,.565],
  gig:['Two-wheel horse cart',1910,'gig',1.98,1.47,1.56,0,1,.57,0x765235],
  timber:['Timber wagon',1910,'timber',4.6,1.76,1.52,3.13,.67,.45,0x674934,.56],
  tourer:['Open touring automobile',1910,'tourer',3.9,1.57,1.77,2.61,.55,.388,0x325547]
};
export const types=Object.fromEntries(Object.entries(rows).map(([key,[name,year,type,L,W,H,B,O,r,color,R=r]])=>
  [key,{key,name,year,type,L,W,H,B,O,r,color,R}]));
export const scaleFor=m=>m.type==='coach'?1.14:m.type==='moto'?.48:m.year===1910&&m.type!=='tourer'?.42:Math.max(.5,m.L/9);
// Distance between the wheel centres on the model rebrinák, in metres.
export const wagonTrack=1.63;
export const historic=['wagon','handcart','roadster','ro','rto','tr14','s1203','c734'];
export const keys=[...historic,...Object.keys(types)];
export function roster(year){
  return [...(year===1910?['wagon','handcart']:year===1955?['wagon','handcart','roadster','ro']:[]),
    ...Object.keys(types).filter(k=>types[k].year===year)];
}
