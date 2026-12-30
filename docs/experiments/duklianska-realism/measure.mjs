// Quantify only the modeled joins. This does not infer real widths or levels.
import assert from 'node:assert/strict'
import '../../../packages/world/setup.mjs'
import {grid,at} from '../../../packages/world/atlas.js'
import {surveySurface,surveyIntrusion} from '../../../packages/world/land.js'
import {nearest} from '../../../packages/world/streetRoute.js'
import {accessPlan,accessRecords,gates} from '../../../packages/world/streetAccess.js'
import {approach} from './aprons.js'

const read=(p,i)=>[p.getX(i),p.getY(i),p.getZ(i)]
const field=([x,,z])=>nearest(...grid(x,z))
const relief=([x,y,z])=>1000*(y-surveySurface(x,z))
const span=p=>Math.hypot(p[0][0]-p.at(-1)[0],p[0][2]-p.at(-1)[2])
const mean=a=>a.reduce((n,v)=>n+v,0)/a.length
for(const name of ['drive28','walk28','drive29','walk29']){
 const gate=gates[name]
 const run=accessPlan(true).find(r=>!r.link&&r.gate===gate)
 const old=accessRecords((_,s)=>s===run.s,true)[0].geometry.attributes.position
 const oldRoad=Array.from({length:old.count},(_,i)=>read(old,i)).filter(q=>Math.abs(field(q).side+3.52)<.001)
 const geometry=approach(run,'A1'),p=geometry.attributes.position,idx=geometry.index
 const road=[],throat=[]
 let penetration=0,top=0
 for(let i=0;i<idx.count;i+=3){
   const pts=[0,1,2].map(j=>read(p,idx.getX(i+j)))
   if(pts.some(q=>relief(q)<-1))continue // edge returns deliberately buried
   penetration=Math.max(penetration,surveyIntrusion(...pts))
   top++
   for(const q of pts){
     const {side}=field(q)
     if(Math.abs(side+3.52)<.001)road.push(q)
     if(Math.abs(side-gate[2])<.001)throat.push(q)
   }
 }
 for(const points of [road,throat])points.sort((a,b)=>field(a).s-field(b).s)
 const ends=run.sections[1].map(q=>at(...q))
 const gap=Math.max(...[throat[0],throat.at(-1)].map(([x,,z],i)=>Math.hypot(x-ends[i][0],z-ends[i][1])))
 assert(top&&gap<.0002&&penetration<.0001)
 assert(road.length&&road.every(q=>Math.abs(relief(q)-4)<.1))
 assert(oldRoad.length&&oldRoad.every(q=>Math.abs(relief(q)-20)<.1))
 console.log(name,{oldLipMM:mean(oldRoad.map(relief)),newLipMM:mean(road.map(relief)),
   roadWidth:span(road),gateWidth:span(throat),maxEndErrorMM:gap*1000,penetration,top})
}

// E06. The slit visible through the railings is on the original garden
// path, beyond the gate. Sample only the stretch near the stair landing.
const inside=accessRecords((_,s)=>s===(gates.walk28[0]+gates.walk28[1])/2,true)[0]
const gaps=[]
let sides=0
for(const i of inside.quads){
  const quad=Array.from({length:4},(_,j)=>read(inside.geometry.attributes.position,i+j))
  if(!quad.every(([x,,z])=>x<1014&&z< -1597))continue
  gaps.push(...quad.map(relief))
  if(quad.some(([x,y,z])=>quad.some(([u,v,w])=>
    Math.hypot(x-u,z-w)<.0001&&Math.abs(y-v)>.001)))sides++
}
assert(gaps.length,'No paving faces in the landing sample')
console.log('Garden path near No. 28 steps',{quads:gaps.length/4,sides,
  minMM:Math.min(...gaps),maxMM:Math.max(...gaps)})
