import {routeMap} from './presov-path.js';
import {drape} from '../../packages/world/presov-terrain.js';
import {PerspectiveCamera,Euler,Vector3} from 'three';
import {urbanView} from '../asset-lab/urban-view.js';
import {contactShadows} from '../asset-lab/contact-shadows.js';
import {compose} from '../../assets/scenes/presov.js';
import {axes,turnLens,walkSpeed} from '../../packages/renderer/navigation.js';
import {streetGround,pedestrian} from '../../packages/world/presov.js';
import {routes} from '../../worlds/sk/presov/2026/world.json';

const $=id=>document.getElementById(id);
const canvas=$('view'),menu=$('destination'),stops=routes[0].stops;
let sk=navigator.language.startsWith('sk'),lost=false;
function translate(){
  const t=(en,local)=>sk?local:en;
  document.documentElement.lang=sk?'sk':'en';
  $('language').textContent=sk?'EN':'SK';
  $('reset').textContent=t('Reset','Späť na bod');
  $('light').textContent=t('Afternoon','Popoludnie');
  $('help').textContent=t('Walk with WASD, arrows or the pad · Drag to look · Q/E turn','Pohyb WASD, šípky alebo ovládač · Rozhliadnite sa ťahaním · Q/E otočenie');
  $('back').textContent=$('back').hasAttribute('data-home')?'Zborov':t('Guided walk','Prehliadka');
  menu.setAttribute('aria-label',t('Starting point','Štartovací bod'));
  for(const [i,stop] of stops.entries())menu.options[i].textContent=(i+1)+' · '+t(stop.en,stop.sk);
  if(lost)$('status').textContent=t('WebGL 2 unavailable. Reload or open the guided walk.','WebGL 2 nie je dostupné. Obnovte stránku alebo otvorte prehliadku.');
}
for(const stop of stops)menu.add(new Option(stop.en,stop.id));
$('language').onclick=()=>{sk=!sk;translate()};
translate();
function fail(){lost=true;$('status').hidden=false;translate()}
function visit(){
  const map=routeMap($('map'),stops);
  let ground;
  const live=urbanView(canvas,document.createElement('div'),fail,{
    compose(){
      const model=compose({survey:true});
      ground=streetGround(model);
      // Use the sky for glass during free travel. Local probes require
      // eighteen additional full-scene draws on entry and daylight change.
      model.reflections=[];
      return drape(model);
    },
    centre:[0,8,0],sunVector:[156,184,144],sky:true,postprocess:contactShadows
  });
  const camera=new PerspectiveCamera(68),look=new Euler(0,0,0,'YXZ'),forward=new Vector3();
  const body=pedestrian(ground,stops[0].at);
  let keys={},stick={x:0,y:0},frame=0,last=0,drag;
  function show(){
    const eye=body.eye;
    map(eye,look.y);
    camera.position.fromArray(eye);
    camera.getWorldDirection(forward);
    live.stand({eye,target:forward.add(camera.position).toArray(),fov:camera.fov});
  }
  function clear(){
    keys={};stick={x:0,y:0};drag=null;
    $('pad').firstElementChild.style.transform='';
    cancelAnimationFrame(frame);frame=0;
  }
  function reset(){
    clear();
    const stop=stops.find(s=>s.id===location.hash.slice(1))??stops[0];
    menu.value=stop.id;
    if(!body.place(...stop.at))throw Error('Blocked '+stop.id);
    camera.position.fromArray(body.eye);
    camera.lookAt(stop.look[0],stop.look[1]+body.eye[1]-1.62,stop.look[2]);
    look.setFromQuaternion(camera.quaternion);
    show();
  }
  menu.onchange=()=>{location.hash=menu.value;canvas.focus()};
  window.addEventListener('hashchange',reset);
  $('reset').onclick=()=>{reset();canvas.focus()};
  $('light').onclick=e=>{
    const on=e.target.getAttribute('aria-pressed')!=='true';
    e.target.setAttribute('aria-pressed',String(on));live.daylight(on);
  };
  function tick(time){
    frame=0;
    const dt=Math.min(.12,Math.max(0,time-last)/1000);last=time;
    const {x,z}=axes(keys,stick,0),yaw=Number(!!keys.KeyE)-Number(!!keys.KeyQ);
    if(!x&&!z&&!yaw)return;
    if(yaw)turnLens(camera,look,yaw*dt*310,0);
    const c=Math.cos(look.y),s=Math.sin(look.y);
    const d=dt*(keys.ShiftLeft?walkSpeed:1.7)/Math.max(1,Math.hypot(x,z));
    body.move((x*c+z*s)*d,(z*c-x*s)*d);
    show();frame=requestAnimationFrame(tick);
  }
  function start(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
  window.addEventListener('keydown',e=>{
    if(e.target===menu||e.altKey||e.ctrlKey||e.metaKey||!/^((Key[WASDQE])|Arrow(Up|Down|Left|Right)|ShiftLeft)$/.test(e.code))return;
    e.preventDefault();keys[e.code]=true;start();
  });
  window.addEventListener('keyup',e=>{delete keys[e.code]});
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',clear);
  canvas.onpointerdown=e=>{canvas.focus();canvas.setPointerCapture(e.pointerId);drag=e};
  canvas.onpointermove=e=>{
    if(drag?.pointerId!==e.pointerId)return;
    turnLens(camera,look,e.clientX-drag.clientX,e.clientY-drag.clientY);drag=e;show();
  };
  canvas.onlostpointercapture=()=>{drag=null};
  const pad=$('pad');
  function drive(e){
    if(!pad.hasPointerCapture(e.pointerId))return;
    const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;
    const n=Math.max(.8,Math.hypot(x,y));stick={x:x/n,y:y/n};
    pad.firstElementChild.style.transform='translate('+stick.x*r.width*.31+'px,'+stick.y*r.height*.31+'px)';
    start();
  }
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);drive(e)};
  pad.onpointermove=drive;
  pad.onlostpointercapture=()=>{stick={x:0,y:0};pad.firstElementChild.style.transform=''};
  reset();$('status').hidden=true;
}
try{visit()}catch(error){console.error(error);fail()}
