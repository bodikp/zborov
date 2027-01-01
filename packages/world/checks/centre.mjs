import ground from '../../../places/sk/localities/zborov/worlds/2026/ground.json' with {type:'json'}
import walls from '../../../places/sk/localities/zborov/geo/buildings.json' with {type:'json'}
import {fronts} from '../geo/fronts.js'
import assert from 'node:assert/strict'
import {scene,hill} from '../setup.mjs'
import {settlement,estates} from '../valley.js'
import {onCourt,paintCourts,villageLots,centreLots,centrePose,centreStreets} from '../propertyNetwork.js'
import {buildWorld} from '../collision.js'
import {player,support} from '../walker.js'
import {Triangle,Vector3} from 'three'
import {pavedHeight,surveySurface,surveyIntrusion} from '../land.js'
import {at,grid} from '../atlas.js'
import canopy from '../../../places/sk/localities/zborov/geo/tree25.json' with {type:'json'}
import markers from '../../../places/sk/localities/zborov/geo/drives25.json' with {type:'json'}
import pavedRuns from '../../../places/sk/localities/zborov/geo/pavements25.json' with {type:'json'}
import cover from '../../../places/sk/localities/zborov/geo/yard25.json' with {type:'json'}

const world=buildWorld(hill),body=player(world)
const below=new Set(),inverted=new Set(),graded=new Set()
const stripes=new Set()
// Compare the emitted meshes and the original union at 10 cm intervals.
// The surface at a drive/path crossing should have one owner.
const emitted=new Map(),cells=new Map()
function sample(grid,id,P,Q,R){
 if(id.includes('/')&&!id.endsWith('/parking'))return
 const [x,,z]=P,[u,,v]=Q,[a,,b]=R
 const cross=(u-x)*(b-z)-(a-x)*(v-z)
 if(Math.abs(cross)<1e-12)return
 for(let i=Math.ceil(Math.min(x,u,a)*10);i<=Math.max(x,u,a)*10;i++){
  for(let j=Math.ceil(Math.min(z,v,b)*10);j<=Math.max(z,v,b)*10;j++){
   const s=((i/10-x)*(b-z)-(j/10-z)*(a-x))/cross
   const t=((u-x)*(j/10-z)-(v-z)*(i/10-x))/cross
   if(s>0&&t>0&&s+t<1){
     const key=i*100000+j
     grid.set(key,(grid.get(key)||0)+1)
   }
  }
 }
}

