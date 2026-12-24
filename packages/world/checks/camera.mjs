// Exercise the runtime camera against the complete structure, including the real bridge.
import {level} from './ground.mjs'
import {cameraRig,runSpeed,walkSpeed} from '../camera.js'
import {roomViews} from '../fortress.js'
import {gate} from '../geography.js'
import {player,eye} from '../walker.js'
import {layout,extra} from '../fabric.js'
import {H,floorY} from '../land.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const V=T.Vector3,cam=new T.PerspectiveCamera(76,.58,.048,17000)
const body=player(level),rig=cameraRig(level,cam,body),p=cam.position
let yaw=0,pan=0,transfers=0,rooms=0,flights=0,foundations=0
const faults=[]
function check(value,name){if(!value&&faults.length<48)faults.push([name,p.toArray()])}
function move(fn,label){
 const prev=p.clone()
 fn()
 check(!level.touches(prev,p,rig.radius()-.0001),label)
}
for(const [name,pos,aim,fov,key] of roomViews){
 for(const aspect of [.58,1.9]){
  cam.aspect=aspect;cam.fov=aspect<1?94:fov
  p.fromArray(pos);cam.lookAt(...aim)
  rig.reset()
  const preset=p.clone()
  check(rig.land(1)&&preset.distanceTo(p)<.3,name+' preset fit')
  const start=p.clone(),orientation=cam.quaternion.clone()
  check(rig.land(1,0),name+' cannot walk')
  check(p.distanceTo(start)<.0001&&orientation.angleTo(cam.quaternion)<1e-6,name+' moved on landing')
  rooms++
  for(let j=0;j<360;j++){
   const prev=p.clone()
   rig.turn(2*Math.PI/360/(.0044*Math.max(.3,Math.min(cam.fov/65,1.25))),0)
   check(p.equals(prev),name+' turn');yaw++
  }
  for(let j=0;j<45;j++){
   move(()=>rig.pan(65*Math.sin(j*1.7),59*Math.cos(j*2),640),name+' pan');pan++
  }
 }
}
function at(u,v,y){
 const [x,z]=gate(u,v)
 p.set(x,y,z);cam.lookAt(x,y,z-5);rig.reset()
}
for(const [u,v] of [[0,-3.6],[0,-6],[0,-9.4],[0,-12]]){
 const [x,z]=gate(u,v)
 level.setup(2026);at(u,v,floorY(x,z)+eye)
 for(const year of [1955,1680,2026]){
  const prev=p.clone(),q=cam.quaternion.clone()
  level.setup(year);rig.reset()
  check(p.distanceTo(prev)<.001&&cam.quaternion.angleTo(q)<1e-6,'open transfer '+year)
  check(rig.land(.26,0),'walking transfer '+year)
  transfers++
 }
}
level.setup(1680)
const watch=roomViews.find(v=>v[4]==='watch')
p.fromArray(watch[1]);rig.reset();assert.ok(rig.land(1))
const tower=p.clone()
for(const year of [1955,2026,1680]){
 level.setup(year);rig.reset()
 check(p.distanceTo(tower)<1e-4,'tower pose '+year)
 check(rig.land(.26,0)===(year===1680),'tower support '+year)
 transfers++
}
// Middle screenshot. Approach a solid wall, keep turning and fly vertically away.
level.setup(2026)
at(3.3,-3,-14.12)
const [tx,tz]=gate(3.3,-9)
cam.lookAt(tx,p.y,tz);rig.sync()
for(let i=0;i<18;i++){move(()=>rig.flight(0,-1,0,true,.12),'through gate wall');flights++}
const against=p.clone()
check(against.distanceTo(new V(tx,p.y,tz))>2,'wall contact')
rig.turn(175,10)
check(against.equals(p),'turn against wall')
for(let i=0;i<20;i++){move(()=>rig.flight(0,0,1,false,1/20),'gate ascent');flights++}
check(p.y>against.y+3,'blocked ascent')
for(let i=0;i<8;i++){move(()=>rig.pan(19,0,680),'lateral movement');pan++}
check(Math.hypot(p.x-against.x,p.z-against.z)>.5,'blocked pan')
for(const y of [1680,1955,2026]){
 level.setup(y);at(1,12,20);cam.lookAt(0,2,0);rig.sync()
 const before=p.clone()
 move(()=>rig.flight(0,-1,0,true,.08),'gaze '+y);flights++
 check(p.clone().sub(before).normalize().dot(cam.getWorldDirection(new V()))>.99999,'gaze vector')
 for(const speed of [walkSpeed,runSpeed]){
  const start=y===1955?-12:15.8,end=y===1955?-15:-10.7
  const [x,z]=gate(0,start)
  check(body.place(x,y===1955?H(x,z):floorY(x,z),z,0),'gate placement '+y)
  for(let v=start;v>end;){
   v=Math.max(end,v-speed/60)
   const [a,b]=gate(0,v);body.move(a-body.pos.x,b-body.pos.z)
   if(Math.hypot(body.pos.x-a,body.pos.z-b)>.07){check(false,'speed '+y+' '+speed+' at '+v);break}
  }
 }
}
for(const w of extra){
 if(w.tag!=='Conjectural wall')continue
 const {a:[x,z],b:[X,Z],low,depth}=w,L=Math.hypot(X-x,Z-z)
 for(let t=0;t<=100;t++)for(let d of [-.5,-.25,0,.25,.5]){
  const h=H(x+(X-x)*t/100+d*(Z-z)/L*depth,z+(Z-z)*t/100-d*(X-x)/L*depth)
  if(low>h+.005)faults.push(['foundation',w.a,w.b,low,h])
 }
 foundations++
}
const rim=layout[44]
for(let j=0;j<=100;j++){
 const v=rim.at(rim.len*j/100)
 if(j<=64)assert.ok(v.top< -21.65+4.38)
}
const results={yaw,pan,transfers,rooms,flights,foundations,faults}
console.log(results)
fs.writeFileSync('checks/camera.json',JSON.stringify(results,null,2))
assert.equal(faults.length,0)
