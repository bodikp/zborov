import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {MeshletDrawingPipeline} from 'three/addons/pipelines/MeshletDrawingPipeline.js'
import {createMeshlets,ready} from 'three/addons/utils/MeshletGeometryUtils.js'
import {panelDraw,panelSource,fullMeshes} from '../packages/renderer/streetPanels.js'
import {painter} from '../packages/world/villageCraft.js'
import {selectFaces} from '../packages/world/streetLayer.js'
import {pilot,extent,nearest,approach} from '../packages/world/streetRoute.js'
import {houses} from '../packages/world/duklianska.js'
import {station} from '../packages/world/roads.js'
import {accessPlan,gates} from '../packages/world/streetAccess.js'
function fixture(){
 const group=new T.Group(),p=painter({},group,[],'Farmsteads')
 p.world(0,0,0,0)
 for(const number of [27,30,35,0]){
   p.zone(number)
   p.block('wall',0xabcdef,(number-30)*.12,0,0,1,2,1)
 }
 p.finish()
 const mesh=group.children[0]
 return {mesh,faces:selectFaces([mesh],pilot)}
}
test('streamed paving keeps its slope normal for shadow bias through both refinement rings',()=>{
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-.2,1, 1,.2,1, 1,.2,-1, -1,-.2,-1],3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(new Array(12).fill(1),3))
 const source=panelSource([{geometry,key:'asphalt',quads:[0]}])
 const draw=panelDraw(source,{asphalt:new T.MeshStandardMaterial({flatShading:true})},()=>{},0)
 const camera=new T.PerspectiveCamera(60,1,.05,100)
 camera.position.set(0,2,5);camera.lookAt(0,0,0);camera.updateMatrixWorld()
 const {normal}=draw.root.children[0].geometry.attributes
 const slope=new T.Vector3(-.2,1,0).normalize()
 for(const [full,vertices] of [[false,4],[true,12]]){
   const stats=draw.update(camera,{full,pixels:1,focal:500})
   assert.equal(normal.updateRanges[0].count,vertices*3)
   assert.equal(stats.uploaded,vertices*(8*4+3)+stats.triangles*3*4)
   for(let i=0;i<vertices;i++)assert(new T.Vector3().fromBufferAttribute(normal,i).distanceTo(slope)<.008)
 }
})
test('five registered fronts, thirty houses and continuous stationing',()=>{
 assert.equal(houses.filter(([n])=>pilot(n)).length,5)
 assert.equal(new Set(houses.map(q=>q[0])).size,30)
 assert.equal(extent.pilot[1]-extent.pilot[0],120)
 assert(approach>850&&approach<852)
 for(let i=0;i<approach;i++)assert(Math.abs(nearest(...station(i)).s-i)<1e-4)
})
test('split only the render list and keep flight, survey and chart indices',()=>{
 const {mesh,faces}=fixture(),original=mesh.geometry.index
 assert.deepEqual([...faces.numbers],[27,30])
 faces.toggle(true)
 assert.equal(mesh.geometry.index,original)
 const child=mesh.children[0]
 assert.equal(child.geometry.attributes.position,mesh.geometry.attributes.position)
 assert.equal(child.geometry.index.count,original.count/2)
 assert(child.geometry.index.array.every(n=>n>=48))
 faces.toggle(false)
 assert.equal(child.geometry.index,original)
})
test('native meshlets and full reference share every panel and pinned boundary',async()=>{
 const {faces}=fixture()
 const s=panelSource(faces.records),mat={wall:new T.MeshStandardMaterial()}
 const m=fullMeshes(s,mat).children[0]
 assert.equal(m.geometry.index.count,s.count*54)
 const first=s.base.slice(0,3)
 assert.deepEqual(m.geometry.attributes.position.array.slice(0,3),first)
 assert(m.geometry.attributes.normal.array.every(Number.isFinite))
 const cam=new T.PerspectiveCamera(66,1.6,.01,100);cam.position.z=6;cam.updateMatrixWorld()
 const draw=panelDraw(s,mat,()=>{},0)
 const coarse=draw.update(cam,{pixels:1,focal:500})
 assert.equal(coarse.reserved,0)
 assert.equal(coarse.triangles,s.count*2)
 const full=draw.update(cam,{pixels:1,focal:500,full:true})
 assert.equal(full.triangles,m.geometry.index.count/3)
 assert.equal(draw.update(cam,{pixels:1,focal:500,full:true}).uploaded,0)
 await ready
 const pipeline=new MeshletDrawingPipeline({dag:true})
 const dag=createMeshlets(m.geometry,null,{hierarchy:pipeline.dag})
 assert(dag.chunkCount>0&&dag.chunkArray.every(Number.isFinite))
})

