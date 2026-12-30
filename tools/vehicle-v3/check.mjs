import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fabia} from './scene.mjs';
import {Box3,Vector3} from 'three';
import {duration} from '../../assets/vehicles/course.js';
const bytes=readFileSync(process.argv[2]);
const {root,drive,kit,wheels}=await fabia(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
assert.equal(wheels.length,4);
const bb=new Box3().setFromObject(root);
console.log('Extents',bb.getSize(new Vector3()).toArray());
const joints=new Map();
let meshes=0,triangles=0;
root.traverse(o=>{
 if(!o.geometry)return;
 meshes++;
 triangles+=o.geometry.index.count/3;
 for(const attr of ['position','normal'])assert(o.geometry.attributes[attr].array.every(Number.isFinite),o.name);
 const id=o.userData.joint;
 if(id)joints.set(id,(joints.get(id)||0)+1);
});
const data=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
const tris=data.meshes.reduce((sum,m)=>sum+m.primitives.reduce((a,p)=>a+data.accessors[p.indices].count/3,0),0);
assert.equal(triangles,tris);
assert(meshes<100);
console.log({before:data.meshes.length,after:meshes,triangles});
console.log([...joints.entries()]);
for(const label of ['Front doors','Rear doors','Bonnet','Hatch','Wipers']){
 assert(kit.actions.includes(label));
 const parts=[];
 root.traverse(o=>{if(o.userData.joint?.startsWith(label+':'))parts.push(o)});
 assert(parts.length);
 for(const t of [.4,1,0]){
   kit.set(label,t);
   for(const o of parts)assert.equal(o.position.length()>0,t>0);
 }
}
for(const [label,mat] of [['Indicators','indicator'],['Brake lights','stop light'],['Headlights','headlamp lens']]){
  const bulbs=[];
  root.traverse(o=>{if(o.material?.name===mat)bulbs.push(o.material)});
  assert(bulbs.length>0);
  for(const t of [1,0]){
    kit.set(label,t);
    for(const m of bulbs)assert.equal(m.emissive.getHex()!==0,t===1);
  }
}
kit.finish(0,0,{paint:'#9b600a',trim:'#756b54'});
root.traverse(o=>{if(o.material?.name==='enamel')assert.equal(o.material.color.getHexString(),'9b600a')});
root.traverse(o=>{if(o.material?.name==='upholstery')assert.equal(o.material.color.getHexString(),'756b54')});
kit.finish();
root.traverse(o=>{
  if(o.material?.name==='enamel')assert.equal('#'+o.material.color.getHexString(),kit.factory.paint);
});
const seen=new Set();
for(let i=0;i<=duration*10;i++){
 const p=drive(i/10);
 root.updateMatrixWorld(true);
 for(const w of wheels)assert(w.joint.matrixWorld.elements.every(Number.isFinite));
 if(p.braking&&p.speed>.1)seen.add('brake');
 if(Math.abs(p.steer)>.1)seen.add(p.steer>0?'left':'right');
 seen.add(Math.abs(p.speed)<.001?'stop':p.speed>0?'forward':'reverse');
}
assert.equal(seen.size,6);
console.log('Course OK', [...seen],kit.actions);
