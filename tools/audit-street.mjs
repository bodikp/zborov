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
import {panorama,walkPose,rangeAt} from '../packages/world/streetRoute.js';
import {support} from '../packages/world/walker.js'
T.TextureLoader.prototype.load=()=>new T.Texture()
const views=JSON.parse(readFileSync('dist/street/views.json'))
const camera=new T.PerspectiveCamera(64,1.6,.1,3000)
const R={shadowMap:{}}
ctx.year(2026,{})
ctx.street.options.scope='pilot'
function aim(view){
 camera.position.fromArray(view.eye)
 camera.lookAt(...view.target)
 camera.fov=view.fov;camera.updateProjectionMatrix()
 ctx.street.update(camera,{pixelsHigh:720,software:true},()=>{},R,false)
}
for(const v of views.filter(v=>v.id>=23&&v.id<=30)){
 const cam=panorama(v);aim(cam);assert.equal(ctx.street.stats.houses,5)
 console.log(v.id,cam.eye.map(i=>i.toFixed(2)),ctx.street.stats.triangles)
}
console.log('pilot',ctx.street.data.source.count,ctx.street.stats)
for(const sign of [1,-1])for(let i=0;i<=120;i++){
 const pose=walkPose(sign===1?183+i:303-i),[x,y,z]=pose.eye
 const h=support(x,z,y-1.62,2026)
 assert(Math.abs(h-y+1.62)<.015,`floor at ${i} differs by ${h-y+1.62}`)
 aim(pose)
 await Promise.resolve()
}
ctx.street.options.mode='full';aim(panorama(views[25]))
assert.equal(ctx.street.stats.triangles,ctx.street.stats.total)
console.log('Reference',ctx.street.stats.triangles)
ctx.street.options.enabled=false;aim(walkPose(230));assert.equal(ctx.street.stats.active,false)
Object.assign(ctx.street.options,{enabled:true,mode:'clusters',scope:'street'})
for(const v of views){
 aim(panorama(v))
 assert.equal(ctx.street.stats.houses,30)
 assert(ctx.street.stats.active)
 await Promise.resolve()
}
aim(panorama(views.find(v=>v.id===27)))
console.log('Street',ctx.street.data.source.count,ctx.street.stats,ctx.street.data.trees.list.filter(t=>t.hedge&&t.active).length)
