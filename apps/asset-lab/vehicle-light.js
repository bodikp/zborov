import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';

// Poly Haven, Urban Street 02 (CC0). Preserve the highlight range of the
// street panorama in reflections without using its buildings as scenery.
export async function streetLight(){
  try{
    const texture=await new HDRLoader().loadAsync('./assets/lighting/urban-street-02.hdr');
    texture.mapping=T.EquirectangularReflectionMapping;
    return texture;
  }catch{return null}
}

// The shadow map captures the sun. This separate mask represents diffuse
// skylight occlusion under a stationary chassis and each tyre contact.
export function contactShadow(root,key,offset=0){
  const wheels=new Map();
  root.traverse(mesh=>{
    const id=mesh.userData.joint;
    if(!id?.startsWith('wheel:'))return;
    const [,x,r,z]=id.split(':').map(Number);
    wheels.set(id,{x:x+offset,r,z});
  });
  if(wheels.size<2)return;
  const contacts=[...wheels.values()];
  const x0=Math.min(...contacts.map(w=>w.x)),x1=Math.max(...contacts.map(w=>w.x));
  const z=Math.max(...contacts.map(w=>Math.abs(w.z)));
  if(z<.1||x1<=x0)return;
  const bounds=new T.Box3().setFromObject(root);
  const half=key==='carriage'?(x1-x0)*.78:(bounds.max.x-bounds.min.x)*.58;
  const mid=key==='carriage'?(x1+x0)/2:(bounds.max.x+bounds.min.x)/2;
  const length=2.12*half,width=z*4;
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.translate(384,128);
  ctx.scale(768/length,256/width);
  function penumbra(x,z,a,b,density){
    ctx.save();ctx.translate(x-mid,z);ctx.scale(a,b);
    const shade=ctx.createRadialGradient(0,0,0,0,0,1);
    for(const [r,k] of [[0,1],[.36,.91],[.72,.28],[1,0]])shade.addColorStop(r,'rgba(18,16,15,'+density*k+')');
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  penumbra(mid,0,half,width*.41,key==='carriage'?.21:.58);
  for(const w of contacts){
    penumbra(w.x,w.z,w.r*1.34,w.r,.42);
    penumbra(w.x,w.z,w.r*.69,w.r*(key==='carriage'?.19:.48),.93);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const plane=new T.Mesh(new T.PlaneGeometry(length,width),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  plane.rotation.x=-Math.PI/2;
  plane.position.set(mid,0,0);
  plane.renderOrder=-1;
  plane.userData.contactShadow=true;
  root.add(plane);
  return plane;
}

// Keep the same shadow extent and tyre contacts in the garage and photo views.
export function vehicleGround(scene,renderer,light,root,key,size,render){
  const reach=Math.max(size.x,size.y,size.z)*.78;
  light.position.set(5,10,7).multiplyScalar(Math.max(1,reach*.32));
  light.castShadow=true;light.shadow.mapSize.set(1536,1536);
  Object.assign(light.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach});
  light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.004;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  // Soften the wheel and shaft shadows on the open carriage.
  light.shadow.radius=5;
  const ground=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:key==='carriage'?.14:.24}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.002;ground.receiveShadow=true;
  // The same Poly Haven Asphalt 02 (CC0) scale as the Blender rig.
  // Fade beyond the subject, preserving the transparent study background.
  if(['octavia','ro','carriage'].includes(key)){
    new T.TextureLoader().load('./assets/lighting/asphalt-02.jpg',map=>{
      if(!ground.parent){map.dispose();return}
      map.colorSpace=T.SRGBColorSpace;
      map.wrapS=map.wrapT=T.RepeatWrapping;
      map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
      const span=reach*4;
      map.repeat.set(span*.286,span*.286);
      const surface=new T.PlaneGeometry(span,span,48,48);
      const pos=surface.attributes.position,rgba=[];
      for(let i=0;i<pos.count;i++){
        const distance=Math.hypot(pos.getX(i),pos.getY(i))/reach;
        rgba.push(1,1,1,1-T.MathUtils.smoothstep(distance,.86,1.96));
      }
      surface.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
      ground.geometry.dispose();ground.material.dispose();
      ground.geometry=surface;
      ground.material=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.008,
        roughness:.76,vertexColors:true,transparent:true,depthWrite:false});
      ground.renderOrder=-2;
      render();
    });
  }
  scene.add(ground);
  contactShadow(root,key);
  return ground;
}

export function streetGlass(root,key,sky){
  if(!sky?.isDataTexture||!['ro','octavia','golf'].includes(key))return;
  const seen=new Set();
  root.traverse(o=>{
    const m=o.material;
    if(m?.name!=='safety glass'||seen.has(m))return;
    seen.add(m);
    // Retain the interior while applying the reflection of both interfaces
    // of an uncoated dielectric pane. Alpha applies to the transmitted light.
    m.opacity=key==='ro'?.38:.53;
    m.onBeforeCompile=shader=>{
      shader.uniforms.streetPano={value:sky};
      shader.fragmentShader='uniform sampler2D streetPano;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        // Resolve the reflected street at full panorama resolution.
        vec3 dir = inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
        vec3 street = texture2D(streetPano,equirectUv(dir)).rgb;
        float cosine = clamp(dot(normal,geometryViewDir),0.,1.);
        float fresnel = 0.042+0.958*pow(1.-cosine,5.);
        float bothFaces = 2.*fresnel/(1.+fresnel);
        diffuseColor.a = mix(diffuseColor.a,1.,bothFaces);
        outgoingLight = (totalDiffuse*.12 + reflectedLight.directSpecular + street*bothFaces)/diffuseColor.a;
        #include <opaque_fragment>`);
    };
    m.needsUpdate=true;
  });
}

// Visibility of the surroundings, baked on the closed rig by Blender.
// Keep sunlight, emissive lenses, transparent panes and the road separate.
export function applyVisibility(root,data){
  const panels=root.children.filter(m=>m.geometry&&m.visible&&!m.material.transparent);
  if(!data||data.length!==panels.reduce((n,m)=>n+m.geometry.attributes.position.count,0))return false;
  let offset=0;
  for(const mesh of panels){
    const g=mesh.geometry;
    const end=offset+g.attributes.position.count;
    g.setAttribute('skyVisibility',new T.BufferAttribute(data.subarray(offset,end),1,true));
    offset=end;
    const m=mesh.material;
    // Broad body panels interpolate across the shadow of very thin trim.
    // Closed folding doors screen the stairs even when the pose changes.
    // Limit the baked contribution in both places.
    const gentle=['enamel','ivory','recessed riser','worn tread edge','oxidised nosing'].includes(m.name);
    m.customProgramCacheKey=()=>gentle?'limited-visibility':'full-visibility';
    m.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float skyVisibility; varying float vSkyVisibility;\n'
        +shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vSkyVisibility = skyVisibility;`);
      shader.fragmentShader='varying float vSkyVisibility;\n'
        +shader.fragmentShader.replace('#include <aomap_fragment>',`
          #include <aomap_fragment>
          float visibility = mix(${gentle?'.69':'.31'},1.,vSkyVisibility);
          reflectedLight.indirectDiffuse *= visibility;
          reflectedLight.indirectSpecular *= mix(visibility,1.,.25);`);
    };
    m.needsUpdate=true;
  }
  return true;
}

export async function vehicleVisibility(key){
  if(!['carriage','ro','octavia'].includes(key))return null;
  try{
    const res=await fetch('./assets/lighting/'+key+'.ao');
    return res.ok?new Uint8Array(await res.arrayBuffer()):null;
  }catch{return null}
}
