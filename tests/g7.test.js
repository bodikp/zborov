import {test} from 'node:test';
import assert from 'node:assert/strict';
import {register,apart,clear} from '../tools/g7-register.mjs';
import {gateway} from '../assets/scenes/gate.js';
import {finishFor} from '../assets/scenes/reveals.js';
import {village,mountSurvey} from '../apps/asset-lab/g7-scene.js';
import {elevation} from '../packages/world/terrain.mjs';
import {estates} from '../packages/world/valley.js';
import rings from '../places/sk/localities/zborov/geo/buildings.json' with {type:'json'};
import report from '../places/sk/localities/zborov/geo/release/audit.json' with {type:'json'};
const book=register(),{entries}=book;
test('one block plus a disjoint village sample, explicit refusals and no assigned households',()=>{
 assert.deepEqual(book,register());
 assert.equal(new Set(entries.map(e=>e.id)).size,60);
 assert.deepEqual(entries.filter(e=>e.scope==='block').map(e=>+e.number),Array.from({length:10},(_,i)=>11+i));
 assert.equal(new Set(entries.slice(10,52).map(e=>e.street)).size,21);
 assert.equal(entries.filter(e=>e.fit).length,14);
 assert.equal(entries.filter(e=>e.fit?.gate).length,9);
 assert.equal(entries.filter(e=>e.reference).length,1);
 assert.equal(entries.find(e=>e.reference).id,'51103544');
 assert.equal(report.bridges.find(b=>b.k===book.bridge).v[0],0);
 for(const e of entries){
  assert.deepEqual(e.epoch,[2026,2026]);assert.equal(e.household,null);
  assert.equal(e.confidence.interior,'unknown');
  if(!report.buildings[e.id].v[0])assert.equal(e.reason,'review');
  if(!e.fit)assert.ok(e.reason&&!['study','photo'].includes(e.reason));
  else if(!e.reference)assert.ok(['house','detached','bungalow'].includes(e.confidence.use));
 }
});
test('proposal envelopes clear existing roads, decks, roofs and each other',()=>{
 const seen=[];
 for(const e of entries.filter(e=>e.fit)){
  const {edge,work,gate,l}=e.fit;
  if(edge!==null){
   const [p,,common]=rings[e.id];
   assert.ok(!common.includes(edge));
   const [x,z]=p[edge],[u,v]=p[(edge+1)%p.length];
   assert.equal(l,Math.hypot(x-u,z-v));
  }
  for(const [poly,own] of [[work,e.id],[gate?.area,null]]){
   if(!poly)continue;
   assert.ok(clear(poly,own),e.id);
   for(const other of seen)assert.ok(apart(poly,other,.18));
   seen.push(poly);
  }
  if(!gate)continue;
  const mesh=gateway({...gate,seed:e.seed,grade:(x,z)=>x*.053-z*.024});
  let tris=0;
  for(const o of mesh.children){
   const g=o.geometry;g.computeBoundingBox();tris+=g.index.count/3;
   const {min,max}=g.boundingBox;
   assert.ok(min.z>=-.6&&max.z<=gate.depth);
   assert.ok(min.x>=-gate.width/2-.05&&max.x<=gate.width/2+.05);
  }
  assert.ok(tris<3500);
 }
 assert.ok(!clear(report.bridges[0].p));
});
test('every approved dressing stays on the wall with a supported sill',()=>{
 for(const e of entries.filter(e=>e.fit)){
  const {l}=e.fit;let boxes=0;
  const check=(x,y,z)=>assert.ok(Math.abs(x)<l/2&&z>=-.01&&z<=.27&&y<5.5&&y>=-1.2,[x,y,z].join(' '));
  finishFor(e).dress({B:(m,c,x,y,z,w,h,d)=>{
   boxes++;check(x-w/2,y-h/2,z-d/2);check(x+w/2,y+h/2,z+d/2);
   if(m==='stone')assert.ok(y-h/2<-.42);
  },Q:(m,c,...p)=>p.slice(0,4).forEach(q=>check(...q))},{e:5.2,l,base:-1,terrain:[-.42,0]});
  assert.ok(boxes>5);
 }
});
test('actual G7 rendering preserves world prisms and roof silhouettes in both modes',()=>{
 const cwd=process.cwd();
 try{
  process.chdir('packages/world');
  mountSurvey(['ground','valley','relief'].map(k=>Uint8Array.from(elevation(k)).buffer));
 }finally{process.chdir(cwd)}
 for(const id of ['51103544','51103143']){
  function capture(on){
   const m=village(book,id,on),roofs=[];
   m.root.traverseVisible(o=>{
    if(!o.isMesh)return;
    const p=o.geometry.attributes.position;
    assert.ok(p.array.every(Number.isFinite));
    if(/^Farmsteads · (tile|ceramic|slate|metal)$/.test(o.name))roofs.push(p.array);
   });
   assert.ok(roofs.length);
   return {roofs,solids:estates[2026].solids,view:m.camera()};
  }
  assert.deepEqual(capture(true),capture(false));
 }
});
