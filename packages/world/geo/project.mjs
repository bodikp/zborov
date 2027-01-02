import {centreLots,villageLots} from '../propertyNetwork.js'
import {sarisById} from '../sariska.js'
import {surveyHeights} from '../rooftops.js'
import {scene} from '../setup.mjs'
import {settlement,estates} from '../valley.js'
import {bridges} from '../ford.js'
import {site} from './gardens.js'
import {at,grid,angle,k} from '../atlas.js'
import {H} from '../land.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out=process.argv[2],poses={}, round=a=>a.map(q=>+q.toFixed(4))
const pitch={},eaves={},soffits=[],parties={}
const town=settlement(scene,{recordParty(id,edges){parties[id]=edges},recordSoffit(id){soffits.push(id)},recordEave(id,before,after,sill){eaves[id]={before,after,sill}},recordPitch(id,eave,before,after,basis){pitch[id]={eave,before,after,basis}},atlasReference:process.argv.includes('--atlas-reference'),recordFace(id,m,...v){
 const ring=v.map(([x,y,z])=>round(grid(x,z)))
 const height=v.map(p=>p[1])
 assert(height.every(Number.isFinite)&&ring.flat().every(Number.isFinite))
 const area=Math.abs(ring.reduce((a,[x,z],i)=>a+x*ring[(i+1)%4][1]-z*ring[(i+1)%4][0],0))*.5
 const record=poses[id]??={lo:Infinity,hi:-Infinity,faces:[]}
 record.lo=Math.min(record.lo,...height)
 record.hi=Math.max(record.hi,...height)
 if(area>.001)record.faces.push([m,+Math.min(...height).toFixed(3),+Math.max(...height).toFixed(3),ring])
}},{paint(){},clear(){}})
town.select(2026)
fs.writeFileSync(out+'/parties.json',JSON.stringify(parties))
fs.writeFileSync(out+'/soffits.json',JSON.stringify(soffits))
fs.writeFileSync(out+'/eaves.json',JSON.stringify(eaves))
let e=estates[2026]
assert.equal(e.reduced,0)
assert.equal(e.accepted.length,new Set(e.accepted.map(r=>r.id)).size)
assert.equal(e.accepted.length,1714)
for(const {id,coveredBy} of e.accepted)if(coveredBy){
 assert(!poses[id]&&poses[coveredBy]?.faces.length,id)
 poses[id]={coveredBy}
}
const decks=bridges.filter(o=>o.year===2026).map(b=>[b.id,b.len,b.w,b.y,b.rise])
assert.equal(decks.length,13)
const plots=e.fences.filter(o=>o.plot!==undefined)
assert.equal(plots.length,site.plots.length)
for(const [i,o] of plots.entries()){
 const [x,z]=grid(o.x,o.z),ref=site.plots[i]
 assert.equal(i,o.plot)
 assert([x,z,o.w*Math.sqrt(k),o.d*Math.sqrt(k),o.a-angle].every((v,j)=>Math.abs(v-ref[j])<.00001))
}
console.log(plots.length,'stone groups with matching ground contacts')
for(const {id,x,z} of e.accepted)if(pitch[id])pitch[id].ground=H(...at(x,z))
fs.writeFileSync(out+'/pitch.json',JSON.stringify(pitch))
if(e.network)fs.writeFileSync(out+'/planting.json',JSON.stringify({
 roots:e.groves,restored:e.recovered,beds:e.network.planted
}))
// Compare the actual exported roof with the observation at the placement
// origin. Keep unknowns and shared roofs explicit, never substitute a box.
if(process.argv.includes('--village')){
 const roofs=new Set(['metal','ceramic','slate','tile','clay','ribbed','standing'])
 const assignments=new Map(e.architecture.map(h=>[h.id,h]))
 const rows=e.accepted.map(({id,x,z,coveredBy,attachedTo})=>{
   const ground=H(...at(x,z)),observed=surveyHeights.get(id)??null
   // Šarišská's legacy shell records the metal chimney cap as roof
   // material too. Filter small fittings only on that shell, never on
   // clipped slopes of triangulated footprints.
   const faces=poses[id]?.faces?.filter(([m,,,ring])=>{
     if(!roofs.has(m))return false
     if(!sarisById.has(id))return true
     return Math.abs(ring.reduce((a,[x,y],i)=>{
       const [u,v]=ring[(i+1)%ring.length]
       return a+x*v-y*u
     },0))/2>1
   })??[]
   const height=faces.length?Math.max(...faces.map(f=>f[2]))-ground:null
   const h=assignments.get(id)
   return {id,template:h?.template??null,material:h?.parts?.material??null,
     shared:coveredBy??attachedTo??null,observed,height,
     delta:observed==null||height==null?null:height-observed}
 })
 fs.writeFileSync(out+'/heights.json',JSON.stringify(rows))
}
const lots=process.argv.includes('--village')?villageLots:centreLots
if(e.network)fs.writeFileSync(out+'/centre.json',JSON.stringify(lots.map(q=>({
 ...q,ring:e.accepted.find(b=>b.id===q.id)?.ring??q.ring,
 template:e.architecture.find(h=>h.id===q.id)?.template,
 access:e.network.access.filter(a=>a.id===q.id)
}))))
const posts=[],frontages=[]
for(let q of e.fences)if(q.plot===undefined&&q.d<.5&&q.w>.52){
 if(q.propertyBoundary)frontages.push(posts.length)
 posts.push([-1,1].map(i=>round(grid(q.x+i*Math.cos(q.a)*q.w*.5,q.z-i*Math.sin(q.a)*q.w*.5))))
}
// Parish walls used rectangular colliders at the time of the atlas review.
// Keep their newly fitted polygons separate from the surveyed house prisms.
const polygon=o=>o.ring.map(([x,z])=>round(grid(x,z)))
const walking=e.solids.filter(o=>o.ring&&o.landmark!=='margaret').map(polygon)
const parish=e.solids.filter(o=>o.landmark==='margaret').map(polygon)
fs.writeFileSync(out+'/frontages.json',JSON.stringify(frontages))
fs.writeFileSync(out+'/emitted.json',JSON.stringify({poses,decks,posts,walking,roads:e.layout.r,parish}))
console.log(Object.keys(poses).length,'emitted IDs',posts.length,'fence and rail runs',walking.length,'prisms')
