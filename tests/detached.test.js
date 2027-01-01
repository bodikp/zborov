import test from 'node:test';
import assert from 'node:assert/strict';
import {frontageFrame,layoutDetached,groundLevel,coverAt,overheadFrame,detachedEaves} from '../assets/architecture/detached-layout.js';
import {bindDetached,buildDetached,detachedChoices} from '../assets/scenes/detached.js';
import {clearance} from '../assets/architecture/site-plan.js';
import {studyExamples,surveyCases,surveyReport} from '../tools/detached-examples.mjs';
import {crossings,matches} from './fixtures/detached-crossings.js';
import {variants} from '../assets/vegetation/catalog.js';

function near(a,b){assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)}
function check(p){
 assert.ok(p.ok,p.id??JSON.stringify(p));
 const e=p.entrance;
 const [start,end]=p.ridge?.[4]?.band??[0,100];
 near(Math.tan(p.pitch*Math.PI/180)*.5*extent(p.footprint,p.axis==='x'?1:0)*(end-start)/100,p.height-p.eave);
 near(e.sill,e.ground+e.steps*e.rise);
 assert.ok(!e.steps||e.rise>=.085&&e.rise<=.18);
 assert.equal(p.openings.length,p.footprint.length);
 assert.deepEqual(p.windows,p.openings[0].filter(h=>h.bayKey.startsWith('0/')).map(h=>h.x));
 assert.ok(p.windows.length<=p.bays-(e.side?0:1));
 assert.deepEqual(p.walk.path[0],e.toe);
 const onLine=([[x,z],[u,v]],[a,b])=>near(b,z+(v-z)*(a-x)/(u-x));
 for(const route of [p.walk,p.drive].filter(Boolean)){
  for(const [a,b,c] of route.sides){onLine(p.front,b);onLine(p.road,c);assert.ok(a[1]<b[1]&&b[1]<=c[1]+1e-6)}
  const [a,b,c]=route.path;
  for(const ring of p.obstacles)for(const [i,q] of ring.entries()){
   const next=ring[(i+1)%ring.length];
   assert.ok(Math.min(clearance(a,b,q,next),clearance(b,c,q,next))>route.width/2);
  }
 }
 if(p.drive){
  const {drive,garage}=p;
  if(garage)assert.deepEqual(drive.path[0],[garage.x,garage.z]);
  if(p.walk.shared){
   assert.ok(!garage);
   assert.deepEqual(drive.path.slice(1),p.walk.path.slice(1));
   assert.ok(clearance(...drive.path.slice(0,2),[e.x,e.z],e.toe)>(drive.width+e.width)/2);
  }else assert.ok(clearance(...drive.path.slice(0,2),...p.walk.path.slice(0,2))>(drive.width+p.walk.width)/2);
 }
}
function extent(ring,i){
 const xs=ring.map(p=>p[i]);
 return Math.max(...xs)-Math.min(...xs);
}
function geometry(p,options){
 const {group,assets}=buildDetached(p,options);
 const names=new Set();
 group.traverse(m=>{
  if(!m.isMesh)return;
  names.add(m.name.split(' · ').at(-1));
  assert.ok(m.geometry.attributes.position.array.every(Number.isFinite),p.id+' '+m.name);
  assert.ok(m.position.toArray().every(Number.isFinite));
  m.geometry.dispose();m.material.dispose();
 });
 assert.ok(names.has(assets.palette.roof.key));
 return names;
}
test('detached layout accepts every single field and every subset of ten compatible measurements',()=>{
 const sample={width:8.4,depth:11,height:7.2,pitch:31,threshold:.54,gate:1.3,doorX:-1.8,garage:true,crossfall:.026,slope:-.03};
 const pairs=Object.entries(sample);
 for(let mask=0;mask<1<<pairs.length;mask++){
  const s=Object.fromEntries(pairs.filter((_,i)=>mask&(1<<i)));
  const p=layoutDetached(s);
  check(p);
  assert.deepEqual(p.observed,Object.keys(s).sort());
  for(const [k,v] of Object.entries(s)){
   if(k==='garage')assert.ok(p.garage);
   else near(({threshold:p.entrance.sill,gate:p.walk.gate[0],doorX:p.entrance.x})[k]??p[k],v);
  }
 }
 for(const [k,v] of Object.entries({
  id:'empty',plotWidth:22,plotDepth:10,plotCenter:-2,setback:4,roadWidth:7,levels:2,eave:3.4,
  driveGate:-7,entrySide:'left',entryInset:2.1,fenceHeight:1.1,bays:3,parcel:[[-4,4],[5,5],[5,-8],[-5,-8]],road:[[-10,7],[10,8]],
  fence:[[-4,4],[4,4]],footprint:[[-4,0],[4,0],[4,-9],[-4,-9]],roof:'hip',axis:'x',tree:[7.5,-6],
  windows:[-3,1.3],obstacles:[[[3,4],[5,4],[5,3],[3,3]]],sources:{}
 }))check(layoutDetached({[k]:v}));
});

