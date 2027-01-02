import * as T from 'three'
const V=T.Vector3,clamp=T.MathUtils.clamp
export const walkSpeed=3.6,runSpeed=7.8
// A single physical lens in both modes. There is no second orbit pivot to get
// stuck on the far side of the wall. View presets set the lens. All manual travel is physical.
export function cameraRig(world,cam,body,{height:H,support,eye}){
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
 const turn=(x,y)=>turnLens(cam,look,x,y)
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
  const scale=panScale(cam,pos.y-H(pos.x,pos.z),pixels)
  return slide(new V(-dx,dy,0).applyQuaternion(cam.quaternion).multiplyScalar(scale))
 }
 function flight(x,z,y,fast,dt){
  return slide(flightStep(cam,x,z,y,pos.y-H(pos.x,pos.z),fast,dt))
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

// Orbit remains object-relative. Both first-person viewers use the same lens,
// pointer tracking and physical movement units. Collision response belongs to the scene.
export const eyeHeight=1.62
export function turnLens(camera,look,x,y){
 const sensitivity=.0044*clamp(camera.fov/65,.3,1.25)
 look.y-=x*sensitivity
 look.x=clamp(look.x-y*sensitivity,-1.566,1.566)
 look.z=0
 camera.quaternion.setFromEuler(look)
}
export function flightSpeed(altitude,fast){
 return (4.8+clamp((altitude-4)*.21,0,24))*(fast?2.25:1)
}
export function flightStep(camera,x,z,lift,altitude,fast,dt){
 const delta=new V(x,0,z).applyQuaternion(camera.quaternion)
 delta.y+=lift
 return delta.clampLength(0,1).multiplyScalar(flightSpeed(altitude,fast)*dt)
}
export function panScale(camera,altitude,pixels){
 return 2*clamp(altitude,3,100)*Math.tan(camera.fov*Math.PI/360)/Math.max(1,pixels)
}
// Plain arrows move. Ctrl changes only the arrow cluster, leaving held WASD
// available while turning. Do not take over shortcuts such as Ctrl+L.
export function pressNavigationKey(keys,e){
 const code=e.code
 if(e.metaKey||e.altKey||e.target?.matches?.('input,select,textarea,[contenteditable]'))return false
 if(code==='ControlLeft'||code==='ControlRight'){
  keys.ctrl=true
  return false
 }
 const arrow=/^Arrow(Up|Down|Left|Right)$/.test(code)
 if(e.ctrlKey&&!arrow)return false
 if(arrow)keys.ctrl=!!e.ctrlKey
 else if(!/^(Key[WASDQEIJKLUO]|Space|ShiftLeft|ShiftRight)$/.test(code))return false
 if(code==='Space'&&e.target?.matches?.('button'))return false
 if(!code.startsWith('Shift'))e.preventDefault()
 if(e.repeat)return false
 if(code==='KeyU')keys.level=true
 else if(code==='KeyO')keys.reverse=true
 else keys[code]=true
 return true
}
export function releaseNavigationKey(keys,code){
 delete keys[code]
 if(code==='ControlLeft'||code==='ControlRight'){
  keys.ctrl=false
  // Releasing Ctrl first must not start an unintended step.
  delete keys.ArrowUp;delete keys.ArrowDown;delete keys.ArrowLeft;delete keys.ArrowRight
 }
}
export function axes(buttons,stick,lift){
 const arrows=!buttons.ctrl
 return {
  x:(buttons.KeyD||arrows&&buttons.ArrowRight?1:0)-(buttons.KeyA||arrows&&buttons.ArrowLeft?1:0)+stick.x,
  z:(buttons.KeyS||arrows&&buttons.ArrowDown?1:0)-(buttons.KeyW||arrows&&buttons.ArrowUp?1:0)+stick.y,
  y:lift+(buttons.Space||buttons.KeyE?1:0)-(buttons.KeyQ?1:0)
 }
}
// Angular speed is independent of frame rate, FOV and travel speed.
export function keyboardLook(camera,look,keys,dt,walking){
 const yaw=Number(!!(keys.KeyL||keys.ctrl&&keys.ArrowRight||walking&&keys.KeyE))-
           Number(!!(keys.KeyJ||keys.ctrl&&keys.ArrowLeft||walking&&keys.KeyQ))
 const pitch=Number(!!(keys.KeyI||keys.ctrl&&keys.ArrowUp))-
             Number(!!(keys.KeyK||keys.ctrl&&keys.ArrowDown))
 if(!yaw&&!pitch&&!keys.level&&!keys.reverse)return false
 look.y-=yaw*dt*Math.PI/2
 look.x=clamp(look.x+pitch*dt*Math.PI/3,-1.566,1.566)
 if(keys.level)look.x=0
 if(keys.reverse)look.y+=Math.PI
 keys.level=keys.reverse=false
 look.z=0
 camera.quaternion.setFromEuler(look)
 return true
}
export function dragPreference(grab,turn,initial=false){
 let drag=initial
 try{
  const value=localStorage.getItem('zborov.touch')
  if(value==='grab'||value==='turn')drag=value==='grab'
 }catch{}
 function choose(on){
  drag=on
  for(const [b,active] of [[grab,on],[turn,!on]]){
   b.classList.toggle('selected',active)
   b.setAttribute('aria-pressed',String(active))
  }
 }
 choose(drag)
 grab.onclick=turn.onclick=e=>{
  choose(e.currentTarget===grab)
  try{localStorage.setItem('zborov.touch',drag?'grab':'turn')}catch{}
 }
 return ()=>drag
}
export function motionPad(pad,rise,sink,{stick,lift,start=()=>{}}){
 function drive(e){
  if(!pad.hasPointerCapture(e.pointerId))return
  const r=pad.getBoundingClientRect()
  const x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1
  const d=Math.max(.76,Math.hypot(x,y))
  pad.firstElementChild.style.transform='translate('+x/d*r.width*.32+'px,'+y/d*r.height*.32+'px)'
  stick(x/d,y/d)
 }
 pad.onpointerdown=e=>{e.preventDefault();start();pad.setPointerCapture(e.pointerId);drive(e)}
 pad.onpointermove=drive
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=()=>{stick(0,0);pad.firstElementChild.style.transform=''}
 for(const [button,value] of [[rise,1],[sink,-1]]){
  if(!button)continue
  button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);lift(value)}
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=button.onblur=()=>lift(0)
  button.onkeydown=e=>{
   if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopPropagation();lift(value)}
  }
  button.onkeyup=()=>lift(0)
 }
 return ()=>{
  pad.onpointerdown=pad.onpointermove=pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=null
  for(const b of [rise,sink])if(b)b.onpointerdown=b.onpointerup=b.onpointercancel=b.onlostpointercapture=b.onblur=b.onkeydown=b.onkeyup=null
 }
}
export function lookGestures(el,{enabled,dragScene,interrupt,turn,pan,pinch,dolly,move,request,tap,approach}){
 const fingers=new Map()
 let drag=null,lastTap=null,candidate=null
 const gesture=()=>{
  const [a,b]=fingers.values()
  if(!a)return null
  if(!b)return {x:a.x,y:a.y,span:0,pan:a.pan}
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(a.x-b.x,a.y-b.y),pan:true}
 }
 const cancelTap=()=>{candidate=lastTap=null}
 el.addEventListener('contextmenu',e=>{if(enabled())e.preventDefault()})
 el.addEventListener('pointerdown',e=>{
  if(!enabled()||fingers.size>=2)return
  const prev=lastTap,travelling=interrupt()
  cancelTap()
  el.setPointerCapture(e.pointerId)
  if(!fingers.size&&e.button===0&&!travelling){
    candidate={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,type:e.pointerType};lastTap=prev
  }
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.button===1})
  drag=gesture()
  if(drag.span>0)pinch(drag.x,drag.y)
 })
 el.addEventListener('pointermove',e=>{
  if(!drag||!fingers.has(e.pointerId)||!enabled())return
  const a=fingers.get(e.pointerId)
  a.x=e.clientX;a.y=e.clientY
  const now=gesture(),dx=now.x-drag.x,dy=now.y-drag.y
  if(candidate){
    if(Math.hypot(a.x-candidate.x,a.y-candidate.y)<(e.pointerType==='touch'?6:3))return
    cancelTap()
  }
  if(dx||dy)move()
  const sign=dragScene()?-1:1
  if(now.span>3&&drag.span>3)dolly(now.x,now.y,now.span/drag.span)
  if(!now.pan)turn(dx*sign,dy*sign)
  else pan(dx,dy,el.clientHeight)
  drag=now;request()
 })
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{
  if(!fingers.delete(e.pointerId))return
  if(candidate?.id===e.pointerId&&ev==='pointerup'&&e.timeStamp-candidate.t<325&&Math.hypot(candidate.x-e.clientX,candidate.y-e.clientY)<14){
    if(approach&&lastTap&&lastTap.type===e.pointerType&&e.timeStamp-lastTap.t<355&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<30){
      move();approach(e.clientX,e.clientY);lastTap=null
    }else{
      lastTap={x:e.clientX,y:e.clientY,t:e.timeStamp,type:e.pointerType}
      tap?.(e)
    }
  }else lastTap=null
  candidate=null;drag=gesture();request()
 })
 el.addEventListener('wheel',e=>{
  if(!enabled()||e.metaKey)return
  e.preventDefault();interrupt();move()
  pinch(e.clientX,e.clientY)
  dolly(e.clientX,e.clientY,Math.exp(-e.deltaY*(e.deltaMode?.038:.002)))
  request()
 },{passive:false})
 return {cancelTap,reset(){cancelTap();drag=null;fingers.clear()},get dragging(){return !!drag}}
}

