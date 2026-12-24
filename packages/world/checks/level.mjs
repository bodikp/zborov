#!/usr/bin/env node
// Makovica. Run in src. Compare generated surfaces in model coordinates.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const file=name=>pathToFileURL(resolve(name)).href
const load=name=>import(file(name))
const dryRun=false
const T=await import('three')
const {scene}=await load('setup.mjs')
const {layers,layout,choose}=await load('fabric.js')
const {castle,roomViews,places}=await load('fortress.js')
const {rooms,path,worldPt,localPt}=await load('passage.js')
const {obstructions}=await load('joinery.js')
castle({});choose(1680);scene.updateMatrixWorld(true)
const V=T.Vector3,B=T.Box3,Tri=T.Triangle
const round=n=>+n.toFixed(4),vec=p=>p.toArray().map(round)
const output={testPlacement:dryRun,rooms:{}}
const meshTri=(g,i,m,t=new Tri())=>{
 const a=g.attributes.position,idx=g.index?.array
 for(const p of [t.a,t.b,t.c]){
  p.fromBufferAttribute(a,idx?idx[i]:i);i++
  if(m)p.applyMatrix4(m)
 }
 return t
}
function bounds(t,box=new B()){
 return box.copy(tBox(t))
}
const tmpBox=new B()
function tBox(t){return tmpBox.makeEmpty().expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c)}
// Uniform spatial index. One triangle may occur in multiple cells.
const grid=new Map(),pitch=2
let tick=0,walls=0
function keys(box,fn){
 let a=box.min,b=box.max
 for(let i=Math.floor(a.x/pitch);i<=Math.floor(b.x/pitch);i++)
 for(let k=Math.floor(a.z/pitch);k<=Math.floor(b.z/pitch);k++)
 fn(i*10000+k)
}
function add(t,id){
 const box=bounds(t)
 const item={t,box,id,seen:-1}
 keys(box,k=>{if(!grid.has(k))grid.set(k,[]);grid.get(k).push(item)})
 walls++
}
function query(box,fn){
 const count=++tick
 keys(box,k=>{
  for(const v of grid.get(k)||[]){
    if(v.seen===count)continue
    v.seen=count
    if(box.intersectsBox(v.box))fn(v)
  }
 })
}
for(const row of layout)for(const band of row.bands){
 if(band.bin===1)continue
 const o=layers[band.bin===0?'shared':'lost'].children[0]
 for(let i=band.start;i<band.end;i++)add(meshTri(o.geometry,3*i,o.matrixWorld),row.id+'/'+band.bin)
}
// These are the individual rectangular wall segments emitted by wall.section,
// including jambs and lintels. Exclude objects and the well.
const boxGeo=new T.BoxGeometry(1,1,1)
function boxMatrix(o){return new T.Matrix4().compose(new V(o.x,(o.y+o.y2)/2,o.z),new T.Quaternion().setFromAxisAngle(new V(0,1,0),o.a),new V(o.w,o.y2-o.y,o.d))}
let sections=0
for(const o of obstructions){
 if(o.tag==='object'||o.tag==='well')continue
 const m=boxMatrix(o);sections++
 for(let j=0;j<36;j+=3)add(meshTri(boxGeo,j,m),'partition-'+sections)
}
output.walls={triangles:walls,sections}
const d=new V(),ray=new T.Ray(),point=new V()
// Reject coplanar/edge-only contact. At least one edge passes through
// a triangle face with 1 mm of length on either side of the plane.
function crosses(a,b,eps=.001){
 for(let [u,v] of [[a.a,a.b],[a.b,a.c],[a.c,a.a]]){
  d.subVectors(v,u);const len=d.length()
  if(len<=2*eps)continue
  ray.set(u,d.multiplyScalar(1/len))
  if(ray.intersectTriangle(b.a,b.b,b.c,false,point)&&point.distanceToSquared(u)>eps**2&&point.distanceToSquared(v)>eps**2&&point.distanceToSquared(u)<len**2&&T.Triangle.containsPoint(point,b.a,b.b,b.c))return true
 }
 return false
}
function crossing(t,matches){
 const box=bounds(t)
 query(box,({t:wall,id})=>{
  if(matches.has(id))return
  if(crosses(t,wall)||crosses(wall,t))matches.set(id,vec(point))
 })
}

// Cast a near-vertical ray from one triangle on each pre-batch primitive.
// Count by closed wall and partition instead of cancelling overlapping solids.
const upward=new V(.000073,1,.000113).normalize(),probe=new T.Ray()
function rayHits(pt,axis){
 const high=pt.clone().addScaledVector(axis,180); probe.direction.copy(axis)
 const counts=new Map(),p=new V()
 probe.origin.copy(pt)
 query(new B().setFromPoints([pt,high]),({t,id})=>{
  if(probe.intersectTriangle(t.a,t.b,t.c,false,p)){
   if(!counts.has(id))counts.set(id,[])
   const values=counts.get(id)
   const dist=p.distanceTo(pt);if(!values.some(h=>Math.abs(h-dist)<1e-6))values.push(dist)
  }
 })
 return Array.from(counts).filter(([key,v])=>v.length%2&&v.every(h=>h>.001)).map(([key])=>key)
}
const axes=[upward,new V(.00023,-1,.00015).normalize(),new V(.27,1,.066).normalize()]
function containsWall(pt){
 const first=rayHits(pt,axes[0])
 if(!first.length)return []
 const rev=rayHits(pt,axes[1]),diagonal=rayHits(pt,axes[2])
 if(process.argv.includes('--debug'))console.error(vec(pt),first,rev,diagonal)
 return first.filter(id=>rev.includes(id)||diagonal.includes(id))
}
let probes=0
const registry=[]