test('frontage frame accepts either winding, no street or a known wall, and returns to survey coordinates',()=>{
 const ring=[[12,4],[18,12],[26,6],[20,-2]];
 for(const pts of [ring,ring.slice().reverse()]){
  const frame=frontageFrame(pts,[[5,9],[12.5,19]]);
  for(const [x,z] of pts){
   const [u,v]=frame.map(frame.local([x,z]));
   near(u,x);near(v,z);
  }
  check(layoutDetached({footprint:frame.footprint,road:frame.road}));
  check(layoutDetached({footprint:frontageFrame(pts).footprint}));
 }
 assert.equal(frontageFrame(ring,null,2).edge,2);
 assert.throws(()=>frontageFrame([[2,3]],null,0));
});
test('site details survive a JSON round trip, incompatible observations stay unresolved',()=>{
 const inputs={id:'test',plotWidth:22,fence:[[-11,4.5],[11,6]],gate:-2,driveGate:7.6,garage:{x:7.5,z:-2},
  tree:[-7.7,-6],road:[[-12,6],[12,9]],doorX:-1.8,windows:[-3.6,.3,2.6],threshold:.65,
  slope:-.03,crossfall:.02,sources:{gate:'survey · gate 4'}};
 const p=layoutDetached(inputs);
 check(p);assert.deepEqual(p,layoutDetached(structuredClone(inputs)));
 assert.deepEqual(p,JSON.parse(JSON.stringify(p)));
 assert.deepEqual(p.windows,inputs.windows);assert.deepEqual(p.front,inputs.fence);
 assert.deepEqual(p.sources,inputs.sources);assert.deepEqual(p.tree,inputs.tree);
 near(groundLevel(p,1,2),-.04);
 near(p.garage.x,7.5);near(p.garage.z,-2);near(p.drive.gate[0],7.6);
 const parking=layoutDetached({driveGate:7.2,garage:false});
 check(parking);assert.ok(parking.drive&&!parking.garage);
 const none=layoutDetached({tree:false,garage:false,fence:false,threshold:0,roof:'flat',setback:.8});
 check(none);assert.ok(!none.garage&&!none.tree&&!none.fence&&!none.entrance.steps);
 const exact=layoutDetached({eave:3.6,height:7.6,pitch:45});
 check(exact);near(exact.width,8);
 for(const bad of [null,[],{garag:true},{slope:Infinity},{garage:{doors:0}},{footprint:[[0,0]]},
   {sources:{gate:'x'}},{gate:1,fence:false},{plotWidth:8,width:9},{pitch:0,roof:'hip'},
   {height:5,eave:4,width:9,depth:12,pitch:40},{windows:[0],doorX:0},{garage:true,plotWidth:8,width:7},
   {width:8,garage:false,driveGate:2},{tree:[1,-3]},{threshold:1.5,setback:1},
   {obstacles:[[[-8,2],[8,2],[8,3],[-8,3]]]},{plotDepth:8,depth:10},
   {width:9,depth:11,parcel:[[-8,5],[8,5],[8,-1],[4,-1],[4,-1.3],[8,-1.3],[8,-18],[-8,-18]]}]){
  const fail=layoutDetached(bad);
  assert.equal(fail.ok,false,JSON.stringify(bad));assert.ok(fail.problem&&fail.fields.length);
  assert.throws(()=>bindDetached(fail));
 }
});

