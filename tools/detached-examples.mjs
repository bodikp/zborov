// Reuse public surveys. Keep survey selection and identifiers out of the
// generator. Street widths, front-edge choices and the local tangent plane
// are estimates, not surveyed fences, ownership or house-floor datums.
import {writeFileSync} from 'node:fs';
import bj from '../places/sk/localities/bardejov/survey.json' with {type:'json'};
import dl from '../places/sk/localities/dlha-luka/survey.json' with {type:'json'};
import village from '../places/sk/localities/zborov/geo/source.json' with {type:'json'};
import tones from '../places/sk/localities/zborov/geo/roof25.json' with {type:'json'};
import drives from '../places/sk/localities/zborov/geo/drives25.json' with {type:'json'};
import roofs from '../scenes/studies/detached-property/2026/roofs.json' with {type:'json'};
import surfaces from '../scenes/studies/detached-property/2026/surfaces.json' with {type:'json'};
import candidates from '../places/sk/localities/dlha-luka/inferred-frontages.json' with {type:'json'};
import {puskinova} from '../places/sk/localities/bardejov/houses.js';
import {houses as duklianska} from '../packages/world/duklianska.js';
import {grade as bardejov} from '../packages/world/bardejov.js';
import {grade as dlhaLuka} from '../packages/world/dlha-luka.js';
import {frontageFrame,layoutDetached} from '../assets/architecture/detached-layout.js';
import {layoutStreet} from '../assets/architecture/detached-street.js';
import {add,sub,perp,unit,distance,dot,mag} from '../assets/architecture/site-plan.js';

const drivable=['residential','tertiary','primary','secondary','service'];
const segments=ways=>ways.flatMap(({id,points,kind})=>points.slice(1).map((b,i)=>({id,kind,a:points[i],b,i,points})));
const rural=segments(dl.ways.filter(w=>drivable.includes(w.kind)));
const selected=new Set(candidates.map(([id])=>id));
const urban=segments(bj.ways.filter(w=>w.id==='241746959'));
const city=segments(bj.ways.filter(w=>['residential','tertiary'].includes(w.kind)));
const zb={lots:Object.entries(village.lots).map(([id,[ring,street,no,kind]])=>({
 id,ring,street,no,kind,at:ring.reduce((a,p)=>add(a,p,1/ring.length),[0,0])
}))};
const named=segments(village.roads.filter(([,kind])=>drivable.includes(kind))
 .map(([id,kind,,,points])=>({id,kind,points})));
const sharesWall=(lot,others)=>others.some(q=>q.id!==lot.id&&
  q.ring.filter(([x,z])=>lot.ring.some(([u,v])=>u===x&&v===z)).length>=2);

