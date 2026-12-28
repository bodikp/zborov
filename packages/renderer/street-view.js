import {worldView} from './view.js';
import {outdoorLighting} from './lighting.js';
import {urbanSky} from './sky.js';
import {shadowRegion} from './entrance-shadows.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
// A probe describes the view from one point. For nearby shop windows and
// oriels, intersect the reflected sightline with an approximate enclosure
// around the capture. Fade to a distant environment above the roofline and
// outside the local block. This affects specular reflections only.
function localReflection(material,eye,radius){
  const chunk=T.ShaderChunk.envmap_physical_pars_fragment;
  const ray='reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );';
  if(!chunk.includes(ray))return;
  material.onBeforeCompile=shader=>{
    shader.uniforms.captureCentre={value:new T.Vector3(...eye)};
    shader.uniforms.captureRadius={value:radius};
    shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',`
      uniform vec3 captureCentre;
      uniform float captureRadius;
      ${chunk.replace(ray,ray+`
        vec3 delta=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition-captureCentre;
        float proj=dot(delta,reflectVec);
        float d2=dot(delta,delta);
        float distanceAlong=sqrt(max(0.,proj*proj+captureRadius*captureRadius-d2))-proj;
        float weight=(1.-smoothstep(.38,.94,length(delta)/captureRadius))*
          (1.-smoothstep(.16,.68,reflectVec.y));
        if(weight>0.)reflectVec=normalize(mix(reflectVec,
          normalize(delta+distanceAlong*reflectVec),weight));
      `)}
    `);
  };
}

// All cameras share this one set of meshes. Update the static shadow map
// only when a layer changes. An idle study has no animation loop.
export function streetView(canvas,onLoss,{compose,centre,lights=[],sunVector=[156,184,144],afternoonVector=[-154,125,103],sky=true,shadowSize=4096,postprocess,environmentIntensity=.28,fill=sky?1.32:1.84,haze=0,polar=.63}){
  const camera=new T.PerspectiveCamera(48,4/3,.075,800);
  const view=worldView({canvas,camera,exposure:sky?1.06:1.16});
  const {renderer,scene,settings}=view;
  scene.background=new T.Color(0xc9d8df);
  if(haze)scene.fog=new T.FogExp2(0xcdd6db,haze);
  let backdrop,disposed=false;
  const ready=sky?urbanSky().then(texture=>{
    if(disposed){texture?.dispose();return}
    if(!texture){refreshProbe=true;draw();return}
    scene.background=scene.environment=backdrop=texture;
    scene.environmentIntensity=environmentIntensity;
    refreshProbe=true;
    draw();
  }):Promise.resolve();
  const daylight=outdoorLighting(renderer,scene,view.small,settings,{
    light:{sky:0xf7f7ff,ground:0xcab8a2,fill,color:0xfff0db,strength:3.55},
    centre,direction:sunVector,resolution:sky?shadowSize:2048,radius:145,far:520,
    bias:sky?-.000066:-.00018,normalBias:sky?.048:.11,
  });
  const model=compose();
  model.group.updateMatrixWorld();
  scene.add(...lights,model.group);
  const controls=new OrbitControls(camera,canvas);
  controls.minDistance=.45;
  controls.maxDistance=310;
  controls.maxPolarAngle=Math.PI*polar;
  function pose(view){
    controls.enabled=true;
    camera.position.fromArray(view.eye);
    camera.fov=view.fov;
    camera.updateProjectionMatrix();
    controls.target.fromArray(view.target);
    controls.update();
    draw();
  }
  const effect=postprocess?.(renderer);
  // Keep at most one submitted walk frame in flight. A software WebGL
  // backend can otherwise queue seconds of old poses behind a pause.
  const gl=renderer.getContext();
  let fence;
  // Capture the street across from the glazing. Reuse it while orbiting.
  // The glass must stay out of the capture to avoid sampling its own target.
  let frame,shift=0,refreshProbe=!sky;
  const reflections=settings.reflections?(model.reflections??(model.reflection?[model.reflection]:[])):[];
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
  let currentFocus;
  function focusShadow(wide=false){
    const focus=shadowRegion(model,camera.position,wide);
    if(focus===currentFocus)return;
    daylight.focus(focus?.centre??centre,focus?.radius);
    currentFocus=focus;
  }
  let dirty=false;
  function draw(){dirty=true;schedule()}
  function schedule(){
    if(canvas.hidden||frame)return;
    frame=requestAnimationFrame(()=>{
      frame=null;
      if(canvas.hidden||disposed)return;
      if(fence){
        if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){schedule();return}
        gl.deleteSync(fence);
        fence=null;
      }
      reflect();
      focusShadow();
      model.foliage?.select(camera);
      const {refining}=view.draw({resume:!dirty,before:effect?.capture});
      dirty=false;
      if(refining)schedule();
      if(sky)fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    });
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    view.resize(w,h,shift);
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
    parts:model.parts,ready,updateLayers,stats:view.stats,settings,
    daylight(afternoon){
      daylight.aim(afternoon?afternoonVector:sunVector);
      updateLayers();
    },
    pose,
    // For a street walk update the eye and bearing without orbiting,
    // resizing the drawing buffer or rebuilding shadows on every step.
    stand(view){
      if(scene.fog)scene.fog.density=view.haze??haze;
      if(camera.far!==(view.far??800)||camera.near!==(view.near??.075)){
        camera.far=view.far??800;
        camera.near=view.near??.075;
        camera.updateProjectionMatrix();
      }
      controls.enabled=false;
      if(shift||camera.fov!==view.fov){
        shift=0;
        camera.clearViewOffset();
        camera.fov=view.fov;
        camera.updateProjectionMatrix();
      }
      camera.position.fromArray(view.eye);
      camera.up.set(0,1,0);
      camera.lookAt(...view.target);
      draw();
    },
    show(view){
      controls.enabled=true;
      for(const part of Object.values(model.parts))if(!part.visible){
        part.visible=true;
        refreshProbe=true;
        renderer.shadowMap.needsUpdate=true;
      }
      camera.position.fromArray(view.eye);
      camera.fov=view.fov;
      controls.target.fromArray(view.target);
      shift=view.shift??0;
      camera.up.set(0,1,0);
      if(view.roll){
        // Preserve the registered horizon when OrbitControls calls lookAt.
        camera.lookAt(controls.target);
        camera.rotateZ(view.roll*Math.PI/180);
        camera.up.applyQuaternion(camera.quaternion);
      }
      controls.update();resize();draw();
    },
    dispose(){
      disposed=true;
      if(frame)cancelAnimationFrame(frame);
      if(fence)gl.deleteSync(fence);
      observer.disconnect();controls.dispose();
      canvas.removeEventListener('webglcontextlost',onLoss);
      for(const probe of probes.values())probe.renderTarget.dispose();
      effect?.dispose();backdrop?.dispose();model.dispose();view.dispose();
    }
  };
}