// Index approach triangles by metre so a shared drive can supply the
// surface under a neighbouring stair after overlapping paving is trimmed.
const surfaces=new Map()
function tile(x,z){return Math.floor(x)*100000+Math.floor(z)}
function supportAt(x,z){
 let y=-Infinity
 for(const {a,b,c} of surfaces.get(tile(x,z))??[]){
   const det=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)
   if(Math.abs(det)<1e-10)continue
   const s=((x-a.x)*(c.z-a.z)-(z-a.z)*(c.x-a.x))/det
   const t=((z-a.z)*(b.x-a.x)-(x-a.x)*(b.z-a.z))/det
   if(s>=-1e-7&&t>=-1e-7&&s+t<=1.0000001)y=Math.max(y,a.y+s*(b.y-a.y)+t*(c.y-a.y))
 }
 return y
}
let quads=0,edges=0,highest=0
function recordPaving(id,...points){
 if(id.startsWith('edge/')){
   const [a,b,c,d]=points
   for(const [top,foot] of [[a,d],[b,c]]){
     assert(top[0]===foot[0]&&top[2]===foot[2]&&top[1]>foot[1],id)
     highest=Math.max(highest,top[1]-surveySurface(top[0],top[2]))
   }
   for(let i=0;i<=4;i++){
     const [x,y,z]=c.map((v,k)=>v+(d[k]-v)*i/4)
     assert(y<surveySurface(x,z),id+' exposed paving base')
   }
   edges++
   return
 }
 if(id.startsWith('crossing/'))stripes.add(id)
 sample(emitted,id,points[0],points[1],points[2]);sample(emitted,id,points[0],points[2],points[3])
 const [a,b,c,d]=points.map(p=>new Vector3(...p))
 const faces=[new Triangle(a,b,c)]
 if(points[2]!==points[3])faces.push(new Triangle(a,c,d))
 for(const tri of faces){
   if(!id.startsWith('crossing/')){
     for(let x=Math.floor(Math.min(a.x,b.x,c.x,d.x));x<=Math.max(a.x,b.x,c.x,d.x);x++)
       for(let z=Math.floor(Math.min(a.z,b.z,c.z,d.z));z<=Math.max(a.z,b.z,c.z,d.z);z++){
         const key=tile(x,z)
         if(!surfaces.has(key))surfaces.set(key,[])
         surfaces.get(key).push(tri)
       }
   }
   if(tri.getNormal(new Vector3()).y<.85)inverted.add(id)
   const vertices=[tri.a,tri.b,tri.c]
   if(surveyIntrusion(...vertices.map(p=>p.toArray()))>1e-6)below.add(id)
   for(const p of [...vertices,tri.getMidpoint(new Vector3()),tri.a.clone().lerp(tri.b,.5),
     tri.b.clone().lerp(tri.c,.5),tri.c.clone().lerp(tri.a,.5)]){
     // The painted road follows the mesh. Only the approach aprons can
     // grade below the separate height sample used to place a threshold.
     if(p.y<=surveySurface(p.x,p.z))below.add(id)
     if(p.y<=pavedHeight(p.x,p.z))graded.add(id)
   }
 }
 quads++
}
settlement(scene,{recordPaving},{clear(){},paint(){}}).select(2026)
console.log({below,inverted,quads,edges,highest})
assert(edges>0)
assert.equal(stripes.size,7)
world.setup(2026)
const town=estates[2026],{access,borders}=town.network
// Open pads have no doorway. Apply the same surface, apron and route
// checks while retaining the exact original threshold and marker checks.
const approaches=[...access,...town.network.pads]
for(const id of graded)assert(approaches.some(e=>e.id===id&&e.apron),id+' graded outside a road approach')
const offsets=[],errors=[]
for(const e of access){
 assert(Number.isInteger(e.steps)&&e.steps>=0&&(!e.drive||!e.steps),e.id)
 const rise=e.sill-e.ground
 assert(rise>=.085*e.steps-1e-6&&rise<=.175*e.steps+1e-6,e.id)
 const pt=at(...e.toe)
 // Test the uppermost pavement at overlaps. Only a continuous
 // forecourt may use the terrain itself as its finished surface.
 const surface=supportAt(...pt)
 if(e.forecourt)assert(onCourt(e.toe),e.id)
 else assert(Number.isFinite(surface),e.id+' missing paving at threshold')
 const gap=Math.abs(Math.max(surface,surveySurface(...pt))-e.ground)
 assert(gap<.05,e.id+' height difference at threshold '+gap)
 if(!e.forecourt){
   const error=Math.abs(support(pt[0],pt[1],e.ground,2026)-surface)
   assert(error<.002,e.id+' walking height differs from paving by '+error)
   errors.push(error)
 }
 offsets.push(gap)
}
console.log('Walking support',errors.length,Math.max(...errors))
console.log('Paved thresholds',offsets.length,'max difference',Math.max(...offsets))
assert.equal(offsets.length,765)
// A numbered footprint is not evidence of a separate street door.
// Check the recorded opening centre and outward face against the actual ring.
for(const [id,f] of Object.entries(fronts)){
 const [ring]=walls[id]
 const a=ring[f.edge],b=ring[(f.edge+1)%ring.length]
 const doors=access.filter(e=>e.id===id)
 assert.equal(doors.length,f.entry==null?0:1,id)
 if(!doors.length)continue
 const [door]=doors
 assert((door.forecourt||door.sidewalk)&&!door.drive,id)
 const along=door.door.map((x,i)=>x-a[i]-door.normal[i]*.08)
 assert(Math.hypot(...along.map((x,i)=>x-(b[i]-a[i])*f.entry))<.001,id)
}
// Measure the top visible surface, even where another drive owns the
// shared paving. Include the corners on skewed and tapered approaches.
const lips=[]
for(const {id,apron} of approaches)if(apron){
 const profile=Array.from({length:21},(_,i)=>{
   const [x,z]=at(...apron[0].map((v,j)=>v+(apron[1][j]-v)*i/20))
   const lip=supportAt(x,z)-surveySurface(x,z)
   assert(Number.isFinite(lip)&&lip>0,id+' missing apron contact')
   return lip
 })
 const lip=Math.max(...profile)
 if(lip>.05)console.log('Raised road edge',id,lip)
 lips.push(lip)
}
lips.sort((a,b)=>a-b)
console.log('Road connections',lips.length,'p95',lips[Math.floor(.95*lips.length)],
  'over 5 cm',lips.filter(v=>v>.05).length,'highest',lips.at(-1))
