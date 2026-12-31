// Reuse public surveys. Keep survey selection and identifiers out of the
// generator. Street widths, front-edge choices and the local tangent plane
// are estimates, not surveyed fences, ownership or house-floor datums.
import {writeFileSync} from 'node:fs';
import bj from '../places/sk/localities/bardejov/survey.json' with {type:'json'};
import dl from '../places/sk/localities/dlha-luka/survey.json' with {type:'json'};
import village from '../places/sk/localities/zborov/geo/source.json' with {type:'json'};
import candidates from '../places/sk/localities/dlha-luka/inferred-frontages.json' with {type:'json'};
import {puskinova} from '../places/sk/localities/bardejov/houses.js';
import {houses as duklianska} from '../packages/world/duklianska.js';
import {grade as bardejov} from '../packages/world/bardejov.js';
import {grade as dlhaLuka} from '../packages/world/dlha-luka.js';
import {frontageFrame} from '../assets/architecture/detached-layout.js';
import {add,sub,perp,unit,distance,dot} from '../assets/architecture/site-plan.js';

const streets=dl.ways.filter(w=>['residential','tertiary','primary','secondary'].includes(w.kind));
const segments=ways=>ways.flatMap(({id,points,kind})=>points.slice(1).map((b,i)=>({id,kind,a:points[i],b})));
const rural=segments(streets);
const selected=new Set(candidates.map(([id])=>id));
const urban=segments(bj.ways.filter(w=>w.id==='241746959'));
const zb={lots:Object.entries(village.lots).map(([id,[ring,street,no,kind]])=>({
 id,ring,street,no,kind,at:ring.reduce((a,p)=>add(a,p,1/ring.length),[0,0])
}))};
const named=segments(village.roads.filter(([,kind])=>['primary','secondary','tertiary','residential'].includes(kind))
 .map(([id,kind,,,points])=>({id,kind,points})));
const sharesWall=(lot,others)=>others.some(q=>q.id!==lot.id&&
  q.ring.filter(([x,z])=>lot.ring.some(([u,v])=>u===x&&v===z)).length>=2);

export function* surveyCases(){
 for(const [survey,grade,roads,source,town] of [[bj,bardejov,urban,'BJ-OSM-01','bardejov'],
   [dl,dlhaLuka,rural,'DL-OSM-01','dlha-luka'],[zb,null,named,'Zborov · OSM','zborov']]){
  for(const lot of survey.lots){
   const {id,no,ring,at}=lot;
   if(survey===bj&&(lot.street!=='Puškinova'||!puskinova[no])||
      survey===dl&&!selected.has(id)||survey===zb&&lot.kind!=='detached')continue;
   if(sharesWall(lot,survey.lots))continue;
   const near=r=>distance(at,r.a,r.b);
   const way=roads.reduce((a,b)=>near(a)<near(b)?a:b);
   const width=survey===bj?5.6:way.kind==='primary'?7.2:5.3;
   const normal=perp(unit(sub(way.b,way.a)));
   const offset=Math.sign(dot(sub(at,way.a),normal))*width/2;
   const road=[way.a,way.b].map(p=>add(p,normal,offset));
   const fit=survey===bj?puskinova[no]:null;
   const {local,footprint,road:edge,map}=frontageFrame(ring,road,fit?.[0]);
   const obstacles=survey.lots.filter(q=>q.id!==id&&q.ring.some(p=>{
    const [x,z]=local(p);return Math.abs(x)<15&&z>-24&&z<22;
   })).map(q=>q.ring.map(local));
   const sources={footprint:source+' · '+id,road:source+' · '+way.id+' · estimated edge'};
   const inputs={id,footprint,road:edge,roadWidth:width,obstacles,sources};
   if(grade){
    const sample=(x,z)=>grade(...map([x,z]));
    inputs.crossfall=(sample(3,0)-sample(-3,0))/6;inputs.slope=(sample(0,3)-sample(0,-3))/6;
    sources.slope=sources.crossfall='MP-182 · terrain model';
   }
   let appearance={};
   if(fit){
    const [,color,[axis,l]]=fit;
    inputs.axis=axis;inputs.roof=l?'hip':'gable';
    sources.axis='MP-167 · 3-8';sources.roof='MP-167 · 3-8';
    appearance={finishes:{roof:{key:'standing',color}}};
   }else{
    if(lot.levels){inputs.levels=lot.levels;sources.levels=source+' · '+id}
    if(lot.peak){inputs.height=lot.peak;sources.height='MP-183 / MP-182 · estimated peak'}
   }
   yield {key:id,name:survey===dl?'Dlhá Lúka · '+id:lot.street&&no?lot.street+' '+no:'Zborov · '+id,town,
     inputs,appearance,ring,map};
  }
 }
}

