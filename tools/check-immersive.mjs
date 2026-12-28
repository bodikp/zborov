// Exercise scene construction, period switching and real Three.js objects
// without requiring a hardware graphics context. Does not test shader execution.
import {createCanvas} from '@napi-rs/canvas';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
// Archive builds run here before the staging directory is discarded. Use
// the staged world, including its cemetery receivers, to test actual charts.
const stage=process.argv[2];
const base=stage?pathToFileURL(stage+'/packages/world/'):new URL('../packages/world/',import.meta.url);
const {world}=await import(new URL('render.js',base));
const {applyDaylight}=await import(new URL('studio/light.js',base));
const dir=stage?stage+'/output':'exports/site-zborov';
const archive=stage && process.argv[3]!=='--public';
if(stage) assert.equal(JSON.parse(readFileSync(dir+'/revision.json')).archive,archive);
globalThis.window={};
globalThis.document={createElement(name){assert.equal(name,'canvas');return createCanvas(4,4)}};
const text=readFileSync(dir+'/model.js','utf8').split('\n',1)[0];
const data=globalThis.assets=JSON.parse(text.slice('const assets='.length,-1));
for(const key of Object.keys(data))if(/\.webp$|\.png$/.test(key)) data[key]=null;
const scene=new T.Scene();
const ctx=await world({shadowMap:{},clippingPlanes:[]},scene,data,true,null,{software:true,original:true});
const samples=[];
for(const year of [1680,1955,2026,1680]){
 ctx.year(year,{});ctx.setLight(0);
 if(year===2026&&(archive||data['valley-gi.lut'])){
   const raw=readFileSync(dir+'/'+data['valley-gi.lut'].split('?')[0]);
   const bytes=raw[0]===31?gunzipSync(raw):raw;
   const table=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length);
   const charts=applyDaylight(ctx.street.receivers,table);
   assert(charts>0);
   assert(ctx.street.regionalMeshes.some(m=>m.geometry.hasAttribute("chart")),"Missing regional daylight");
   assert.equal(charts,new Uint32Array(table,0,4)[2]);
   // A long wall can consist entirely of narrow paint strips. They
   // must share the two ends of each internal UV seam after packing.
   let seams=0;
   for(const {geometry} of ctx.street.regionalMeshes){
     const uv=geometry.attributes.chart?.array;
     if(!uv)continue;
     const p=geometry.attributes.position.array;
     for(let i=8;i<uv.length;i+=8){
       if(!uv[i]||uv[i]!==uv[i-6]||uv[i+1]!==uv[i-5]||
          uv[i+6]!==uv[i-4]||uv[i+7]!==uv[i-3])continue;
       const v=i*3/2;
       for(let j=0;j<3;j++){
         assert(Math.abs(p[v+j]-p[v-9+j])<.00051);
         assert(Math.abs(p[v+9+j]-p[v-6+j])<.00051);
       }
       seams++;
     }
   }
   assert(seams>0,'Missing continuous wall charts');
   console.log('Verified',charts,'daylit surfaces and',seams,'shared wall seams in 2026.');
 }
 if(archive&&year===2026){
   // A stop may be valid yet stare into a tree, house or bridge parapet.
   // Cast through the centre of the actual archived village in both cases.
   const {destinations,visit}=await import(new URL('villageStops.js',base));
   const meshes=[];
   scene.updateMatrixWorld(true);
   scene.traverseVisible(o=>{if(o.isMesh&&o.material.visible)meshes.push(o)});
   for(const id of ['belfry','nepomuk']){
     const index=destinations.findIndex(stop=>stop[6]?.landmark===id);
     assert(index>=0,id+' stop missing');
     const [eye,target,fov]=visit(index,1.5,2026);
     assert(visit(index,.5,2026)[2]>fov,'Portrait lens '+id);
     const origin=new T.Vector3(...eye),direction=new T.Vector3(...target).sub(origin);
     const ray=new T.Raycaster(origin,direction.clone().normalize(),.03,direction.length()+.5);
     const first=ray.intersectObjects(meshes,false)[0]?.object.name;
     assert(first?.startsWith(id+' · '),id+' sightline obstructed by '+first);
     console.log('Verified',id,'visitor sightline, stop',index);
   }
 }
 let meshes=0,instances=0;
 scene.traverseVisible(o=>{if(o.isMesh){meshes++;instances+=o.count??1}});
 assert(meshes>0);samples.push({year,meshes,instances});
}
assert.deepEqual(samples.at(-1),samples[0]);
assert.equal(new Set(samples.map(({meshes,instances})=>meshes+':'+instances)).size,3,
  'Expected three distinct visible scene inventories when switching periods');
console.log(samples);
