import assert from 'node:assert/strict'
import {scene,hill} from '../setup.mjs'
import {settlement,estates} from '../valley.js'
import {onCourt,paintCourts,villageLots,centreLots,centrePose,centreStreets} from '../propertyNetwork.js'
import {buildWorld} from '../collision.js'
import {player,support} from '../walker.js'
import {Triangle,Vector3} from 'three'
import {pavedHeight} from '../land.js'
import {at,grid} from '../atlas.js'
import canopy from '../../../places/sk/localities/zborov/geo/tree25.json' with {type:'json'}
import pavedRuns from '../../../places/sk/localities/zborov/geo/pavements25.json' with {type:'json'}
import cover from '../../../places/sk/localities/zborov/geo/yard25.json' with {type:'json'}

const world=buildWorld(hill),body=player(world)
const below=new Set(),inverted=new Set()
const stripes=new Set()
let quads=0
function recordPaving(id,...points){
 if(id.startsWith('crossing/'))stripes.add(id)
 const [a,b,c,d]=points.map(p=>new Vector3(...p))
 for(const tri of [new Triangle(a,b,c),new Triangle(a,c,d)]){
   if(tri.getNormal(new Vector3()).y<.85)inverted.add(id)
   for(const p of [tri.getMidpoint(new Vector3()),tri.a.clone().lerp(tri.b,.5),
     tri.b.clone().lerp(tri.c,.5),tri.c.clone().lerp(tri.a,.5)]){
     if(p.y<=pavedHeight(p.x,p.z))below.add(id)
   }
 }
 quads++
}
settlement(scene,{recordPaving},{clear(){},paint(){}}).select(2026)
console.log({below,inverted,quads})
assert.equal(stripes.size,7)
world.setup(2026)
const town=estates[2026],{access,borders}=town.network
assert.deepEqual(centreStreets.map(s=>centreLots.filter(q=>q.street===s).length),[24,53,36,14])
assert.deepEqual(centreLots.filter(({id})=>!access.some(q=>q.id===id)).map(q=>q.id).sort(),
 ['51103422','51103425','51103464','813095825'])
assert.equal(new Set(villageLots.map(q=>q.id)).size,693)
const unlinked=villageLots.filter(q=>!access.some(e=>e.id===q.id))
// Four landmark sites, the individually built cottage and an attached wing.
assert.deepEqual(unlinked.map(q=>q.id).sort(),
 ['50952056','50952090','51103422','51103425','51103464','813095825'])
console.log('Cameras',villageLots.length,'approached buildings',new Set(access.map(e=>e.id)).size)
// Every restored root must retain its observed coordinates and height.
const observations=new Set(canopy.map(q=>q.join()))
const activeRoots=new Set(town.groves.map(q=>q.join()))
assert(town.recovered.length>2000)
for(const root of town.recovered){
 assert(observations.delete(root.join())&&activeRoots.has(root.join()))
 assert(!town.network.blocked(root,1))
}
const yard=town.network.planted.filter(b=>b.basis==='yard25')
for(const {id,x,z} of yard)assert(cover[id]?.some(([u,v])=>u===x&&v===z),id)
const sites=new Set(yard.map(b=>b.id))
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
for(const e of access){
 if(e.drive)assert(e.width>=2.4&&e.w>=e.width,e.id)
 assert(e.line?.length>=2&&e.w>.8,e.id)
 traverse([e.centre,...e.line.slice().reverse()],e.id,e.door)
}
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
assert(surfaced.some(e=>e.id==='51103325'))
console.log('Forecourt cells',area,'continuous paved approaches',surfaced.length,'trees',town.groves.length)
const {footways}=town.network
const metres=footways.reduce((sum,f)=>sum+f.length,0)
assert.deepEqual(new Set(footways.map(f=>f.way)),new Set(pavedRuns.map(f=>f.way)))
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
assert.equal(new Set(access.map(e=>e.id)).size,709)
console.log({steps,failures,joins,links:access.length,drives:access.filter(q=>q.drive).length,borders:borders.length})
assert.equal(failures,0)
assert(quads>0&&!below.size&&!inverted.size)
