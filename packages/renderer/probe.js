import * as T from 'three';
// A probe describes the view from one point. For nearby shop windows and
// oriels, intersect the reflected sightline with an approximate enclosure
// around the capture. Fade to a distant environment above the roofline and
// outside the local block. This affects specular reflections only.
export function localReflection(material,eye,radius,strength={value:1}){
  const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
  const centre=eye.isVector3?eye:new T.Vector3(...eye);
  const chunk=T.ShaderChunk.envmap_physical_pars_fragment;
  const ray='reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );';
  if(!chunk.includes(ray))return;
  material.customProgramCacheKey=()=>key+'-local-specular';
  material.onBeforeCompile=function(shader,renderer){
    prior.call(this,shader,renderer);
    shader.uniforms.captureCentre={value:centre};
    shader.uniforms.captureStrength=strength;
    shader.uniforms.captureRadius={value:radius};
    shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',`
      uniform vec3 captureCentre;
      uniform float captureRadius, captureStrength;
      ${chunk.replace(ray,ray+`
        vec3 delta=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition-captureCentre;
        float proj=dot(delta,reflectVec);
        float d2=dot(delta,delta);
        float distanceAlong=sqrt(max(0.,proj*proj+captureRadius*captureRadius-d2))-proj;
        float weight=captureStrength*(1.-smoothstep(.38,.94,length(delta)/captureRadius))*
          (1.-smoothstep(.16,.68,reflectVec.y));
        if(weight>0.)reflectVec=normalize(mix(reflectVec,
          normalize(delta+distanceAlong*reflectVec),weight));
      `)}
    `);
  };
}

// One street-scale capture is shared by all the panes in a moving view.
// Translation, daylight and a change of scene invalidate it. A turn in
// place changes only the specular ray, not the radiance at the eye.
export function streetProbe(renderer,scene,sky,{radius=28,size=128}={}){
  const centre=new T.Vector3();
  const target=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType});
  const probe=new T.CubeCamera(.12,radius*3,target);
  const materials=new Map(),hooked=new WeakSet(),strength={value:0};
  let panes=[],stamp,valid=false,active=false;
  function enable(on){
    if(on===active)return;
    active=on;
    strength.value=Number(on);
    for(const [m,original] of materials){
      m.envMap=on?target.texture:original.map;
      m.envMapIntensity=on?1:original.gain;
      m.needsUpdate=true;
    }
  }
  function register(objects){
    enable(false);
    materials.clear();
    panes=objects.filter(o=>o.material?.userData.windowPane);
    for(const {material:m} of panes){
      if(materials.has(m))continue;
      materials.set(m,{map:m.envMap,gain:m.envMapIntensity});
      if(!hooked.has(m)){
        localReflection(m,centre,radius,strength);
        hooked.add(m);
      }
    }
    valid=false;
  }
  function update(eye,enabled,version){
    if(!enabled||!panes.length){
      enable(false);
      valid=false;
      return false;
    }
    if(valid&&stamp===version&&centre.distanceToSquared(eye)<radius*radius/9)return false;
    const visible=panes.map(p=>p.visible),scale=sky.scale.clone();
    const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate;
    const xr=renderer.xr.enabled,face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel();
    valid=false;
    try{
      // Keep the actual sky inside the short capture frustum. Never let
      // the reflective surface sample its own render target.
      for(const p of panes)p.visible=false;
      if(!sky.geometry.boundingSphere)sky.geometry.computeBoundingSphere();
      sky.scale.setScalar(2.8*radius/sky.geometry.boundingSphere.radius);
      probe.position.copy(eye);
      probe.update(renderer,scene);
      centre.copy(eye);
      stamp=version;
      valid=true;
    }finally{
      panes.forEach((p,i)=>{p.visible=visible[i]});
      sky.scale.copy(scale);
      renderer.xr.enabled=xr;
      renderer.setRenderTarget(previous,face,level);
      renderer.shadowMap.needsUpdate=shadow;
    }
    enable(true);
    return true;
  }
  return {register,update,get active(){return active},dispose(){enable(false);target.dispose()}};
}
