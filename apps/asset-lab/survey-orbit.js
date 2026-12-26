import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {assemble,studies} from './assets/scenes/survey.js';
import {finishLibrary} from './assets/materials/architecture.js';

export function orbit(canvas,key){
  const view=studies[key],scene=new T.Scene();
  const camera=new T.PerspectiveCamera(view.fov,4/3,.036,220);
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  const controls=new OrbitControls(camera,canvas);
  const sun=new T.DirectionalLight(0xffefda,2.42);
  const library=finishLibrary(false);
  const draw=()=>renderer.render(scene,camera);
  const resize=new ResizeObserver(()=>{
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    draw();
  });
  function release(){
    resize.disconnect();
    controls.dispose();
    scene.traverse(o=>{
      if(o.isMesh){o.geometry.dispose();o.material.dispose()}
    });
    library.dispose();sun.dispose();renderer.dispose();
    renderer.forceContextLoss();
  }
  try{
    const {group}=assemble(view.site,library);
    scene.background=new T.Color(0xa6c7df);
    scene.fog=new T.Fog(0xe7ece5,29,83);
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=key==='porch'?1.31:1.06;
    const direction=view.site==='snp'?[8,29,-25]:[23,27,21];
    sun.target.position.fromArray(view.target);
    sun.position.fromArray(direction).add(sun.target.position);sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-21,right:21,bottom:-21,top:21,far:85});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(2048);
    sun.shadow.bias=-.00012;sun.shadow.normalBias=.018;
    scene.add(group,sun,sun.target,new T.HemisphereLight(0xf4f9ff,0xd1c4ae,1.72));
    controls.maxPolarAngle=Math.PI*.51;controls.minDistance=.48;controls.maxDistance=58;
    camera.position.fromArray(view.eye);controls.target.fromArray(view.target);
    controls.update();controls.saveState();
    controls.addEventListener('change',draw);
    resize.observe(canvas);
    return {release,reset:()=>controls.reset()};
  }catch(e){release();throw e}
}
