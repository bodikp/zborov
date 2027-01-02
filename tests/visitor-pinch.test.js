import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {surfaceGesture,lookGestures} from '../packages/renderer/navigation.js'

const rect={left:20,top:12,width:390,height:780}
const pose={eye:[2,8,10],target:[4,1,-9],fov:68}
const start={x:248,y:460,span:120,angle:0}
function camera(eye,target){
  const c=new PerspectiveCamera(pose.fov,rect.width/rect.height)
  c.position.fromArray(eye)
  c.lookAt(...target)
  c.updateMatrixWorld()
  return c
}
function point(p,depth){
  const c=camera(pose.eye,pose.target)
  const k=2*Math.tan(pose.fov*Math.PI/360)/rect.height
  return c.localToWorld(new Vector3((p.x-215)*k,(402-p.y)*k,-1).multiplyScalar(depth))
}
function check(c,hit,p){
  c.updateMatrixWorld()
  const v=hit.clone().project(c)
  assert(Math.hypot(215+v.x*195-p.x,402-v.y*390-p.y)<1e-6)
}
test('off-centre pinch follows both fingers and scales travel by depth',()=>{
  for(const depth of [4,60]){
    const hit=point(start,depth)
    const move=surfaceGesture(pose,rect,start,hit.toArray(),120)
    const p={...start,x:222,y:424,span:240}
    const {position,target}=move(p)
    const c=camera(position.toArray(),target.toArray())
    for(const sign of [-1,1])check(c,point({...start,x:start.x+sign*60},depth),{...p,x:p.x+sign*120})
    assert(move(start).position.distanceTo(new Vector3(...pose.eye))<1e-8)
  }
})
test('combined twist and pinch keep the pivot after ground and collision corrections',()=>{
  const hit=point(start,16)
  const move=surfaceGesture(pose,rect,start,hit.toArray(),120)
  const p={...start,x:231,y:492,span:165,angle:.72}
  const {position,target,bearing}=move(p)
  const c=camera(position.toArray(),target.toArray())
  check(c,hit,p)
  c.position.y=7
  c.position.x+=.8
  c.rotation.copy(bearing(c.position))
  check(c,hit,p)
  assert.equal(c.rotation.z,0)
})

test('lifting one finger resumes drag without jumping or triggering a tap',()=>{
  const events={},turns=[],end=[]
  let start,move
  const el={addEventListener(k,f){events[k]=f},setPointerCapture(){}}
  lookGestures(el,{enabled:()=>true,dragScene:()=>false,interrupt(){},request(){},move(){},
    turn:(x,y)=>turns.push([x,y]),tap:()=>assert.fail('unexpected tap'),
    pair:{start:p=>start=p,update:p=>move=p,end:flush=>end.push(flush)}})
  const point=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,pointerType:'touch',timeStamp:10})
  events.pointerdown(point(1,100,100))
  events.pointerdown(point(2,200,100))
  events.pointermove(point(1,150,50))
  events.pointermove(point(2,150,150))
  assert.equal(start.span,100)
  assert.equal(move.angle,Math.PI/2)
  events.pointerup(point(2,150,150))
  events.pointermove(point(1,153,54))
  assert.deepEqual(turns,[[3,4]])
  events.pointerdown(point(3,170,100))
  events.pointercancel(point(3,170,100))
  assert.deepEqual(end,[true,false])
})