// Adapt a ground-constrained body to the same lens, keyboard, pointer and
// touch controls in a guided study or a standalone visitor. The caller
// supplies collision, placement and any map or tour controls.
export function streetWalk({canvas,pad,view,fov=68,map,enabled=()=>true,rise,sink,surface}){
  const camera=new T.PerspectiveCamera(fov),look=new T.Euler(0,0,0,'YXZ'),forward=new V()
  const events=new AbortController(),options={signal:events.signal}
  let air=null,lift=0,fast=false,base=0
  let body,keys={},stick={x:0,y:0},frame=0,last=0,drag
  function show(){
    const eye=air?air.toArray():body.eye
    map?.(eye,look.y)
    camera.position.fromArray(eye)
    camera.getWorldDirection(forward)
    view.stand({eye,target:forward.add(camera.position).toArray(),fov})
  }
  function clear(){
    keys={};lift=0;stick={x:0,y:0};drag=null
    pad.firstElementChild.style.transform=''
    cancelAnimationFrame(frame);frame=0
  }
  function floor(x,z){
    const level=surface(x,z)
    return (level===-Infinity?base:level)+.6
  }
  function tick(time){
    frame=0
    const dt=Math.min(.12,Math.max(0,time-last)/1000);last=time
    const {x,z,y}=axes(keys,stick,lift)
    if(!body||!enabled())return
    const turned=keyboardLook(camera,look,keys,dt,!air)
    if(!x&&!z&&!(air&&y)){
      if(turned){show();frame=requestAnimationFrame(tick)}
      return
    }
    const boost=fast||keys.ShiftLeft||keys.ShiftRight
    if(air){
      const v=flightStep(camera,x,z,y,air.y-base,boost,dt)
      // Substeps prevent a fast pass from skipping a narrow roof.
      const n=Math.max(1,Math.ceil(v.length()/.3))
      v.divideScalar(n)
      for(let i=0;i<n;i++){
        air.y=clamp(air.y+v.y,Math.min(air.y,floor(air.x,air.z)),base+250)
        if(air.y>=floor(air.x+v.x,air.z))air.x+=v.x
        if(air.y>=floor(air.x,air.z+v.z))air.z+=v.z
      }
    }else{
      const c=Math.cos(look.y),s=Math.sin(look.y)
      const d=dt*(boost?walkSpeed:1.7)/Math.max(1,Math.hypot(x,z))
      body.move((x*c+z*s)*d,(z*c-x*s)*d)
    }
    show();frame=requestAnimationFrame(tick)
  }
  function start(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
  window.addEventListener('keydown',e=>{
    if(!body||!enabled()||(!air&&e.code==='Space')||document.querySelector?.('dialog[open]'))return
    if(pressNavigationKey(keys,e))start()
  },options)
  window.addEventListener('keyup',e=>releaseNavigationKey(keys,e.code),options)
  window.addEventListener('blur',clear,options)
  document.addEventListener('visibilitychange',clear,options)
  canvas.addEventListener('pointerdown',e=>{
    if(!body||!enabled())return
    canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag=e
  },options)
  canvas.addEventListener('pointermove',e=>{
    if(!enabled()||drag?.pointerId!==e.pointerId)return
    turnLens(camera,look,e.clientX-drag.clientX,e.clientY-drag.clientY);drag=e;show()
  },options)
  canvas.addEventListener('lostpointercapture',()=>{drag=null},options)
  const unbind=motionPad(pad,rise,sink,{
    stick(x,y){stick={x,y};start()},
    lift(value){lift=value;start()}
  })
  return {
    get flying(){return !!air},
    boost(value){fast=value},
    mode(fly){
      if(!body||!surface)return false
      if(fly===!!air)return true
      clear()
      if(fly){
        air=new V().fromArray(body.eye)
        base=air.y-eyeHeight
      }else{
        if(!body.place(air.x,air.z))return false
        air=null
      }
      show()
      return true
    },
    takeoff(origin,target){
      clear()
      air=new V().fromArray(origin)
      base=air.y-eyeHeight
      camera.position.copy(air);camera.lookAt(...target)
      look.setFromQuaternion(camera.quaternion,'YXZ');show()
    },
    enter(actor,target,origin=actor.eye){
      clear();air=null;body=actor
      camera.position.fromArray(origin);camera.lookAt(...target)
      look.setFromQuaternion(camera.quaternion,'YXZ');show()
    },
    leave(){clear();air=null;body=null},
    dispose(){clear();unbind();events.abort()},
  }
}
