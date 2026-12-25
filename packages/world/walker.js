import {eyeHeight} from '../renderer/navigation.js'
import {villageStep} from './ford.js'
import {bends} from './ramp.js'
import {floorUnder,watchOpening} from './circulation.js'
import {H,floorY} from './land.js'
import {gate,local} from './geography.js'
import {rooms,localPt,segment,road,path} from './passage.js'
import {passable} from './joinery.js'
import {raised} from './fortress.js'
import * as T from 'three'
const {abs,hypot,min,max}=Math
const V=T.Vector3
export const radius=.28,height=1.78,eye=eyeHeight
const decks=Object.entries(rooms)
export function support(x,z,y,n=1680){
 if(x*x+z*z>143*143)return x*x+z*z>2790*2790?null:(villageStep(x,z,n,y)??H(x,z))
 const [u,v]=local(x,z)
 if(n===2026){
  if(v>-.8&&v<16.6&&abs(u)> .897&&abs(u)<1.62)return null
  return v>=-3.14&&v<0&&abs(u)<1.27?-21.65:floorY(x,z)
 }
 if(n===1955)return H(x,z)
 const fitted=floorUnder(x,z,y)
 if(fitted!==null)return fitted
 if(watchOpening(x,z)&&y>14.1)return null
 let top=H(x,z)
 for(const [key,r] of decks){
  if(abs(y-r[2])>.65||abs(x-r[0])>10||abs(z-r[1])>10)continue
  const [a,b]=localPt(r,x,z)
  if(abs(a)<r[4]/2+(key==='guard'?.15:.31)&&abs(b)<r[5]/2+.46)top=r[2]
  if(['bakery','kitchen','cellar'].includes(key)&&abs(a)<.935&&b>=r[5]/2&&b<r[5]/2+.923)top=r[2]
 }
 // Palace floors overlap in plan. Only accept a floor at the actor's level.
 if(abs(y-5.8)<.49&&(
   x> -9.6&&x< -2.28&&z> -14.43&&z<.86||
   x> -2.31&&x<-.6&&z> -14.42&&z< -9.45||
   x> -6.2&&x<8.32&&z> -17.82&&z< -14.38||
   x>3.74&&x<5.85&&z> -14.43&&z< -12.38))top=5.8
 if(x> -1.18&&x<2.08&&z> -15&&z<4&&abs(y-1.63)<.46)top=1.63
 const side=x>=-4.22&&x<=-.47&&Math.abs(z+31.04)<.85&&abs(y+9.26)<.56; if(side)top=-9.26
 const route=road(x,z)
 if(route[0]<1.29&&route[3]>=3&&route[3]<18)top=route[1]
 const apron=bends.get(path[17]).project(x,z)
 if(apron&&apron[0]<1.24&&abs(apron[1]-y)<.56)top=apron[1]
 let pick=Infinity,block=false
 for(const {a,b,w,move,edge=.45,bend}of passable){
  if(x<min(a[0],b[0])-2||x>max(a[0],b[0])+2||z<min(a[1],b[1])-2||z>max(a[1],b[1])+2)continue
  const hit=bend?bend.project(x,z):segment(x,z,a,b)
  if(!hit)continue
  const [d,h,t]=hit
  if(move&&raised.value>.001&&d<w+.24&&abs(y-h)<1.4)return null
  if(abs(y-h)>.58)continue
  if(!bend&&(t===0||t===1)&&d>.29)continue
  if(d<w-edge&&d<pick){top=h;pick=d}
  else if(d<w+.16&&(move||abs(h-H(x,z))>.36||v>0&&v<16.5))block=true
 }
 if(block&&pick===Infinity&&!side)return null
 return top
}
export function player(world){
 const pos=new V(),trail=[]
 let saves=0
 function clearance(x,y,z,early=false){return world.contact(x,y,z,radius,height,early)}
 function tryPlace(x,y,z){
  const h=support(x,z,y,world.year)
  if(h===null||abs(h-y)>.48||clearance(x,h,z,true))return false
  pos.set(x,h,z);return true
 }
 function place(x,y,z,range=1.6){
  if(!findSpot(x,y,z,range))return false
  trail.length=0;trail.push(pos.clone());return true
 }
 function findSpot(x,y,z,range){
  if(tryPlace(x,y,z))return true
  for(let d=.045;d<range;d+=.065){
   const count=Math.ceil(d*60)
   for(let i=0;i<count;i++){
    const a=i*Math.PI*2/count
    if(tryPlace(x+d*Math.cos(a),y,z+d*Math.sin(a)))return true
   }
  }
  return false
 }
 function attempt(dx,dz){
  const x=pos.x+dx,z=pos.z+dz,h=support(x,z,pos.y,world.year)
  if(h===null||abs(h-pos.y)>.30)return {normal:null}
  if(abs(h-pos.y)>max(.055,1.26*hypot(dx,dz))&&h===H(x,z)&&pos.y===H(pos.x,pos.z))return {normal:null}
  const contact=clearance(x,h,z)
  if(contact)return contact
  pos.set(x,h,z);return null
 }
 // Bounded motion prevents a long frame from skipping a wall. Project the
 // remaining displacement on the contact tangent, then handle hard corners.
 function move(dx,dz){
  if(!Number.isFinite(dx+dz))return false
  const count=max(1,Math.ceil(hypot(dx,dz)/.045))
  dx/=count;dz/=count
  let moved=false
  for(let i=0;i<count;i++){
   const hit=attempt(dx,dz)
   if(hit){
    const n=hit.normal,den=n?n.x*n.x+n.z*n.z:0
    let slid=false
    if(den>.02){
     const a=(dx*n.x+dz*n.z)/den
     const sx=dx-a*n.x,sz=dz-a*n.z
     if(hypot(sx,sz)>1e-5&&!attempt(sx,sz))slid=true
    }
    if(!slid&&!(abs(dx)>1e-6&&!attempt(dx,0))&&!(abs(dz)>1e-6&&!attempt(0,dz)))break
   }
   moved=true
  }
  if(moved&&(!trail.length||pos.distanceToSquared(trail.at(-1))>.16)){
   trail.push(pos.clone())
   if(trail.length>80)trail.shift()
  }
  return moved
 }
 // Only explicit recovery can change position discontinuously during free walking.
 function restore(){
  if(!trail.length)return false
  for(let j=Math.max(0,trail.length-6);j>=0;j--){
   const q=trail[j]
   if(Math.abs(pos.y-q.y)>2.6)continue
   if(tryPlace(q.x,q.y,q.z)){trail.length=j+1;saves++;return true}
  }
  return false
 }
 function putCamera(cam){cam.position.copy(pos);cam.position.y+=eye}
 return {place,move,pos,clearance,putCamera,restore,get canRestore(){return trail.length>1},get recoveries(){return saves}}
}