// No test-only fixtures enter real worlds. The Lab reads the same inputs
// as the soil, footprint and appearance tests.
export function studyExamples(){
 const rows=Array.from(surveyCases());
 const ids=['118630633','118630657','118630842','70825486','70825874','51103389','51103040'];
 const examples=ids.map(id=>{
  const {key,name,town,inputs,appearance}=rows.find(r=>r.key===id);
  return {key,name,town,inputs,appearance};
 });
 // Replay the same map with the registered street interpretation. The notes
 // identify a side entrance, but do not identify its exact position.
 const mapped=examples.find(r=>r.key==='51103389');
 const [,,,,,,,eave,rise,wall,roof,plinth]=duklianska.find(([n])=>n===26);
 const source='SV-023 · Duklianska 26 · existing street interpretation';
 const dims='Duklianska 26 · estimated from the street model';
 examples.splice(examples.indexOf(mapped)+1,0,{...mapped,key:mapped.key+'-street',street:true,
  name:'Duklianska 26 · Street notes',sk:'Duklianska 26 · Terénny záznam',
  inputs:{...mapped.inputs,entrySide:'side',bays:3,roof:'hip',axis:'z',threshold:plinth,eave,height:eave+rise,
    sources:{...mapped.inputs.sources,entrySide:source,bays:source,roof:source,axis:dims,threshold:dims,eave:dims,height:dims}},
  appearance:{finishes:{wall:{key:'skim',color:wall},roof:{key:'standing',color:roof},frame:'white'},canopy:false}});
 const synthetic=[
  ['empty','No observations','Bez pozorovaní',{}],
  ['garage','Garage court','Dvor s garážou',{width:9.2,depth:12,plotWidth:21,garage:{x:7.6,z:-4.2},
    driveGate:7.1,doorX:-2.4,gate:-1.4,fenceHeight:1.08,levels:2,pitch:31,roof:'hip'}],
  ['narrow','Narrow lot','Úzky pozemok',{plotWidth:7.8,plotDepth:21,width:6.2,depth:13,garage:false,
    gate:-1.8,doorX:-1.75,setback:3.2,windows:[.35,2],pitch:39}],
  ['slope','Raised entrance','Vyvýšený vstup',{width:10.8,depth:8,slope:-.055,crossfall:.025,
    threshold:1.18,setback:6.4,gate:-2.9,doorX:-1.4,eave:4.1,axis:'x',pitch:33}],
  ['skew','Angled street','Šikmá ulica',{width:11,depth:9,fence:[[-10,4],[10,7]],
    road:[[-12,6.2],[12,10]],roof:'hip',garage:true,driveGate:7.35,gate:-1.2,threshold:.6}],
  ['drive','Open driveway','Otvorený vjazd',{width:8.6,driveGate:-6.8,garage:false,tree:[7,-6],
    road:[[-11,5.5],[11,9.5]],gate:1.6,windows:[-2.9,-1.1,3.1]}],
  ['short','Door at pavement','Vstup pri chodníku',{setback:.8,threshold:0,fence:false,road:[[-10,2],[10,2]],
    tree:false,roof:'flat',height:3.6}],
  ['blocked','Conflicting heights','Rozporné výšky',{eave:4,width:9,depth:12,pitch:40,height:5}]
 ];
 return [...examples,...synthetic.map(([key,name,sk,inputs])=>({key,name,sk,inputs:{id:key,...inputs}}))];
}
export function publishDetached(out){
 writeFileSync(out+'/detached.json',JSON.stringify(studyExamples()));
}
