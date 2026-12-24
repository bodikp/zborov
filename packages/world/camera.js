import * as T from 'three'
import {support,eye} from './walker.js'
import {H} from './land.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
export const walkSpeed=3.6,runSpeed=7.8
// A single physical lens in both modes. There is no second orbit pivot to get
// stuck on the far side of the wall. View presets set the lens. All manual travel is physical.
export function cameraRig(world,cam,body){
 const pos=cam.position,look=new T.Euler(0,0,0,'YXZ')
 const radius=()=>Math.max(.136,cam.near*Math.hypot(1,Math.tan(50*Math.PI/180)*Math.hypot(cam.aspect,1))+.009)
 const sync=()=>look.setFromQuaternion(cam.quaternion,'YXZ')
 const clear=p=>p.y>=H(p.x,p.z)+.045&&!world.touches(p,p,radius())&&!world.inside(p)
 const reset=()=>{
  sync()
  if(clear(pos))return 0
  const away=new V(0,0,1).applyQuaternion(cam.quaternion)
  const directions=[away,new V(0,1,0),away.clone().negate(),new V(0,-1,0)]
  for(let i=0;i<12;i++)directions.push(new V(Math.cos(i*Math.PI/6),0,Math.sin(i*Math.PI/6)))
  const candidate=new V()
  for(let d=.05;d<6;d+=d<.8?.065:.175){
   for(const dir of directions){
    candidate.copy(pos).addScaledVector(dir,d)
    if(clear(candidate)){pos.copy(candidate);return d}
   }
  }
  return -1
 }
 function turn(x,y){
  const sensitivity=.0044*clamp(cam.fov/65,.3,1.25)
  look.y-=x*sensitivity
  look.x=clamp(look.x-y*sensitivity,-1.566,1.566)
  look.z=0;cam.quaternion.setFromEuler(look)
 }
 // Preserve any clear components of a blocked gesture, notably vertical
 // motion when pushing into the side of a tower. Sweep every component.
 function slide(delta){
  const goal=pos.clone().add(delta)
  if(Math.hypot(goal.x,goal.z)>2780||goal.y>560)return false
  const before=pos.clone()
  const r=radius()
  if(world.touches(pos,pos,r)&&reset()===-1)return false
  const stop=world.sweep(pos,goal,r)
  pos.copy(stop)
  if(!stop.equals(goal)){
    const axes=['y','x','z'].sort((a,b)=>Math.abs(goal[b]-stop[b])-Math.abs(goal[a]-stop[a]))
    for(const key of axes){
     if(Math.abs(goal[key]-pos[key])<.0001)continue
     const p=pos.clone();p[key]=goal[key]
     pos.copy(world.sweep(pos,p,r))
    }
  }
  // Near a projecting sill, a vertical sweep can hit the lip even with a
  // clear shaft a few cm to one side. Ease out locally while holding rise
  // or descend. Both legs and the final chord must still clear the lens.
  if(Math.abs(delta.y)>.001&&Math.hypot(delta.x,delta.z)<.001&&Math.abs(pos.y-goal.y)>.001){
    const sign=Math.sign(delta.y)
    let best=null
    for(let ring of [.065,.16,.28,.46,.62]){
     for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      const lateral=new V(Math.cos(a),0,Math.sin(a)).multiplyScalar(ring)
      const side=before.clone().add(lateral),up=side.clone()
      up.y+=sign*.68
      if(world.touches(before,side,r)||world.touches(side,up,r))continue
      const v=lateral.clone().setLength(Math.min(ring,Math.abs(delta.y)*.85))
      const budget=Math.sqrt(Math.max(0,delta.y**2-v.lengthSq()))
      for(const fraction of [1,.6,.25,0]){
       const q=before.clone().add(v);q.y+=sign*budget*fraction
       if(!world.touches(before,q,r)){
        if(!best||fraction>best.f)best={q,f:fraction}
        break
       }
      }
      if(best?.f===1)break
     }
     if(best)break
    }
    if(best)pos.copy(best.q)
  }
  // Axis slides can bend around a corner. The chord between displayed
  // frames must also stay clear, including on very slow phones.
  if(world.touches(before,pos,r)){
   pos.copy(stop)
   if(world.touches(before,pos,r))pos.copy(before)
  }
  return before.distanceToSquared(pos)>1e-10
 }
 function pan(dx,dy,pixels){
  const scale=2*clamp(pos.y-H(pos.x,pos.z),3,100)*Math.tan(cam.fov*Math.PI/360)/Math.max(1,pixels)
  return slide(new V(-dx,dy,0).applyQuaternion(cam.quaternion).multiplyScalar(scale))
 }
 function flight(x,z,y,fast,dt){
  const lift=clamp((pos.y-H(pos.x,pos.z)-4)*.21,0,24)
  const speed=(4.8+lift)*(fast?2.25:1)
  const v=new V(x,0,z).applyQuaternion(cam.quaternion)
  v.y+=y;v.clampLength(0,1)
  return slide(v.multiplyScalar(speed*dt))
 }
 // Try the exact floor under this eye first. Elevated galleries can cover
 // terrain or a lower floor. Never drop through a ceiling to get there.
 function land(maxDrop=12,search=.82){
  const start=pos.clone(),feet=pos.y-eye
  const test=(x,z)=>{
   if(Math.hypot(x,z)>2790)return false
   const levels=new Set()
   const low=Math.min(feet,Math.max(H(x,z)-.7,feet-maxDrop))
   for(let h=feet;h>=low-.001;h-=.24){
    const y=support(x,z,h,world.year)
    if(y!==null&&y<=feet+(maxDrop<.4?maxDrop:1.53)&&y>=feet-maxDrop)levels.add(y)
   }
   for(const y of [...levels].sort((a,b)=>Math.abs(feet-a)-Math.abs(feet-b))){
    const p=new V(x,y+eye,z)
    if(world.touches(start,p,radius())||world.inside(p)||!body.place(x,y,z,0))continue
    body.putCamera(cam);return true
   }
   return false
  }
  if(pos.z<-730&&maxDrop>=1){
    const h=support(pos.x,pos.z,pos.y,world.year)
    if(h!=null&&pos.y>h+eye+maxDrop)return false
   }
   if(test(pos.x,pos.z))return true
  for(let d=.12;d<=search;d+=.12)for(let j=0;j<12;j++){
   if(test(start.x+d*Math.cos(j*Math.PI/6),start.z+d*Math.sin(j*Math.PI/6)))return true
  }
  return false
 }
 return {look,sync,turn,pan,flight,slide,reset,land,radius,clear}
}
