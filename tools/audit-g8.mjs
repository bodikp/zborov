// Compare the shipped paths using the same camera matrices, visible IDs and
// draw lists as WebGL. No device clocks or GPU performance inferred here.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {gunzipSync} from '../dist/vendor/libs/fflate.module.js';
import {makeOrchard} from '../dist/orchard.js';
import {applyView} from '../dist/renderer/shot.js';
import {clusters,panel} from '../dist/assets/scenes/g8-clusters.js';
import {benchmarkView,walkView} from '../dist/assets/scenes/g8-path.js';
import {surroundings} from '../dist/g8-runtime.js';
const read=name=>readFileSync('dist/g8/'+name);
const spec=JSON.parse(read('street.json'));
const texture=name=>readFileSync('dist/'+(spec.textureDir??'./g8/')+name);
for(const file of ['sky.jpg','spray.png'])assert(texture(file).length>100);
const packed=gunzipSync(read('street.bin')),data=new Float32Array(packed.buffer,packed.byteOffset,spec.offset);
assert.equal(packed.length,spec.offset*4+768*768*4);
assert(data.every(Number.isFinite));
const mats=Object.fromEntries(Object.keys(spec.meta).map(k=>[k,new T.MeshBasicMaterial()]));
const fixed=surroundings(data,spec.groups,mats);
for(const m of fixed.children)assert(m.name in mats);
for(const [key,entry] of Object.entries(spec.meta)){
  if(entry.mapped)for(const name of ['rgb','normal','ormh'])assert(texture(key+'-'+name+'.webp').length>100);
}
let next=0;
for(const p of spec.pages){
  const b=read(p.name);
  assert(p.name.includes(createHash('sha256').update(b).digest('hex').slice(0,10)));
  p.detail=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  assert.equal(p.first,next);
  assert.equal(p.detail.length,2*p.length*panel);
  assert(p.detail.every(Number.isFinite));
  for(const node of p.nodes)if(node.keys){
    assert.equal(node.first,next);next+=node.keys.length;
    for(const key of node.keys)assert(key in mats);
  }
}
assert.equal(next*panel,spec.length);
assert.equal(spec.track.length,208);
assert.equal(spec.entries.length,21);
assert.equal(spec.views.length,7);
for(const v of spec.views){
  if(v.image)assert(read(v.image).length>5000);
  assert(spec.built.find(b=>b.no===v.house));
}
const cut=clusters(data.subarray(0,spec.length),spec.pages,mats);
const camera=new T.PerspectiveCamera(50,1.6,.08,2300),canvas={width:1280,height:800};
const grove=await makeOrchard({id:'duklianska-g8'},new T.Scene(),new T.DirectionalLight(),{
  canvas,streetTrees:spec.entries,loadTexture:async()=>new T.Texture()
});
const ids=new Uint8Array(next),layers=[];
grove.root.traverse(o=>{if(o.geometry?.attributes.blockBase)layers.push(o.geometry)});
const leaves=spec.entries.map((_,i)=>new Uint8Array(layers[3*i].attributes.blockBase.count));
let frames=0,adaptive=0,full=0,arch=0,archFull=0,active=0;
function compare(view){
  frames++;
  applyView(camera,view,canvas.width,canvas.height);
  const focal=canvas.height*.5*camera.projectionMatrix.elements[5];
  let first;
  for(const reference of [false,true]){
    const inspect=id=>{assert.equal(ids[id],+reference);ids[id]=+!reference};
    const c=cut.update(camera,{focal,full:reference,inspect});
    const {canopy:l}=grove.update(camera,0,{wind:0,mode:reference?'reference':'cluster',density:1});
    for(let k=0;k<layers.length;k++){
      const g=layers[k],a=leaves[Math.floor(k/3)];
      for(let j=0;j<g.instanceCount/64;j++){
        const id=g.attributes.blockBase.array[j]/64;
        assert.equal(a[id],+reference);a[id]=+!reference;
      }
    }
    assert.equal(c.missing,0);
    if(!reference){
      first={c,l};adaptive+=c.triangles+l.leafTris;arch+=c.triangles;
      active=Math.max(active,c.wanted);
    }else{
      assert.equal(c.clusters,first.c.clusters);
      assert.equal(l.leaves,first.l.leaves);
      assert.equal(c.triangles,first.c.total);
      assert.equal(l.leafTris,first.l.referenceTris);
      full+=c.triangles+l.leafTris;archFull+=c.triangles;
      assert(!ids.includes(1)&&leaves.every(a=>!a.includes(1)));
    }
  }
}
spec.views.forEach(compare);
for(let i=0;i<=120;i++)compare(walkView(spec.track,i));
for(let i=0;i<120;i++)compare(benchmarkView(spec.track,i));
assert(arch<archFull&&adaptive<full);
console.log({frames,panels:next,trees:spec.entries.length,leaves:grove.source.leaves,
  activePagesMax:active,adaptive,full,architectureFraction:arch/archFull,
  foliageFraction:(adaptive-arch)/(full-archFull),combinedFraction:adaptive/full});
grove.dispose();