test('each driveway and walk passes through its opening with clearance, including paired tracks',()=>{
 const openings=new Map()
 for(const {s,sections,gate,link} of accessPlan()){
   if(link)continue
   const [lo,hi,d]=gate,a=station(lo,d),b=station(hi,d)
   const dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz)
   const points=openings.get(s)||[]
   for(const [x,z] of sections[1]){
     assert(Math.abs((x-a[0])*dz-(z-a[1])*dx)<1e-7)
     const t=((x-a[0])*dx+(z-a[1])*dz)/width
     assert(t>.1&&t<width-.1,'post at '+s)
     points.push(t-width/2)
   }
   openings.set(s,points)
   for(const p of sections[0])assert(Math.abs(nearest(...p).side-(d<0?-3.52:5.17))<.001)
 }
 assert.equal(openings.size,15)
 for(const [s,values] of openings)assert(Math.abs(Math.min(...values)+Math.max(...values))<1e-7,'gate at '+s)
})
test('No. 28 has a continuous paved connection to both gates and the actual stair edge',()=>{
 const plan=accessPlan()
 const {sections:drive}=plan.find(r=>r.gate===gates.drive28&&!r.link)
 const {sections:link}=plan.find(r=>r.gate===gates.drive28&&r.link)
 const {sections:walk}=plan.find(r=>r.gate===gates.walk28)
 assert.deepEqual(link,[[drive[3][1],drive[2][1]],[walk[3][0],walk[2][0]]])
 const [,,x,z,,,a]=houses.find(q=>q[0]===28)
 for(const [i,[u,v]] of walk.at(-1).entries()){
   assert(Math.abs((u-x)*Math.cos(a)-(v-z)*Math.sin(a)-3.555)<1e-8)
   assert(Math.abs((u-x)*Math.sin(a)+(v-z)*Math.cos(a)-(i?5.395:6.805))<1e-8)
 }
})
test('the paving stays convex through bends and changes of width',()=>{
 for(const {s,sections,gate} of [...accessPlan(),...accessPlan(true)]){
   const sign=Math.sign(gate[2])
   for(let j=1;j<sections.length;j++){
     const loop=[...sections[j-1],...sections[j].toReversed()]
     for(let i=0;i<4;i++){
       const [[x,z],[u,v],[a,b]]=[0,1,2].map(k=>loop[(i+k)%4])
       const cross=(u-x)*(b-v)-(v-z)*(a-u)
       assert(sign*cross>.01,'fold at '+s)
     }
   }
 }
})

