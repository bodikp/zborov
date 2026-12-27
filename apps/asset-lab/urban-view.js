import * as T from 'three';
import {urbanSky} from './urban-sky.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
// All cameras share this one set of meshes. Update the static shadow map
// only when a layer changes. An idle study has no animation loop.
export function urbanView(canvas,layers,onLoss,{compose,centre,lights=[],sunVector=[143,189,132],sky=false,postprocess}){
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=sky?1.06:1.16;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,4/3,.075,800);
  scene.background=new T.Color(0xc9d8df);
  if(sky)scene.fog=new T.FogExp2(0xcdd6db,.00235);
  let backdrop,disposed=false;
  const ready=sky?urbanSky().then(texture=>{
    if(!texture)return;
    if(disposed){texture.dispose();return}
    scene.background=scene.environment=backdrop=texture;
    scene.environmentIntensity=.39;
    draw();
  }):Promise.resolve();
  const sun=new T.DirectionalLight(0xfff0db,3.55);
  sun.castShadow=true;
  const size=sky?Math.min(4096,renderer.capabilities.maxTextureSize):2048;
  sun.shadow.mapSize.set(size,size);
  Object.assign(sun.shadow.camera,{left:-145,right:145,bottom:-145,top:145,near:10,far:520});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=sky?.048:.11;
  sun.shadow.bias=sky?-.000066:-.00018;
  sun.target.position.fromArray(centre);
  sun.position.copy(sun.target.position).add(new T.Vector3(...sunVector));
  const model=compose();
  model.group.updateMatrixWorld();
  scene.add(...lights,sun,sun.target,new T.HemisphereLight(0xf7f7ff,0xcab8a2,sky?1.64:1.84),model.group);
  const controls=new OrbitControls(camera,canvas);
  controls.minDistance=.45;
  controls.maxDistance=310;
  controls.maxPolarAngle=Math.PI*(sky?.935:.63);
  function pose(view){
    camera.position.fromArray(view.eye);
    camera.fov=view.fov;
    camera.updateProjectionMatrix();
    controls.target.fromArray(view.target);
    controls.update();
    draw();
  }
  const effect=postprocess?.(renderer),display=effect||renderer;
  // Keep at most one submitted walk frame in flight. A software WebGL
  // backend can otherwise queue seconds of old poses behind a pause.
  const gl=renderer.getContext();
  let frame,fence;
  function draw(){
    if(canvas.hidden||frame)return;
    frame=requestAnimationFrame(()=>{
      frame=null;
      if(canvas.hidden||disposed)return;
      if(fence){
        if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){draw();return}
        gl.deleteSync(fence);
        fence=null;
      }
      display.render(scene,camera);
      if(sky)fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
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
    parts:model.parts,ready,
    daylight(afternoon){
      sun.position.copy(sun.target.position).add(new T.Vector3(...(afternoon?[-154,125,103]:sunVector)));
      updateLayers();
    },
    pose,
    show(view){
      for(const [part,input] of switches)if(!part.visible){
        part.visible=input.checked=true;
        renderer.shadowMap.needsUpdate=true;
      }
      pose(view);
      resize();
    },
    dispose(){
      disposed=true;
      if(frame)cancelAnimationFrame(frame);
      if(fence)gl.deleteSync(fence);
      observer.disconnect();controls.dispose();
      canvas.removeEventListener('webglcontextlost',onLoss);
      effect?.dispose();backdrop?.dispose();model.dispose();renderer.dispose();layers.replaceChildren();
    }
  };
}
