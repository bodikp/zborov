import {createCanvas} from '@napi-rs/canvas';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as T from 'three';
import {createRenderer,studioLights} from '../packages/renderer/runtime.js';
import {frameStats} from '../packages/renderer/diagnostics.js';
import {landmarks,presets,lookup} from '../assets/scenes/landmarks.js';
import {homestead} from '../assets/scenes/homestead.js';

test('render profiles preserve target flags, exposures and light intensities',()=>{
 const adapter={...T, WebGLRenderer:class {
   constructor(flags){Object.assign(this,{flags,shadowMap:{},isWebGLRenderer:true})}
 }};
 for(const [profile,aa,exposure] of [['lab',true,1.04],['comparison',true,1.04],['survey',true,.97],['immersive',false,1.03]]){
   const r=createRenderer(adapter,profile);
   assert.equal(r.flags.antialias,aa);
   assert.equal(r.toneMappingExposure,exposure);
   assert.equal(r.outputColorSpace,T.SRGBColorSpace);
   assert.equal(r.toneMapping,T.ACESFilmicToneMapping);
 }
 assert.equal(studioLights(T).sun.intensity,3.1);
 assert.equal(studioLights(T,'room').sky.intensity,2.36);
 assert.throws(()=>createRenderer(adapter,'invalid'));
 const r=frameStats({domElement:{width:100,height:50},info:{memory:{}}},{frames:[12,4,7]},4);
 assert.deepEqual([r.median,r.tail,r.samples],[7,12,4]);
});
test('render modules never import application or world modules',()=>{
 for(const p of readdirSync('packages/renderer').filter(x=>x.endsWith('.js'))){
   assert.doesNotMatch(readFileSync('packages/renderer/'+p,'utf8'),/from\s*['"]\.\.\//);
 }
});
test('all compound assets resolve by stable ID and original camera indices',()=>{
 assert.deepEqual(presets.slice(0,6).map(p=>p.slice(1)),[[0,212,2140,2026],[54,89,260,2026],[149,154,94,2026],[0,0,205,2026],[0,0,196,1680],[34,94,685,1955]]);
 landmarks.forEach(({id},i)=>{assert.equal(lookup(id),i);assert.equal(lookup(String(i)),i)});
 assert.equal(lookup('missing'),-1);
});
test('fictional layer creates independent furniture, three fruit trees and two ground patches',()=>{
 globalThis.OffscreenCanvas=class{constructor(w,h){return createCanvas(w,h)}};
 const group=homestead((x,z)=>[x,z],(x,z)=>x*.02+z*.03);
 assert.equal(group.children.length,6);
 assert.equal(group.children[0].userData.asset,'H1');
 assert(group.children[0].children.some(x=>x.userData.asset==='01'));
 assert(group.children.every(x=>Math.abs(x.position.y-x.position.x*.02-x.position.z*.03)<1e-6));
 assert(!new T.Box3().setFromObject(group).isEmpty());
});