import {fitFacades,replacePart,surface} from '../packages/world/streetFronts.js'
import {k} from '../packages/world/atlas.js'
test('residential fitting cuts only coplanar clear apertures and leaves the survey immutable',()=>{
 const u=1/Math.sqrt(k),positions=[-4*u,0,0,4*u,0,0,4*u,4,0,-4*u,4,0]
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setIndex([0,1,2,0,2,3])
 const index=geometry.index,quads=new Set([0])
 const parts=new Map([[0,{id:'a',kind:'shell',plinth:.5,color:0xeeeecc}]])
 const opening=(id,x,y,z=0,s=1)=>({id,kind:'window',color:0xdddddd,w:1,h:1,div:2,
  center:[u*x,y,z],right:[u*(x+s),y,z]})
 const first=opening('a',0,2),next=opening('a',2,2)
 const rejected=[opening('b',-2,2),opening('a',-2,2,.1),opening('a',-2,2,0,-1),
   opening('a',3.75,2),opening('a',-2,.6),opening('a',-2,3.8)]
 const records=[{geometry,quads,parts}]
 assert.equal(fitFacades(records,rejected).walls.length,0)
 assert.equal(quads.size,1)
 const {walls,fitted}=fitFacades(records,new Set([first,next,opening('a',0,2.4),...rejected]))
 assert.deepEqual([...fitted],[first,next])
 assert.equal(walls.length,1)
 assert.equal(walls[0].holes[0].y,1.5)
 assert.equal(walls[0].holes[0].depth,.14)
 assert.deepEqual(walls[0].holes[0].divisions,[.5])
 assert(!quads.size)
 assert.equal(geometry.index,index)
 assert.deepEqual([...index.array],[0,1,2,0,2,3])
 assert(replacePart(first)&&!replacePart({kind:'gate'}))
})
test('paving coordinates agree on both sides of a cut and upright fence grain follows the picket',()=>{
 const v=new T.Vector3(3,2,5),up=new T.Vector3(0,1,0),out=new T.Vector3(0,0,1)
 const a=surface('paving',null,[],up),b=surface('paving',null,[],new T.Vector3(.02,.99,0))
 assert.deepEqual(a.project(v),b.project(v))
 const walk=surface('paving',{kind:'footway',finish:'asphalt'},[],up)
 assert.equal(walk.key,'asphalt')
 assert.equal(a.key,'crossing')
 assert.deepEqual(walk.project(v),a.project(v))
 const grain=surface('oak',{wood:true},[],out)
 const [u,w]=grain.project(v),[s,t]=grain.project(v.clone().add(up))
 assert.equal(w,t)
 assert(s>u)
})

import frames from '../places/sk/localities/zborov/evidence/zborov/images/panoramax.json' with {type:'json'}
import {properties,lotPoint,apron,construct} from '../packages/world/duklianska2026.js'
import source from '../places/sk/localities/zborov/geo/source.json' with {type:'json'}
import {grid} from '../packages/world/atlas.js'

