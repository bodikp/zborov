import {sunSky,displaySize,present} from './rendering.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mountSurvey,village} from './g7-scene.js';
import {threshold,studyLots} from '../../assets/scenes/threshold.js';
import {createRenderer} from '../../packages/renderer/runtime.js';
import {softwareGPU} from '../../packages/renderer/shot.js';
import {random} from '../../assets/vegetation/geometry.js';

let survey;
function ground(){
 return survey??=Promise.all(['ground','valley','relief'].map(async k=>{
  const response=await fetch('./world/'+k+'.bin');
  if(!response.ok)throw Error('Terrain '+k);
  return response.arrayBuffer();
 })).then(mountSurvey);
}
const next=()=>new Promise(r=>requestAnimationFrame(r));
const V=p=>new T.Vector3(...p);
function grain(){
 const rng=random(2127),texels=new Uint8Array(256*256*4);
 for(let i=0;i<texels.length;i+=4){
  const c=Math.floor(rng(32,234));
  texels.set([c,c,c,255],i);
 }
 const t=new T.DataTexture(texels,256,256);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t;
}
function stipple(root,tex){
 root.traverse(o=>{
  if(!o.isMesh||!o.visible||['Canopy','Blades','Twigs'].includes(o.name))return;
  const mat=o.material;
  if(mat.map||mat.isShaderMaterial||o.name.endsWith('glass'))return;
  const roof=/ · (ceramic|tile|slate|metal)$/.test(o.name);
  mat.customProgramCacheKey=()=>roof?'g7-roof':'g7-stipple';
  mat.onBeforeCompile=s=>{
   s.uniforms.grit={value:tex};
   s.vertexShader='varying vec3 vSite;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vSite=(modelMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader='varying vec3 vSite; uniform sampler2D grit;\n'+s.fragmentShader.replace('#include <color_fragment>',
    `#include <color_fragment>
     vec2 p=vSite.xz+vSite.y*vec2(.731,.519);
     float h=texture2D(grit,p*.418).r;
     float stains=texture2D(grit,p*.006).g;
     diffuseColor.rgb*=(.69+.63*h)*(.80+.41*stains);
     ${roof?'diffuseColor.rgb*=.89+.09*cos(53.*vSite.y);':''}`);
  };
 });
}
export function createLive(canvas){
 const renderer=createRenderer(T,'lab',{canvas}),software=softwareGPU(renderer.getContext());
 const camera=new T.PerspectiveCamera(52,1,.04,3800);
 const scene=new T.Scene(),controls=new OrbitControls(camera,canvas);
 const {sun,hemi:sky}=sunSky(scene,{color:0xffe5c4,strength:3.26,sky:0xf3f7ff,ground:0xc0aa91,fill:1.68});
  scene.background=new T.Color(0xb5c9d7);
 scene.fog=new T.FogExp2(0xc2d2dc,.0065);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(software?768:2048);
 Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:.3,far:105});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00021;sun.shadow.normalBias=.026;
 const texture=grain(),keys=new Set(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
 const draw=()=>present(renderer,scene,camera);
 let item,walkMode=false,raf,drag,held=0,auto,session=0,measuring=false,prior;
 const lastPose=new T.Matrix4();let lastLight;
 function resize(){
  if(canvas.hidden||!canvas.clientWidth||measuring)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  displaySize(renderer,w,h,undefined,software,software?(walkMode?.58:.82):devicePixelRatio);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  if(item)draw();
 }
 new ResizeObserver(resize).observe(canvas);
 controls.addEventListener('change',()=>{if(!walkMode&&item)draw()});
 controls.maxPolarAngle=1.55;controls.minDistance=1.2;controls.maxDistance=125;
 function light(where,reverse=false){
  sun.target.position.copy(where);
  sun.position.copy(where).add(reverse?V([-28,33,24]):V([33,35,-21]));
  renderer.shadowMap.needsUpdate=true;resize();
 }
 function stop(){
  session++;measuring=false;cancelAnimationFrame(raf);raf=0;keys.clear();auto=drag=null;held=0;
  if(item){
   scene.remove(item.root);
   if(item.dispose)item.dispose();
   else item.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();if(o.isInstancedMesh)o.dispose()}});
   item=null;
  }
  walkMode=false;controls.enabled=false;
 }
 function view(pose){
  if(!item||walkMode)return;
  const s=item.camera(pose);
  camera.position.fromArray(s.eye);camera.fov=s.fov;camera.updateProjectionMatrix();
  controls.target.fromArray(s.target);controls.update();draw();
 }
 async function show(book,id,detail,pose){
  const n=session;await ground();if(n!==session)return;
  item=village(book,id,detail);scene.add(item.root);
  if(detail)stipple(item.root,texture);
  controls.enabled=true;camera.rotation.order='XYZ';camera.near=.108;
  sky.intensity=1.68;scene.fog.density=.0065;
  light(V(item.camera().target),item.current.reference);view(pose);
 }
 function reset(back=false){
  if(!walkMode||measuring)return;
  auto=null;
  camera.position.fromArray(back?item.route.at(-1):item.start);
  camera.lookAt(V(back?item.route.at(-2):item.look));
 }
 function inside(){
  if(!walkMode||measuring)return;
  auto=null;
  const pos=Object.values(item.destinations)[0]??item.route.at(-1);
  const index=item.route.findIndex(p=>V(p).distanceTo(V(pos))<.001);
  // Look into the room along the final leg, away from the doorway.
  const target=V(pos).multiplyScalar(2).sub(V(item.route[index-1]??item.entry));
  target.y=pos[1]-.21*Math.hypot(target.x-pos[0],target.z-pos[2]);
  camera.position.fromArray(pos);camera.lookAt(target);
 }
 function tour(back){
  if(!walkMode||measuring)return;
  reset(back);
  auto=(back?[...item.route].reverse():item.route).slice(1).map(V);
 }
 function move(dt){
  if(!walkMode)return;
  if(held||keys.size)auto=null;
  if(auto?.length){
   dir.subVectors(auto[0],camera.position);dir.y=0;
   const d=dir.length();dir.normalize();
   const dest=new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().lookAt(camera.position,camera.position.clone().add(dir),up));
   camera.quaternion.rotateTowards(dest,dt*3.7);
   const travel=Math.min(d,dt*1.25);
   if(camera.quaternion.angleTo(dest)<.55)item.step(camera.position,dir,travel);
   if(Math.hypot(camera.position.x-auto[0].x,camera.position.z-auto[0].z)<.001)auto.shift();
  }else if(held||keys.size){
   const down=(...k)=>+k.some(v=>keys.has(v));
   const dz=held+down('w','arrowup')-down('s','arrowdown'),dx=down('d','arrowright')-down('a','arrowleft');
   dir.set(dx,0,-dz).normalize().applyAxisAngle(up,camera.rotation.y);
   item.step(camera.position,dir,dt*1.74);
  }
 }
 function tick(t){
  if(!walkMode||measuring)return;
  const dt=Math.min(.1,(t-prior)/1000);prior=t;
  move(dt);camera.updateMatrix();
  if(!camera.matrix.equals(lastPose)||lastLight!==item.root.userData.light){
   draw();lastPose.copy(camera.matrix);lastLight=item.root.userData.light;
  }
  raf=requestAnimationFrame(tick);
 }
 function walk(i){
  item=threshold(i);scene.add(item.root);
  lastLight=null;lastPose.identity();
  walkMode=true;controls.enabled=false;camera.rotation.order='YXZ';camera.fov=66;camera.near=.033;
  sky.intensity=1.36;scene.fog.density=.009;
  reset();light(V(item.look));prior=performance.now();raf=requestAnimationFrame(tick);
  return item;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(walkMode&&!measuring){auto=null;drag=e;canvas.setPointerCapture(e.pointerId)}
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.pointerId!==e.pointerId)return;
  camera.rotation.y-=(e.clientX-drag.clientX)*.005;
  camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-(e.clientY-drag.clientY)*.005,-1.48,1.48);
  drag=e;
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{drag=null});
 for(const b of document.querySelectorAll('[data-go]')){
  b.onpointerdown=e=>{if(!measuring){b.setPointerCapture(e.pointerId);held=Number(b.dataset.go)}};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{held=0};
 }
 window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(walkMode&&!measuring&&e.target.tagName!=='SELECT'&&['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){
   e.preventDefault();keys.add(k);
  }
 });
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 window.addEventListener('blur',()=>{held=0;keys.clear()});
 async function benchmark(report){
  if(!walkMode||measuring)return;
  const id=session,results=[],path=item.route.map(V),save=camera.clone();
  const lengths=[0];
  for(let i=1;i<path.length;i++)lengths.push(lengths.at(-1)+path[i-1].distanceTo(path[i]));
  measuring=true;cancelAnimationFrame(raf);auto=null;
  renderer.setPixelRatio(1);renderer.setSize(1280,720,false);camera.aspect=16/9;camera.updateProjectionMatrix();
  const point=t=>{
   const d=t*lengths.at(-1),j=Math.max(1,lengths.findIndex(q=>q>=d));
   return path[j-1].clone().lerp(path[j],(d-lengths[j-1])/(lengths[j]-lengths[j-1]||1));
  };
  for(let run=0;run<=3;run++){
   const samples=[];
   let last=await next();
   for(let i=0;i<120;i++){
    if(id!==session)return;
    const t=i/120;
    camera.position.copy(point(t));const target=point(Math.min(1,t+.02));target.y=camera.position.y;
    camera.lookAt(target);draw();
    const start=await next();samples.push(start-last);last=start;
    if(id!==session)return;
    if(i%30===0)report((run?run+'/3':'…')+'   ·   '+Math.round(t*100)+'%');
   }
   if(run)results.push(+samples.sort((a,b)=>a-b)[113].toFixed(1));
  }
  if(id!==session)return;
  camera.copy(save);measuring=false;resize();prior=performance.now();raf=requestAnimationFrame(tick);return results;
 }
 return {lots:studyLots,walk,stop,show,view,reset,inside,tour,benchmark};
}
