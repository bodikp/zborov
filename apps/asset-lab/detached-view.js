import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {sunSky,displaySize,createRenderer,present} from './rendering.js';
import {finishLibrary} from './assets/materials/architecture.js';
import {buildDetached} from './assets/scenes/detached.js';
import {overheadFrame} from './assets/architecture/detached-layout.js';

export function propertyView(canvas){
 const renderer=createRenderer(T,'outdoor',{canvas,antialias:true});
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene(),library=finishLibrary();
 scene.background=new T.Color(0xdde6e5);
 const camera=new T.PerspectiveCamera(37,1,.14,540);
 const above=new T.OrthographicCamera(-1,1,1,-1,.1,350);
 above.up.set(0,0,-1);
 const controls=new OrbitControls(camera,canvas);
 controls.maxPolarAngle=Math.PI*.488;
 controls.minDistance=2;controls.maxDistance=170;
 const {sun}=sunSky(scene,{color:0xfff1dc,strength:2.55,fill:1.76,ground:0xc1b799});
 sun.position.set(-17,23,18);
 Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.5,far:80});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.mapSize.setScalar(2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00012;
 const render=()=>{if(!canvas.hidden)present(renderer,scene,mode==='above'?above:camera)};
 controls.addEventListener('change',render);
 let group,last,mode;
 function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
  displaySize(renderer,w,h);
 }
 function fit(){
  size();
  controls.enabled=mode!=='above';
  if(mode==='above'){
   const {cx,cz,size}=overheadFrame(last.footprint);
   const half=size/2,aspect=camera.aspect;
   above.right=half*Math.max(1,aspect);above.left=-above.right;
   above.top=half*Math.max(1,1/aspect);above.bottom=-above.top;
   above.position.set(cx,100,cz);above.lookAt(cx,0,cz);
   above.updateProjectionMatrix();
   render();return;
  }
  const street=mode==='street';
  const p=last,depth=p.depth;
  const distance=street?Math.max(1.95*p.height,2*p.width/camera.aspect,16):
    Math.max(1.58*(p.setback-p.rear),1.77*(p.right-p.left+depth*.48)/camera.aspect);
  controls.target.set(0,p.height*(street?.38:.18),street?0:-depth*.12);
  const dir=street?new T.Vector3(0,.015,1):new T.Vector3(.53*(p.entrance.side||1),.86,1);
  camera.position.copy(controls.target).addScaledVector(dir.normalize(),distance);
  controls.update();
  render();
 }
 return {
  update(plan,look,nextMode){
   const next=buildDetached(plan,look,library).group;
   if(group){
    scene.remove(group);
    group.traverse(obj=>{if(obj.isMesh){obj.material.dispose();obj.geometry.dispose()}});
   }
   group=next;scene.add(group);
   const reset=plan!==last||mode!==nextMode;
   last=plan;mode=nextMode;
   if(reset)fit();else render();
  },
  resize(){if(group&&!canvas.hidden)fit()}
 };
}