export function* surveyCases({extended=false}={}){
 for(const [survey,grade,roads,source,town] of [[bj,bardejov,urban,'BJ-OSM-01','bardejov'],
   [dl,dlhaLuka,rural,'DL-OSM-01','dlha-luka'],[zb,null,named,'Zborov · OSM','zborov']]){
  for(const lot of survey.lots){
   const {id,no,ring,at}=lot;
   const original=survey===bj?lot.street==='Puškinova'&&!!puskinova[no]:survey===dl?selected.has(id):lot.kind==='detached';
   if(!original&&(!extended||!['detached','house'].includes(lot.kind)))continue;
   if(sharesWall(lot,survey.lots))continue;
   // Prefer the through street over an equally close service lane. A visible
   // driveway strip, where available, is a stronger clue than the centroid.
   const strip=survey===zb&&drives[id];
   const near=r=>distance(strip||at,r.a,r.b)+(r.kind==='service'?4:0);
   const network=survey===bj&&!original?city:roads;
   const way=network.reduce((a,b)=>near(a)<near(b)?a:b);
   const width=survey===bj?5.6:way.kind==='primary'?7.2:way.kind==='service'?3.3:5.3;
   const normal=perp(unit(sub(way.b,way.a)));
   const offset=Math.sign(dot(sub(at,way.a),normal))*width/2;
   const road=[way.a,way.b].map(p=>add(p,normal,offset));
   const fit=survey===bj&&original?puskinova[no]:null;
   const {local,footprint,road:edge,map}=frontageFrame(ring,road,fit?.[0]);
   // Include long walls that span the search window without a vertex in it.
   // Follow the access corridor all the way out to the street.
   const left=Math.min(-15,...footprint.map(p=>p[0]-6)),right=Math.max(15,...footprint.map(p=>p[0]+6));
   const back=Math.min(-24,...footprint.map(p=>p[1]-7)),front=Math.max(22,...edge.map(p=>p[1]+1));
   const nearby=survey.lots.filter(q=>q.id!==id);
   const shapes=nearby.map(q=>q.ring.map(local));
   const obstacles=shapes
    .filter(poly=>poly.some(([x])=>x>left)&&poly.some(([x])=>x<right)&&
      poly.some(([,z])=>z>back)&&poly.some(([,z])=>z<front));
   const service=shapes.flatMap((ring,i)=>{
    const {id,kind}=nearby[i];
    return ['garage','shed','farm_auxiliary'].includes(kind)&&obstacles.includes(ring)&&
     ring.some(([x,z])=>Math.hypot(x,z+6)<14)?[{id,kind,ring}]:[];
   });
   const sources={footprint:source+' · '+id,road:source+' · '+way.id+' · estimated edge'};
   const inputs={id,footprint,road:edge,roadWidth:width,obstacles,sources};
   if(strip){
    inputs.driveGate=local(strip)[0];
    sources.driveGate='MP-167 · drives25/'+id+' · projected strip centre';
   }
   if(grade){
    const sample=(x,z)=>grade(...map([x,z]));
    inputs.crossfall=(sample(3,0)-sample(-3,0))/6;inputs.slope=(sample(0,3)-sample(0,-3))/6;
    sources.slope=sources.crossfall='MP-182 · terrain model';
   }
   let appearance={};
   if(survey===zb&&tones[id]){
    const [,r,g,b]=tones[id];
    appearance={finishes:{roof:{key:'standing',color:(r<<16)+(g<<8)+b}}};
   }
   if(fit){
    const [,color,[axis,l]]=fit;
    inputs.axis=axis;inputs.roof=l?'hip':'gable';
    sources.axis='MP-167 · 3-8';sources.roof='MP-167 · 3-8';
    appearance={finishes:{roof:{key:'standing',color}}};
   }else{
    if(lot.levels){inputs.levels=lot.levels;sources.levels=source+' · '+id}
    if(lot.peak){inputs.height=lot.peak;sources.height='MP-183 / MP-182 · estimated peak'}
   }
   const name=lot.street&&no?lot.street+' '+no:({bardejov:'Bardejov','dlha-luka':'Dlhá Lúka',zborov:'Zborov'})[town]+' · '+id;
   yield {key:id,name,town,original,inputs,appearance,ring,map,local,way,service};
  }
 }
}

// Carry over the existing street model's estimates only for the matching
// mapped house. Older rows store the OSM suffix, newer rows the whole ID.
function streetEvidence(key,name){
 const record=duklianska.find(([n,id])=>name==='Duklianska '+n&&
   (String(id)===key||'511033'+id===key));
 if(!record)return;
 const [,,,,,,,eave,rise,wall,roof,plinth]=record;
 const dims=name+' · estimated from the street model';
 const inputs={eave,height:eave+rise};
 const sources={eave:dims,height:dims};
 const finishes={wall:{key:'skim',color:wall},roof:{key:'standing',color:roof}};
 // SV-023 records three white framed windows and a side door. The
 // actual side and door position are still for the planner to infer.
 if(name==='Duklianska 26'){
  const source='SV-023 · Duklianska 26 · existing street interpretation';
  Object.assign(inputs,{entrySide:'side',bays:3,roof:'hip',axis:'z',threshold:plinth});
  Object.assign(sources,{entrySide:source,bays:source,roof:source,axis:dims,threshold:dims});
  finishes.frame='white';
 }
 return {inputs,sources,finishes};
}