test('side doors turn onto the flight, keep front windows and can switch sides around obstacles',()=>{
 for(const [entrySide,sign] of [['left',-1],['right',1]]){
  const p=layoutDetached({entrySide,entryInset:2.7,threshold:.92,windows:[-3,0,3]});
  check(p);near(p.entrance.door[0],sign*p.width/2);near(p.entrance.door[1],-2.7);
  assert.equal(p.entrance.side,sign);
  assert.deepEqual(p.windows,[-3,0,3]);geometry(p);
 }
 const inputs={entrySide:'side',obstacles:[[[-8,2],[-5.1,2],[-5.1,-14],[-8,-14]]]};
 const p=layoutDetached(inputs);
 check(p);assert.equal(p.entrance.side,1);
 assert.equal(layoutDetached({...inputs,entrySide:'left'}).ok,false);
 assert.equal(layoutDetached({entryInset:2,doorX:1}).ok,false);
 const rows=studyExamples(),survey=rows.find(r=>r.street);
 const sparse=layoutDetached(rows.find(r=>r.key===survey.inputs.id).inputs);
 const full=layoutDetached(survey.inputs);
 check(full);assert.deepEqual(sparse.footprint,full.footprint);assert.deepEqual(sparse.road,full.road);
 assert.equal(full.roof,'hip');assert.equal(full.windows.length,3);assert.ok(full.entrance.side);
});

test('changing shared components and finishes regenerates geometry with one fixed plan',()=>{
 const p=layoutDetached({id:'pair',tree:false,garage:true});
 const copy=structuredClone(p);
 for(const house of detachedChoices.house)assert.equal(bindDetached(p,{house}).model.template,house);
 const look={finishes:{roof:{key:'clay',color:0xa0210f},wall:'brick',paving:'stone',ground:'meadow',frame:'oak'},
  fence:'picket',garageFinishes:{roof:'ribbed'}};
 const names=geometry(p,look);
 for(const key of ['brick','clay','flags','meadow','joinery','ribbed'])assert.ok(names.has(key),key);
 assert.equal(bindDetached(p,look).palette.roof.color,0xa0210f);
 assert.deepEqual(p,copy);
 for(const bad of [{doorX:0},{house:'unknown'},{finishes:{roof:'brick'}},{tree:'unknown'},{variant:-1},{variant:3}])
  assert.throws(()=>bindDetached(p,bad));
});

test('an open drive can stop before the house, with space on both edges and no guessed garage',()=>{
 for(const sign of [-1,1]){
  const site={width:10,depth:12,driveGate:3*sign,doorX:-2*sign,setback:5.5,garage:false};
  const p=layoutDetached(site);
  check(p);assert.ok(p.drive&&!p.garage);
  for(const [a,b] of p.drive.sides){assert.ok(a[1]>.06);near(b[1]-a[1],4.8)}
  assert.equal(layoutDetached({...site,setback:4.75}).ok,false);
  assert.equal(layoutDetached({...site,obstacles:[[[2*sign,.6],[3*sign,.6],[3*sign,1],[2*sign,1]]]}).ok,false);
  assert.equal(layoutDetached({...site,garage:{x:3*sign,z:-3}}).ok,false);
  const sparse=layoutDetached({driveGate:sign*6.3,garage:{x:sign*6.3,z:-3}});
  check(sparse);assert.ok(sparse.width<9);
 }
});

test('every offered tree specimen builds on the same site',()=>{
 const p=layoutDetached({tree:true});
 for(const tree of detachedChoices.tree)for(const variant of variants.keys())geometry(p,{tree,variant});
});