// New kerbs transfer some of the original 678 road mouths to a raised
// sidewalk. Keep checking all 752 contacts outside continuous forecourts.
const direct=access.filter(e=>e.apron).length
const pedestrian=access.filter(e=>e.sidewalk&&!e.forecourt).length
assert.equal(direct+pedestrian,752)
assert.equal(lips.length,direct+town.network.pads.filter(e=>e.apron).length)
for(const e of access)assert(e.forecourt||!!e.apron!==!!e.sidewalk,e.id)
assert(lips[Math.floor(.95*lips.length)]<.02)
assert(lips.at(-1)<.07,'raised edge above road')
surfaces.clear()
for(const {id,paving} of approaches)if(paving){
 for(let i=1;i<paving.length;i++){
   const [a,b,c,d]=[...paving[i-1],...paving[i].slice().reverse()].map(p=>{
     const [x,z]=at(...p)
     return [x,0,z]
   })
   sample(cells,id,a,b,c);sample(cells,id,a,c,d)
 }
}
assert.equal(emitted.size,cells.size)
let overlaps=0
for(const [key,count] of cells){
 if(count>1)overlaps++
 assert.equal(emitted.get(key),1,'missing or duplicate paving at grid key '+key)
}
console.log('Ground coverage',cells.size,'overlap samples resolved',overlaps)
cells.clear()
emitted.clear()
assert.deepEqual(centreStreets.map(s=>centreLots.filter(q=>q.street===s).length),[24,53,36,14])
assert.deepEqual(centreLots.filter(({id})=>!access.some(q=>q.id===id)).map(q=>q.id).sort(),
 ['51103325','51103327','51103341','51103355','51103422','51103425','51103464','813095825'])
assert.equal(new Set(villageLots.map(q=>q.id)).size,693)
const unlinked=villageLots.filter(q=>!access.some(e=>e.id===q.id))
// Four landmark sites, the individually built cottage, an attached wing and four window-only fronts.
assert.deepEqual(unlinked.map(q=>q.id).sort(),
 ['50952056','50952090','51103325','51103327','51103341','51103355','51103422','51103425','51103464','813095825'])
