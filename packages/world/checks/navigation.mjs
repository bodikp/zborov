// Bake static, multilevel analysis meshes. Recast is deliberately offline.
// First layer is the site, the second is limited to tested walking corridors.
import {level} from './ground.mjs'
import {init,NavMeshQuery,getNavMeshPositionsAndIndices,exportNavMesh} from 'recast-navigation'
import {generateSoloNavMesh} from 'recast-navigation/generators'
import {path,rooms,worldPt} from '../passage.js'
import {gate} from '../geography.js'
import {H} from '../land.js'
import {landings,flights} from '../circulation.js'
import {passable} from '../joinery.js'
import {support} from '../walker.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await init()
const dirs=JSON.parse(fs.readFileSync('checks/branches.json')),out={}
const pos=([x,z,y])=>({x,y,z})
const vec=(p)=>[p.x,p.z,p.y]
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
for(const y of [1680,1955,2026]){
 level.setup(y)
 const start=y===1680?path[0]:y===2026?[...gate(0,15.8),-21.82]:[...gate(0,-12),H(...gate(0,-12))]
 const routes=y===1680?{main:path,...dirs}:{entrance:[start,...(y===1955?[-13,-14,-15,-16]:[0,-3,-5,-9,-10.88]).map(v=>[...gate(0,v),support(...gate(0,v),-21.65,y)])]}

 for(const full of [true,false]){
 let P=[],I=[]
 function quad(a,b,c,d){
   const n=P.length/3
   for(const p of [a,b,c,d])P.push(p[0],p[2],p[1])
   const z=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])
   I.push(...(z>0?[n,n+1,n+2,n,n+2,n+3]:[n,n+2,n+1,n,n+3,n+2]))
 }
 function link(a,b,w){
   const L=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(L<.0001)return
   const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L
   const side=(p,s,e)=>[p[0]+u*e-v*s*w,p[1]+v*e+u*s*w,p[2]]
   quad(side(a,1,-.08),side(a,-1,-.08),side(b,-1,.08),side(b,1,.08))
 }
 if(full){
  for(let i=-90;i<48;i++)for(let j=-55;j<117;j++){
   const p=(x,z)=>[x,z,H(x,z)]
   quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j))
  }
  for(const item of [...level.structure,...level.objects]){
   const g=item.geometry,start=P.length/3
   for(const x of g.attributes.position.array)P.push(x)
   if(g.index)for(const i of g.index.array)I.push(i+start)
   else for(let i=0;i<g.attributes.position.count;i++)I.push(i+start)
  }
  if(y===1680){
   // The flat gallery against the vinegar store is a separate floor, not a sloping bridge.
   link([-4.23,-31.04,-9.26],[-.49,-31.04,-9.26],.905)
   for(const d of passable)link(d.a,d.b,d.w-.11)
   for(const r of landings)quad([r.x0,r.z0,r.y],[r.x1,r.z0,r.y],[r.x1,r.z1,r.y],[r.x0,r.z1,r.y])
   for(const f of flights)link(f.a,f.b,f.w/2)
   for(const r of Object.values(rooms)){
    if(r===rooms.watch){
      quad([5.4,9.1,15.01],[8.55,9.1,15.01],[8.55,14.2,15.01],[5.4,14.2,15.01])
      quad([8.55,12.2,15.01],[10.5,12.2,15.01],[10.5,14.2,15.01],[8.55,14.2,15.01])
      continue
    }
    let w=r[4]/2,h=r[5]/2
    quad(...[[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>worldPt(r,a,b)))
   }
  }
 }
 for(const route of Object.values(routes)){
   for(let i=1;i<route.length;i++)link(route[i-1],route[i],full?.60:.42)
 }
 const mesh=generateSoloNavMesh(new Float32Array(P),new Uint32Array(I),{
   cs:full?.11:.09,ch:.065,walkableSlopeAngle:full?53:70,walkableHeight:27,walkableClimb:5,walkableRadius:full?2:1,
   maxEdgeLen:60,maxSimplificationError:1.1,minRegionArea:4,mergeRegionArea:18,maxVertsPerPoly:6,detailSampleDist:6,detailSampleMaxError:1
 })
 if(!mesh.success)throw new Error(mesh.error)
 const nav=mesh.navMesh,q=new NavMeshQuery(nav,{maxNodes:8192})
 const [,indices]=getNavMeshPositionsAndIndices(nav)
 if(y===1680&&full&&process.argv.includes('--debug'))for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],halfExtents={x:.64,y:.9,z:.64}
  const plan=q.computePath(pos(a),pos(b),{halfExtents,maxPathPolys:4096,maxStraightPathPoints:4096})
  if(!plan.success||!plan.path.length||dist(vec(plan.path.at(-1)),b)>.68)console.log('gap',j-1,j,plan.success,plan.path?.at(-1),q.findNearestPoly(pos(b),{halfExtents}).nearestPoint)
 }
 const record={triangles:indices.length/3,links:{}}
 for(const [k,r]of Object.entries(routes)){
   const endpoints=[start,r.at(-1)]
   let good=true
   for(const [a,b]of [endpoints,[...endpoints].reverse()]){
    const plan=q.computePath(pos(a),pos(b),{halfExtents:{x:.64,y:.9,z:.64},maxPathPolys:4096,maxStraightPathPoints:4096})
    if(!plan.success||!plan.path.length||dist(vec(plan.path.at(-1)),b)>.68){good=false;if(process.argv.includes('--debug'))console.log(k,a,b,plan.path?.at(-1))}
   }
   record.links[k]=good
 }
 const name=y+(full?'-site':'-routes')
 out[name]=record
 console.log(name,record.triangles,Object.keys(record.links).filter(k=>!record.links[k]))
 if(process.argv[2]&&!process.argv[2].startsWith('--'))fs.writeFileSync(process.argv[2]+'/'+name+'.nav',exportNavMesh(nav))
 q.destroy();nav.destroy()
 }
}
fs.writeFileSync('checks/navigation.json',JSON.stringify(out,null,2))
for(const [layer,result] of Object.entries(out)){
 for(const [key,linked] of Object.entries(result.links))assert.ok(linked,layer+' '+key)
}
