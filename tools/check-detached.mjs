// Reproducible pressure test for the detached-property study. No town writes.
import assert from 'node:assert/strict';
import {layoutDetached,frontageFrame} from '../assets/architecture/detached-layout.js';
import {clearance,distance,mag,sub} from '../assets/architecture/site-plan.js';
import {bindDetached,buildDetached} from '../assets/scenes/detached.js';
import {surveyCases,surveyReport} from './detached-examples.mjs';

function* variants(){
 for(const width of [6.4,9.2,13.6])
 for(const roof of ['flat','hip','gable'])
 for(const entrySide of ['front','left','right'])
 for(const slope of [-.07,0,.06])
 for(const parking of ['none','drive','garage'])
 for(const levels of [1,2]){
  const side=entrySide==='right'?-1:1;
  const x=side*(width/2+3.1);
  const gate=entrySide==='front'?-side*1.25:-side*(width/2+.95);
  const full={width,depth:12,plotWidth:width+13,plotDepth:29,setback:6.5,levels,roof,
    pitch:roof==='flat'?0:32,axis:width>12?'x':'z',entrySide,
    ...(entrySide==='front'?{doorX:0}:{entryInset:2.25}),
    threshold:slope<0 ? .96 : .48,gate,slope,crossfall:0,
    garage:parking==='garage'?{x,z:-3}:false,...(parking!=='none'?{driveGate:x}:{}),tree:false};
  yield full;
 }
}

function near(a,b){assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)}
function verify(s,p){
 assert.ok(p.ok,JSON.stringify({s,p}));
 const e=p.entrance;
 const actual={...p,entrySide:['left','front','right'][1+e.side],
   entryInset:mag(sub(e.door,p.footprint[e.side>0?1:0])),doorX:e.door[0],threshold:e.sill,
   plotWidth:p.right-p.left,plotDepth:p.setback-p.rear,gate:p.walk.gate[0],driveGate:p.drive?.gate[0],
   garage:p.garage??false,tree:p.tree??false};
 assert.deepEqual(p.observed,Object.keys(s).filter(k=>k!=='id'&&k!=='sources').sort());
 for(const [k,v] of Object.entries(s)){
  if(k==='outbuildings')assert.deepEqual(actual[k].map(({id,kind,ring})=>({id,kind,ring})),v);
  else if(k==='obstacles')assert.deepEqual(actual[k],[...v,...(s.outbuildings??[]).map(b=>b.ring)]);
  else if(k==='entrySide'&&v==='side')assert.ok(e.side===1||e.side===-1);
  else if(typeof v==='number')near(actual[k],v);
  else if(k==='garage'&&v)for(const [field,n] of Object.entries(v))near(p.garage[field],n);
  else assert.deepEqual(actual[k],v,k);
 }
 near(e.sill,e.ground+e.steps*e.rise);
 assert.deepEqual(e.toe,p.walk.path[0]);
 for(const path of [p.walk,p.drive].filter(Boolean)){
  for(const [a,b,c] of path.sides){
   near(distance(b,...p.front),0);
   near(distance(c,...p.road),0);
   assert.ok(a[1]<b[1]&&b[1]<=c[1]+1e-6);
  }
  for(const ring of p.obstacles)for(const [i,a] of ring.entries()){
   const b=ring[(i+1)%ring.length],[start,gate,end]=path.path;
   assert.ok(Math.min(clearance(start,gate,a,b),clearance(gate,end,a,b))>path.width/2);
  }
 }
 if(p.walk.shared){
  assert.ok(p.drive&&!p.garage&&s.gate==null&&s.driveGate==null&&s.cover);
  assert.deepEqual(p.drive.path.slice(1),p.walk.path.slice(1));
  assert.ok(clearance(...p.drive.path.slice(0,2),[e.x,e.z],e.toe)>(e.width+p.drive.width)/2);
 }else if(p.drive)assert.ok(clearance(...p.drive.path.slice(0,2),...p.walk.path.slice(0,2))>(p.walk.width+p.drive.width)/2);
}

let complete=0,partial=0;
for(const s of variants()){
 verify(s,layoutDetached(s));complete++;
 for(const keys of [['plotWidth','plotDepth'],['entrySide','entryInset','doorX'],['slope','crossfall'],
    ['garage'],['width','depth'],['roof','axis','pitch'],['gate'],['threshold']]){
  const trial={...s};
  for(const k of keys)delete trial[k];
  verify(trial,layoutDetached(trial));partial++;
 }
}
console.log({complete,partial});

