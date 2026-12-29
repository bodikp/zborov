import {streetTrees,streetSprays} from '../vegetation/street-tree.js';
import {groundShade} from './kosice-ambient.js';
import {CatmullRomCurve3,Vector3} from 'three';
import {portalLeaves} from './presov-leaves.js';
import {streetLevel,streetLawn} from './kosice-hlavna.js';

// West row northbound, east row southbound. Stations use the square frame.
// The return runs along the opposite pavement, with a continuous turn at the north end.
const stations=[
  [123,263,'Námestie osloboditeľov'],[116,245],[105,218],[93,191,'Hlavná 10'],[84,169],[74.35,151],
  [63,125,'Dolná brána'],[52,102],[43,83],[31,56,'Hlavná 28'],[16,25],[7,4,'Alžbetina'],
  [-4,-20],[-15,-52],[-26,-84,'Urbanova veža'],[-36,-109],[-47,-149,'Národné divadlo'],
  [-61,-194],[-74,-245,'Fontána znamení'],[-85.5,-302,'Immaculata'],[-93,-342],
  [-103,-384],[-115,-424,'Hlavná 88'],[-131,-480],[-147,-532],[-155,-561,'Hlavná 108'],
  [-163,-600],[-180,-644],[-201,-696],[-216,-732],[-221,-749,'Námestie Maratónu mieru'],
  [-219,-755],[-214,-756],[-213,-752],[-200,-721],[-181,-686,'Hlavná 115'],[-161.2,-638],
  [-144.7,-594],[-132.5,-559],[-117,-515,'Hlavná 101'],[-97,-456],[-81.6,-395,'Hlavná 87'],
  [-61,-340],[-42,-304],[-21,-263],[-8,-230],[8,-192,'Hlavná 63'],
  [21.4,-147],[37,-111],[52.4,-76,'Mlynská'],[72,-30],[87,14],[105,64,'Hlavná 23'],
  [113.8,119],[121,154],[136,195,'Hlavná 7'],[140,227],[145,254],[154,263,'Námestie osloboditeľov']
];
const path=new CatmullRomCurve3(stations.map(([x,z])=>new Vector3(x,0,z)));
path.arcLengthDivisions=64*(stations.length-1);
const lengths=path.getLengths();
export const walkLength=lengths.at(-1);
export const stops=stations.flatMap(([, ,name],i)=>name?[{name,metres:lengths[i*64]}]:[]);
export function streetPose(metres,reverse=false){
  const t=Math.min(1,Math.max(0,metres/walkLength));
  const point=path.getPointAt(t),dir=path.getTangentAt(t).multiplyScalar(reverse?-1:1);
  point.y=streetLevel(point.z)+1.66;
  const aim=point.clone().addScaledVector(dir,20);
  aim.y=streetLevel(aim.z)+3.6;
  return {eye:point.toArray(),target:aim.toArray(),fov:65};
}
const regions=new Map();
export function streetShadow(eye){
  const key=Math.round(eye.z/60);
  if(!regions.has(key))regions.set(key,{centre:[42+key*21,4,key*60],radius:105});
  return regions.get(key);
}

// Keep the full study for the matched views. Along the kilometre-long axis,
// use the shared crown reduction and skip remote tree clusters and fine masonry.
export function streetDetail(model){
  const squareLawn=model.groundCover.sample;
  model.groundCover.sample=(x,z)=>z< -109||z>91?streetLawn(x,z):squareLawn(x,z);
  const park=model.parts.Trees,shade=groundShade(model);
  const releaseTrees=streetTrees(park);
  const crowns=portalLeaves(park,{detail:false,stride:12,sprays:streetSprays});
  const dispose=model.dispose;
  model.foliage={select(camera){
    crowns.select(camera);
    if(!camera)return;
    for(const tree of park.children)tree.visible=tree.position.distanceTo(camera.position)<190;
    for(const mesh of model.parts['St Elisabeth'].children){
      mesh.visible=Math.abs(camera.position.z)<650;
    }
  }};
  model.dispose=()=>{releaseTrees();shade.dispose();crowns.dispose();dispose()};
}

// Fixed eye-level studies off the route. Both visitors start at the same
// ground coordinates. They do not change the distance on the walking spline.
export const streetViews=[
  ['singing-fountain','Singing Fountain','Spievajúca fontána',7,-91,-12.3,10,-149],
  ['theatre-south','Theatre · south','Divadlo · juh',14,-133,-12,10,-152],
  ['theatre-north','Theatre · north','Divadlo · sever',-37,-224,-28,10,-195],
  ['ke-101','Hlavná 101 · balcony','Hlavná 101 · balkón',-125.62,-515.69,-115.28,6,-519.46],
  ['ke-105','Hlavná 105 · gateway','Hlavná 105 · brána',-131.6,-543.3,-124.04,5.1,-541.29],
  ['ke-106','Hlavná 106 · shops','Hlavná 106 · obchody',-147.8,-551.5,-157.9,5.5,-553.43],
  ['ke-108','Hlavná 108 · corner','Hlavná 108 · nárožie',-144.5,-557.9,-160.3,10.4,-568.4],
  ['ke-115','Hlavná 115 · arches','Hlavná 115 · oblúky',-190.15,-664.3,-172.26,8.54,-674.52]
].map(([id,en,sk,x,z,a,h,c])=>({id,en,sk,eye:[x,streetLevel(z)+1.66,z],target:[a,h,c],fov:65}));

// Direct arrivals should face the named subject. The guided walk keeps
// its continuous tangent and does not cut across the gardens at stops.
const arrivals={
  'Hlavná 10':[[110,185],[89,6.29,191]],
  'Dolná brána':[[94,132.55],[96,-.45,138]],
  'Hlavná 28':[[36,29],[12,6,36]],
  'Fontána znamení':[[-45.24,-251.01],[-43.61,1.98,-242.62]],
  'Immaculata':[[-52,-270],[-58.67,6.32,-289.64]],
  'Hlavná 88':[[-104,-446],[-124,6,-439]],
  'Hlavná 108':[[-146,-573],[-165,7,-581]],
  'Hlavná 115':[null,[-172,5,-674]],
  'Hlavná 101':[null,[-115,4,-521]],
  'Hlavná 87':[null,[-75,4,-403]],
  'Hlavná 63':[[-8,-194],[12.7,8.4,-190]],
  'Hlavná 23':[[97,80],[110.8,5,77]],
  'Hlavná 7':[[122,201],[142,5.2,195]]
};
export function arrivalPose({name,metres}){
  const route=streetPose(metres);
  const view=arrivals[name];
  if(!view)return route;
  const [at,target]=view;
  const eye=at?[at[0],streetLevel(at[1])+1.66,at[1]]:route.eye;
  return {...route,eye,target};
}
