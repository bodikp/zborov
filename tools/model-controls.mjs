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
    pitch:number(p.pitch,.4,1.1),wall:choice(['render','roughcast','skim'],p.wall)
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
  const profile=architecture[key];
  return {parameters:{wear:number(profile.wear,0,1),wet:number(0,0,1),seed:seed(117)}};
}

export function castleControls(year) {
  return {parameters:String(year)==='1680'?{bare:flag(false),people:flag(true),cut:flag(false)}:{}};
}