const batches=[['footprint'],['road','roadWidth'],['obstacles','outbuildings'],['slope','crossfall','axis','roof','height','eave','threshold','bays','entrySide','levels','driveGate','ridge','cover']];
const byKey=new Map(Array.from(surveyCases({extended:true}),row=>[row.key,row]));
const rows=surveyReport(),reasons={},missing={},heights=[],counts={};
let total=0,fit=0,axes=0,fronts=0,walls=0,known=0,mirrored=0,asymmetric=0;
const count=(stats,k)=>stats[k]=(stats[k]??0)+1;
for(const row of rows){
 const {key,town,inputs:s,appearance}=row;
 const original=JSON.stringify(s);
 const {map,ring}=byKey.get(key);
 for(const v of s.footprint)assert.ok(ring.some(q=>mag(sub(q,map(v)))<1e-6));
 const outline=layoutDetached({footprint:s.footprint});
 if(town==='bardejov'&&row.original){
  // Only this subset has an independent street-wall index.
  const guess=frontageFrame(ring,s.road.map(map));
  walls++;if(mag(sub(guess.origin,map([0,0])))<1e-6)fronts++;
 }
 // A nearly pyramidal roof has no reliable long axis to test.
 if(s.ridge&&s.ridge[1]+s.ridge[2]<90&&outline.ok){
  known++;
  if(outline.axis===s.axis)axes++;
 }
 if(s.sources.height?.includes('MP-183')&&outline.ok)heights.push(Math.abs(s.height-outline.height));
 // Each available group is withheld independently, citations included.
 // Some lots have no vertical data. Do not count the same trial twice.
 const seen=new Set();
 for(let mask=0;mask<16;mask++){
  const t={id:key,sources:{}};
  for(const [i,keys] of batches.entries())if(mask&(1<<i))for(const k of keys){
   if(k in s)t[k]=s[k];
   if(k in s.sources)t.sources[k]=s.sources[k];
  }
  const signature=JSON.stringify(t);
  if(seen.has(signature))continue;
  seen.add(signature);total++;
  const p=layoutDetached(t);
  if(p.ok){verify(t,p);fit++}
  else{assert.ok(p.problem&&p.fields.length);count(missing,p.problem)}
 }
 const p=layoutDetached(s,row.limits);
 assert.equal(JSON.stringify(s),original);
 assert.equal(p.problem,row.problem);
 const group=counts[town]??={};
 count(group,'sites');
 if(!p.ok){count(reasons,p.problem);continue}
 count(group,'solved');verify(s,p);
 if(!row.neighbours&&!row.steps&&!row.gap&&!row.state)count(group,'unflagged');
 count(group,p.roof);
 if(p.ridge?.[4]?.wings)count(group,'wings');
 if(p.entrance.side)count(group,'side');
 if(p.drive)count(group,'drive');
 // A change of handedness preserves the street wall and reverses the
 // crossfall. A one-sided failure exposes bias in the inferred access.
 const flip=([x,z])=>[-x,z];
 const [a,b,...rest]=s.footprint;
 const reflected={...s,footprint:[b,a,...rest.reverse()].map(flip),
  road:s.road.map(flip).reverse(),obstacles:s.obstacles.map(poly=>poly.map(flip))};
 if('crossfall' in s)reflected.crossfall=-s.crossfall;
 if('driveGate' in s)reflected.driveGate=-s.driveGate;
 if('outbuildings' in s)reflected.outbuildings=s.outbuildings.map(b=>({...b,ring:b.ring.map(flip)}));
 if('cover' in s){
  const {origin:[x,z],rows}=s.cover;
  reflected.cover={origin:[-x-rows[0].length,z],rows:rows.map(r=>[...r].reverse().join(''))};
 }
 if(s.ridge){
  const [axis,a,b,m,extra]=s.ridge,along=axis==='x';
  reflected.ridge=along?[axis,b,a,m]:[axis,a,b,100-m];
  if(extra){
   const band=extra.band??[0,100];
   const wings=extra.wings.map(([l,r,u,v,lo,hi,h])=>
    along?[100-r,100-l,u,v,lo,hi,h]:[l,r,100-v,100-u,hi,lo,h]);
   reflected.ridge.push({band:along?band:[100-band[1],100-band[0]],wings});
  }
 }
 const mirror=layoutDetached(reflected,row.limits?.map(({normal,offset,reserved})=>({
  normal:flip(normal),offset,reserved:reserved?.map(poly=>poly.map(flip))
 })));
 if(mirror.ok){verify(reflected,mirror);mirrored++}
 else{asymmetric++;console.log('Mirror failed',key,mirror.problem)}
 const frozen=JSON.stringify(p);
 const {group:mesh,assets}=buildDetached(p,appearance);
 mesh.traverse(o=>{
  if(!o.isMesh)return;
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),key+' '+o.name);
  o.geometry.dispose();o.material.dispose();
 });
 const edit=bindDetached(p,{...appearance,finishes:{...appearance.finishes,wall:'brick'},fence:'wire'});
 assert.equal(edit.palette.wall.key,'brick');
 assert.deepEqual(edit.palette.roof,assets.palette.roof);
 assert.equal(JSON.stringify(p),frozen);
}
console.table(counts);
console.log({total,fit,missing,mirrored,asymmetric,reasons,extra:rows.filter(r=>!r.original).length,
 overlaps:rows.reduce((n,r)=>n+(r.neighbours?.length??0),0)/2,remote:rows.filter(r=>r.gap).length,
 stairs:rows.filter(r=>r.steps).length,walls,fronts,known,axes,peaks:heights.length,
 meanAbsoluteError:heights.reduce((x,y)=>x+y,0)/heights.length});
assert.equal(asymmetric,0);
assert.equal(rows.filter(r=>r.neighbours).length,0);
assert.equal(byKey.size,rows.length);
assert.ok(mirrored>=150&&rows.filter(r=>!r.original&&!r.problem).length>=29);
