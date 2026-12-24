import {displayProfile, softwareGPU, applyView} from '../renderer/shot.js'
import {travel} from './travel.js'
import * as T from 'three'

import {buildWorld} from './collision.js'
import {cameraRig,walkSpeed,runSpeed} from './camera.js'
import {player,eye} from './walker.js'
import {pixelRatio,profiles} from './display.js'
import {resolve} from './resolve.js'
import {world} from "./render.js"
import {gate,local} from './geography.js'
import {roomViews,changeBridge,places,raised} from './fortress.js'
import {layout,layers,portals} from './fabric.js'
import {spline,sample,roomAt,length,nearest} from './navigate.js'
import {guide,planTrip,routes} from './journey.js'
import {rooms,stations} from './passage.js'
import {H,crest,clamp,sm,floorY} from "./land.js"
import {fortPhotos,villagePhotos} from './cameraData.js'
import {passage as riverTrip} from './villageWalk.js'
import {at as riverGrid} from './atlas.js'
import {destinations,visit} from './villageStops.js'
const route=fortPhotos.concat(villagePhotos)
export {route}
const rad=Math.PI/180,V=T.Vector3
import {tours} from './views.js'
export {tours}
export const views=[...tours.map((p,i)=>({name:p[0],pos:new V(...p[1]),target:new V(...p[2]),fov:p[3]})),...route.map(r=>{
 let [a,b]=[r.yaw*rad,r.pitch*rad],dir=new V(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b)),pos=new V(...r.position)
 let target=pos.clone().addScaledVector(dir,pos.length())
 return {pos,target,roll:r.roll,dir,fov:2*Math.atan(Math.tan(r.horizontalFov*rad/2)*r.height/r.width)/rad}
})]
export async function init(){
 let root=document.querySelector('#viewport'),scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.048,17000)
 const small=Math.min(innerWidth,innerHeight)<620
 const R=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
 displayProfile(R,T,1.03)
 root.append(R.domElement);const el=R.domElement
 // Preserve the full resolution on hardware, use a lighter profile on a software GPU.
 const lite=new URLSearchParams(location.search).get('lite')==='1'
 const software=lite||softwareGPU(R.getContext())
 let profile='balanced'
 try{
  const saved=localStorage.getItem('makovica.display')
  if(profiles.includes(saved))profile=saved
 }catch{}
 R.setPixelRatio(pixelRatio(root.clientWidth,root.clientHeight,devicePixelRatio,profile,software))
 el.style.touchAction='none'
 const target=new V()
 const settings={lite,profile,software,original:false,post:true,contact:true,cascade:true,detail:true,woodland:true,reflections:true,sky:true,bounce:true,still:!software,force:false}
 // CPU rasterizers can exhaust their graphics watchdog on the shadow passes.
 if(software)Object.assign(settings,{post:false,cascade:false,contact:false,reflections:false,woodland:false,detail:false})
 const pipeline=resolve(R,scene,camera,small||software,software,settings)
 const ctx=await world(R,scene,assets,small||software,null,settings)
 settings.supported=pipeline.supported
 const solid=buildWorld(ctx.land),body=player(solid),rig=cameraRig(solid,camera,body)
 let accumulated=0,lift=0,fast=false
 const fingers=new Map()
 let lastTap=null,candidate=null
 const drift=travel(camera,el,solid,rig,body,()=>walking,document.getElementById('aimSpot'),msg=>window.dispatchEvent(new CustomEvent('travelmsg',{detail:msg})))
 const grab=document.getElementById('grabView'),turn=document.getElementById('turnView')
 let dragScene=true
 try{dragScene=localStorage.getItem('zborov.touch')!=='turn'}catch{}
 function chooseDrag(on){
   dragScene=on
   for(let [b,active]of [[grab,on],[turn,!on]]){
    b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))
   }
 }
 chooseDrag(dragScene)
 grab.onclick=turn.onclick=e=>{chooseDrag(e.currentTarget===grab);try{localStorage.setItem('zborov.touch',dragScene?'grab':'turn')}catch{}}

 const boost=()=>fast||buttons.ShiftLeft||buttons.ShiftRight
 const rest=()=>{
  drift.stop();lastTap=candidate=null;buttons={};drag=null;lift=0;joy={x:0,y:0};fingers.clear();accumulated=0
 }
 // A new era can remove a landing or add masonry. Keep the eye first.
 function reconcile(){
  if(locked)return {walking:false}
  const moved=rig.reset(),was=walking
  if(walking)walking=rig.land(.26,0)
  return {walking,moved,hover:was&&!walking}
 }
 function walkRoom(){
  return mode===1680&&walking?roomAt(camera.position):''
 }
 let lastRoom=''
 function announce(){
  const k=walkRoom()
  if(k!==lastRoom){lastRoom=k;window.dispatchEvent(new CustomEvent('locationchange',{detail:k}))}
 }
 // Optional reduced shader path. Only substitute materials during drawing.
 const simple=new WeakMap()
 function basicDraw(){
  const swap=[]
  scene.traverseVisible(o=>{
   const m=o.material
   // Sector draw meshes are children of the terrain, sharing its road field.
   // Keep the village material on every visible tile in basic lighting.
   const terrain=o===ctx.land||o.parent===ctx.land
   if(!m?.isMeshStandardMaterial||terrain&&mode!==1680||m.userData.village)return
   let v=simple.get(m)
   if(!v){
    v=new T.MeshLambertMaterial({map:m.userData.roughSawn?ctx.maps.carpentryOak:m.map,side:m.side,transparent:m.transparent,opacity:m.opacity,
     // The stone shader stores wear and moss in G and B, not visible colours.
     vertexColors:m.vertexColors&&!terrain&&m.map!==ctx.maps.stones,alphaTest:m.alphaTest,depthWrite:m.depthWrite,
     emissive:m.emissive,emissiveIntensity:m.emissiveIntensity})
    simple.set(m,v)
   }
   v.color.copy(m.color);if(m.userData.roughSawn)v.color.multiplyScalar(.53)
   swap.push([o,m]);o.material=v
  })
  try{R.setRenderTarget(null);R.render(scene,camera)}
  finally{for(const [o,m] of swap)o.material=m}
  return false
 }
 const metrics={software,frames:[],state:settings}
 R.info.autoReset=false
 R.debug.onShaderError=(gl,program,vs,fs)=>{
   const problem=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].filter(Boolean).join(' ')
   console.error('Material compilation failed',problem)
   metrics.shaderIssue=problem.slice(0,420)
 }
 let trial=null,slowFrames=0,lowRate=false
 let adapting=false,refining=false,exposure=1.06,lastDraw=0
 function quality(k,v){
   if(k==='profile'&&profiles.includes(v)){
    settings.profile=profile=v
    try{localStorage.setItem('makovica.display',v)}catch{}
    resize()
    return
   }
   if(k==='still')settings.force=v
   settings[k]=v
   if(software&&k==='cascade')R.shadowMap.enabled=v
   if(software&&k==='contact')settings.post=v
   refresh()
 }
 function stats(){
   const times=metrics.frames.slice().sort((a,b)=>a-b)
   const median=times[Math.floor(times.length/2)],tail=times[Math.floor(times.length*.95)]
   return {buffer:[el.width,el.height],software,frames:times.length,median,tail,memory:{...R.info.memory},samples:pipeline.samples,issue:metrics.shaderIssue}
 }
 // Inspection only. Use the very same 3D route points that steer the player.
 let diagram
 function buildDiagram(){
  diagram=new T.Group()
  const ink=(color,opacity)=>new T.MeshBasicMaterial({color,opacity,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false})
  const gold=ink(0xffd37e,.96),teal=ink(0x3fffd7,.98),plate=ink(0x9bfffa,.43)
  for(const [x,z,h,a,w,d] of Object.values(rooms)){
   const m=new T.Mesh(new T.BoxGeometry(w,.055,d),plate)
   m.position.set(x,h,z);m.rotation.y=a;m.renderOrder=995;diagram.add(m)
  }
  for(const [k,route] of Object.entries(routes)){
   const curve=new T.CurvePath()
   let prev
   for(const [x,z,y] of route){
    const pt=new V(x,y+.18,z)
    if(prev&&pt.distanceTo(prev)>.001)curve.add(new T.LineCurve3(prev,pt))
    prev=pt
   }
   if(!curve.curves.length)continue
   const m=new T.Mesh(new T.TubeGeometry(curve,Math.ceil(curve.getLength()*7),.13,8,false),k==='main'?gold:teal)
   m.renderOrder=996;diagram.add(m)
  }
  scene.add(diagram)
 }
 const options={cut:false,bare:false,people:true}
 for(let t of roomViews){
  let i=tours.findIndex(p=>t[4]===p[4])
  tours[i]=t;views[i]={name:t[0],pos:new V(...t[1]),target:new V(...t[2]),fov:t[3]}
 }
 let mode=1680,lighting=1,vegetation=true,laser=false,sparse=false,current=0
 let bridgeAnimation=null,delays=0
 let manualStops=software||matchMedia('(prefers-reduced-motion: reduce)').matches

 function refresh(){ctx.year(mode,{...options,trees:vegetation});ctx.forest.visible=vegetation;ctx.laser.visible=laser;ctx.cloud.visible=sparse;ctx.setLight(lighting);R.shadowMap.needsUpdate=true;request()}
 function era(n){
  mode=n;following=false;move=null;rest()
  refresh();solid.setup(mode,options.bare,options.cut,options.people)
  return reconcile()
 }
 const slice=new T.Plane(new V(0,-1,0),0)
 function setOption(k,on){
  if(k==='slice'){R.clippingPlanes=on?[slice]:[];refresh();return}
  if(k==='level'){slice.constant=Number(on);request();return}
  options[k]=on;refresh()
  if(k==='bare'||k==='cut'||k==='people'){solid.setup(mode,options.bare,options.cut,options.people);if(!locked)return reconcile()}
 }
 function bridge(on){
   if(!on){changeBridge(0);bridgeAnimation=null;refresh();return}
   bridgeAnimation={start:performance.now(),from:raised.value,to:1}
   request()
 }
 function direct(p,t,f){following=false;walking=false;move=null;locked=false;aim(new V(...p),new V(...t),f);rig.reset();request()}
 function village(i){
   rest();current=0;flightMoved=false
   const [p,t,f]=visit(i,camera.aspect,mode);direct(p,t,f)
 }
 function lookAtItem(co){
  const room=places.treasury
  let t=room.localToWorld(new V(co[0],Math.max(1,co[1]||0),co[2]))
  let origin=room.localToWorld(new V(.11,1.57,.44)),p=t.clone().lerp(origin,Math.min(1,2.04/origin.distanceTo(t)));p.y=room.position.y+1.51
  direct(p.toArray(),t.toArray(),64)
 }
 let flightMoved=false,walking=false,locked=false,dirty=true,move=null,buttons={},lookDir=rig.look,joy={x:0,y:0}
 let timeDelta=0,drag=null,raf=0,before=0,live=0
 let following=false
 function draw(resume=false,moving=false){
  if(options.paths&&!diagram)buildDiagram()
  if(diagram)diagram.visible=!!options.paths&&mode===1680&&!walking&&!locked
  const now=performance.now()
  // A graphics adapter may conceal its identity. Adapt to observed frame
  // intervals as well as the advertised profile, even with an opaque driver.
  if(lastDraw&&!document.hidden&&((moving&&metrics.motion)||resume)){
    const ms=now-lastDraw
    slowFrames=ms>190?slowFrames+1:Math.max(0,slowFrames-1)
    if(slowFrames>=2&&!settings.force){
      const initial=!lowRate
      lowRate=true;manualStops=true;settings.lowRate=true;settings.still=false
      if(initial)window.dispatchEvent(new Event('slowgraphics'))
    }
  }
  if(moving&&lastDraw&&metrics.motion){
    metrics.frames.push(now-lastDraw)
    if(metrics.frames.length>600)metrics.frames.shift()
  }
  metrics.motion=moving;lastDraw=now
  settings.pixelsHigh=el.height
  const active=locked&&route[current-tours.length]
  const {exposure:goal}=ctx.interior(camera,mode,active?.epoch?active.key:'')
  announce()
  // Same spatial response in Walk and Fly. Dampen the residual on hardware.
  if(software||locked||Math.abs(exposure-goal)<.001)exposure=goal
  else exposure+=(goal-exposure)*(1-Math.exp(-Math.min(.12,Math.max(.012,timeDelta))*6))
  adapting=exposure!==goal;settings.moving=moving||adapting
  R.toneMappingExposure=exposure
  R.info.reset()
  refining=lite||software?basicDraw():pipeline.draw(resume)
  window.dispatchEvent(new CustomEvent('lightframe',{detail:stats()}))
 }
 function request(){dirty=true;if(!raf)raf=requestAnimationFrame(loop)}
 function resize(){
 let w=root.clientWidth,h=root.clientHeight;if(!w||!h)return
 const ratio=pixelRatio(w,h,devicePixelRatio,profile,software)
 if(R.getPixelRatio()!==ratio)R.setPixelRatio(ratio)
 if(el.width!==Math.floor(w*ratio)||el.height!==Math.floor(h*ratio))R.setSize(w,h,false)
 camera.aspect=w/h;camera.updateProjectionMatrix();request()
 }
 function aim(p,t,f,roll=0){
  target.copy(t)
  applyView(camera,{eye:p.toArray(),target:t.toArray(),fov:f,roll},camera.aspect,1)
 }
 function aimView(i,instant=false){
   flightMoved=false;move=null
   following=false
   walking=false;locked=i>=tours.length
   rest()
   let prior=current;current=i;let v=views[i],p=v.pos.clone(),t=v.target.clone(),f=v.fov
   if(!locked&&camera.aspect<1.13){
    if([1,2,5,6,7,11,12,13,14,15].includes(i)||tours[i]?.[4])f=Math.min(94,f*1.44)
    else p.sub(t).multiplyScalar(Math.min(1.92,1.07/camera.aspect)).add(t)
   }
   if(manualStops||locked||instant||prior>=11||solid.touches(camera.position,p,rig.radius())||tours[i]?.[4]||tours[prior]?.[4]||i>=11&&i<=15||matchMedia('(prefers-reduced-motion: reduce)').matches){
    aim(p,t,f,v.roll)
    const spec=route[i-tours.length]
    if(locked&&spec?.off){
     camera.setViewOffset(spec.width,spec.height,0,-spec.off*spec.height,spec.width,spec.height)
    }
    if(!locked){
      rig.reset()
      if(mode===1680&&tours[i]?.[4])rig.land(1)
    }
    request();return
   }
   move={p,t,f,a:camera.position.clone(),b:camera.getWorldDirection(new V()).multiplyScalar(6).add(camera.position),f0:camera.fov,start:performance.now()}
   request()
 }
 function walk(on){
  following=false;move=null;locked=false;rest()
  rig.sync()
  if(on&&!walking)walking=rig.land(camera.position.z< -720?235:22)
  if(!on)walking=false
  request();return walking
 }
 // Only an explicit gate visit or guided-tour entry point starts here.
 function startGate(){
   rest();move=null;locked=false;following=false
   const [x,z]=gate(0,mode===1955?-12:15.8),[a,b]=gate(0,mode===1955?-20:-5)
   if(!body.place(x,mode===1955?H(x,z):floorY(x,z),z))return false
   walking=true;body.putCamera(camera);camera.fov=66;camera.clearViewOffset();camera.updateProjectionMatrix()
   camera.lookAt(a,-18.86,b);rig.sync();request();return true
 }
 let activeTrip=null
 function travelTo(key){
  if(mode!==1680||!walking)return false
  if(bridgeAnimation||raised.value)bridge(false)
  const course=planTrip(solid,body,key)
  if(!course){activeTrip=null;following=false;return false}
  activeTrip=guide(course,body);following=true;locked=false;move=null
  buttons={};joy={x:0,y:0};before=performance.now()
  request();return true
 }
 function toPath(){
   if(mode===1680)return travelTo('main')
   return startGate()
 }
 function backtrack(){
   following=false;joy={x:0,y:0};buttons={};accumulated=0
   if(!body.restore())return
   body.putCamera(camera);request()
 }
 function progress(dt){
  const amount=Math.min(.13,dt)*(boost()?2.2:1)*(walkRoom()?1.68:3.25)
  const ahead=activeTrip.ahead(1.04),p=body.pos
  const dir=new V(ahead[0]-p.x,ahead[2]-p.y,ahead[1]-p.z)
  const slope=Math.atan2(dir.y,Math.hypot(dir.x,dir.z))
  const speed=Math.abs(slope)>.32?.56:1
  if(dir.length()>.084){
   const yaw=Math.atan2(-dir.x,-dir.z),delta=yaw-lookDir.y
   lookDir.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-9*dt))
   lookDir.x+=(Math.max(-.89,Math.min(.62,slope-.115))-lookDir.x)*(1-Math.exp(-6*dt))
   camera.quaternion.setFromEuler(lookDir)
  }
  const state=activeTrip.advance(amount*speed)
  body.putCamera(camera)
  if(state!=='moving'){
   following=false;activeTrip=null
   window.dispatchEvent(new CustomEvent('walkdone',{detail:state}))
  }
  return true
 }
 function stepTo(a,b){
   body.move(a-body.pos.x,b-body.pos.z)
   body.putCamera(camera)
   if(Math.hypot(body.pos.x-a,body.pos.z-b)<.075)return true
   following=false;window.dispatchEvent(new Event('walkdone'));return false
 }
 let river=null
 function beginRiver(duk=false){
   if(mode===1680||!walk(true))return false
   river={...riverTrip(mode,duk),d:0,end:0}
   camera.fov=camera.aspect<1?85:66;camera.updateProjectionMatrix()
   following=true;before=performance.now();request();return true
 }
 function followRiver(dt,x,z){
   const r=river
   if(x||z){interrupt();return true}
   const step=(boost()?runSpeed:walkSpeed)*dt
   // Evaluate short chords so a long frame cannot cut across a turn.
   const dest=Math.min(r.length,r.d+step)
   while(r.d<dest){
    r.d=Math.min(dest,r.d+.11)
    if(!stepTo(...r.sample(r.d)))return true
   }
   let [u,v]=r.sample(r.d+6)
   const pos=camera.position,remaining=r.length-r.d
   const target=r.duk==='sar'?(r.d>196&&r.d<222?[263.7,-282.4,4.13]:remaining<19?[53,-742,3]:null):r.duk?(mode===1955?(remaining<24?[352,-34,4.4]:null):
    r.d>223&&r.d<254?[352,-34,4.4]:r.d>338&&r.d<356?[474,-36,4.2]:r.d>457&&r.d<473?[582,-96,3.7]:
    r.d>490&&r.d<501?[602,-114,3.5]:r.d>563&&r.d<578?[669,-147,3.7]:remaining<20?[727,-179,3.9]:null):r.d<6?[27,162,6]:remaining<.1?[0,0,9]:Math.abs(r.church-r.d)<10?[1,1,11]:null
   if(target)[u,v]=riverGrid(target[0],target[1])
   let prev=camera.quaternion.clone()
   camera.lookAt(u,target?H(u,v)+target[2]:pos.y+.14,v)
   camera.quaternion.slerp(prev,Math.exp(-dt*(target?2.2:3.5)));rig.sync()
   if(remaining<.001&&(r.end+=dt)>2.45){
    following=false;river=null;window.dispatchEvent(new CustomEvent('walkdone',{detail:r.duk==='sar'?'sar':r.duk?'duk':'river'}))
   }
   return true
 }
 function walkStep(dt){
 let x=(buttons.KeyD||buttons.ArrowRight?1:0)-(buttons.KeyA||buttons.ArrowLeft?1:0)+joy.x,
     z=(buttons.KeyS||buttons.ArrowDown?1:0)-(buttons.KeyW||buttons.ArrowUp?1:0)+joy.y
 if(following){
   if(river&&mode!==1680&&body.pos.z< -700)return followRiver(dt,x,z)
   if(mode===1680){
    if(x||z){following=false;window.dispatchEvent(new Event('walkdone'));return true}
    return progress(dt)
   }
   if(mode===2026){
     let v=local(camera.position.x,camera.position.z)[1]
     if(v<=-10.88){following=false;window.dispatchEvent(new Event('walkdone'));return false}
     let [a,b]=gate(0,Math.max(-10.9,v-dt*(boost()?runSpeed:walkSpeed)));if(!stepTo(a,b))return true
     let [m,n]=gate(0,v-8);camera.lookAt(m,camera.position.y+.6-sm(10,2,v)*.56,n)
   }
   lookDir.setFromQuaternion(camera.quaternion,'YXZ');return true
  }
 if(!walking){
   const y=lift+(buttons.Space||buttons.KeyE?1:0)-(buttons.KeyQ||buttons.ControlLeft||buttons.ControlRight?1:0)
   if(!x&&!z&&!y)return false
   markFlight();return rig.flight(x,z,y,boost(),dt)
 }
 if(!x&&!z){accumulated=0;return false}
 const velocity=new V(x,0,z).clampLength(0,1).applyAxisAngle(new V(0,1,0),lookDir.y).multiplyScalar((boost()?runSpeed:walkSpeed)/60)
 accumulated+=dt
 while(accumulated>=1/60){body.move(velocity.x,velocity.z);accumulated-=1/60}
 body.putCamera(camera)
 return true
 }
 // Device-local 60 second repeatable performance run. No telemetry.
 function benchmark(done){
   if(trial)return
   following=walking=false;move=null;bridgeAnimation=null;changeBridge(0)
   locked=true;rest()
   metrics.frames=[];metrics.motion=false
   const saved=current
   trial={start:0,report:[],saved,done}
   request()
 }
 function finish(cancelled){
   if(!trial)return
   const {saved,done,report}=trial
   trial=null;metrics.motion=false
   const times=report.slice().sort((a,b)=>a-b)
   const result=cancelled||!times.length?null:{frames:times.length,median:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)],stalls:times.filter(t=>t>100).length}
   aimView(saved,true);done(result)
 }
 function loop(time){
  raf=0;timeDelta=(time-before)/1e3;const dt=Math.min(timeDelta,.12);before=time
  let again=false
  if(trial){
    const now=performance.now()
    if(!trial.start)trial.start=now
    else trial.report.push(now-trial.last)
    trial.last=now
    const t=(now-trial.start)/1000
    if(t>=60){finish(false);return}
    if(t<48){
     current=1
     const d=length*t/48,p=sample(d),to=sample(Math.min(length,d+2.5))
     aim(new V(...p),new V(...to).add(new V(0,.23,0)),72)
    }else{
     current=t<54?23:26
     const v=views[current]
     const a=v.target.clone().sub(v.pos).applyAxisAngle(new V(0,1,0),.38*Math.sin(t*Math.PI/3))
     aim(v.pos,a.add(v.pos),v.fov)
    }
    draw(false,true)
    if(!raf)raf=requestAnimationFrame(loop)
    return
  }
  if(bridgeAnimation){
   let u=clamp((time-bridgeAnimation.start)/1470)
   changeBridge(bridgeAnimation.from+(bridgeAnimation.to-bridgeAnimation.from)*sm(0,1,u));R.shadowMap.needsUpdate=true;dirty=again=true
   if(u===1)bridgeAnimation=null
  }
  if(move){
   let m=move,u=clamp((time-m.start)/1230),s=sm(0,1,u)
   let p=m.a.clone().lerp(m.p,s),t=m.b.clone().lerp(m.t,s)
   p.y+=Math.sin(Math.PI*s)*Math.min(m.a.distanceTo(m.p)*.33,68)
   if(solid.touches(camera.position,p,rig.radius())){
    aim(m.p,m.t,m.f);u=1
   }else aim(p,t,m.f0+(m.f-m.f0)*s)
   again=dirty=true
   if(u===1){move=null;rig.reset()}
  }else if(!locked&&(drift.step(dt)||walkStep(dt)))dirty=again=true
  if(dirty){
    const moving=!!(following||move||bridgeAnimation||drag||joy.x||joy.y||again)
    draw(false,moving);dirty=adapting||moving&&!drag
  }else if(refining)draw(true)
  if(refining||dirty)again=true
  if(again&&!raf)raf=requestAnimationFrame(loop)
 }
 function markFlight(){
   if(flightMoved||walking||locked)return
   flightMoved=true;window.dispatchEvent(new Event('manualflight'))
 }
 function interrupt(){
  drift.stop();lastTap=candidate=null
  if(move){move=null;rig.reset()}
  if(following){following=false;window.dispatchEvent(new Event('walkdone'))}
 }
 el.addEventListener('contextmenu',e=>e.preventDefault())
 const gesture=()=>{
   const [a,b]=[...fingers.values()]
   if(!a)return null
   if(!b)return {x:a.x,y:a.y,span:0,pan:a.pan}
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(a.x-b.x,a.y-b.y),pan:true}
 }
 el.addEventListener('pointerdown',e=>{
  if(locked||fingers.size>=2)return
  const prev=lastTap,wasTravelling=drift.active||following
  interrupt();el.setPointerCapture(e.pointerId)
  if(!fingers.size&&e.button===0&&!wasTravelling){
    candidate={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,type:e.pointerType};lastTap=prev
  }
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.button===1})
  drag=gesture()
  if(drag.span>0)drift.pinchStart(drag.x,drag.y)
 })
 el.addEventListener('pointermove',e=>{
  if(!drag||!fingers.has(e.pointerId)||locked)return
  const a=fingers.get(e.pointerId)
  a.x=e.clientX;a.y=e.clientY
  const now=gesture(),dx=now.x-drag.x,dy=now.y-drag.y

  if(candidate){
    if(Math.hypot(a.x-candidate.x,a.y-candidate.y)<(e.pointerType==='touch'?6:3))return
    candidate=lastTap=null
  }
  if(dx||dy)markFlight()
  const factor=dragScene&&e.pointerType==='touch'?-1:1
  if(now.span>3&&drag.span>3)drift.dolly(now.x,now.y,now.span/drag.span)
  if(!now.pan)rig.turn(dx*factor,dy*factor)
  else if(!walking)rig.pan(dx,dy,el.clientHeight)
  else{
   const v=new V(-dx,0,-dy).applyAxisAngle(new V(0,1,0),lookDir.y).multiplyScalar(4/el.clientHeight)
   body.move(v.x,v.z);body.putCamera(camera)
  }
  drag=now;request()
 })
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{
  if(!fingers.delete(e.pointerId))return
  if(candidate?.id===e.pointerId&&ev==='pointerup'&&e.timeStamp-candidate.t<325&&Math.hypot(candidate.x-e.clientX,candidate.y-e.clientY)<14){
    if(lastTap&&lastTap.type===e.pointerType&&e.timeStamp-lastTap.t<355&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<30){
      markFlight();drift.start(e.clientX,e.clientY);lastTap=null;before=performance.now()
    }else lastTap={x:e.clientX,y:e.clientY,t:e.timeStamp,type:e.pointerType}
  }else lastTap=null
  candidate=null;drag=gesture();request()
 })
 el.addEventListener('wheel',e=>{
  if(locked||e.metaKey)return
  e.preventDefault();interrupt();markFlight()
  drift.pinchStart(e.clientX,e.clientY)
  drift.dolly(e.clientX,e.clientY,Math.exp(-e.deltaY*(e.deltaMode?.038:.002)))
  request()
 },{passive:false})
 const keys=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','Space','ControlLeft','ControlRight','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||locked||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.metaKey||e.altKey)return
  if(drift.active&&e.code==='Escape'){e.stopImmediatePropagation();interrupt();request();return}
  if(keys.includes(e.code)){
    if(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
    e.preventDefault();interrupt()
  }
  buttons[e.code]=true;request()
 })
 window.addEventListener('keyup',e=>{buttons[e.code]=false})
 window.addEventListener('blur',()=>{rest();request()})
 document.addEventListener('visibilitychange',()=>{rest();before=performance.now();request()})
 new ResizeObserver(resize).observe(root);resize();refresh();aimView(0,true);ctx.refine(request)
 function studyFrame(cam,out){
  const w=el.width,h=el.height,ratio=out.width/out.height
  const W=Math.min(w,Math.round(h*ratio),out.width),Y=Math.min(h,Math.round(w/ratio),out.height),scale=R.getPixelRatio()
  const old=R.getViewport(new T.Vector4()),target=R.getRenderTarget()
  ctx.interior(cam,mode,'')
  try{
    R.setRenderTarget(null);R.setViewport(0,0,W/scale,Y/scale)
    R.render(scene,cam)
    out.getContext('2d').drawImage(el,0,h-Y,W,Y,0,0,out.width,out.height)
  }finally{
    R.setRenderTarget(target);R.setViewport(old);if(!document.getElementById('collection').open)request()
  }
 }
 return {studyFrame,beginRiver,village,R,draw,stats,walkRoom,stopInput:rest,toPath,travelTo,backtrack,get canBacktrack(){return body.canRestore},settings,quality,benchmark,stopTest:()=>finish(true),era,get manualStops(){return manualStops},stopCount:stations.length,bridge,direct,lookAtItem,setOption,dates:ctx.dates,cloud:on=>{sparse=on;refresh()},survey:on=>{laser=on;refresh()},foliage:n=>{vegetation=n;refresh()},look:aimView,walk,resize,setLight:n=>{lighting=n;refresh()},cross:on=>{
    river=null
    if(on&&mode===1680)return travelTo('hall')
    if(on&&mode===2026){const [u,v]=local(camera.position.x,camera.position.z);if(!walking||Math.abs(u)>1.12||v< -10.8||v>17.6)return false}
    following=on;before=performance.now();request();return true
   },startGate,stick:(x,y)=>{if(x||y)interrupt();joy={x,y};request()},boost:b=>{fast=b;request()},lift:v=>{if(v)interrupt();lift=v;request()},camera,request}
}
