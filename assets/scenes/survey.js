import {familyViews,houseRow} from './house-row.js';
import {snpViews,snp} from './snp.js';
import * as T from 'three';
import {construction} from '../architecture/batch.js';
import {frame,turn,roof} from '../architecture/components.js';
import {resolveHouse} from '../architecture/resolve.js';
import {familyById} from '../architecture/catalog.js';
import {buildHouse} from '../architecture/house.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {bridge,frontage,planting,shelter,turf,utility} from './exterior.js';

const shot=(site,eye,target,fov=42)=>({site,eye,target,fov});
export const studies={
  ...snpViews,
  ...familyViews,
  eaves:shot('eaves',[-12,2.1,13],[-1,1.85,3.7],40),
  hip:shot('hip',[10,2.32,20],[.45,2.5,4],36),
  projection:shot('projection',[6,3.1,21],[0,3.3,4],41),
  upper:shot('upper',[-9,2.45,21],[0,3.65,3.8],42),
  base:shot('eaves',[-5.5,1.13,6.36],[-3,.63,3.76],46),
  metal:shot('bridge',[4,1.36,5.15],[1.2,.8,3.64],39),
  roof:shot('projection',[4.3,7.55,11],[1.6,5,2.75],40),
  render:shot('eaves',[.2,2.1,7],[2.1,1.42,3.72],42),
  walk:shot('upper',[-2,3.05,11],[-3.8,0,8.7],55),
  road:shot('street',[-6,1.9,4.45],[1,.05,1.45],44),
  ground:shot('hip',[4,1.68,13],[-.25,.24,10.4],40),
  joinery:shot('eaves',[3.3,1.38,6.1],[5.22,1.23,3.75],48),
  loft:shot('projection',[-4.42,5.78,9.7],[-4.34,4.8,3.42],39),
  windows:shot('hip',[1,2.13,9.25],[2.34,1.78,5.49],42),
  access:shot('upper',[-3,1.8,11],[-2.67,1.6,4.4],46),
  fence:shot('projection',[-7,1.34,12],[-1,.86,8.73],38),
  apron:shot('upper',[1.6,8.55,15],[-3,.2,7.35],46),
  planting:shot('hip',[-6.6,1.65,13],[-2,1.35,9],43),
  roadside:shot('street',[8,2.53,9],[.5,1.8,-2],47),
  water:shot('bridge',[11,3.8,9.5],[0,.4,1.68],43),
};

// Secondary massing stays in local coordinates. It never creates village facts.
export function contextHouse(t,w,d,h,c,cover='standing',tone=0x8b8581){
  t.box('render',c,0,h/2,0,w,h,d);
  roof(t,{length:w,depth:d,front:h,peak:h+2.1,clip:1,tone,cover});
  t.box('courses',0xb9a997,0,.19,0,w+.03,.38,d+.03);
  for(let i=-1;i<=1;i++)for(const s of [1,-1]){
    t.box('plain',0xe2d4bc,i*w*.31,1.68,s*(d/2+.02),1.5,1.41,.14);
    t.box('glass',0x34404a,i*w*.31,1.68,s*(d/2+.04),1.34,1.25,.12);
    t.box('plain',0xe2d4bc,i*w*.31,1.68,s*(d/2+.11),.047,1.23,.03);
  }
}

function road(t,crossing=false){
  t.box('asphalt',0x898888,0,-.069,0,85,.143,5.95);
  for(const s of [-1,1])t.box('stripe',0xe1dfce,0,.003,s*2.63,85,.003,.12);
  for(let i=-7;i<=7;i++)if(!crossing||i!==0)t.box('stripe',0xe2ded7,i*5,.003,0,2.3,.005,.1);
  if(crossing){
    for(let i=-3;i<=3;i++)t.box('stripe',0xefe9de,-1.4,.005,i*.73,2.59,.004,.4);
    t.box('patch',0x605d59,3,.004,1.27,2.34,.004,.64);
    t.box('paving',0xccc7bc,0,.02,-4.05,42,.04,2.13);
    for(const x of [-11,10])t.box('masonryBase',0x969086,x,.06,-3.04,16.71,.117,.13);
    for(const sign of [-1,1]){
      const start=sign*2+9;
      for(let k=-2;k<=2;k++)t.box('asphalt',[0x878582,0x82817e,0x868480,0x81807d,0x858480][k+2],start,.0035,sign*1.5+k*.23,13.6,.001,.23);
    }
    shelter(t.at(3,.041,-4.53));utility(t.at(4,.02,-5.9),14);
    for(const x of [-3.1,.32]){
      const z=x<0?-3.56:3.56;
      t.pipe('enamel',0x847e76,[x,0,z],[x,2.68,z],.037);
      t.box('enamel',0x295592,x,2.42,z+.056,.51,.51,.036);
      t.polygon('plain',0xeeeacb,[[x-.22,2.24,z+.076],[x+.22,2.24,z+.076],[x,2.61,z+.076]]);
    }
  }
}

