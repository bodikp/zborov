import {worldView} from './view.js';
import {cameraMotion} from './diagnostics.js';
import {streetDaylight} from './lighting.js';
import {urbanSky} from './sky.js';
import {streetShadows} from './entrance-shadows.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {reflectiveFloor} from './reflective-floor.js';
import {localReflection} from './probe.js';
// All cameras share this one set of meshes. Update the static shadow map
// only when a layer changes. An idle study has no animation loop.
export function streetView(canvas,onLoss,options,planting,{full=false}={}){
  const {compose,centre,lights=[],sky=true,shadows,floor,haze=0,polar=.63}=options;
  const camera=new T.PerspectiveCamera(48,4/3,.075,800);
  const view=worldView({canvas,camera,full,exposure:sky?1.06:1.16});
  const {renderer,scene,settings}=view;
  scene.background=new T.Color(0xc9d8df);
  if(haze)scene.fog=new T.FogExp2(0xcdd6db,haze);
  let backdrop,disposed=false;
  const ready=sky?urbanSky().then(texture=>{
    if(disposed){texture?.dispose();return}
    if(!texture){refreshProbe=true;draw();return}
    scene.background=scene.environment=backdrop=texture;
    refreshProbe=true;
    draw();
  }):Promise.resolve();
  const daylight=streetDaylight(renderer,scene,view,options);
  const motion=cameraMotion();
  const model=compose();
  const landscape=planting(model,settings,()=>{if(!disposed)updateLayers()});
  model.group.updateMatrixWorld();
  scene.add(...lights,model.group);
  const controls=new OrbitControls(camera,canvas);
  controls.minDistance=.45;
  controls.maxDistance=310;
  controls.maxPolarAngle=Math.PI*polar;
  function pose(shot,orbit=true){
    if(scene.fog)scene.fog.density=shot.haze??haze;
    camera.near=shot.near??.075;
    camera.far=shot.far??800;
    shift=shot.shift??0;
    shiftX=shot.shiftX??0;
    controls.enabled=orbit;
    view.pose(shot);
    if(orbit){
      // Preserve a registered horizon when OrbitControls calls lookAt.
      if(shot.roll)camera.up.applyQuaternion(camera.quaternion);
      controls.target.fromArray(shot.target);
      controls.update();
    }
    draw();
  }
  const effect=floor&&reflectiveFloor(renderer,floor);
  // Keep at most one submitted walk frame in flight. A software WebGL
  // backend can otherwise queue seconds of old poses behind a pause.
  const gl=renderer.getContext();
  let fence;
  // Capture the street across from the glazing. Reuse it while orbiting.
  // The glass must stay out of the capture to avoid sampling its own target.
  let frame,shift=0,shiftX=0,refreshProbe=!sky;
  const touch=matchMedia('(pointer: coarse)').matches;
  const reflections=settings.reflections?(model.reflections??(model.reflection?[model.reflection]:[]))
    .filter(probe=>!probe.desktop||!touch):[];
  const probes=new Map();
  for(const {mesh,eye,radius} of reflections){
    if(radius)localReflection(mesh.material,eye,radius);
  }
  function reflect(){
    if(!reflections.length||!refreshProbe)return;
    focusShadow(true);
    model.foliage?.select();
    const visible=reflections.map(({mesh})=>mesh.visible);
    // Freeze all reflective surfaces together. A second capture must not
    // contain an earlier reflection or depend on the order of the layers.
    for(const {mesh} of reflections)mesh.visible=false;
    try{
      for(const {mesh,eye,size=256,intensity=.83} of reflections){
        if(!mesh.parent.visible)continue;
        if(!probes.has(mesh)){
          const target=new T.WebGLCubeRenderTarget(size);
          const probe=new T.CubeCamera(.1,400,target);
          probe.position.fromArray(eye);
          probes.set(mesh,probe);
          mesh.material.envMap=target.texture;
          mesh.material.envMapIntensity=intensity;
          mesh.material.needsUpdate=true;
        }
        probes.get(mesh).update(renderer,scene);
      }
      if(model.foliage)renderer.shadowMap.needsUpdate=true;
      refreshProbe=false;
    }finally{
      reflections.forEach(({mesh},i)=>{mesh.visible=visible[i]});
    }
  }
  // Reproject only when a threshold is crossed. Moving the sun and
  // its target together keeps the direction of daylight unchanged.
  const region=streetShadows(shadows);
  let currentFocus;
  function focusShadow(wide=false){
    const focus=region(camera.position,wide||model.exteriorOnly===false);
    if(focus===currentFocus)return;
    daylight.focus(focus?.centre??centre,focus?.radius);
    currentFocus=focus;
  }
  const reduced=model.animate&&matchMedia('(prefers-reduced-motion: reduce)');
  let dirty=false;
  function draw(){dirty=true;schedule()}
  function schedule(){
    if(canvas.hidden||frame)return;
    frame=requestAnimationFrame(now=>{
      frame=null;
      if(canvas.hidden||disposed)return;
      if(fence){
        if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){schedule();return}
        gl.deleteSync(fence);
        fence=null;
      }
      camera.updateMatrixWorld();
      const moved=motion(camera);
      const focal=canvas.height*camera.projectionMatrix.elements[5]/2;
      if(model.detail?.update(camera,focal))renderer.shadowMap.needsUpdate=true;
      landscape.update(camera,focal);
      reflect();
      focusShadow();
      model.foliage?.select(camera);
      const animated=!settings.software&&model.animate&&!reduced.matches&&model.animate(camera,now*.001);
      const moving=moved||!!animated;
      const {refining}=view.draw({moving,resume:!dirty&&!moving,before:effect?.capture});
      dirty=false;
      if(refining||animated||(moved&&settings.still))schedule();
      if(sky)fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    });
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    view.resize(w,h,shift,shiftX);
    draw();
  }
  function updateLayers(){
    refreshProbe=true;
    renderer.shadowMap.needsUpdate=true;
    draw();
  }
  controls.addEventListener('change',draw);
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('webglcontextlost',onLoss,{once:true});
  return {
    cameraPose:()=>({eye:camera.position.toArray(),target:controls.target.toArray(),fov:camera.fov}),
    parts:model.parts,ready,updateLayers,stats:view.stats,settings,
    daylight(afternoon){
      daylight.set(afternoon);
      updateLayers();
    },
    pose,
    // For a street walk update the eye and bearing without orbiting,
    // resizing the drawing buffer or rebuilding shadows on every step.
    stand(shot){pose(shot,false)},
    show(shot){
      for(const part of Object.values(model.parts))if(!part.visible){
        part.visible=true;
        refreshProbe=true;
        renderer.shadowMap.needsUpdate=true;
      }
      pose(shot);
      resize();
    },
    dispose(){
      disposed=true;
      if(frame)cancelAnimationFrame(frame);
      if(fence)gl.deleteSync(fence);
      observer.disconnect();controls.dispose();
      canvas.removeEventListener('webglcontextlost',onLoss);
      for(const probe of probes.values())probe.renderTarget.dispose();
      landscape.dispose();effect?.dispose();backdrop?.dispose();model.dispose();view.dispose();
    }
  };
}
