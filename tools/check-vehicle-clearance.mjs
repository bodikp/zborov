import {rig} from '../assets/vehicles/rig.js'
import {keys,scaleFor,types} from '../assets/vehicles/types.js'
import {course,duration} from '../assets/vehicles/course.js'
import {Matrix4,Line3,Vector3} from 'three'
import {MeshBVH} from 'three-mesh-bvh'
// Default to seven course poses. --clip checks each 30 Hz export frame.
// --doors instead varies Octavia doors or RO folding leaves at three poses.
// Use the outer 4% for untagged wheels to exclude spokes. Axles deliberately
// pass through hubs. These discrete tests do not bound contact between frames.
const otherWheels=new Set(['wagon','handcart','roadster','carriage','market','gig','timber'])
const point=new Vector3(),line=new Line3()
// Include the projecting rim and hub as well as the tyres for the Rome car.
const split=process.argv.includes('--split-five')
const doors=process.argv.includes('--doors')
const clip=process.argv.includes('--clip')
if(clip&&doors)throw Error('Choose --clip or --doors')
const selected=process.argv.slice(2).filter(arg=>!['--doors','--clip','--split-five'].includes(arg))
if(split){
 if(!selected.length)selected.push('golf')
 if(selected.some(key=>key!=='golf'))throw Error('--split-five requires golf')
}
const times=clip?Array.from({length:duration*30+1},(_,frame)=>frame/30):doors?[0,17.5,62.5]:[0,17.5,62.5,15,20,58,66]
const openings=doors?Array.from({length:21},(_,i)=>i/20):[0]
for(const key of selected.length?selected:doors?['octavia']:keys){
 const scale=types[key]?scaleFor(types[key]):{s1203:.68,wagon:.48,roadster:.36,handcart:.19}[key]??1
 const c=rig(key,course(scale),split?{wheels:'split-five'}:undefined),hits={}
 const untagged=otherWheels.has(key)
 const rubber=c.wheels.flatMap(w=>w.joint.children.filter(i=>untagged?i.isMesh:i.material?.name==='tyres'||(split&&i.material?.name==='split alloy')).map(m=>[m,w]))
 if(!rubber.length)throw Error(key+' has no wheel surfaces')
 const groups=key==='ro'?['Doors']:['Front doors','Rear doors']
 const fixed=c.body.children.filter(m=>m.isMesh&&m.visible&&
   (!doors||groups.some(group=>m.userData.joint?.startsWith(group+':'))))
 if(doors&&key==='ro'&&new Set(fixed.map(m=>m.userData.joint)).size!==8){
   throw Error('Expected eight folding leaves')
 }
 if(doors)for(const group of groups){
   if(!fixed.some(m=>m.userData.joint.startsWith(group+':')))throw Error(key+' missing '+group)
 }
 for(const m of fixed.concat(rubber.map(([m])=>m)))m.geometry.boundsTree=new MeshBVH(m.geometry,{verbose:false})
 let low=Infinity,high=-Infinity
 for(const i of times)for(const t of openings){
  const {steer}=c.drive(i)
  low=Math.min(low,steer)
  high=Math.max(high,steer)
  if(doors)for(const group of groups)c.kit.set(group,t)
  c.root.updateMatrixWorld(true)
  for(const [w,wh] of rubber)for(const part of fixed){
   const id=(wh.b?'F':'R')+' '+part.material.name+' '+(part.userData.joint??'body').split(':')[0]
   if(hits[id])continue
   const toBody=new Matrix4().copy(part.matrixWorld).invert().multiply(w.matrixWorld)
   w.geometry.boundsTree.bvhcast(part.geometry.boundsTree,toBody.clone().invert(),{intersectsTriangles:(a,b)=>{
    if(!a.intersectsTriangle(b,line,true))return false
    line.getCenter(point);point.add(w.position)
    const radius=Math.hypot(point.x,point.y)
    if(w.material.name==='split alloy'){
     // The 70 mm axle enters the 81 mm central boss. Ignore only that
     // steel attachment, keeping checks on the hub face and spokes.
     if(part.material.name==='steel'&&radius<.081&&Math.abs(point.z)<.06)return false
    }else if(radius<wh.r*(untagged?.96:.72)||Math.abs(point.z)>.5*wh.r)return false
    point.sub(w.position).applyMatrix4(toBody)
    hits[id]=[i,...(doors?[t]:[]),...point.toArray().map(n=>Math.round(n*1000))]
    return true
   }})
  }
 }
 if(clip)console.log(key,'steer range (degrees)',[low,high].map(a=>a*180/Math.PI))
 if(Object.keys(hits).length){
   console.error(key,'contact at [time (s), '+(doors?'opening, ':'')+'x, y, z (mm)]',hits)
   process.exitCode=1
 }else console.log(key,'clear at',times.length*openings.length,'samples')
}
