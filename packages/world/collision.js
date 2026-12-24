// Two queries over one immutable surface registry. Only the date-specific
// structures change. Indirect acceleration leaves survey triangle IDs alone.
import * as T from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {registry} from './valley.js'
import {layers} from './fabric.js'
import {obstructions} from './joinery.js'
import {rooms} from './passage.js'
import {shutters} from './fortress.js'
const V=T.Vector3,up=new V(0,1,0)
function boxes(list){
 const box=new T.BoxGeometry(),positions=[],m=new T.Matrix4(),p=new V(),rot=new T.Quaternion()
 for(const o of list){
  if(o.ring){
   const r=o.ring,idx=T.ShapeUtils.triangulateShape(r.map(p=>new T.Vector2(...p)),[])
   for(let j=0;j<r.length;j++){
    const [x,z]=r[j],[u,v]=r[(j+1)%r.length]
    positions.push(x,o.y,z,u,o.y,v,u,o.y2,v,x,o.y,z,u,o.y2,v,x,o.y2,z)
   }
   for(let tri of idx)for(let y of [o.y,o.y2])for(let j of y===o.y?tri:tri.slice().reverse())positions.push(r[j][0],y,r[j][1])
   continue
  }
  m.compose(new V(o.x,(o.y+o.y2)/2,o.z),rot.setFromAxisAngle(up,o.a),new V(o.w,o.y2-o.y,o.d))
  for(const i of box.index.array)positions.push(...p.fromBufferAttribute(box.attributes.position,i).applyMatrix4(m).toArray())
 }
 return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3))
}
const cache=new WeakMap()
function index(g){
 let b=cache.get(g)
 if(!b){b=new MeshBVH(g,{indirect:true,maxLeafSize:12,verbose:false});cache.set(g,b)}
 return b
}
const tree=(geometry,name)=>{if(!geometry.boundingBox)geometry.computeBoundingBox();return {geometry,name,bounds:geometry.boundingBox,bvh:index(geometry)}}
function groupMeshes(group,filter){
 const all=[]
 group.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.parent.isMesh||!filter(o))return
  o.updateWorldMatrix(true,false)
  const g=o.matrixWorld.equals(new T.Matrix4())?o.geometry:o.geometry.clone().applyMatrix4(o.matrixWorld)
  all.push(tree(g,o.name))
 })
 return all
}
export function buildWorld(terrain){
 let year,objects,structure,extra,scenery,solidDetails,leaves=[],leafAngle=-1
 const memo=new Map(),settled=new Map(),roofCache=new Map()
 const fixed=tree(layers.shared.children[0].geometry,'masonry')
 function setup(n,bare=false,cut=false,people=true){
  year=n
  if(!memo.has(n)){
   const walls=[fixed],decks=[],furniture=[],roofs=[],actors=[]
   if(n===1680){
    walls.push(tree(layers.lost.children[0].geometry,'historic masonry'),tree(boxes(obstructions.filter(o=>o.tag!=='object')),'partitions'))
    furniture.push(tree(boxes(obstructions.filter(o=>o.tag==='object')),'furnishings'))
    const figures=layers.actors.children.map(p=>{
     const cart=p.name==='Supply cart'
     return {x:p.position.x,z:p.position.z,a:p.rotation.y,y:p.position.y,y2:p.position.y+1.69,w:cart?2.6:.35,d:cart?1.5:.35}
    })
    actors.push(tree(boxes(figures),'people'))
    decks.push(...groupMeshes(layers.lost,o=>o!==layers.lost.children[0]&&!o.parent.name.includes('leaf')&&!o.parent.name.includes('bearing')&&!o.name.endsWith(' · lime')))
    roofs.push(...groupMeshes(layers.roofs,o=>!/detail|spike|finial|chimney/i.test(o.name)))
    // Paved floor coverings in the independent rooms and the yard.
    decks.push(...groupMeshes(layers.fittings,o=>o.name.endsWith(' · road')))
   }
   if(n===2026){
    walls.push(tree(layers.repair.children[0].geometry,'conservation'))
    decks.push(tree(layers.modern.children[0].geometry,'modern works'))
   }
   memo.set(n,{walls,decks,furniture,roofs,actors})
  }
  const data=memo.get(n)
  const registryYear=registry.get(n)
  if(registryYear&&!settled.has(n))settled.set(n,[tree(boxes(registryYear.solids),'village walls'),tree(boxes(registryYear.fences),'village rails')])
  if(registryYear&&!roofCache.has(n))roofCache.set(n,registryYear.roofs.map(o=>tree(o.geometry,o.name)))
  structure=data.walls.concat(settled.get(n)||[]);objects=bare?[]:[...data.furniture,...(people?data.actors:[])]
  extra=[...data.decks,...(cut?[]:data.roofs),...(roofCache.get(n)||[])]
  solidDetails=extra;scenery=[...structure,...extra]
 }
 // Camera and capsule math uses closest points on edges and faces.
 const seg=new T.Line3(),q=new T.Box3(),a=new V(),b=new V(),ray=new T.Ray(),hit=new V(),delta=new V(),search=new T.Box3()
 function near(t,from,to,radius,early=false){
  seg.start.copy(from);seg.end.copy(to)
  q.makeEmpty().expandByPoint(from).expandByPoint(to).expandByScalar(radius)
  if(!t.bounds.intersectsBox(q))return null
  const len=from.distanceTo(to)
  if(len>1e-8)ray.set(from,delta.subVectors(to,from).normalize())
  let best=radius,found=false
  const normal=new V()
  t.bvh.shapecast({
   intersectsBounds:box=>box.intersectsBox(q)&&(len<1||search.copy(box).expandByScalar(radius).containsPoint(from)||ray.intersectsBox(search)),
   intersectsTriangle:tri=>{
    if(len>1e-8&&ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit)&&hit.distanceToSquared(from)<=len*len){
     best=0;found=true;tri.getNormal(normal);return true
    }
    const dist=len<1e-8?tri.closestPointToPoint(from,a).distanceTo(b.copy(from)):tri.closestPointToSegment(seg,a,b)
    if(dist>=best)return false
    found=true;best=dist;normal.subVectors(b,a).normalize()
    return early
   }
  })
  return found?{distance:best,normal,name:t.name}:null
 }
 const lo=new V(),hi=new V()
 function contact(x,y,z,r=.28,h=1.78,early=false){
  lo.set(x,y+r,z);hi.set(x,y+h-r,z)
  let best=null
  for(const list of [structure,objects]){
   for(const t of list){
    const res=near(t,lo,hi,best?.distance??r,early)
    if(res){if(early)return res;best=res}
   }
  }
  // Walkable slats meet the feet. Test the upper body against beams,
  // railings, roofs and lintels, leaving a step allowance below the shins.
  lo.y+=.28
  for(const t of solidDetails){
   if(t.bounds.max.x<x-r||t.bounds.min.x>x+r||t.bounds.max.z<z-r||t.bounds.min.z>z+r)continue
   const res=near(t,lo,hi,best?.distance??r,early)
   if(res){if(early)return res;best=res}
  }
  return best
 }
 function movingSurfaces(){
  if(year!==1680)return []
  const val=shutters[0]?.pivot.rotation.x
  if(val!==leafAngle){
   leafAngle=val;leaves=shutters.flatMap(o=>groupMeshes(o.pivot,()=>true))
  }
  return leaves
 }
 // A year change can enclose a previously empty point in new masonry.
 // Test volume membership as well as distance to the nearest surface.
 function inside(p){
   const probe=new T.Ray(p,new V(.045293,1,.02357).normalize())
   for(const list of [structure,objects])for(const t of list){
    if(!t.bounds.containsPoint(p))continue
    if(t.bvh.raycast(probe,T.DoubleSide).length%2)return true
   }
   return false
 }
 let hill
 function touches(p,end,r,includeGround=true){
  for(const list of [scenery,objects,movingSurfaces()])for(const t of list){
   if(near(t,p,end,r,true))return t.name
  }
  if(includeGround&&terrain){
   hill??=tree(terrain.geometry,'ground')
   if(near(hill,p,end,r,true))return 'ground'
  }
  return ''
 }
 // Continuous sphere sweep. Bisect the *whole* prefix on contact, even
 // if both endpoints are in free space on opposite sides of a thin wall.
 function sweep(p,end,r){
  if(!touches(p,end,r))return end.clone()
  let low=0,high=1
  const e=new V(),len=p.distanceTo(end)
  for(let i=0;i<18&&(high-low)*len>.001;i++){
   const t=(low+high)*.5
   if(touches(p,e.lerpVectors(p,end,t),r))high=t;else low=t
  }
  return e.lerpVectors(p,end,Math.max(0,low-.002/Math.max(.001,len)))
 }
 setup(1680)
 function pick(ray,max=1200){
   if(terrain)hill??=tree(terrain.geometry,'ground')
   let hit=null
   for(let t of [...scenery,...objects,...movingSurfaces(),hill]){
    if(!t||!ray.intersectsBox(t.bounds))continue
    const result=t.bvh.raycastFirst(ray,T.DoubleSide,.05,max)
    if(result&&result.distance<max){max=result.distance;hit={distance:max,name:t.name}}
   }
   return hit
 }
 return {pick,setup,contact,sweep,touches,inside,get structure(){return structure},get objects(){return objects},get extra(){return extra},get year(){return year}}
}