for(const [key,room]of Object.entries(places)){
 const {solids,tags,audit}=room.userData

 const rec=output.rooms[key]={registered:solids.length,footprint:[],checked:[],crossings:[]}
 const reg=new Set(tags.filter(Boolean))
 const meshes={}
 room.traverse(o=>{if(o.isMesh)meshes[o.userData.materialKey]=o})
 const hits=new Map(),objbox=new Map(),batch=new Map()
 for(const [id,k,i,n] of audit){
  if(!reg.has(id))continue
  if(!hits.has(id)){hits.set(id,new Map());objbox.set(id,new B())}
  const m=meshes[k],t=new Tri()
  let tested=false
  for(let j=i;j<i+n;j+=3){
   meshTri(m.geometry,j,m.matrixWorld,t)
   if(!tested&&t.getArea()>1e-9){
    const pt=t.getMidpoint(new V())
    for(const label of containsWall(pt))hits.get(id).set(label,vec(pt))
    tested=true;probes++
   }
   objbox.get(id).union(tBox(t))
   if(!batch.has(id))batch.set(id,[])
   batch.get(id).push({tri:t.clone(),box:bounds(t)})
   crossing(t,hits.get(id))
  }
 }
 rec.checked=[...hits.keys()]
 rec.pairs=[];rec.bases={}
 for(const [id,bb] of objbox){
  rec.bases[id]=round(bb.min.y-rooms[key][2])
  for(const [other,q] of objbox){
   if(id<=other||!bb.intersectsBox(q))continue
   let intersection=bb.clone().intersect(q).getSize(new V())
   if(Math.min(...intersection.toArray())<.001)continue
   let found=false
   outer:for(const a of batch.get(id)){
    if(!a.box.intersectsBox(q))continue
    for(const b of batch.get(other)){
      if(a.box.intersectsBox(b.box)&&(crosses(a.tri,b.tri)||crosses(b.tri,a.tri))){found=true;break outer}
    }
   }
   if(found)rec.pairs.push([id,other,vec(point)])
  }
 }
 if(rec.pairs.length)console.error(key,JSON.stringify(rec.pairs))
 const errors=Object.entries(rec.bases).filter(([k,v])=>Math.abs(v)>.005)
 if(errors.length)console.error('base',key,errors)
 assert.equal(rec.checked.length,rec.registered)
 for(const [id,h]of hits)if(h.size)rec.crossings.push({id,walls:Object.fromEntries(h)})
 let r=rooms[key]
 for(const [i,[a,b,w,l]] of solids.entries()){
  const label=tags[i];assert(label&&hits.has(label),key+' '+i)
  const bb=objbox.get(label),pt=worldPt(r,a,b)
  registry.push({id:key+'/'+label,room:key,category:label.replace(/-\d+$/,''),floor:r[2],roomLocalMetres:[a,b].map(round),worldXYZ:[pt[0],pt[2],pt[1]].map(round),footprintYaw:r[3],footprint:[w,l].map(round),min:vec(bb.min),max:vec(bb.max),baseDelta:rec.bases[label]})
  const [x,z,y]=worldPt(r,a,b)
  // Deliberately overinclusive screen using unpadded navigation footprints.
  const mat=boxMatrix({x,z,y:y+.025,y2:y+1.7,w,d:l,a:r[3]})
  const inv=mat.clone().invert(),local=new B(new V(-.499,-.499,-.499),new V(.499,.499,.499)),tri=new Tri()
  const ids=new Set()
  query(local.clone().applyMatrix4(mat),({t,id})=>{
   if(ids.has(id))return
   tri.copy(t);for(const p of [tri.a,tri.b,tri.c])p.applyMatrix4(inv)
   if(local.intersectsTriangle(tri))ids.add(id)
  })
  if(ids.size)rec.footprint.push({label,walls:[...ids]})

 }
}
console.error('geometry tested')
for(const [k,v] of Object.entries(output.rooms)){
 if(v.crossings.length)console.error(k,v.crossings.map(t=>t.id+' '+JSON.stringify(t.walls)).join(' '))
}
writeFileSync('checks/objects.json',JSON.stringify(registry,null,2))
const stats={probes,rooms:Object.keys(output.rooms).length,wallTriangles:walls,registered:0,intersections:0,pairs:0,bases:0,byRoom:{}}
for(const [k,r] of Object.entries(output.rooms)){
 const bad=Object.values(r.bases).filter(v=>Math.abs(v)>.005).length
 stats.registered+=r.registered
 stats.intersections+=r.crossings.length
 stats.pairs+=r.pairs.length
 stats.bases+=bad
 stats.byRoom[k]={tested:r.checked.length,crossings:r.crossings,pairs:r.pairs,badBases:bad}
}
writeFileSync('checks/level.json',JSON.stringify(stats,null,2))
if(process.argv.includes('--fast'))console.log(JSON.stringify(output))
else console.log({...stats,byRoom:undefined})
assert.equal(stats.rooms,10)
assert.ok(stats.registered>=82)
assert.equal(stats.intersections+stats.pairs+stats.bases,0)
