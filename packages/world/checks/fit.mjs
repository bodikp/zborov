// Check support against rendered triangles, independently of the controller's analytic floors.
import * as T from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {level} from './ground.mjs'
import {hill} from '../setup.mjs'
import {layers} from '../fabric.js'
import {bends} from '../ramp.js'
import {shutters,places} from '../fortress.js'
import {path,rooms,worldPt} from '../passage.js'
import {flights,landings,links} from '../circulation.js'
import {player,support} from '../walker.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
// Test for a separating axis in 3D. The boxes bound the intended clear room volumes.
const pairs=Object.entries(rooms)
let tested=0
for(const [i,[k,r]] of pairs.entries())for(const [l,s] of pairs.slice(0,i)){
 const apartY=r[2]+r[6]<=s[2]||s[2]+s[6]<=r[2]
 const separated=[r[3],s[3]].some(a=>[a,a+Math.PI/2].some(t=>{
  const half=b=>.5*(b[4]*Math.abs(Math.cos(t-b[3]))+b[5]*Math.abs(Math.sin(t-b[3])))
  return Math.abs((r[0]-s[0])*Math.cos(t)-(r[1]-s[1])*Math.sin(t))>=half(r)+half(s)
 }))
 assert.ok(apartY||separated,'Room collision '+k+'/'+l)
 tested++
}
console.log('Disjoint room volumes',tested)
assert.equal(tested,45)
const branches=JSON.parse(fs.readFileSync('checks/branches.json'))
for(let k in links)assert.deepEqual(branches[k],links[k])
const v=T.Vector3,ray=new T.Ray(new v(),new v(0,-1,0))
const mesh=[level.structure[0],level.structure[1],...level.extra]
function add(o){
 o.updateWorldMatrix(true,false)
 const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
 g.computeBoundingBox()
 mesh.push({bounds:g.boundingBox,bvh:new MeshBVH(g,{indirect:true}),name:o.name})
}
add(hill)
for(const s of shutters)s.pivot.traverse(o=>{if(o.isMesh)add(o)})
function probe(x,z,y,parts=mesh){
 let e=Infinity,n=''
 ray.origin.set(x,y+.42,z)
 for(const t of parts){
  const b=t.bounds
  if(b.min.x>x||b.max.x<x||b.min.z>z||b.max.z<z||b.min.y>y+.42||b.max.y<y-1)continue
  const hit=t.bvh.raycastFirst(ray,T.DoubleSide,0,1.42)
  if(hit&&hit.point.y-y> (e===Infinity?-2:e)){e=hit.point.y-y;n=t.name}
 }
 return {e,n}
}
// Probe across the full gallery beside the stone, including the former
// strip of open air between the joists. Check rendered timber, not terrain.
let wallSamples=0,deckSamples=0
for(let x=-4.55;x<=7.56;x+=.08){
 const toward=new T.Ray(new v(x,6.21,-15.33),new v(0,0,-1))
 const hits=level.structure.slice(0,2).map(s=>s.bvh.raycastFirst(toward,T.DoubleSide,0,4)).filter(Boolean)
 assert.ok(hits.length,'Missing north wall at '+x)
 const z=Math.max(...hits.map(h=>h.point.z))+.07
 const hit=probe(x,z,5.8,level.extra.filter(t=>t.name.endsWith('oak')))
 assert.ok(Math.abs(hit.e)<.008&&hit.n.endsWith('oak'),'Gallery edge at '+[x,z,hit.e,hit.n])
 assert.equal(support(x,z,5.8),5.8)
 wallSamples++
}
const terrainMesh=mesh.filter(t=>t.name==='Makovica hill and surroundings')
assert.equal(terrainMesh.length,1)
for(const bend of bends.values()){
 for(const u of [-1.37,-1.19,-.86,-.52,0,.52,.86,1.19,1.37]){
   for(let i=1;i<50;i++){
    const [x,y,z]=bend.at(u,bend.l*i/50)
    const t=bend.project(x,z)
    assert.ok(t&&Math.abs(t[1]-y)<1e-5)
    const land=probe(x,z,y,terrainMesh).e
    assert.ok(land===Infinity||land<-.048,'Hill through ramp at '+[x,y,z])
    deckSamples++
    if(Math.abs(u)>.86)continue // Beyond the player capsule, under the handrail.
    assert.ok(Math.abs(support(x,z,y)-y)<.013,'Controller at '+[bend.index,x,y,z])
    // Allow the 5 mm board seam, but never an unsupported wedge.
    const e=[-.009,0,.009].map(q=>{
      const [sx,,sz]=bend.at(u,bend.l*i/50+q)
      return Math.abs(probe(sx,sz,y).e)
    })
    assert.ok(Math.min(...e)<.055,'Missing timber or proud step at '+[bend.index,u,x,y,z,e])
   }
 }
 const next=bends.get(bend.b)
 if(next)for(let u of [-1.38,-1.27,0,1.27,1.38]){
   assert.ok(new v(...bend.at(u,bend.l)).distanceTo(new v(...next.at(u,0)))<1e-7)
 }
}
// Project actual hinge and plank vertices into the passage frame. Both
// open leaves must end beyond the furthest seat by at least a hand span.
const cell=places.passage
const seats=cell.userData.solids.filter((_,i)=>cell.userData.tags[i].startsWith('seat-'))
assert.equal(seats.length,2)
const seatEnd=Math.max(...seats.map(([,z,,d])=>z+d/2))
let clearance=Infinity,doors=0
for(const leaf of layers.fittings.children){
 if(leaf.name!=='Oak leaf'||leaf.position.distanceTo(cell.position)>5)continue
 doors++
 leaf.traverse(o=>{
  if(!o.isMesh)return
  const a=o.geometry.attributes.position
  for(let i=0;i<a.count;i++){
    const p=new v().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
    clearance=Math.min(clearance,cell.worldToLocal(p).z-seatEnd)
  }
 })
}
console.log('Gallery edge, ramp samples, seat clearance',wallSamples,deckSamples,clearance)
assert.equal(doors,2)
assert.ok(clearance>.18)
let results={}
const sample=(x,z,y)=>[[0,0],[.047,0],[-.047,0],[0,.047],[0,-.047]].map(([u,v])=>probe(x+u,z+v,y)).sort((a,b)=>Math.abs(a.e)-Math.abs(b.e))[0]
for(const [name,route]of Object.entries({main:path,...branches})){
 let issues=0,count=0,worst=0,peak=null,prior=false,detail=[]
 const p=player(level)
 const [x,z,y]=route[0]
 assert.ok(p.place(x,y,z,.39),name)
 for(let i=1;i<route.length;i++){
  const [a,b,h]=route[i]
  const steps=Math.max(1,Math.ceil(Math.hypot(p.pos.x-a,p.pos.z-b)/.04))
  for(let j=steps;j>0;j--){
   assert.ok(p.move((a-p.pos.x)/j,(b-p.pos.z)/j),name+' blocked at '+i)
   const {x,z,y}=p.pos
   const {e,n}=sample(x,z,y)
   if(Math.abs(e)>worst){worst=Math.abs(e);peak={segment:i,x,z,y,delta:e,mesh:n}}
   count++
   if(Math.abs(e)>.115){
    if(!prior)detail.push([i,x,z,y,e,n].map(v=>typeof v==='number'?+v.toFixed(3):v))
    issues++;prior=true
   }else prior=false
  }
 }
 console.log(name,issues,count,worst.toFixed(3),...detail.slice(0,7))
 results[name]={issues,count,worst,peak,detail}
}
fs.writeFileSync('checks/fit.json',JSON.stringify(results,null,2))
assert.ok(Object.values(results).every(r=>r.issues===0))
