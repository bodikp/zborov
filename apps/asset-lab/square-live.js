import * as T from 'three';
import {contactShadows} from './contact-shadows.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {frontageView} from './square-camera.js';
import {cathedralLights,compose,square} from './assets/scenes/kosice.js';

// All cameras share this one set of meshes. Update the static shadow map
// only when a layer changes. An idle study has no animation loop.
export function viewer(canvas,layers,onLoss){
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.16;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,4/3,.075,800);
  scene.background=new T.Color(0xc9d8df);
  const sun=new T.DirectionalLight(0xfff0db,3.55);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-145,right:145,bottom:-145,top:145,near:10,far:520});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.11;
  sun.shadow.bias=-.00018;
  sun.target.position.fromArray(square.centre);
  sun.position.copy(sun.target.position).add(new T.Vector3(143,189,132));
  const model=compose();
  model.group.updateMatrixWorld();
  const buildings=['Hlavná','St Michael','Urban Tower','St Elisabeth','Trees'].map(id=>model.parts[id]);
  scene.add(...cathedralLights(),sun,sun.target,new T.HemisphereLight(0xf7f7ff,0xcab8a2,1.84),model.group);
  const controls=new OrbitControls(camera,canvas);
  controls.minDistance=.45;
  controls.maxDistance=310;
  controls.maxPolarAngle=Math.PI*.63;
  const contact=contactShadows(renderer),display=contact||renderer;
  let frame;
  function draw(){
    if(canvas.hidden||frame)return;
    frame=requestAnimationFrame(()=>{
      frame=null;
      if(!canvas.hidden)display.render(scene,camera);
    });
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    draw();
  }
  function updateLayers(){
    renderer.shadowMap.needsUpdate=true;
    draw();
  }
  const switches=[];
  for(const [name,part] of Object.entries(model.parts)){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';
    input.checked=true;
    input.onchange=()=>{part.visible=input.checked;updateLayers()};
    label.append(input,name);
    layers.append(label);switches.push([part,input]);
  }
  controls.addEventListener('change',draw);
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('webglcontextlost',onLoss,{once:true});
  return {
    frontage:h=>frontageView(h,buildings),
    show(view){
      for(const [part,input] of switches)part.visible=input.checked=true;
      camera.position.fromArray(view.eye);
      camera.fov=view.fov;
      controls.target.fromArray(view.target);
      controls.update();resize();updateLayers();
    },
    dispose(){
      observer.disconnect();controls.dispose();
      canvas.removeEventListener('webglcontextlost',onLoss);
      contact?.dispose();model.dispose();renderer.dispose();layers.replaceChildren();
    }
  };
}
