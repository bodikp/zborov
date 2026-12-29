import {patchNoise} from '../ground/catalog.js';
import { random } from '../vegetation/geometry.js';

// Metric studies of three observed street types. Coordinates are local to a
// study, not surveyed lots. +x is right when looking down -z from the camera.
export const streetStudies = [
  {
    id:'snp', sk:'Ulica SNP', en:'Grass verges and gateways', seed:231, count:92,
    pano:'LyUmWoG8RPryYd_3HMSyZw', heading:343, lat:49.3691718, lon:21.3091428,
    half:2.45, sides:['verge','track'], start:[-.25,2.63,11.4,.19,.71,2.6],
    close:[-.4,1.67,11,-3.63,.36,5.6], walk:[.8,14,.58,4], mark:'none', widths:[2.42,2.68],
    drives:['two-tone','gravel','slab','lattice','flagstone','pavers','concrete'],
  },
  {
    id:'bend', sk:'Cesta 545 · Kamenec', en:'Guardrail and river bend', seed:657, count:174,
    pano:'kiZCY5PCWq9WNLv_PgJwrg', heading:146, lat:49.3699179, lon:21.307531,
    half:3.5, sides:['bank','walk'], start:[-2.58,3.12,17,-.48,.24,1],
    close:[-1.8,2.47,13,-7.43,-1.35,7], walk:[-2.18,16,-2.66,4], mark:'solid', widths:[0,1.85],
    drives:['concrete','gravel','two-tone','pavers','slab'],
  },
  {
    id:'duklianska', sk:'Duklianska', en:'Raised block sidewalk', seed:790, count:134,
    pano:'Ckr891HYGVaGqsPPt15j5w', heading:48, lat:49.3685627, lon:21.3125806,
    half:3.5, sides:['shoulder','walk'], start:[.46,2.73,13,1.05,.48,3],
    close:[3.87,1.58,12.3,4.2,.36,7.6], walk:[4.19,14,4.13,5], mark:'double', widths:[2.2,1.29],
    drives:['grit','concrete','slab','gravel','flagstone'],
  },
].map(s=>({...s, street:true, width:104,length:136,cover:'verge',
  reference:'https://www.google.com/maps/@?api=1&map_action=pano&pano='+s.pano+
    '&viewpoint='+s.lat+'%2C'+s.lon+'&heading='+s.heading+'&pitch=-12&fov=95'}));