test('every Duklianska survey way resolves from the raw lot, with no intersecting main volumes',()=>{
 const ids=Object.keys(source.lots).filter(id=>source.lots[id][1]==='Duklianska')
 assert.deepEqual([...properties.keys()],ids)
 const lots=[...properties.values()],homes=lots.filter(p=>p.house)
 assert.equal(homes.length,29)
 assert.equal(lots.filter(p=>p.height).length,15)
 assert.equal(homes.filter(p=>p.pair).length,14)
 const templates=homes.filter(p=>p.house.template)
 assert.equal(templates.length,20)
 assert.equal(new Set(templates.map(p=>p.house.template)).size,4)
 const corners=p=>p.house?[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>lotPoint(p,i*p.w/2,j*p.d/2)):p.ring
 for(const p of homes){
   assert.equal(p.house.origin.tone,'roof25/'+p.id)
   assert.equal(p.house.width,p.w)
   if(p.pair){
     const neighbour=properties.get(p.pair)
     assert.equal(neighbour.pair,p.id)
     assert.equal(p.eave,neighbour.eave)
     assert.equal(p.rise,neighbour.rise)
     if(p.family==='hip')assert.equal(p.house.parts.party,1)
   }
   for(const q of lots){
     if(q===p)continue
     const clear=[p.a,q.a,p.a+Math.PI/2,q.a+Math.PI/2].some(a=>{
       const project=r=>corners(r).map(([x,z])=>x*Math.cos(a)-z*Math.sin(a))
       const A=project(p),B=project(q)
       return Math.max(...A)<=Math.min(...B)||Math.max(...B)<=Math.min(...A)
     })
     assert(clear,'overlap '+p.number+' / '+q.number)
   }
 }
})
test('the surveyed pair shares a ridge and only the blue wall has a visible entry',()=>{
 const one=properties.get('51103352'),two=properties.get('51103351')
 assert.equal(one.pair,two.id)
 for(const p of [one,two]){
   assert(!p.house.template)
   assert(p.layout.views.length>=2)
   for(const id of p.layout.views)assert(frames.some(f=>f.id===id&&f.source==='Panoramax'&&f.date==='2024-08-24'),id)
   const {entrance,openings}=construct(p)
   assert.equal(openings.filter(o=>!o.kind).length,p===one?3:2)
   assert.equal(!!entrance,p===one)
   if(entrance)assert.deepEqual(apron(p),[entrance.apron[0],entrance.apron[2]])
   else assert.equal(apron(p),null)
 }
 const [x,z]=lotPoint(one,-one.w/2,0),[u,v]=lotPoint(two,two.w/2,0)
 assert(Math.hypot(u-x,v-z)<.001)
})
test('current paths reach the entrance apron and both No. 28 gates are connected',()=>{
 const runs=accessPlan(true)
 const entries=runs.filter(r=>r.stairs)
 assert.equal(entries.length,properties.size-2)
 assert.deepEqual(new Set(entries.map(r=>r.stairs)),new Set([...properties.values()].filter(p=>![2,8].includes(p.number)).map(p=>p.number)))
 for(const r of entries){
   const p=[...properties.values()].find(p=>p.number===r.stairs)
   const [x,z]=p.entry??grid(...apron(p)),[[a,b],[c,d]]=r.sections.at(-1)
   assert(Math.hypot((a+c)/2-x,(b+d)/2-z)<.03,'detached '+r.stairs)
 }
 const link=runs.find(r=>r.link&&r.gate===gates.walk28)
 for(const [i,gate] of [gates.drive28,gates.walk28].entries()){
   const path=runs.find(r=>!r.link&&r.gate===gate)
   assert(link.sections[i].every(v=>path.sections.flat().includes(v)))
 }
})

test('side flights connect the exposed gable to a clear paved route',()=>{
 const runs=accessPlan(true)
 const quads=r=>r.sections.slice(1).map((end,i)=>[...r.sections[i],...end.toReversed()])
 // Separating axes of the convex paving strips and the fitted walls.
 function separate(a,b){
   return [a,b].some(poly=>poly.some(([x,z],i)=>{
     const [u,v]=poly[(i+1)%poly.length]
     const span=ring=>ring.map(([s,t])=>s*(v-z)-t*(u-x))
     const p=span(a),q=span(b)
     return Math.max(...p)<=Math.min(...q)+1e-6||Math.max(...q)<=Math.min(...p)+1e-6
   }))
 }
 const homes=[...properties.values()].filter(p=>p.house)
 for(const p of homes.filter(p=>p.layout)){
   assert(!p.house.template)
   for(const id of p.layout.views)assert(frames.some(f=>f.id===id&&f.source==='Panoramax'),id)
   const {entrance}=construct(p)
   if(!p.layout.side)continue
   const {steps,sign}=p.layout.side
   assert(Math.abs(entrance.point[1]-steps*.16)<1e-6)
   const [x,z]=apron(p)
   assert(Math.hypot(x-entrance.apron[0],z-entrance.apron[2])<1e-6)
   const run=runs.find(r=>r.stairs===p.number)
   const [a,b]=run.sections.at(-1)
   assert(Math.abs((a[0]-b[0])*Math.cos(p.a)-(a[1]-b[1])*Math.sin(p.a))<1e-6)
   if(p.pair){
     const q=properties.get(p.pair)
     assert(sign*((p.x-q.x)*Math.cos(p.a)-(p.z-q.z)*Math.sin(p.a))>0)
   }
   for(const strip of quads(run)){
     for(const q of homes){
       const wall=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>lotPoint(q,i*q.w/2,j*q.d/2))
       assert(separate(strip,wall),'wall '+q.number+' crosses path '+p.number)
     }
     for(const r of runs)if(r!==run)
       assert(quads(r).every(q=>separate(strip,q)),'overlapping approaches at '+p.number)
   }
 }
})
