import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {applyView, displayProfile} from '../../packages/renderer/shot.js';
import {presets,createScene} from './scene.js';
import {plan} from './map.js';

const el=id=>document.getElementById(id);
async function read(file){
 const r=await fetch(file);
 if(!r.ok)throw Error(file);
 return r;
}
async function world(context){
 const arrays=await Promise.all(['ground','valley','relief'].map(async k=>(await read(k+'.bin')).arrayBuffer()));
 const {scene,select}=createScene(arrays);
 const R=displayProfile(new T.WebGLRenderer({canvas:el('scene'),context,antialias:true}),T,.97);
 const camera=new T.PerspectiveCamera(46,1,.22,18000),controls=new OrbitControls(camera,R.domElement);
 controls.maxPolarAngle=1.49;controls.minDistance=3;controls.maxDistance=4700;
 function draw(){if(!R.domElement.hidden)R.render(scene,camera)}
 function resize(){
   R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight,false);
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();draw();
 }
 controls.addEventListener('change',draw);
 return {resize,zoom(k){camera.position.sub(controls.target).divideScalar(k).add(controls.target);controls.update()},
  show(i){
   const year=presets[i][4],view=select(i,innerWidth/innerHeight);
   controls.target.fromArray(view.target);
   applyView(camera,view,innerWidth,innerHeight);
   controls.update();resize();
   el('status').textContent=(year===2026?'Geometry study':'Historical reconstruction')+' · Drag to orbit · Pinch to zoom';
  }};
}
async function start(){
 const data=await (await read('audit.json')).json();
 const map=plan(el('plan'),data,el('status')),toggle=el('switch'),flags=el('flags');
 let view,flat=true,index=0,flag=false;
 const buttons=[...document.querySelectorAll('[data-preset]')];
 function show(i){
  if(flat&&i>2)i=0;
  index=i;
  el('plan').hidden=!flat;el('scene').hidden=flat;
  toggle.textContent=flat?'3D':'Plan';flags.setAttribute('aria-pressed',String(flag));
  for(const [j,b] of buttons.entries()){
   b.hidden=!view&&j>2;b.setAttribute('aria-pressed',String(i===j));
  }
  const [title,x,z,w]=presets[i];el('name').textContent=title;
  if(flat)map.focus(x,z,w,flag);else view.show(i);
 }
 buttons.forEach((b,i)=>b.onclick=()=>{if(i>2){flat=false;flag=false}show(i)});
 toggle.onclick=()=>{flag=false;flat=!flat;show(index)};
 flags.onclick=()=>{flat=true;flag=!flag;show(index)};
 for(const [id,f]of [['less',1/1.5],['more',1.5]])el(id).onclick=()=>(flat?map:view).zoom(f);
 window.onresize=()=>flat?map.draw():view.resize();
 show(0);
 const context=el('scene').getContext('webgl2',{antialias:true});
 if(!context){el('name').textContent='2026 plan · WebGL 2 unavailable';return}
 try{view=await world(context);toggle.hidden=false;flat=false;show(1)}
 catch(error){console.error(error);flat=true;view=null;toggle.hidden=true;show(0);el('name').textContent='Zborov · Plan view'}
}
start().catch(e=>{el('status').textContent='Could not load the geometry. Reload to try again.';console.error(e)});