const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const reach=92;
export function streetLayout(def) {
  const {id,half,sides,widths,seed} = def, river=id==='bend', snp=id==='snp';
  const rng=random(seed);
  const route=z=>river ? 9.6*(Math.cos((z-7)*.043)-1)+.047*(z-7)
    : snp ? .6*Math.sin(.072*z)-.37+.072*Math.min(0,z+24)
      : 9.2*(1-Math.cos((z-7)*.042))-.054*(z-7);
  const grade=z=>.045*Math.sin(z*.091)+.0017*z;
  const masks=new Map();
  const lots=[], stops=new Set([-reach,reach]);
  const rows=[[],[]];
  for(let k=0;k<2;k++){
    if(sides[k]==='bank')continue;
    let a=snp?(k?4.45:8.45):k?(river?10.3:12.95):5;
    const origin=a;
    for(let i=0;i<8;i++){
      const depth=rng(13.2,18.8);
      add(a-depth,a,i);
      if((a-=depth)<-reach)break;
    }
    a=origin;
    for(let i=1;a<reach;i++){
      const depth=rng(13.2,19.8);
      add(a,a+depth,-i);a+=depth;
    }
    function add(lo,hi,i){
      const side=k?1:-1, type=sides[k];
      const w=rng(2.8,3.84), rev=i<0;
      const drive=rev?lo+w*.5+.37:hi-w*.5-.37;
      const apron=snp&&k&&i===-1?'lattice':def.drives[(Math.abs(i)+(k?def.drives.length-1:0))%def.drives.length];
      const house=type!=='shoulder'||i%4===2;
      const lot={lo,hi,i,k,side,type,apron,drive,from:drive-w*.5,to:drive+w*.5,
        house,wall:half+widths[k],frontage:widths[k],seed:Math.floor(rng(1,999999)),
        grid:snp&&!k&&i>=2&&i<=4, hedge:house&&((i+3*k)%4===1 || river&&i<0)};
      rows[k].push(lot);lots.push(lot);
      for(const z of [lo,hi,lot.from,lot.to,lot.from-.35,lot.to+.35])
        if(Math.abs(z)<reach)stops.add(z);
    }
    rows[k].sort((a,b)=>a.lo-b.lo);
  }
  const lotAt=(k,z)=>rows[k].find(l=>z>=l.lo&&z<l.hi)??(z<0?rows[k][0]:rows[k].at(-1));
  function bankEdge(z){return 4.12+.55*Math.sin(z*.14)+.29*Math.cos(z*.34)}
  const edge=z=>grade(z)-half*.018;
  function cross(k,z,lot=lotAt(k,z)){
    const type=sides[k],walk=type==='walk',bank=type==='bank';
    const drop=lot?smooth(Math.min(z-lot.from+.35,lot.to-z+.35)/.35):0;
    const tall=walk?(river?.088:.126):snp?.062:0;
    const rise=lerp(tall, Math.min(tall,.014),drop);
    const kerb=walk?.15:snp?.118:0;
    const paving=walk?(river?'concrete':'pavers'):null;
    const slope=bank?0:.014;
    function y(u){
      if(u<=half)return grade(z)-.018*u;
      const d=u-half;
      if(bank) {
        const bottom=bankEdge(z);
        const a=smooth((d-1)/(bottom-1)),b=smooth((d-bottom-2.32)/5.1);
        return edge(z)+.086*Math.min(1,d)-2.43*a+2.5*b+
          (.051*Math.sin(d*3+z*.83)+.071*Math.cos(z*1.6-d))*smooth(d-1);
      }
      const t=clamp((d-kerb)/1.25);
      return edge(z)+rise*(1-t)+t*tall+slope*Math.min(d,2.5);
    }
    return {type,walk,bank,rise,kerb,paving,y,lot};
  }
  // The same cuts own the geometry, verge coverage and walking height.
  function bands(k,z,lot=lotAt(k,z)){
    const {bank,kerb,walk,paving,type}=cross(k,z,lot);
    if(bank){
      const b=half+bankEdge(z);
      return [[half,'grit'],[half+.14,'grass'],[half+1.86,'bank'],[b-.96,'shingle'],
        [b+3.03,'bank'],[b+7.1,'grass'],[78]];
    }
    const drive=z>=lot.from&&z<lot.to;
    const start=half+kerb,end=lot.wall;
    const list=[];
    if(kerb)list.push([half,'kerb']);
    if(walk)list.push([start,paving]);
    else if(drive)list.push([start,lot.apron]);
    else {
      if(lot.grid)list.push([start,'lattice'],[start+.4,'lawn']);
      else if(type==='track'&&lot.i>=0&&lot.i<3)
        list.push([start,'lawn'],[start+.21,'track'],[start+1.41,'lawn']);
      else if(type==='shoulder')list.push([start,'grit'],[start+.29,'grass']);
      else list.push([start,lot.i%4===3?'hay':'lawn']);
    }
    list.push([end,drive?lot.apron:'lawn'],[end+6.5,'grass'],[78]);
    return list;
  }
  function at(x,z) {
    const dx=x-route(z),k=+(dx>0),u=Math.abs(dx),section=cross(k,z);
    const height=section.y(u),d=u-half;
    if(d<=0)return {height,material:'road',cover:null};
    if(section.bank && height<edge(z)-1.99)
      return {height:edge(z)-1.99,material:'water',cover:null};
    const list=bands(k,z,section.lot);
    let a=0;
    while(a+1<list.length-1&&u>=list[a+1][0])a++;
    const [lo,material]=list[a],hi=list[a+1][0];
    let cover={grass:'verge',lawn:'lawn',track:'lawn',bank:'bank',hay:'rough',lattice:'lawn'}[material]??null;
    const mask=masks.get(material);
    if(mask) {
      const {n,cover:roots,span=1.2}=mask;
      const i=(Math.floor(-z*n/span)&(n-1))*n+(Math.floor((material==='track'?u-lo:u)*n/span)&(n-1));
      if(roots[i]<180)cover=null;
    }else if(material==='track'&&Math.abs(u-lo-.6)<.245)cover=null;
    else if(material==='lattice'&&(Math.abs(u*10-Math.floor(u*10)-.5)>.235||
      Math.abs(-z*10-Math.floor(-z*10)-.5)>.235))cover=null;
    if(u-lo<.025||hi-u<.025||d<.07)cover=null;
    if(section.lot?.house && u>section.lot.wall+.8 && u<section.lot.wall+11)cover=null;
    const wet=patchNoise(x,z,1.48,52);
    const managed=section.lot?.seed%11/10 || 0;
    return {height,material,cover,moisture:section.bank?.91:.14+.69*wet,
      density:material==='lattice'?.65:1,cut:material==='lattice'?.38:cover==='lawn'?.65+.37*managed:section.bank?.43:.57};
  }
  function plantStreet(plant) {
    const rand=random(seed+910);
    const occupied=new Set();
    for(let i=0;i<def.count;i++) {
      if(i>=12&&i<21) {
        const t=-7-(i-12)*5.52;
        const k=i%2;
        if(river&&!k){
          plant(i,route(t)-half-9.96,t,'alder',1);
          continue;
        }
        const lot=rows[k].filter(l=>!occupied.has(l)&&l.i!==0&&Math.abs(l.drive)<68)
          .sort((a,b)=>Math.abs(a.drive-t)-Math.abs(b.drive-t))[0];
        if(lot){
          occupied.add(lot);
          const station=lot.i<0?lot.to+1:lot.from-1;
          plant(i,route(station)+(k?1:-1)*(lot.wall+.68),station,
            ['apple','pear','lime','cherry'][i%4],i%3?0:1);
          continue;
        }
      }
      const k=i%2, side=k?1:-1,z=rand(-67.9,67.9);
      const bank=river&&!k,near=bank&&i%6===0;
      const d=near&&z<0?rand(2.1,2.8):bank?rand(9.4,21):!k&&!snp?rand(6.8,18):rand(16.9,24.6);
      if(i<12) {
        const t=-50-i*1.23;
        plant(i,route(t)+(i%2?1:-1)*rand(6.1,12.7),t,['lime','fir','oak','alder'][i%4],i%3?1:2);
        continue;
      }
      const family=bank?['willow','alder','birch','alder']:['lime','spruce','birch','pear','apple','hornbeam'];
      plant(i,route(z)+side*(half+d),z,family[Math.floor(rand(0,family.length))],near?0:rand()<.38?2:1);
    }
  }
  return {definition:def,route,elevation:(x,z)=>at(x,z).height,halfRoad:half,sample:at,
    masks,plantStreet,edge,grade,lotAt,lots,cross,bands,stops:[...stops].sort((a,b)=>a-b)};
}