// Interpretations are in the street-wall frame. Older roof notes use a
// different frame in places. Don't treat those as independent matches.
function overhead({key,name,town,original,inputs,appearance,way,service}){
 const {ridge,roof,state,obstructions}=roofs[key]??{};
 const {sheet,cover,tone}=surfaces[key]??{};
 const source='MP-167 · '+(sheet==='village'?'Zborov':('BARDEJOV_'+sheet))+' · '+key;
 const sources={...inputs.sources};
 inputs={...inputs,sources};
 const street=town==='zborov'&&streetEvidence(key,name);
 if(street){
  for(const [field,value] of Object.entries(street.inputs)){
   if(inputs[field]!=null)continue;
   inputs[field]=value;
   sources[field]=street.sources[field];
  }
  appearance={...appearance,finishes:{...street.finishes,...appearance.finishes}};
 }
 if(service.length){
  inputs.outbuildings=service;
  inputs.obstacles=inputs.obstacles.filter(ring=>!service.some(b=>b.ring===ring));
  sources.outbuildings='OSM · '+service.map(b=>b.id).join(', ')+' · nearby buildings';
 }
 if(obstructions){
  inputs.obstacles=[...inputs.obstacles,...obstructions];
  sources.obstacles=source+' · additional roof outlines beyond the gate, plus mapped neighbours';
 }
 if(ridge||roof){
  if(ridge){
   inputs.ridge=ridge;inputs.axis=ridge[0];
   sources.ridge=sources.axis=source;
  }
  inputs.roof=roof??(ridge[1]||ridge[2]?'hip':'gable');
  sources.roof=source;
 }
 if(cover&&state!=='absent'&&state!=='incomplete'){
  inputs.cover=cover;sources.cover=source+' · inferred cover';
  if(tone){
   const [r,g,b]=tone;
   // A broad colour family, not a measurement of albedo or roofing type.
   const channel=v=>Math.max(45,Math.round(v*.84));
   const color=(channel(r)<<16)+(channel(g)<<8)+channel(b);
   appearance={...appearance,finishes:{...appearance.finishes,roof:{key:r>g+28?'clay':'standing',color}}};
  }
 }
 return {key,name,town,original,inputs,appearance,roadKind:way.kind,state,sheet};
}

// No test-only fixtures enter real worlds. The Lab reads the same inputs
// as the soil, footprint and appearance tests.
export function studyExamples(){
 const rows=Array.from(surveyCases());
 const ids=['118630633','118630657','118630842','70825486','70825874','51103389','51103040'];
 const examples=ids.map(id=>{
  const row=rows.find(r=>r.key===id);
  if(row.town!=='zborov')return overhead(row);
  const {key,name,town,inputs,appearance}=row;
  return {key,name,town,inputs,appearance};
 });
 // Replay the same map with the registered street interpretation. The notes
 // identify a side entrance, but do not identify its exact position.
 const mapped=examples.find(r=>r.key==='51103389');
 const street=streetEvidence(mapped.key,mapped.name);
 examples.splice(examples.indexOf(mapped)+1,0,{...mapped,key:mapped.key+'-street',street:true,
  name:'Duklianska 26 · Street notes',sk:'Duklianska 26 · Terénny záznam',
  inputs:{...mapped.inputs,...street.inputs,sources:{...mapped.inputs.sources,...street.sources}},
  appearance:{finishes:street.finishes,canopy:false}});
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
// Each survey has its own map origin. Never compare across local frames.
// Keep derived boundaries out of the observations and the JSON editor.
export function surveyReport(){
 const sites=Array.from(surveyCases({extended:true}));
 const rows=sites.map(overhead);
 for(const town of new Set(rows.map(r=>r.town))){
  const local=sites.flatMap((site,i)=>site.town===town?[{...site,row:rows[i],inputs:rows[i].inputs}]:[]);
  const results=layoutStreet(local);
  for(const [i,{plan:p,limits,adjusted,neighbours}] of results.entries()){
   const {row}=local[i];
   if(!p.ok){row.problem=p.problem;continue}
   if(limits.length){row.limits=limits;row.adjusted=adjusted}
   if(neighbours.length)row.neighbours=neighbours;
   const gap=p.walk.path[2][1]-p.walk.gate[1];
   if(gap>6.25)row.gap=+gap.toFixed(1);
   if(p.entrance.steps>=10)row.steps=p.entrance.steps;
   // The Lab can project nearby houses from the same survey without
   // storing additional copies of their plans or their observations.
   const {map,way}=local[i],origin=map([0,0]);
   let start=way.i,end=start+1;
   while(start>0&&mag(sub(way.points[start],origin))<65)start--;
   while(end<way.points.length-1&&mag(sub(way.points[end],origin))<65)end++;
   row.frame={origin,right:sub(map([1,0]),origin),road:way.id,
    centreline:way.points.slice(start,end+1).map(local[i].local)};
  }
 }
 return rows;
}
export function publishDetached(out){
 writeFileSync(out+'/detached.json',JSON.stringify(studyExamples()));
 writeFileSync(out+'/detached-survey.json',JSON.stringify(surveyReport()));
}
