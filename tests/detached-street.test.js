import test from 'node:test';
import assert from 'node:assert/strict';
import {layoutStreet,overlaps} from '../assets/architecture/detached-street.js';
import {layoutDetached} from '../assets/architecture/detached-layout.js';

const site=(key,x,inputs={},angle=0,z=0)=>{
 const c=Math.cos(angle),s=Math.sin(angle);
 return {key,inputs,map:([u,v])=>[500000+x+u*c-v*s,5100000+z+u*s+v*c]};
};
const zones=({plan:p},map)=>[p.parcel,...[p.walk,p.drive].filter(Boolean)
 .map(({sides:[a,b]})=>[a[1],a[2],b[2],b[1]])].map(ring=>ring.map(map));

test('inferred seams are stable in reverse order and preserve supplied dimensions',()=>{
 const strip=[site('a',0,{width:8}),site('b',13,{width:9,depth:12,tree:false}),site('c',26,{width:7})];
 const plans=layoutStreet(strip);
 assert.deepEqual(plans,layoutStreet(strip.slice().reverse()).reverse());
 assert.equal(plans[1].adjusted.length,2);
 for(const [i,{plan,limits,neighbours}] of plans.entries()){
  assert.deepEqual(neighbours,[]);
  assert.deepEqual(plan,layoutDetached(strip[i].inputs,limits));
  assert.deepEqual(plan.footprint,layoutDetached(strip[i].inputs).footprint);
  assert.deepEqual(plan.observed,Object.keys(strip[i].inputs).sort());
 }
 assert.throws(()=>layoutStreet([strip[0],strip[0]]),/Duplicate/);
});

test('known lots, vehicle gates and trees hold, incompatible lots remain flagged',()=>{
 const parcel=[[-8,6],[8,6],[8,-19],[-8,-19]];
 const a=site('A',0,{parcel,width:8,trees:[[-5,-15]]});
 const b=site('B',15,{width:8,driveGate:7,garage:false});
 const [one,two]=layoutStreet([a,b]);
 assert.deepEqual(one.plan.parcel,parcel);
 assert.deepEqual(one.plan.trees,a.inputs.trees);
 assert.equal(two.plan.drive.gate[0],7);assert.deepEqual(two.neighbours,[]);
 const conflict=layoutStreet([a,site('B',15,{parcel,width:8})]);
 assert.deepEqual(conflict.map(r=>r.neighbours),[['B'],['A']]);
 assert.ok(conflict.every(r=>r.plan.ok&&r.limits.length===0));
});

test('sparse and skewed streets keep every house and expose every unresolved conflict',t=>{
 let unresolved=0,joined=0;
 for(let i=0;i<16;i++){
  const gap=[10,12,14,17][i%4],angle=[0,.035,.09,.15][Math.floor(i/4)];
  const rows=Array.from({length:10},(_,j)=>{
   const a=(j%2?1:-1)*angle,offset=(j+i)%3;
   const inputs={width:6+(j+i)%3,depth:9+j%5};
   if(i%3)inputs.road=[-20,20].map(x=>[x,(9-offset-x*Math.sin(a))/Math.cos(a)]);
   return site('plot-'+j,j*gap,inputs,a,offset);
  });
  const results=layoutStreet(rows),parts=results.map((r,j)=>zones(r,rows[j].map));
  for(const [j,r] of results.entries()){
   assert.ok(r.plan.ok);
   if(r.adjusted.length)joined++;
   assert.equal(r.plan.width,rows[j].inputs.width);
   if(rows[j].inputs.road)assert.deepEqual(r.plan.road,rows[j].inputs.road);
   for(let k=0;k<j;k++){
    const collision=parts[j].some(a=>parts[k].some(b=>overlaps(a,b)));
    if(collision){
     unresolved++;
     // In the tightest alternating row, the houses themselves intersect.
     // The planner must expose the contradiction and retain the footprints.
     assert.ok(overlaps(r.plan.footprint.map(rows[j].map),results[k].plan.footprint.map(rows[k].map)));
    }
    assert.equal(collision,r.neighbours.includes(results[k].key));
    assert.equal(collision,results[k].neighbours.includes(r.key));
   }
  }
 }
 t.diagnostic(JSON.stringify({houses:160,joined,unresolved}));
 assert.ok(joined>=150&&unresolved<=3);
});
