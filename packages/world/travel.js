import * as T from 'three'
import {at} from './atlas.js'
import {H} from './land.js'
import {guide} from './roads.js'
import {lane} from './sariska.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
const routes=[guide,lane].map(line=>line.map(([u,v])=>{let [x,z]=at(u,v);return new V(x,0,z)}))
function nearest(p,path){
 let pick={dist:Infinity}
 for(let i=1;i<path.length;i++){
  const d=path[i].clone().sub(path[i-1]),u=clamp(p.clone().sub(path[i-1]).dot(d)/d.lengthSq(),0,1)
  const q=d.multiplyScalar(u).add(path[i-1]),dist=p.distanceTo(q)
  if(dist<pick.dist)pick={dist,where:i-1+u,q}
 }
 return pick
}
// A long tap along either street uses its turns. In open yards and rooms
// the walker simply approaches along the visible ray, stopping on contact.
export function course(a,b,year){
 let line=[]
 if(year===2026&&a.z< -700&&a.distanceTo(b)>18){
   for(const row of routes){
     const s=nearest(a,row),t=nearest(b,row)
     if(s.dist>4.9||t.dist>6.3)continue
     const lo=Math.min(s.where,t.where),hi=Math.max(s.where,t.where)
     line=row.filter((q,i)=>i>lo&&i<hi)
     if(s.where>t.where)line.reverse()
     line=[s.q,...line,t.q];break
   }
 }
 return [...line,b]
}
export function pointerRay(cam,el,x,y){
 let rect=el.getBoundingClientRect()
 cam.updateMatrixWorld()
 const to=new V(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height,.5).unproject(cam)
 return new T.Ray(cam.position.clone(),to.sub(cam.position).normalize())
}
export function travel(cam,el,world,rig,body,readWalk,marker,message){
 let trip=null,depth=0
 const stop=()=>{trip=null;marker.hidden=true}
 function point(x,y){
  const ray=pointerRay(cam,el,x,y)
  const hit=world.pick(ray,1150)
  return {ray,hit}
 }
 function pinchStart(x,y){
   const {hit}=point(x,y)
   depth=clamp(hit?.distance??Math.abs(cam.position.y-H(cam.position.x,cam.position.z))+7,1.3,295)
 }
 function dolly(x,y,factor){
   let dist=clamp(depth*(1-1/clamp(factor,.65,1.6)),-67,67)
   if(!Number.isFinite(dist)||Math.abs(dist)<1e-5)return
   const v=pointerRay(cam,el,x,y).direction,from=cam.position.clone()
   if(readWalk()){
    v.y=0;v.normalize().multiplyScalar(clamp(dist,-1.9,1.9))
    body.move(v.x,v.z);body.putCamera(cam)
   }else{
    const goal=from.clone().addScaledVector(v,dist)
    if(Math.hypot(goal.x,goal.z)>2779||goal.y>559)return
    cam.position.copy(world.sweep(from,goal,rig.radius()))
   }
   depth=clamp(depth-Math.sign(dist)*from.distanceTo(cam.position),.85,340)
 }
 function start(x,y){
   stop()
   const {ray,hit}=point(x,y),walk=readWalk()
   if(!hit){message('Aim at a path or building.');return}
   const distance=hit.distance,look=ray.at(distance,new V()),pos=cam.position.clone()
   const margin=hit.name==='ground'?(walk?.1:Math.min(18,Math.max(2.4,distance*.057))):walk?1.08:Math.min(11,Math.max(1.65,distance*.07))
   let path
   if(walk){
     const a=pos.clone().setY(0),b=look.clone().setY(0),len=b.distanceTo(a)
     if(len<margin+.05)return
     b.lerp(a,margin/len)
     path=course(a,b,world.year)
   }else{
     if(distance<margin+.08)return
     let end=ray.at(distance-margin,new V())
     if(Math.hypot(end.x,end.z)>2779||end.y>559){message('Choose a closer spot.');return}
     end=world.sweep(pos,end,rig.radius())
     if(end.distanceTo(pos)<.08){message('The path is blocked.');return}
     path=[end]
   }
   trip={look,path,walk,from:pos,distance,seconds:0}
   updateMarker()
 }
 function updateMarker(){
   cam.updateMatrixWorld()
   const p=trip.look.clone().project(cam)
   marker.hidden=p.z>1||p.z<0||Math.abs(p.x)>1||Math.abs(p.y)>1
   marker.style.left=(p.x+1)*50+'%';marker.style.top=(1-p.y)*50+'%'
 }
 function step(dt){
   if(!trip)return false
   const r=trip
   r.seconds+=dt
   if(r.walk){
    let d=dt*clamp(r.distance*.28,3.85,9.6)
    while(d>.000001&&r.path.length){
     const t=r.path[0],delta=t.clone().sub(body.pos).setY(0),len=delta.length()
     if(len<.027){r.path.shift();continue}
     const h=Math.min(.095,d,len)
     delta.multiplyScalar(h/len)
     const p=body.pos.clone()
     body.move(delta.x,delta.z);body.putCamera(cam)
     if((body.pos.x-p.x)*delta.x+(body.pos.z-p.z)*delta.z<h*h*.5){
       stop();message('Stopped at an obstacle.');return true
     }
     d-=h
    }
   }else{
    const u=Math.min(1,r.seconds/(.53+.177*Math.sqrt(r.distance)))
    cam.position.lerpVectors(r.from,r.path[0],u*u*(3-2*u))
    if(u>=1)r.path.shift()
   }
   const target=r.look.clone()
   if(r.walk)target.y=cam.position.y+clamp((target.y-cam.position.y)*.19,-.16,.5)
   const q=cam.quaternion.clone()
   cam.lookAt(target);cam.quaternion.slerp(q,Math.exp(-dt*5.8));rig.sync()
   updateMarker()
   if(!r.path.length)stop()
   return true
 }
 return {start,stop,step,dolly,pinchStart,get active(){return !!trip}}
}
