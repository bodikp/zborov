import {gateApproach} from '../packages/world/geography.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,BoxGeometry} from 'three';
import {flightSurface} from '../packages/renderer/street-ground.js';
import {route,walker} from '../packages/world/dlha-luka.js';
import {streetWalk} from '../packages/renderer/navigation.js';

test('flight clearance respects transformed roofs and bounded terrain',()=>{
  const group=new Group(),roof=new Mesh(new BoxGeometry(9,12,8));
  roof.position.set(10,6,3);group.position.y=3;group.add(roof);
  const floor=flightSurface(group,[{at:[0,0]}]);
  assert.equal(floor(10,3),15);
  assert.equal(floor(200,0),Infinity);
});

function inputClock(t){
  const page=new EventTarget(),pad={firstElementChild:{style:{}},setPointerCapture(){},hasPointerCapture:()=>true,
    getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})};
  let next;
  for(const [name,value] of Object.entries({window:page,document:new EventTarget(),
    requestAnimationFrame:cb=>{next=cb;return 1},cancelAnimationFrame:()=>{next=null}})){
    const previous=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>previous?Object.defineProperty(globalThis,name,previous):delete globalThis[name]);
  }
  const key=(type,code,ctrlKey=false)=>page.dispatchEvent(Object.assign(new Event(type),{code,ctrlKey}));
  let time=performance.now();
  t.mock.method(performance,'now',()=>time);
  const tick=(ms=125)=>{const cb=next;next=null;time+=ms;cb?.(time)};
  return {page,pad,key,tick,pending:()=>next};
}

test('keyboard and touch take off, clear controls on blur, reject blocked landings and resume walking',t=>{
  const {page,pad,key,tick,pending}=inputClock(t);
  const actor={eye:[0,1.62,0],place(x,z){if(z<-.1)return false;this.eye=[x,1.62,z];return true},
    move(x,z){this.eye[0]+=x;this.eye[2]+=z}};
  let eye,target;
  const rise={},sink={};
  const controller=streetWalk({canvas:new EventTarget(),pad,rise,sink,view:{stand:shot=>{eye=shot.eye;target=shot.target}},
    surface:(x,z)=>z< -1?10:0});
  controller.enter(actor,[0,1.62,-1]);
  assert(controller.mode(true));
  key('keydown','KeyE');tick();key('keyup','KeyE');
  assert(eye[1]>2);
  const before=eye[1];
  rise.onkeydown({code:'Enter',preventDefault(){},stopPropagation(){}});
  pad.onpointerdown({pointerId:1,clientX:50,clientY:0,preventDefault(){}});
  tick();rise.onkeyup();pad.onlostpointercapture();
  assert(eye[1]>before&&eye[2]<-.1);
  assert.equal(controller.mode(false),false);
  assert(controller.flying);
  key('keydown','KeyW');tick();tick();tick();
  assert(eye[2]>=-1);
  page.dispatchEvent(new Event('blur'));
  assert.equal(pending(),null);
  controller.enter(actor,[0,1.62,-1]);
  assert(!controller.flying);
  controller.mode(true);key('keydown','KeyQ');tick();tick();tick();
  assert(eye[1]>=.6);
  assert(controller.mode(false));
  assert.equal(eye[1],1.62);
  key('keydown','ArrowUp');key('keydown','KeyL');tick();
  assert(eye[2]<0&&target[0]>eye[0]);
  key('keyup','ArrowUp');key('keyup','KeyL');
  const stopped=[...eye],right=target[0];
  key('keydown','ControlLeft',true);key('keydown','ArrowLeft',true);tick();
  assert.deepEqual(eye,stopped);
  assert(target[0]<right);
  key('keyup','ControlLeft');tick();
  assert.deepEqual(eye,stopped);
  key('keyup','ArrowLeft');
  key('keydown','KeyW');tick();assert(eye[2]<stopped[2]);
  controller.dispose();
  assert.equal(pending(),null);
});

test('Dlhá Lúka accepts a continuous keyboard traversal from Pánska to the gate and back',t=>{
  const {pad,key,tick}=inputClock(t);
  const body=walker();
  let yaw,previous;
  const view={stand({eye:[x,y,z],target:[u,,v]}){
    if(previous!==undefined)assert(Math.abs(y-previous)<.1,'camera step near '+[x,z]);
    previous=y;
    yaw=Math.atan2(u-x,v-z);
  }};
  const controller=streetWalk({canvas:new EventTarget(),pad,view});
  assert(body.place(...route[0]));
  controller.enter(body,[165,1.6,19]);
  function hold(code,seconds){
    key('keydown',code);
    for(let ms=seconds*1000;ms>0;ms-=50)tick(Math.min(ms,50));
    key('keyup',code);
    tick(10);
  }
  // Only keys after entry. Simulate a 20 Hz input clock at walking speed.
  for(const [x,z] of [...route.slice(1),...route.slice(0,-1).reverse()]){
    const [a,,b]=body.eye;
    const angle=Math.atan2(x-a,z-b)-yaw;
    const turn=Math.atan2(Math.sin(angle),Math.cos(angle));
    hold(turn>0?'KeyQ':'KeyE',Math.abs(turn)*2/Math.PI);
    hold('KeyW',Math.hypot(x-a,z-b)/1.7);
    assert(Math.hypot(x-body.eye[0],z-body.eye[2])<.001,'blocked at '+[x,z]);
  }
  controller.dispose();
});


test('castle root clearances follow the opening width and wall tangent',()=>{
  for(const rot of [0,.39,Math.PI/2,3.09])for(const width of [2.76,3.25]){
    const gate={x:-39,z:-28,width,rot},c=Math.cos(rot),s=Math.sin(rot);
    const inside=(u,v)=>gateApproach(gate,gate.x+c*u-s*v,gate.z+s*u+c*v);
    for(const sign of [-1,1]){
      assert(inside(0,0));
      assert(inside(sign*.49*width,sign*1.99*width));
      assert(!inside(sign*.51*width,0));
      assert(!inside(0,sign*2.01*width));
    }
  }
});
