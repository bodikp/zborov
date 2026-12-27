// Expand controls from the same catalogues that construct the meshes. Values
// crossing the catalogue boundary are asset IDs. Builder keys stay local.
import {trees, sizes, variants} from '../assets/vegetation/catalog.js';
import {study, defaults} from '../assets/household/catalog.js';
import {familyById, coverings, frames} from '../assets/architecture/catalog.js';
import {architecture} from '../assets/materials/architecture.js';

const number=(value,min,max,unit,step)=>({type:'number',default:value,min,max,unit,step});
const choice=(choices,value)=>({type:'enum',choices,...(value===undefined?{required:true}:{default:value})});
const flag=value=>({type:'boolean',default:value});
const seed=value=>({type:'integer',min:0,max:4294967295,default:value});

export function treeControls(kind) {
  const presets=Object.fromEntries(trees.filter(t=>t.kind===kind).map(t=>[t.id,{size:t.size,shape:variants[t.variant]}]));
  if (!Object.keys(presets).length) throw Error('Unknown tree '+kind);
  return {parameters:{size:choice(sizes),shape:choice(variants,variants[0])},presets};
}

export function householdControls(key) {
  const {params,variants:labels}=study(key);
  const parameters={seed:seed(107),variant:choice([0,1,2],0)};
  if (key.startsWith('H')) parameters.style=choice([0,1],0);
  for (const [name,[en,sk,unit,min,max,step,value,,,applies]] of Object.entries(params))
    parameters[name]={...number(value,min,max,unit,step),en,sk,applies};
  const presets=Object.fromEntries([0,1,2].map(i=>[key+'ABC'[i],defaults(key,i)]));
  return {parameters,presets,presetLabels:labels[0]};
}

export function regionalControls(key, finishId) {
  const {parts:p,width,depth}=familyById.get(key);
  const wide=['projection','upper','eaves'].includes(p.study);
  const parameters={
    width:number(width,wide?8:p.study?4:2.5,60,'m'),
    depth:number(depth,p.study?4:2.5,60,'m'),
    roof:{type:'asset',accept:'material.roof',choices:coverings.map(finishId),default:finishId(p.material)},
    frame:choice(frames,p.frame)
  };
  if(!p.service) parameters.chimney=flag(true);
  if(p.study) Object.assign(parameters,{
    pitch:number(p.pitch,.4,1.1),wall:{type:'asset',choices:['render','roughcast','skim'].map(finishId),default:finishId(p.wall)}
  });
  if(p.study==='end') Object.assign(parameters,{
    clip:number(p.clip??0,0,.45),loft:choice(['blank','bare','window','vents','rail','twin'],p.loft),
    bays:choice([1,2,3],p.bays),levels:choice([1,2],p.levels),base:number(p.base,.25,.9,'m'),
    spacing:choice(['regular','close'],p.spacing??'regular'),transom:flag(!!p.transom),
    loftFinish:choice(['wall','boards','contrast'],p.loftFinish??'wall')
  });
  if(p.study==='projection') Object.assign(parameters,{
    cap:choice(['hip','gable'],p.cap),offset:number(p.offset??0,-.11,.11),wing:number(p.wing,.4,3,'m')
  });
  if(['projection','eaves'].includes(p.study)) parameters.dormers=choice([0,2],p.dormers??0);
  if(p.study==='hip') Object.assign(parameters,{bays:choice([2,3],p.bays),blinds:flag(!!p.blinds)});
  if(p.study==='upper') parameters.garage=flag(!!p.garage);
  if(p.study==='eaves') parameters.join=flag(!!p.join);
  return {parameters};
}

export function profileControls(key) {
  const p=architecture[key];
  return {parameters:{
    wear:number(p.wear,0,1),wet:number(0,0,1),seed:seed(117),
    contrast:number(p.contrast,0,3),bump:number(p.bump,0,3),
    metalness:number(p.metalness??(key==='standing'?.36:0),0,1),
    roughnessFloor:number(p.roughnessFloor??0,0,1),
    roughness:number(p.roughness??({clay:.52,standing:.85,joinery:.76,flags:.74}[key]??1),0,1),
    gain:number(p.gain??1.19,0,3),ao:number(p.ao??(key==='flags'?.07:.54),0,1)
  }};
}

export function castleControls(year) {
  return {parameters:String(year)==='1680'?{bare:flag(false),people:flag(true),cut:flag(false)}:{}};
}

import {types} from '../assets/architecture/townhouse.js';
import {gardenForms} from '../assets/vegetation/garden.js';
import {finishes} from '../assets/materials/catalog.js';

function frontageControls(key) {
  const model=types[key];
  return {parameters:{
    depth:number(14,1.01,60,'m'),levels:{type:'integer',min:2,default:model.levels},
    bays:{type:'integer',min:1,default:model.bays},pitch:number(model.pitch,0,85,'°'),
    storey:number(model.storey,1,12,'m'),ground:number(model.ground,1,12,'m'),
    shop:flag(!!model.shop),balcony:flag(!!model.balcony)
  }};
}

function shrubControls(key) {
  const f=gardenForms.find(form=>form.id===key);
  return {parameters:{width:number(f.width,.2,60,'m'),height:number(f.height,.2,7,'m'),
    depth:number(f.depth,.2,5,'m'),...(key==='bank'?{flowers:flag(true)}:{})}};
}

export function expandControls(states) {
  const ids = new Map();
  for (const {record:a} of states.values()) if(a.entry.key)
    ids.set(a.entry.export+'/'+a.entry.key,a.id);
  const lookup=(builder,key)=>{
    const id=ids.get(builder+'/'+key);
    if(!id) throw Error('No registered '+builder+' selection for '+key);
    return id;
  };
  const builders={
    tree:treeControls,household:householdControls,profile:profileControls,
    regional:key=>regionalControls(key,k=>lookup('finishMaps',k)),
    frontage:frontageControls,shrub:shrubControls,
    castle:(_,m)=>castleControls(m.entry.year),
    tile:key=>({parameters:{n:choice([128,256,512,1024,2048],1024),seed:seed(17),
      wear:number(.65,0,1),wet:number(0,0,1),width:number(.5,0,1),
      partner:{type:'asset',choices:finishes.filter(f=>f.id!==key).map(f=>lookup('makeTile',f.id))}}}),
    patch:()=>({parameters:{seed:seed(17),density:number(1,0,2),moisture:number(.5,0,1),cut:number(1,0,2)}})
  };
  for (const {record:a} of states.values()) {
    if(typeof a.parameters!=='string') continue;
    if(!Object.hasOwn(builders,a.parameters)) throw Error('Unknown control register on '+a.id);
    Object.assign(a,builders[a.parameters](a.entry.key,a));
  }
  return states;
}