test('aerial measurements keep roof bands, grade, surface samples and ancillary footprints separate',()=>{
 const ridge=['z',0,20,50,{band:[36,100],wings:[[57,100,0,95,20,0,92]]}];
 const footprint=[[-6,0],[6,0],[6,-20],[-2,-20],[-2,-8],[-6,-8]];
 const cover={origin:[-5,1],rows:['ggp','gb?']};
 const garage={id:'survey',kind:'garage',ring:[[7,0],[11,0],[11,-6],[7,-6]]};
 const p=layoutDetached({footprint,ridge,cover,outbuildings:[garage],garage:false});
 check(p);geometry(p);assert.equal(p.garage,null);assert.deepEqual(p.obstacles,[garage.ring]);
 assert.deepEqual(overheadFrame(p.footprint),{cx:0,cz:-8,size:36});
 near(p.outbuildings[0].width,4);assert.equal(coverAt(p.cover,-2.6,1.5),'p');
 assert.equal(coverAt(p.cover,1,1),'?');
 assert.equal(p.roof,'hip');assert.equal(p.axis,'z');
 assert.ok(detachedEaves(p).width>0);
 for(const bad of [{ridge,axis:'x'},{ridge,roof:'gable'},{ridge:['z',10,95,42]},
   {ridge:['x',0,0,50,{wings:[[1,1,1,1,2,3,4]]}]},{cover:{origin:[0,0],rows:['gg','x']}},
   {outbuildings:[{...garage,kind:'unknown'}]}])assert.equal(layoutDetached(bad).ok,false);
});

test('an apparent driveway cannot force a garage, override a measured gate or cross a wing',()=>{
 const cover={origin:[-10,-1],rows:Array(12).fill('ggggggggggggggggpppp')};
 const s={width:8,depth:12,setback:5.5,garage:false,cover};
 const inferred=layoutDetached(s);check(inferred);
 assert.ok(inferred.drive&&!inferred.garage);
 assert.equal(inferred.walk.shared,true);
 geometry(inferred);
 const given=layoutDetached({...s,driveGate:-7.3,gate:1.4});
 check(given);near(given.drive.gate[0],-7.3);near(given.walk.gate[0],1.4);
 const noRoom=layoutDetached({...s,plotWidth:10});
 check(noRoom);assert.equal(noRoom.drive,null);
});

test('a path can lead away from the door, without moving supplied observations',()=>{
 for(const sign of [-1,1]){
  const row=Array.from({length:20},(_,i)=>(i-9.5)*sign===3.5?'p':'g').join('');
  const cover={origin:[-10,-2],rows:Array(12).fill(row)};
  const s={width:10,setback:7,cover,doorX:1.5*sign};
  const p=layoutDetached(s);
  check(p);near(p.entrance.x,s.doorX);
  assert.ok(sign*p.walk.gate[0]>=3);assert.equal(p.drive,null);
  const fixed=layoutDetached({...s,gate:-sign});
  check(fixed);near(fixed.walk.gate[0],-sign);
 }
 const road=[[-12,3.7],[12,1.3]];
 const p=layoutDetached({width:20,depth:12,footprint:[[-10,0],[10,0],[10,-12],[-10,-12]],road});
 check(p);assert.deepEqual(p.road,road);
 assert.equal(layoutDetached({footprint:p.footprint,road,setback:.5}).problem,'site');
});

test('different garden patches can carry separate trees, with hard exclusions and explicit positions',()=>{
 const cover={origin:[-12,-14],rows:Array.from({length:24},(_,i)=>
   i<5?'gbbbbggggggggggggggbbbbg':'gggggggggggggggggggggggg')};
 const s={width:8,depth:12,plotWidth:24,garage:false,setback:7,cover};
 const p=layoutDetached(s);check(p);
 assert.equal(p.trees.length,2);assert.ok(p.trees[0][0]*p.trees[1][0]<0);
 assert.deepEqual(p.tree,p.trees[0]);
 for(const pt of [...p.trees,...p.beds])assert.equal(coverAt(cover,...pt),'b');
 assert.deepEqual(layoutDetached({...s,tree:false}).trees,[]);
 const required=layoutDetached({...s,tree:true,cover:{origin:[-12,-24],rows:Array(32).fill('gggggggggggggggggggggggg')}});
 check(required);assert.equal(required.trees.length,1);
 assert.equal(required.beds.length,0);
 assert.deepEqual(layoutDetached({...s,trees:[]}).trees,[]);
 assert.equal(layoutDetached({...s,tree:true,trees:[]}).problem,'geometry');
 const trees=[[-7,-10],[7,-10]];
 const fixed=layoutDetached({...s,trees});
 check(fixed);assert.deepEqual(fixed.trees,trees);geometry(fixed,{tree:'pear',variant:2});
 assert.equal(layoutDetached({...s,trees:[trees[0],trees[0]]}).problem,'tree');
 assert.equal(layoutDetached({...s,trees:[[0,-4]]}).problem,'tree');
});

