import {surface} from "../household/surfaces.js"
import * as T from 'three'
import {studyHead} from '../../packages/world/life.js'
const {sin,cos,PI}=Math
const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
const materials=new Map(),sphere=new T.SphereGeometry(1,20,14),cube=new T.BoxGeometry()
export function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
export const group=(p,...xyz)=>add(p,new T.Group(),...xyz)
export function mesh(p,g,c,...xyz){
 if(!materials.has(c))materials.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.84}))
 const m=add(p,new T.Mesh(g,materials.get(c)),...xyz)
 m.castShadow=m.receiveShadow=true
 return m
}
export function oval(p,c,x,y,z,w,h,d){
 const m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m
}
export function box(p,c,x,y,z,w,h,d){
 const m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m
}
export const drum=(p,c,x,y,z,a,b,h)=>mesh(p,new T.CylinderGeometry(a,b,h,32),c,x,y,z)
function link(p,c,a,b){
 const m=drum(p,c,0,0,0,b,a,1)
 return (start,end)=>{
  const dir=end.clone().sub(start)
  m.position.lerpVectors(start,end,.5)
  m.scale.y=dir.length()+.012
  m.quaternion.setFromUnitVectors(up,dir.normalize())
 }
}
const sides=[-1,1],wood=0x99633b
export function inhabitant(parent,activity,{woman=false,shirt=0x245052,pants=0x404452,phase=0,period=false}={}){
 const sit=activity==='sit',walk=activity==='walk',work=activity==='rake'
 if(typeof window!=="undefined"){
  const fabric=surface("linen").clone()
  fabric.color.set(shirt);shirt=fabric
 }
 const root=group(parent),body=group(root),skin=woman?0xd99a77:0xc28a67
 root.name=activity
 const torso=group(body)
 const head=add(torso,studyHead(woman,skin,woman?0x45281e:0x332820,period&&woman),0,.59,.015)
 head.castShadow=true
 drum(torso,skin,0,.57,0,.059,.071,.13)
 const shape=[[0,.18],[.035,.19],[.095,.175],[.15,.17],[.28,.184],[.42,.215],[.48,.206],[.51,.15],[.55,.083]]
 const top=mesh(torso,new T.LatheGeometry(shape.map(([y,x])=>new T.Vector2(x,y)),40),shirt)
 top.scale.set(woman?.91:1,1,.72)
 drum(torso,shirt,0,.548,0,.083,.092,.024)
 oval(body,pants,0,0,0,.19,.105,.143)
 if(work){
  drum(head,0x5d4835,0,.184,0,.164,.168,.012)
  drum(head,0x5d4835,0,.222,0,.085,.107,.093)
  drum(head,0x30251d,0,.201,0,.105,.108,.024)
  for(const s of sides)box(torso,0x564230,s*.105,.265,.107,.038,.49,.012).rotation.x=.032
 }
 const rake=work&&group(root)
 if(work){
  drum(rake,wood,0,.82,0,.016,.018,1.64)
  box(rake,wood,0,0,0,.64,.045,.048)
  for(let i=-6;i<=6;i++)box(rake,wood,.046*i,-.029,-.034,.012,.098,.014).rotation.x=.72
 }
 const limbs=sides.map(s=>{
  const thigh=link(body,pants,.098,.075),calf=link(body,pants,.076,.053)
  const knee=oval(body,pants,0,0,0,.076,.077,.078)
  const shoe=group(body)
  oval(shoe,period?0x402c24:0x423b37,0,.064,.047,.065,.063,.138)
  oval(shoe,period?0x241d1a:0xccc6b2,0,.023,.051,.067,.023,.142)
  const upper=link(body,shirt,.079,.058),lower=link(body,work?skin:shirt,.057,.033)
  const shoulder=oval(body,shirt,0,0,0,.08,.081,.079),elbow=oval(body,shirt,0,0,0,.059,.061,.062)
  const hand=group(body)
  hand.name="grip"
  oval(hand,skin,0,0,0,.028,.044,.047)
  for(let i=0;i<4;i++)oval(hand,skin,0,(i-1.5)*.018,.042,.012,.011,.036-.003*Math.abs(i-1))
  oval(hand,skin,-s*.021,.033,.015,.017,.018,.039)
  return (t,a)=>{
   const stride=s*sin(t*5.8),lift=walk?Math.max(0,s*cos(t*5.8)):0
   const hip=V(.096*s,0,0),foot=V(.122*s,.084-body.position.y+.105*lift,sit?.418:walk?.295*stride:.11*s)
   shoe.position.copy(foot);shoe.position.y-=.084
   const mid=hip.clone().lerp(foot,.5)
   const dir=foot.clone().sub(hip)
   mid.addScaledVector(V(0,dir.z,-dir.y).normalize(),Math.sqrt(Math.max(0,.425**2-dir.lengthSq()/4)))
   knee.position.copy(mid);thigh(hip,mid);calf(mid,foot)
   const q=V(s*(woman?.174:.193),.439,0).applyQuaternion(torso.quaternion)
   let h
   if(work)h=V(0,s>0?1.04:1.38,0).applyQuaternion(rake.quaternion).add(rake.position).sub(body.position)
   else if(sit)h=V(.19*s,.36+.18*Math.max(0,s*sin(a*2))**3,.4+.045*cos(a*2+s))
   else h=V(.226*s,-.137+.065*stride**2,.069-.255*stride)
   const arm=h.clone().sub(q),bend=V(.39*s,-1,-.55)
   bend.addScaledVector(arm,-bend.dot(arm)/arm.lengthSq()).normalize()
   const e=q.clone().lerp(h,.51).addScaledVector(bend,Math.sqrt(Math.max(.001,.31**2-arm.lengthSq()/4)))
   shoulder.position.copy(q);elbow.position.copy(e);hand.position.copy(h)
   hand.rotation.x=walk?1.3:work?.7:-.28
   upper(q,e);lower(e,h)
  }
 })
 function update(time){
  const t=time+phase,a=t*1.37
  body.position.y=sit?.534:walk?.877-.026*sin(t*5.8)**2:.898
  torso.rotation.x=work?.44+.21*sin(a):sit?.095+.042*sin(a):.04
  torso.rotation.y=walk?.09*sin(t*5.8):.048*sin(a)
  head.rotation.set(work?.19:.05*sin(a*2.5),.15*sin(a*.69),.028*cos(a))
  if(work){
   rake.rotation.x=-.59-.10*sin(a)
   rake.position.set(0,.07+.13*Math.max(0,cos(a)),1.09+.265*sin(a))
  }
  limbs.forEach(f=>f(t,a))
 }
 update(0)
 return {root,update}
}
export function hen(parent,phase,color){
 const root=group(parent),neck=group(root,0,.21,.076)
 oval(root,color,0,.195,0,.098,.11,.167)
 for(const s of sides){
  oval(root,color,.073*s,.202,-.023,.04,.079,.134).rotation.x=-.25
  drum(root,0xbc792e,.04*s,.065,0,.009,.007,.126)
  for(let j=-1;j<=1;j++)oval(root,0xbc792e,.04*s+j*.012,.01,.026,.006,.006,.042).rotation.y=.43*j
  oval(neck,0x16130e,.036*s,.139,.062,.007,.008,.008)
 }
 for(let i=-2;i<=2;i++)oval(root,0x362b25,i*.019,.272,-.15,.02,.109,.034).rotation.x=-.77
 oval(neck,color,0,.071,.026,.049,.099,.048).rotation.x=.34
 oval(neck,color,0,.132,.052,.041,.046,.047)
 for(let i=0;i<4;i++)oval(neck,0xb72619,0,.172,.018+i*.017,.01,.024,.013)
 oval(neck,0xb72619,0,.099,.086,.016,.031,.013)
 drum(neck,0xe2a63e,0,.129,.11,.001,.016,.044).rotation.x=PI/2
 return {root,update(t){neck.rotation.x=.11+2.52*Math.max(0,sin(t*3+phase))**3;neck.rotation.y=.3*cos(t+phase)}}
}
