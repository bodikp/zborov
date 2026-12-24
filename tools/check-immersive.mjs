// Exercise scene construction, period switching and real Three.js objects
// without requiring a hardware graphics context. Does not test shader execution.
import {createCanvas} from '@napi-rs/canvas';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {world} from '../packages/world/render.js';
globalThis.window={};
globalThis.document={createElement(name){assert.equal(name,'canvas');return createCanvas(4,4)}};
const text=readFileSync('exports/site-zborov/model.js','utf8').split('\n',1)[0];
const data=globalThis.assets=JSON.parse(text.slice('const assets='.length,-1));
for(const key of Object.keys(data))if(/\.webp$|\.png$/.test(key)) data[key]=null;
const scene=new T.Scene();
const ctx=await world({shadowMap:{},clippingPlanes:[]},scene,data,true,null,{software:true,original:true});
const samples=[];
for(const year of [1680,1955,2026,1680]){
 ctx.year(year,{});ctx.setLight(0);
 let meshes=0,instances=0;
 scene.traverseVisible(o=>{if(o.isMesh){meshes++;instances+=o.count??1}});
 assert(meshes>0);samples.push({year,meshes,instances});
}
assert.deepEqual(samples.at(-1),samples[0]);
console.log(samples);
