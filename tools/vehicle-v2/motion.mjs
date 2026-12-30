import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {rigBody} from '../../assets/vehicles/rig.js';
import {course,duration} from '../../assets/vehicles/course.js';
import {prepare} from './prepare.mjs';

const bytes=readFileSync(process.argv[2]);
// Node has no browser image decoder. Decode the embedded test PNGs when
// exercising the optional surface layer, leaving plain mesh tests independent.
const doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
if(doc.images?.length){
  const {createRequire}=await import('node:module');
  const {PNG}=createRequire(import.meta.url)('pngjs');
  globalThis.self=globalThis;
  globalThis.createImageBitmap=async blob=>PNG.sync.read(Buffer.from(await blob.arrayBuffer()));
}
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const body=prepare(scene);
if(doc.images?.length){
  const tyres=body.children.filter(m=>m.material.name==='tyre');
  assert.equal(tyres.length,4);
  for(const m of tyres)assert.ok(m.material.normalMap && m.material.map);
  for(const m of body.children){
    const uv=m.geometry.attributes.uv;
    assert.equal(uv.count,m.geometry.attributes.position.count);
    assert.ok(uv.array.every(Number.isFinite));
    if(m.material.name==='enamel')assert.ok(m.material.clearcoatRoughnessMap);
  }
}
console.log(body.children.length,'batches',body.children.reduce((sum,m)=>sum+m.geometry.attributes.position.count/3,0),'triangles');
const {root,wheels,kit,drive}=rigBody('golf',course(),body);
assert.equal(wheels.length,4);
const state=new Set();
for(let frame=0;frame<=duration*10;frame++){
  const p=drive(frame/10);
  root.updateMatrixWorld(true);
  if(p.speed<-.1)state.add('reverse');
  if(p.speed>.1)state.add('forward');
  if(p.braking && p.speed>.1)state.add('brake');
  if(p.steer>.1)state.add('left');
  if(p.steer<-.1)state.add('right');
  if(Math.abs(p.speed)<1e-5)state.add('stop');
  for(const {joint,b,z} of wheels){
    assert.ok(joint.matrixWorld.elements.every(Number.isFinite));
    assert.ok(Math.abs(joint.rotation.y+(b?Math.atan2(b*p.k,1-z*p.k):0))<1e-7);
  }
}
assert.equal(state.size,6);
function angles(t){drive(t);return wheels.map(w=>w.joint.rotation.z)}
assert.deepEqual(angles(40),angles(42));
assert.ok(angles(38)[0]>angles(32)[0]);
// GLTFLoader splits multi-material lenses into numbered meshes. The inner
// portions must still leave with the hatch, and the outer pieces must stay.
for(const name of ['clear optic','reverse diffuser']){
  const pieces=body.children.filter(m=>m.material?.name===name);
  if(!pieces.length)continue;
  assert.ok(pieces.some(m=>m.userData.joint.startsWith('Hatch:')),name);
  assert.ok(pieces.some(m=>m.userData.joint===''),name);
}
const paint=body.children.find(m=>m.material?.name==='enamel').material;
kit.finish(0,0,{paint:'#552266',trim:'#678abc'});
assert.equal(paint.color.getHexString(),'552266');
kit.finish();
assert.equal('#'+paint.color.getHexString(),kit.factory.paint);
console.log([...state],kit.actions);
for(const label of ['Front doors','Rear doors','Hatch','Bonnet']){
  const links=body.children.filter(o=>o.userData.joint?.startsWith(label+':'));
  assert.ok(links.length,label);
  for(const t of [.25,.5,1,0]){
    kit.set(label,t);
    for(const o of links){
      assert.ok(o.position.toArray().every(Number.isFinite));
      assert.equal(o.position.length()>0,t>0);
    }
  }
}
if(process.argv[3]){
  const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
  const {writeFileSync}=await import('node:fs');
  globalThis.FileReader=class {async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}};
  body.position.set(0,0,0);
  for(const {joint} of wheels)joint.rotation.set(0,0,0);
  for(const label of ['Front doors','Rear doors','Hatch','Bonnet'])kit.set(label,1);
  const out=await new GLTFExporter().parseAsync(body,{binary:true});
  writeFileSync(process.argv[3],new Uint8Array(out));
}
