// Export the same geometry study used by the open viewer. No studio resources.
import * as T from 'three';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync,writeFileSync,openSync,closeSync,writeSync} from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {createScene,presets} from '../apps/world/scene.js';
import {lookup} from '../assets/scenes/landmarks.js';
import {elevation} from '../packages/world/terrain.mjs';
import {meshStreams,bytes} from '../packages/renderer/mesh.mjs';
globalThis.OffscreenCanvas=class{constructor(w,h){return createCanvas(w,h)}};
const root=fileURLToPath(new URL('..',import.meta.url));
const out=resolve(root,'exports/world');
const id=lookup(process.argv[2]??'square');
if(!presets[id])throw Error('Choose a landmark ID or camera index');
mkdirSync(out,{recursive:true});
process.chdir(root+'packages/world');
const world=createScene(['ground','valley','relief'].map(key=>Uint8Array.from(elevation(key)).buffer));
const view=world.select(id,4/3),groups=[];
const file=openSync(out+'/world.bin','w');
const color=new T.Color(),matrix=new T.Matrix4();
world.scene.updateMatrixWorld(true);
function encode(o){
 if(!o.isMesh||!o.geometry.attributes.position||o.material.visible===false)return;
 const g=o.geometry.clone(),n=g.attributes.position.count;
 if(!n)return;
 if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i));
 if(!g.index.count)return;
 if(!g.attributes.normal)g.computeVertexNormals();
 if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));
 const mat=Array.isArray(o.material)?o.material[0]:o.material;
 const base=mat.color??new T.Color(1,1,1);
 const colors=new Float32Array(n*3),c=g.attributes.color;
 for(let i=0;i<n;i++){
   color.copy(base);
   if(c && mat.vertexColors)color.multiply(new T.Color().fromBufferAttribute(c,i));
   color.toArray(colors,3*i);
 }
 for(const stream of meshStreams(g,'indexed'))writeSync(file,stream);
 writeSync(file,bytes(colors));
 const instances=o.isInstancedMesh?o.count:1;
 const placements=new Float32Array(instances*19);
 for(let j=0;j<instances;j++){
  if(o.isInstancedMesh){
    o.getMatrixAt(j,matrix);matrix.premultiply(o.matrixWorld);
  }else matrix.copy(o.matrixWorld);
  matrix.toArray(placements,j*19);
  color.setRGB(1,1,1);
  if(o.instanceColor)o.getColorAt(j,color);
  color.toArray(placements,j*19+16);
 }
 writeSync(file,bytes(placements));
 groups.push({n,indices:g.index.count,instances,hill:o===world.hill,rough:mat.roughness??.85,metal:mat.metalness??0});
}
try{world.scene.traverseVisible(encode)}finally{closeSync(file)}
const {data,width,height}=world.field.tex.image;
writeFileSync(out+'/road.bin',Buffer.from(data.filter((_,i)=>!(i%4))));
writeFileSync(out+'/world.json',JSON.stringify({id,view,groups,width,height}));
console.log('Exported',presets[id][0],groups.length,'meshes',groups.reduce((a,g)=>a+g.instances*g.indices/3,0),'triangles');