test('aerial access strips are evaluated outside the input data',t=>{
 const rows=new Map(surveyReport().map(row=>[row.key,row]));
 const counts={};
 for(const mark of crossings){
  const {inputs,town,original,limits}=rows.get(String(mark[0]));
  assert.equal(inputs.driveGate,undefined);assert.equal(inputs.gate,undefined);
  const p=layoutDetached(inputs,limits);
  for(const group of [town,original?'original':'additional']){
   const entry=counts[group]??={hit:0,n:0};
   entry.n++;if(matches(p,mark))entry.hit++;
  }
 }
 t.diagnostic(JSON.stringify(counts));
 // The independent access planner hit 27 of 36, six in the additional sample.
 assert.ok(counts.original.hit+counts.additional.hit>=27&&counts.additional.hit>=6);
 const street=layoutDetached(rows.get('51103389').inputs);
 check(street);assert.ok(street.entrance.side);assert.equal(street.windows.length,3);
 // In the deeper lot a straight connection would run through the roof
 // observed between the house and road. Keep the original road and house.
 const rear=rows.get('756875676');
 const p=layoutDetached(rear.inputs,rear.limits);
 check(p);
 assert.equal(rear.neighbours,undefined);
 assert.deepEqual(p.footprint,rear.inputs.footprint);
 assert.deepEqual(p.road,rear.inputs.road);
 assert.ok(Math.abs(p.walk.path[2][0]-p.walk.gate[0])>1);
 assert.ok(!p.observed.includes('parcel'));
});

test('all Lab examples build, apart from the deliberate contradiction',()=>{
 for(const {inputs,appearance,key} of studyExamples()){
  const p=layoutDetached(inputs);
  if(key==='blocked'){assert.equal(p.problem,'profile');continue}
  check(p);geometry(p,appearance);
 }
});

test('out-of-sample sites keep mapped footprints, measured values and road contacts',t=>{
 const shown=new Set(studyExamples().map(e=>e.key));
 const count={},issues={};let held=0,matched=0;
 for(const {town,inputs:s,ring,map,key,appearance} of surveyCases()){
  for(const q of s.footprint){
   const [u,v]=map(q);
   assert.ok(ring.some(([x,z])=>Math.hypot(x-u,z-v)<1e-6));
  }
  check(layoutDetached({footprint:s.footprint}));
  if(town==='bardejov'){
   // Withhold the independently selected Puškinova edge and original order.
   const frame=frontageFrame(ring,s.road.map(map));
   const [x,z]=map([0,0]);
   if(Math.hypot(frame.origin[0]-x,frame.origin[1]-z)<1e-6)matched++;
  }
  const p=layoutDetached(s);
  if(!p.ok){
   assert.ok(['access','boundary','site','entrance','profile'].includes(p.problem),key+' '+p.problem);
   (issues[p.problem]??=[]).push(key);
   continue;
  }
  check(p);
  assert.deepEqual(p.footprint,s.footprint);assert.deepEqual(p.road,s.road);
  for(const k of ['height','levels','roof','axis','slope','crossfall'])if(k in s)assert.equal(p[k],s[k]);
  if(!shown.has(key)){held++;geometry(p,appearance)}
  count[town]=(count[town]??0)+1;
 }
 t.diagnostic(JSON.stringify({count,held,matched,issues}));
 assert.ok(matched>=7);
 assert.ok(count.bardejov>=6&&count['dlha-luka']>=60&&count.zborov>=25&&held>85);
});
