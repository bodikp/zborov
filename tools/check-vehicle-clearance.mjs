import {rig} from '../assets/vehicles/rig.js'
import {keys,scaleFor,types} from '../assets/vehicles/types.js'
import {course} from '../assets/vehicles/course.js'
import {Matrix4,Line3,Vector3} from 'three'
import {MeshBVH} from 'three-mesh-bvh'
// Compare outer wheel bands with fixed body meshes at seven poses.
// Use the outer 4% for untagged wheels to exclude spokes. Axles deliberately
// pass through hubs. Opening panels and the full steering arc are out of scope.
const otherWheels=new Set(['wagon','handcart','roadster','carriage','market','gig','timber'])
const point=new Vector3(),line=new Line3()
for(const key of process.argv.length>2?process.argv.slice(2):keys){
 const scale=types[key]?scaleFor(types[key]):{s1203:.68,wagon:.48,roadster:.36,handcart:.19}[key]??1
 const c=rig(key,course(scale)),hits={}
 const untagged=otherWheels.has(key)
 const rubber=c.wheels.flatMap(w=>w.joint.children.filter(i=>untagged?i.isMesh:i.material?.name==='tyres').map(m=>[m,w]))
 if(!rubber.length)throw Error(key+' has no wheel surfaces')
 const fixed=c.body.children.filter(m=>m.isMesh&&m.visible)
 for(const m of fixed.concat(rubber.map(([m])=>m)))m.geometry.boundsTree=new MeshBVH(m.geometry,{verbose:false})
 for(const i of [0,17.5,62.5,15,20,58,66]){
  c.drive(i);c.root.updateMatrixWorld(true)
  for(const [w,wh] of rubber)for(const part of fixed){
   const id=(wh.b?'F':'R')+' '+part.material.name+' '+(part.userData.joint??'body').split(':')[0]
   if(hits[id])continue
   const toBody=new Matrix4().copy(part.matrixWorld).invert().multiply(w.matrixWorld)
   w.geometry.boundsTree.bvhcast(part.geometry.boundsTree,toBody.clone().invert(),{intersectsTriangles:(a,b)=>{
    if(!a.intersectsTriangle(b,line,true))return false
    line.getCenter(point);point.add(w.position)
    if(Math.hypot(point.x,point.y)<wh.r*(untagged?.96:.72)||Math.abs(point.z)>.5*wh.r)return false
    point.sub(w.position).applyMatrix4(toBody)
    hits[id]=[i,...point.toArray().map(n=>Math.round(n*1000))]
    return true
   }})
  }
 }
 if(Object.keys(hits).length){
   console.error(key,'contact at [time (s), x, y, z (mm)]',hits)
   process.exitCode=1
 }else console.log(key,'clear at seven samples')
}
