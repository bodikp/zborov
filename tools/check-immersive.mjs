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
 if(stage&&year===2026){
   const raw=readFileSync(dir+'/media/valley-gi.lut');
   const bytes=raw[0]===31?gunzipSync(raw):raw;
   const table=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length);
   const charts=applyDaylight(ctx.street.meshes,table);
   assert(charts>0);
   assert.equal(charts,new Uint32Array(table,0,4)[2]);
   console.log('Verified',charts,'daylight charts on the archive-backed 2026 model.');
 }
 let meshes=0,instances=0;
 scene.traverseVisible(o=>{if(o.isMesh){meshes++;instances+=o.count??1}});
 assert(meshes>0);samples.push({year,meshes,instances});
}
assert.deepEqual(samples.at(-1),samples[0]);
console.log(samples);
