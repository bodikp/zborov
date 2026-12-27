import * as T from 'three';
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
  let backdrop,disposed=false;
  if(sky){
    // The cloud strip supplied by the Lab covers the upper hemisphere.
    // Add a neutral ground return before Three builds its reflection map.
    const dome=document.createElement('canvas');
    dome.width=1024;dome.height=512;
    const ctx=dome.getContext('2d'),image=new Image();
    image.onload=()=>{
      if(disposed)return;
      ctx.fillStyle='#919689';ctx.fillRect(0,0,1024,512);
      ctx.drawImage(image,0,0,1024,256);
      backdrop=new T.CanvasTexture(dome);
      backdrop.mapping=T.EquirectangularReflectionMapping;
      backdrop.colorSpace=T.SRGBColorSpace;
      scene.background=scene.environment=backdrop;
      scene.environmentIntensity=.28;
      draw();
    };
    image.src='assets/scenes/kloofendal-sky.webp';
  }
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
  scene.add(...lights,sun,sun.target,new T.HemisphereLight(0xf7f7ff,0xcab8a2,sky?1.32:1.84),model.group);
  const controls=new OrbitControls(camera,canvas);
  controls.minDistance=.45;
  controls.maxDistance=310;
  controls.maxPolarAngle=Math.PI*.63;
  const effect=postprocess?.(renderer),display=effect||renderer;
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
    parts:model.parts,
    daylight(afternoon){
      sun.position.copy(sun.target.position).add(new T.Vector3(...(afternoon?[-154,125,103]:sunVector)));
      updateLayers();
    },
    show(view){
      for(const [part,input] of switches)if(!part.visible){
        part.visible=input.checked=true;
        renderer.shadowMap.needsUpdate=true;
      }
      camera.position.fromArray(view.eye);
      camera.fov=view.fov;
      controls.target.fromArray(view.target);
      controls.update();resize();draw();
    },
    dispose(){
      disposed=true;
      if(frame)cancelAnimationFrame(frame);
      observer.disconnect();controls.dispose();
      canvas.removeEventListener('webglcontextlost',onLoss);
      effect?.dispose();backdrop?.dispose();model.dispose();renderer.dispose();layers.replaceChildren();
    }
  };
}