console.log('Cameras',villageLots.length,'approached buildings',new Set(access.map(e=>e.id)).size)
// Every restored root must retain its observed coordinates and height.
const observations=new Set(canopy.map(q=>q.join()))
const activeRoots=new Set(town.groves.map(q=>q.join()))
// BEL-01. Inspect the assembled public planting, including its exclusion
// zones on the tilted survey grid. A high crown is not itself a trunk fix.
const entrance=ground.belfry
const coverAt=town.network.groundCover(()=>false,town.groves,[],entrance)
for(const [u,v,h] of entrance.trees){
 assert(activeRoots.has([u,v,h].join()))
 assert(!coverAt(...at(u,v)).cover)
}
for(const shrub of entrance.shrubs)assert(town.network.beds3D.some(b=>b.id===shrub.id))
for(const point of [[507,-67],[516,-67]])assert.equal(coverAt(...at(...point)).cover,'lawn')
for(const point of [[515.44,-70.15],[512.076,-72.08]])assert(!coverAt(...at(...point)).cover)
assert(town.recovered.length>2000)
for(const root of town.recovered){
 assert(observations.delete(root.join())&&activeRoots.has(root.join()))
 assert(!town.network.blocked(root,1))
}
const yard=town.network.planted.filter(b=>b.basis==='yard25')
const inferred=town.network.planted.filter(b=>b.basis==='inferred-border')
assert(inferred.length>0)
for(const {id} of inferred)assert(cover[id]?.length,id+' lacks survey support for planting')
console.log('Inferred borders',inferred.length,'sites',new Set(inferred.map(b=>b.id)).size)
const gates=access.filter(e=>e.sharedGate)
assert(gates.some(e=>e.id==='51103520'&&e.sharedGate==='51103496'),'missing shared opening at Úzka')
console.log('Splayed junctions',gates.length)
for(const {id,x,z} of yard)assert(cover[id]?.some(([u,v])=>u===x&&v===z),id)
const sites=new Set(yard.map(b=>b.id))
const forms=Object.groupBy(yard,b=>b.form)
console.log('Survey planting',Object.fromEntries(Object.entries(forms).map(([key,list])=>[key,list.length])))
assert.equal(new Set(yard.map(b=>[b.x,b.z].join())).size,yard.length)
for(const rows of Object.values(Object.groupBy(yard,b=>b.id))){
 assert(rows.length<=2&&rows.filter(b=>b.form==='kitchen').length<=1)
}
if(process.env.PLANTING_SURVEY){
 const {writeFileSync}=await import('node:fs')
 writeFileSync(process.env.PLANTING_SURVEY,JSON.stringify({yard,trees:town.groves}))
}
assert(sites.size>550&&yard.length<=sites.size*2)
console.log('Restored crowns',town.recovered.length,'yard runs',yard.length,'buildings',sites.size)
let steps=0,failures=0
for(const {id} of villageLots){
 for(const above of [true,false]){
   const {eye,target}=centrePose(town,id,above)
   assert([...eye,...target].every(Number.isFinite))
   const [x,,z]=eye
   if(!above&&!body.place(x,support(x,z,0,2026),z,0)){
     console.log('blocked camera',id,grid(x,z));failures++
   }
 }
}
// Sample across the actual last cut in survey coordinates, independently
// of the route test. The closest road segment can change at a junction.
let mouths=0
for(const e of approaches){
 if(!e.sidewalk&&!e.forecourt){
   mouths++
   const [[x,z],[u,v]]=e.apron
   const segments=[]
   for(const [width,line,widths] of town.layout.r)for(let i=1;i<line.length;i++){
     const [a,b]=line[i-1],[c,d]=line[i],r=(widths?.[i-1]??width)/2
     if(r<.85||Math.abs(a-x)>Math.abs(c-a)+r+6||Math.abs(b-z)>Math.abs(d-b)+r+6)continue
     segments.push([a,b,c-a,d-b,r])
   }
   for(let j=0;j<=100;j++){
     const p=x+(u-x)*j/100,q=z+(v-z)*j/100
     assert(segments.some(([a,b,dx,dz,r])=>{
       const t=Math.max(0,Math.min(1,((p-a)*dx+(q-b)*dz)/(dx*dx+dz*dz||1)))
       return Math.hypot(p-a-t*dx,q-b-t*dz)<=r-.05
     }),e.id+' unsupported paving edge')
   }
 }
 if(e.drive)assert(e.roadWidth>=2.4&&e.width>=2.4&&e.w>=e.width,e.id)
 assert(e.line?.length>=2&&e.w>.8,e.id)
 traverse([e.centre,...e.line.slice().reverse()],e.id,e.door)
}
// Markers describe the throat of the drive, sometimes several metres
// before the modeled road edge. Check distance to the last approach span.
for(const [id,[x,z]] of Object.entries(markers)){
 const [[a,b],[u,v]]=access.find(e=>e.drive&&e.id===id).line.slice(-2)
 const dx=u-a,dz=v-b
 const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
 assert(Math.hypot(x-a-t*dx,z-b-t*dz)<1,id+' missed driveway')
}
console.log('Full-width road joins',mouths)
assert(mouths>650)
assert.equal(mouths,lips.length)
function traverse(line,id,door){
 let last
 route:for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[u,v]=line[i],count=Math.ceil(Math.hypot(a-u,b-v)/.12)
   for(let j=0;j<=count;j++){
     const [x,z]=at(a+(u-a)*j/count,b+(v-b)*j/count)
     if(door&&Math.hypot(...grid(x,z).map((p,k)=>p-door[k]))<.53)break route
     if(last)body.move(x-body.pos.x,z-body.pos.z)
     else body.place(x,support(x,z,0,2026),z,0)
     if(Math.hypot(x-body.pos.x,z-body.pos.z)>.025){
       console.log('blocked',id,i,j,grid(x,z),world.contact(x,support(x,z,0,2026),z,.35)?.name)
       failures++;break route
     }
     last=true;steps++
   }
 }
}
// Check rendered ground coverage against the occupancy query and verify
// that inferred garden boundaries never bisect a paved yard.
let area=0
paintCourts({save(){},restore(){},fillRect(x,z,w,h){
 assert(w>0&&h===1&&!onCourt([x-.5,z+.5])&&!onCourt([x+w+.5,z+.5]))
 for(let i=0;i<w;i++)assert(onCourt([x+i+.5,z+.5]))
 area+=w
}})
assert(onCourt([253,131])&&!onCourt([218,115]))
for(const {a,b} of borders)for(let i=0;i<=10;i++){
 assert(!onCourt(a.map((v,k)=>v+(b[k]-v)*i/10)))
}
const surfaced=access.filter(e=>e.forecourt)
assert(surfaced.some(e=>e.id==='51103326'))
console.log('Forecourt cells',area,'continuous paved approaches',surfaced.length,'trees',town.groves.length)
const {footways}=town.network
const metres=footways.reduce((sum,f)=>sum+f.length,0)
assert.deepEqual(new Set(footways.filter(f=>!f.inferred).map(f=>f.way)),new Set(pavedRuns.map(f=>f.way)))
const extraWalks=footways.filter(f=>f.inferred)
console.log('Additional inferred sidewalk runs',extraWalks.length,extraWalks.reduce((sum,f)=>sum+f.length,0))
assert(extraWalks.length>0)
const before=steps
for(const {way,length,run} of footways){
 assert(length>=6&&run.length>1,way)
 for(let i=1;i<run.length;i++)assert.deepEqual(run[i-1].b,run[i].a,way)
 const line=[run[0].a,...run.map(q=>q.b)]
 traverse(line,way)
 traverse(line.reverse(),way)
}
console.log('Footways',footways.length,metres,'steps both ways',steps-before)
const joins=access.filter(e=>e.sidewalk).length
assert(joins>0&&access.some(e=>e.id==='50952442'&&e.sidewalk))
assert.equal(new Set(access.map(e=>e.id)).size,704)
console.log({steps,failures,joins,links:access.length,drives:access.filter(q=>q.drive).length,borders:borders.length})
assert.equal(failures,0)
assert(quads>0&&!below.size&&!inverted.size)
