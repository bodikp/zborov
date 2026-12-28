import {Euler,PerspectiveCamera,Vector3} from 'three';
import {axes,turnLens,walkSpeed} from './renderer/navigation.js';
import {buildStreetGround,pedestrian} from './renderer/street-ground.js';
import {kosiceGround} from './assets/scenes/kosice-ground.js';

// Step off the guided path at the current distance. Pausing, pointer drags
// and walking never change the saved point on the comparison route.
export function manualWalk(live,canvas,guide){
  const sk=navigator.language.startsWith('sk');
  const button=document.getElementById('freeWalk'),pad=document.getElementById('walkPad');
  const help=document.getElementById('walkHelp'),guided=document.getElementById('walk');
  const camera=new PerspectiveCamera(65),look=new Euler(0,0,0,'YXZ'),forward=new Vector3();
  const events=new AbortController(),options={signal:events.signal};
  let active=false,body,ground,drag,frame,last,keys={},stick={x:0,y:0};
  function label(){
    button.setAttribute('aria-pressed',String(active));
    button.textContent=active?(sk?'Späť na trasu':'Back to route'):(sk?'Voľná chôdza':'Walk freely');
    help.textContent=active?(sk?'Pohyb WASD, šípky alebo ovládač · Rozhliadnutie ťahaním':'Move with WASD, arrows or the pad · Drag to look · Q/E to turn'):'';
    pad.hidden=!active;
    guided.hidden=active;
  }
  function show(){
    const eye=body.eye;
    camera.getWorldDirection(forward);
    live.stand({eye,target:forward.add(new Vector3(...eye)).toArray(),fov:65});
  }
  function clear(){
    keys={};drag=null;stick={x:0,y:0};
    cancelAnimationFrame(frame);frame=0;
    pad.firstElementChild.style.transform='';
  }
  function leave(){
    if(!active)return;
    clear();active=false;label();
  }
  function tick(now){
    frame=0;
    const dt=Math.min((now-last)/1000,.12);last=now;
    const {x,z}=axes(keys,stick,0),yaw=Number(!!keys.KeyE)-Number(!!keys.KeyQ);
    if(!active||(!x&&!z&&!yaw))return;
    const c=Math.cos(look.y),s=Math.sin(look.y);
    const d=dt*(keys.ShiftLeft?walkSpeed:1.7)/Math.max(1,Math.hypot(x,z));
    if(yaw)turnLens(camera,look,yaw*310*dt,0);
    body.move((x*c+z*s)*d,(z*c-x*s)*d);
    show();frame=requestAnimationFrame(tick);
  }
  function start(){
    if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  button.hidden=false;label();
  button.onclick=()=>{
    if(active){leave();guide.update();return}
    guide.pause();
    ground??=kosiceGround(live,buildStreetGround);
    const {eye,target}=guide.pose();
    body=pedestrian(ground,[eye[0],eye[2]]);
    camera.position.fromArray(eye);
    camera.lookAt(...target);look.setFromQuaternion(camera.quaternion,'YXZ');
    active=true;label();show();canvas.focus({preventScroll:true});
  };
  window.addEventListener('keydown',e=>{
    if(!active||e.metaKey||e.ctrlKey||e.altKey||!/^((Key[WASDQE])|Arrow(Up|Down|Left|Right)|ShiftLeft)$/.test(e.code))return;
    e.preventDefault();keys[e.code]=true;start();
  },options);
  window.addEventListener('keyup',e=>{delete keys[e.code]},options);
  window.addEventListener('blur',clear,options);
  document.addEventListener('visibilitychange',clear,options);
  canvas.addEventListener('pointerdown',e=>{
    if(!active)return;
    canvas.setPointerCapture(e.pointerId);drag=e;
  },options);
  canvas.addEventListener('pointermove',e=>{
    if(!active||e.pointerId!==drag?.pointerId)return;
    turnLens(camera,look,e.clientX-drag.clientX,e.clientY-drag.clientY);drag=e;show();
  },options);
  canvas.addEventListener('lostpointercapture',()=>{drag=null},options);
  function drive(e){
    if(!pad.hasPointerCapture(e.pointerId))return;
    const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;
    const n=Math.max(.78,Math.hypot(x,y));
    stick={x:x/n,y:y/n};
    pad.firstElementChild.style.transform='translate('+stick.x*28+'px,'+stick.y*28+'px)';
    start();
  }
  pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);drive(e)};
  pad.onpointermove=drive;
  pad.onlostpointercapture=()=>{stick={x:0,y:0};pad.firstElementChild.style.transform=''};
  return {leave,dispose(){leave();events.abort();button.onclick=null}};
}
