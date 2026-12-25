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
import {panorama,walkPose,rangeAt,entrancePose} from '../packages/world/streetRoute.js';
import {accessRecords} from '../packages/world/streetAccess.js';
import {H} from '../packages/world/land.js';
import {support} from '../packages/world/walker.js'
T.TextureLoader.prototype.load=()=>new T.Texture()
const views=JSON.parse(readFileSync('dist/street/views.json'))
const camera=new T.PerspectiveCamera(64,1.6,.1,3000)
const R={shadowMap:{}}
ctx.year(2026,{})
assert(ctx.street.options.enabled&&ctx.street.options.scope==='street')
let paving=0
for(const {geometry,quads} of accessRecords(()=>true)){
 const p=geometry.attributes.position
 for(const i of quads){
   const [a,b,c,d]=[0,1,2,3].map(j=>new T.Vector3().fromBufferAttribute(p,i+j))
   for(const tri of [new T.Triangle(a,b,c),new T.Triangle(a,c,d)]){
     assert(tri.getNormal(new T.Vector3()).y>.9,'Inverted access surface')
     const v=tri.getMidpoint(new T.Vector3())
     assert(v.y>H(v.x,v.z),'Paving below grade')
   }
   paving++
 }
}
assert(paving>0)
console.log('Checked',paving,'paving panels')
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
aim(entrancePose())
assert(ctx.street.stats.active&&ctx.street.stats.triangles>0)
for(const v of views){
 aim(panorama(v))
 assert.equal(ctx.street.stats.houses,30)
 assert(ctx.street.stats.active)
 await Promise.resolve()
}
aim(panorama(views.find(v=>v.id===27)))
console.log('Street',ctx.street.data.source.count,ctx.street.stats,ctx.street.data.trees.list.filter(t=>t.hedge&&t.active).length)
// Physical walking support and collision along the actual camera line, both
// directions. The 566 village checks also exercise three parallel offsets.
import {buildWorld} from '../packages/world/collision.js'
import {player} from '../packages/world/walker.js'
import {fullMeshes} from '../packages/renderer/streetPanels.js'
import {createMeshlets,ready} from 'three/addons/utils/MeshletGeometryUtils.js'
const solid=buildWorld(ctx.land)
solid.setup(2026)
let walked=0,drift=0
for(const dir of [1,-1]){
 const visitor=player(solid)
 for(let j=0;j<=6710;j++){
   const station=dir>0?7+j*.1:678-j*.1
   const [x,y,z]=walkPose(station).eye
   if(!j)assert(visitor.place(x,y-1.62,z,0))
   else visitor.move(x-visitor.pos.x,z-visitor.pos.z)
   const error=Math.hypot(visitor.pos.x-x,visitor.pos.z-z)
   drift=Math.max(drift,error)
   assert(error<.021,'Blocked at '+station+' by '+error)
   if(j)walked++
 }
}
console.log('Walk',walked,'steps, worst drift',drift)
await ready
const {source,materials,trees}=ctx.street.data
assert(trees.list.filter(t=>t.hedge&&t.active).length>=6)
assert(trees.list.some(t=>t.active&&t.group.visible&&t.layers.some(l=>l.mesh.geometry.instanceCount>0)))
const full=fullMeshes(source,materials.pbr)
let chunks=0,triangles=0
for(const {geometry:g} of full.children){
 const m=createMeshlets(g,null,{hierarchy:true})
 assert(m.chunkArray.every(Number.isFinite))
 assert(m.indexArray.every(x=>x<m.vertexArray.length/m.stride/4))
 triangles+=g.index.count/3;chunks+=m.chunkCount
}
assert.equal(triangles,source.count*18)
console.log('r'+T.REVISION,triangles,'reference triangles,',chunks,'DAG chunks')
const initial=ctx.street
for(const epoch of [1955,1680,2026]){
 ctx.year(epoch,{})
 if(epoch===2026)assert.equal(ctx.street,initial)
 else assert.equal(ctx.street,undefined)
}
