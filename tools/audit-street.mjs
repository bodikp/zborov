// Exercise scene construction, period switching and real Three.js objects
// without requiring a hardware graphics context. Does not test shader execution.
import {createCanvas} from '@napi-rs/canvas';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {world} from '../packages/world/render.js';
globalThis.window={};
globalThis.document={createElement(name){assert.equal(name,'canvas');return createCanvas(4,4)}};
// Use terrain from the same Lab build as the street views. The visitor
// export can belong to another revision or contain archival inputs.
const text=readFileSync('dist/production.js','utf8').split('\n',1)[0];
const data=globalThis.assets=JSON.parse(text.slice('const assets='.length,-1));
for(const key of Object.keys(data))if(/\.webp$|\.png$/.test(key)) data[key]=null;
const scene=new T.Scene();
const ctx=await world({shadowMap:{},clippingPlanes:[]},scene,data,true,null,{software:true,original:true});
import {propertyPose,panorama,walkPose,rangeAt,entrancePose} from '../packages/world/streetRoute.js';
import {estates} from '../packages/world/valley.js'
import {at} from '../packages/world/atlas.js'
import {accessPlan,accessRecords} from '../packages/world/streetAccess.js';
import {H,surveySurface} from '../packages/world/land.js';
import {support} from '../packages/world/walker.js'
T.TextureLoader.prototype.load=(path,loaded)=>{
 const t=new T.Texture({width:1,height:1})
 loaded?.(t)
 return t
}
const views=JSON.parse(readFileSync('dist/street/views.json'))
const camera=new T.PerspectiveCamera(64,1.6,.1,3000)
const R={shadowMap:{}}
ctx.year(2026,{})
assert(ctx.street.options.enabled&&ctx.street.options.scope==='street')
assert.equal(ctx.street.options.edition,'g36')
if(process.argv.includes('--vegetation')){
  // Use the same loaded world and camera as the street audit. Time only
  // foliage selection and streaming. This deliberately excludes GPU time.
  const settings={pixelsHigh:720,software:false}
  function move(s){
    const {eye,target,fov}=walkPose(s)
    camera.position.fromArray(eye)
    camera.lookAt(...target)
    camera.fov=fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  move(183)
  ctx.street.update(camera,settings,()=>{},R,false)
  const trees=ctx.street.data.trees
  const focal=settings.pixelsHigh*camera.projectionMatrix.elements[5]/2
  const frame=()=>trees.draw(camera,focal,ctx.street.options,false)
  frame()
  const coverage=[]
  for(const sign of [1,-1]){
    const rows=[]
    for(let i=0;i<=240;i++){
      move(sign===1?183+i*.5:303-i*.5)
      const start=performance.now()
      const stats=frame()
      const ms=performance.now()-start
      const field=trees.root.getObjectByName('Ground cover')
      const ground=field.children.reduce((n,m)=>n+m.count*m.geometry.index.count/3,0)
      assert(stats.trees<=32&&stats.midTrees<=192)
      // Detail selection has hysteresis. Compare roots independently of the active cut.
      const counts=[stats.grass,ground,stats.roots]
      if(sign===1)coverage.push(counts)
      else assert.deepEqual(counts,coverage[240-i],`Planting coverage changed at sample ${240-i}`)
      rows.push({ms,ground,...stats})
    }
    const summary={}
    for(const key of ['ms','trees','midTrees','leafTriangles','midTriangles','grass','ground']){
      const a=rows.map(r=>r[key]).sort((a,b)=>a-b)
      summary[key]=[.5,.95,1].map(p=>+a[Math.ceil(p*a.length)-1].toFixed(2))
    }
    console.log(JSON.stringify({sign,frames:rows.length,summary}))
  }
  process.exit(0)
}
ctx.street.options.edition='g13'
let paving=0,beds=0
for(const {geometry,quads,bedding} of accessRecords(()=>true,true)){
 const p=geometry.attributes.position
 for(const i of quads){
   const [a,b,c,d]=[0,1,2,3].map(j=>new T.Vector3().fromBufferAttribute(p,i+j))
   if(bedding){
     for(const [top,toe] of [[a,d],[b,c]]){
       assert(top.x===toe.x&&top.z===toe.z)
       assert(top.y>toe.y&&toe.y<surveySurface(toe.x,toe.z),'Exposed paving return')
     }
     beds++
     continue
   }
   for(const tri of [new T.Triangle(a,b,c),new T.Triangle(a,c,d)]){
     assert(tri.getNormal(new T.Vector3()).y>.9,'Inverted access surface')
     const v=tri.getMidpoint(new T.Vector3())
     assert(v.y>H(v.x,v.z),'Paving below grade')
     for(const q of [v,...[tri.a,tri.b,tri.c].map((p,i)=>p.clone().lerp([tri.b,tri.c,tri.a][i],.5))]){
       assert(q.y>surveySurface(q.x,q.z),'Paving under rendered terrain at '+q.toArray())
     }
   }
   paving++
 }
}
assert(paving>0&&beds>0)
console.log('Checked',paving,'paving panels and',beds,'edge returns')
// Probe the actual collision bodies along both margins and the centre.
// This includes approach drives and the branches inside the gates.
const mix=([a,b],t)=>a.map((x,i)=>x+t*(b[i]-x))
for(const {sections,s,stairs} of accessPlan(true)){
 for(let i=1;i<sections.length;i++){
   const a=sections[i-1],b=sections[i]
   const steps=Math.ceil(Math.max(...a.map(([x,z],j)=>Math.hypot(x-b[j][0],z-b[j][1])))*10)
   for(let j=0;j<=steps;j++)for(const u of [.1,.5,.9]){
     const [x,z]=at(...mix([mix(a,u),mix(b,u)],j/steps))
     for(const q of estates[2026].fences){
       if(Math.abs(x-q.x)>q.w+q.d+1)continue
       const c=Math.cos(q.a),r=Math.sin(q.a)
       assert(Math.abs((x-q.x)*c-(z-q.z)*r)>=q.w/2+.04||
         Math.abs((x-q.x)*r+(z-q.z)*c)>=q.d/2+.04,'Blocked entrance '+(stairs??s))
     }
   }
 }
}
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
// The Lab compares both versions on the same engine. Revisit each edit
// after changing scope and backend to catch leaked indices and stale masks.
import {streetBuildings as byId,properties,construct} from '../packages/world/duklianska2026.js'
const street=ctx.street,original=street.data
const expected=new Set([...byId].filter(([,q])=>q[0]!==9).map(([id])=>id))
street.options.edition='g36'
aim(entrancePose())
const enhanced=street.data,{fronts}=enhanced
assert.equal(street.stats.houses,byId.size)
for(const id of expected){const p=properties.get(id);assert.equal(construct(p).eave,p.eave);assert(enhanced.faces.numbers.has(p.number))}
for(const q of byId.values()){
 const pose=propertyPose(q)
 assert([...pose.eye,...pose.target,pose.fov].every(Number.isFinite))
 aim(pose)
 assert(street.stats.active&&fronts.root.visible)
}
assert.equal(enhanced.trees,original.trees)
assert.equal(enhanced.materials.weather,original.materials.pbr.wall.map)
assert(!original.cut.root.visible&&fronts.root.visible)
const report=fronts.summary
assert.equal(report.gates,15)
assert.equal(report.windows+report.doors,0) // No residual authored apertures.
console.log('Garden after path clearance',report)
// The nine individually surveyed layouts omit the automatic window
// borders used by the original all-template planting count.
assert.equal([...properties.values()].filter(p=>p.layout).length,9)
assert.equal(report.shrubs,157)
assert(fronts.ids.size>0&&report.detailBytes<28*1024*1024)
assert(enhanced.source.count<original.source.count)
assert(enhanced.source.base.every(Number.isFinite))
fronts.root.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 assert(g.index.array.every(i=>i<g.attributes.position.count))
})
for(const side of [1,-1])for(let i=0;i<=11;i++){
 aim(walkPose(7+i*61,side))
 assert(street.stats.active&&street.stats.edition==='g36')
 await Promise.resolve()
}
for(const v of views){
 aim(panorama(v))
 assert.equal(street.stats.houses,30)
 assert(street.stats.active&&fronts.root.visible)
}
Object.assign(street.options,{materials:false,planting:false,mode:'full'})
aim(entrancePose())
assert.equal(street.stats.triangles,street.stats.total)
assert.equal(street.stats.trees,0)
assert.equal(street.stats.midTrees,0)
assert.equal(street.stats.midTriangles,0)
assert.equal(fronts.root.children[0].visible,false)
Object.assign(street.options,{materials:true,planting:true,mode:'clusters',scope:'pilot'})
aim(entrancePose())
const small=street.data
assert.deepEqual([...small.faces.numbers].sort(),[26,27,28,29,30])
assert(!fronts.root.visible)
street.options.scope='street'
aim(entrancePose())
assert.equal(street.data,enhanced)
assert(fronts.root.visible&&!small.fronts.root.visible)
street.options.enabled=false
aim(entrancePose())
assert(!fronts.root.visible&&!enhanced.cut.root.visible)
Object.assign(street.options,{enabled:true,mode:'meshlets'})
aim(entrancePose())
assert.equal(street.data,original)
assert(!fronts.root.visible&&original.cut.root.visible)
street.options.mode='clusters'
aim(entrancePose())
assert.equal(street.data,enhanced)
street.update(camera,{pixelsHigh:720,software:true},()=>{},R,true)
assert(!street.stats.active&&!fronts.root.visible)
aim(entrancePose())
assert(fronts.root.visible)
street.options.edition='g13'
aim(entrancePose())
assert.equal(street.data,original)
assert(!fronts.root.visible)
console.log('G36',report,'on',expected.size,'residential buildings')

// Exercise the browser benchmark's ordering and cancellation against the
// live scene graph. No frame times from this driver are performance data.
import {compareWalk} from '../packages/world/streetTour.js'
const previousWindow=globalThis.window
globalThis.window=new EventTarget()
const sequence={g13:[],g36:[]}
const engine={street,R:{info:{render:{calls:0,triangles:0}}},direct(eye,target,fov){
 aim({eye,target,fov})
 sequence[street.stats.edition].push([...eye,...target])
 queueMicrotask(()=>window.dispatchEvent(new Event('lightframe')))
}}
const result=await compareWalk(engine,()=>{},()=>false)
assert.deepEqual(result.map(r=>[r.edition,r.frames]),[['g13',24],['g36',24]])
assert.deepEqual(sequence.g13,sequence.g36)
assert.equal(await compareWalk(engine,()=>{},()=>true),undefined)
globalThis.window=previousWindow
const initial=ctx.street
for(const epoch of [1955,1680,2026]){
 ctx.year(epoch,{})
 if(epoch===2026)assert.equal(ctx.street,initial)
 else assert.equal(ctx.street,undefined)
}
