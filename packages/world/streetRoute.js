// Survey stations are metres in the village grid. Always convert with the
// original similarity transform, including when turning a registered camera.
import {at,angle,grid} from './atlas.js'
import {guide,station,pavingHeight} from './roads.js'
import {H} from './land.js'

export const pilot=no=>no>=26&&no<=30
export const extent={pilot:[183,303],street:[7,678]}
const segments=[]
let total=0
for(let j=1;j<guide.length;j++){
 const [x,z]=guide[j-1],dx=guide[j][0]-x,dz=guide[j][1]-z,len=Math.hypot(dx,dz)
 segments.push({x,z,dx:dx/len,dz:dz/len,start:total,len})
 total+=len
}
export const approach=total
export function nearest(x,z){
 let d=Infinity,s=0,side=0
 for(const a of segments){
   const u=x-a.x,v=z-a.z,t=Math.min(a.len,Math.max(0,u*a.dx+v*a.dz))
   const sq=(u-t*a.dx)**2+(v-t*a.dz)**2
   if(sq<d){s=a.start+t;d=sq;side=a.dx*v-a.dz*u}
 }
 return {s,d:Math.sqrt(d),side}
}
export function rangeAt(position,scope){
 const {s,d}=nearest(...grid(position.x,position.z))
 return Math.min(100-d,scope==='pilot'?Math.min(s-103,383-s):Infinity,
   H(position.x,position.z)+55-position.y)
}
export function panorama({x,z,heading,pitch,horizontal}){
 const [u,v]=at(x,z),y=H(u,v)+2.55
 const yaw=heading*Math.PI/180+Math.atan2(5.105,111.104)-angle
 return {eye:[u,y,v],target:[u+Math.sin(yaw),y+Math.tan(pitch*Math.PI/180),v-Math.cos(yaw)],
  fov:360/Math.PI*Math.atan(Math.tan(horizontal*Math.PI/360)/1.6)}
}
// Elevated inspection of the two gates and the foot of the stair. This
// camera does not represent a registered photograph.
export function entrancePose(){
 const [x,z]=at(...station(231,5.1)),[u,v]=at(...station(234.7,-10))
 return {eye:[x,H(x,z)+11,z],target:[u,H(u,v)+1.55,v],fov:54}
}
// Convert the offline comparison shot with the survey scale on its
// horizontal axes, just as the originals were unscaled during export.
export function reviewPose(view){
 const camera=([x,y,z])=>{const [u,v]=at(x+350,z);return [u,y-150,v]}
 return {eye:camera(view.eye),target:camera(view.target),fov:view.fov}
}
// An elevated inspection view, independent of the photo register.
// Aim across the street at the actual model centre on either bank.
export function propertyPose([,,x,z,w,d,,e,r]){
 const p=nearest(x,z),side=Math.sign(p.side)
 const [u,v]=at(x,z),[a,b]=at(...station(p.s-3,-2*side))
 const eye=[a,H(a,b)+Math.max(7,Math.min(18,p.d*.48)),b]
 const target=[u,H(u,v)+e*.48,v]
 const size=Math.max(w,d,e+r)
 const distance=Math.hypot(...eye.map((c,i)=>c-target[i]))
 return {eye,target,fov:Math.min(80,Math.max(38,360/Math.PI*Math.atan(.68*size/distance)))}
}
export function walkPose(s,side=-1){
 const [x,z]=station(s,4.27),[u,v]=at(x,z),y=H(u,v)+(pavingHeight(x,z)??0)+1.62
 const [a,b]=at(...station(s-4)),[c,d]=at(...station(s+4))
 const yaw=Math.atan2(c-a,b-d)+side*1.23
 return {eye:[u,y,v],target:[u+Math.sin(yaw),y+.06,v-Math.cos(yaw)],fov:54}
}