function garden(t,site,settings){
  const model=familyById.get('g24-'+site);
  const values=settings.values||{};
  const h=resolveHouse({...model,template:model.id,...settings},{id:'study/'+site,
    changes:[{from:2026,source:'study controls',values}]});
  const {width:w,depth:d}=h;
  const joined=site==='eaves',z=d/2,gateZ=z+4.3,roadZ=z+(joined?1.56:6.48);
  const built=buildHouse(t.batch,h),{apron}=built.entrance;
  road(t.at(0,0,roadZ+2.975));
  if(joined){
    t.box('crossing',0xc3baaa,0,.004,z+.777,45,.018,1.554);
    t.pane('repairWall',0xc69a74,3.43,1.01,z+.005,.74,1.43,.86);
    t.pane('skim',0xd0a981,4.124,1.59,z+.004,.64,2.6,.84);
    for(const s of [-1,1])contextHouse(t.at(s*(w/2+4.56),0,z-3.61),9,7.2,s===1?5.91:3.4,s===1?0xc79863:0xdecfb2);
    return {house:h,...built};
  }
  const front=t.at(0,0,gateZ);
  for(const sign of [-1,1])turf(t.at(sign*(w/2+3.66),-.008,gateZ+1),.82,1.94,
    {height:.055,blades:1650,color:0x748238});
  const x=built.garage?.[0]??(h.parts.entry==='side'?-w/2-1.7:w/2+1.7);
  const side=h.parts.entry==='side';
  const entry=apron[0]+(side?.56:0),gate=entry+.32;
  if(side)t.box('crossing',0xbbb2a2,entry,.003,apron[2],1.15,.019,1.38);
  const landing=side?[entry,0,apron[2]+.68]:apron;
  const access=[
    {start:landing,gate,end:gate+.18,width:1.03,open:true,finish:'crossing'},
    {start:built.garage||[x,0,-.3],gate:x-.15,end:x-.27,width:2.82,open:true,finish:'court',tint:0xc2987d}
  ];
  const layout=frontage(front,{width:w+8.3,gateZ,roadZ,access,
    pattern:({end:'slat',hip:'wire',projection:'arch',upper:'picket'})[site],color:site==='upper'?0xc8c2b3:0x443c2f});
  const drainX=access[1].end;
  t.box('enamel',0x353731,drainX,.011,roadZ-.26,2.82,.011,.146);
  for(let j=-28;j<=28;j++)t.box('enamel',0x767065,drainX+j*.049,.018,roadZ-.26,.022,.005,.135);
  if(site==='upper')t.box('grid',0xbdb9a2,.69,.003,gateZ+1,2.1,.013,1.76);
  for(const s of [-1,1]){
    contextHouse(t.at(s*(w/2+10.21),0,-.46),9,8,3.61,0xe7d7b7,'clay',0x995141);
    planting(t.at(s*(w/2+3.34),0,z+.64,turn),'side'+s,'screen',{scale:1.29});
  }
  if(site==='end'){
    planting(t.at(-2.2,0,gateZ-.95),'bank','hedge',{scale:1.26});
    planting(t.at(-3.45,0,gateZ-1.66),'corner','screen',{scale:1.32});
    turf(t.at(0,-.005,gateZ+.93),w,1.82,{surface:false,blades:4100,height:.072});
  }
  if(site==='hip'){
    planting(t.at(-2.4,0,gateZ-.72),'street','hedge',{stem:.92,scale:1.22});
    planting(t.at(.1,0,gateZ-.73),'flowers','bank');
    planting(t.at(2.52,0,gateZ-.8),'privacy','screen',{scale:1.2});
  }else planting(t.at(1.66,0,gateZ-1),'garden','bank');
  return {house:h,...built,layout};
}

export function assemble(site,library,settings={}){
  const batch=construction(),t=frame(batch),group=new T.Group();
  const tree=(...a)=>group.add(gardenTree(...a));
  let info;
  if(site==='bridge')bridge(t);
  else {
    turf(t.at(0,-.012,0),site==='row'?98:58,42,{blades:0});
    t.box('bank',0x76833e,0,-.23,0,190,.36,135);
    if(site==='row')info=houseRow(t,tree);
    else if(site==='snp')info=snp(t,tree,contextHouse);
    else if(site==='street'){
      road(t,true);
      for(let i=-2;i<=2;i++)contextHouse(t.at(i*13,0,-14),9,8,3.6,0xe7d7b7);
    }else info=garden(t,site,settings);
  }
  if(site!=='row'){
    if(site!=='snp')tree('hornbeam',0,-8,-7,8);
    tree('lime',1,site==='end'?5:9,site==='end'?-15:-10,10.5);
    tree('apple',2,-13,-6.76,4.8);
  }
  batch.finish(group,library,{label:'Study'});
  const glass=group.children.find(o=>o.name.endsWith(' · glass'));
  if(glass){glass.material.roughness=.13;glass.material.metalness=.22}
  const water=group.children.find(o=>o.name.endsWith(' · water'));
  if(water){water.material.roughness=.13;water.material.metalness=.32}
  return {group,info};
}
