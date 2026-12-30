// Read MP-183 cell centres from extract-bardejov-surface.py --roofs.
// Evaluate the same main and wing planes as surveyedResidence, without
// chimneys, trim, vegetation or other geometry above the covering.
import {readFileSync} from 'node:fs';
import {surveyedRoof} from '../assets/architecture/footprint.js';
import {grade} from '../packages/world/bardejov.js';
import {houses} from '../places/sk/localities/bardejov/houses.js';
import survey from '../places/sk/localities/bardejov/survey.json' with {type:'json'};

const samples=JSON.parse(readFileSync(0,'utf8'));
const all=[[],[]];
function summary(groups){
  return groups.flatMap(values=>[values.length,(values.reduce((a,b)=>a+b,0)/values.length).toFixed(3)]);
}
console.log('site,fit_cells,fit_mae_m,check_cells,check_mae_m');
for(const {id,no,street,level,at:[x,z],ring} of survey.lots){
  if(street!=='Kpt. Nálepku'||level!=='L2')continue;
  const {edge,eave,rise,ridge}=houses[no];
  const [a,b]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
  const yaw=Math.atan2(b-v,u-a),c=Math.cos(yaw),s=Math.sin(yaw);
  const local=([i,j])=>[(i-x)*c-(j-z)*s,(i-x)*s+(j-z)*c];
  const roof=surveyedRoof(()=>{},ring.map(local),{eave,rise,ridge});
  const base=287.75+grade(x,z),groups=[[],[]];
  if(!samples[id]?.length)throw Error('Missing roof cells at '+id);
  for(const [i,point] of samples[id].entries()){
    const error=Math.abs(base+roof(local(point))-point[2]);
    if(!Number.isFinite(error))throw Error('Invalid surface at '+id);
    groups[i%4===0?1:0].push(error);
  }
  for(const [i,values] of groups.entries())all[i].push(...values);
  console.log([no,...summary(groups)].join(','));
}
console.log(['all',...summary(all)].join(','));
