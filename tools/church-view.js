import {carvedNormals} from './church-normals.js';
import * as T from 'three';
import {floorLight} from './church-floor.js';
import {applyView,displayProfile} from '../packages/renderer/shot.js';

// All views reuse this model. The second pass samples actual view-space
// depths, so corners and contact follow the camera without reference masks.
const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.045,480);
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
displayProfile(renderer,T);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
document.body.appendChild(renderer.domElement);
const frame=new T.WebGLRenderTarget(1,1,{
  depthTexture:new T.DepthTexture(1,1),type:T.HalfFloatType,samples:4
});
const uniforms={
    colour:{value:frame.texture},depth:{value:frame.depthTexture},
    toWorld:{value:camera.matrixWorld},inv:{value:camera.projectionMatrixInverse},pixel:{value:new T.Vector2()}
};
const vertexShader=`varying vec2 st;
    void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const common=`
    varying vec2 st;
    uniform sampler2D colour,depth;
    uniform vec2 pixel;
    uniform mat4 inv;
    vec3 point(vec2 p){
      vec4 v=inv*vec4(2.*p-1.,2.*texture2D(depth,p).x-1.,1.);
      return v.xyz/v.w;
    }
    // Choose the neighbour on the same surface. A derivative over a
    // silhouette otherwise draws pairs of black pixels along the edge.
    vec3 tangentAt(vec3 p,vec2 stepUV){
      vec3 a=point(st+stepUV)-p,b=p-point(st-stepUV);
      return abs(a.z)<abs(b.z)?a:b;
    }
    vec3 faceAt(vec3 p){
      vec3 n=cross(tangentAt(p,vec2(pixel.x,0.)),tangentAt(p,vec2(0.,pixel.y)));
      return n/max(length(n),1.e-12);
    }
`;
const shade=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
const ambientPass=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:common+`
    void main(){
      vec3 p=point(st);
      float occlusion=0.;
      if(p.z> -160.){
        vec3 n=faceAt(p);
        float phase=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        vec2 d=vec2(cos(phase),sin(phase));
        float radius=clamp(-1.1/(pixel.y*p.z),12.,74.);
        for(int i=0;i<32;i++){
          float t=(float(i)+.5)/32.;
          vec2 uv=st+pixel*d*(1.55+radius*t*t);
          vec3 v=point(uv)-p;
          float r=max(length(v),.00005);
          occlusion+=max(0.,dot(n,v)/r-.09)/(1.+r*2.6);
          d=mat2(-.73737,.67549,-.67549,-.73737)*d;
        }
      }
      gl_FragColor=vec4(exp(-occlusion*.133),p.z,0.,1.);
    }`});
const post=new T.ShaderMaterial({
  uniforms:{...uniforms,shade:{value:shade.texture}},vertexShader,
  fragmentShader:common+`
    uniform sampler2D shade;
    uniform mat4 toWorld,reflection;
    uniform sampler2D mirror,contact;
    uniform vec2 floorCentre;
    uniform float span,polish,level;
    uniform bool indoors;
    vec3 litFloor(vec3 base,vec3 p,vec3 normal){
      vec3 q=(toWorld*vec4(p,1.)).xyz;
      float up=abs((mat3(toWorld)*normal).y);
      bool raised=abs(q.y-.66)<.011&&level>.2;
      if(up<.92||(!raised&&abs(q.y-level)>.022))return base;
      vec2 uv=(q.xz-floorCentre)/span+.5;
      vec2 weight=textureLod(contact,uv,1.15).rg*.81+
        textureLod(contact,uv,2.5).rg*.53+textureLod(contact,uv,4.).rg*.56;
      float shade=exp(-1.47*(raised?weight.g:weight.r));
      if(polish>0.&&!raised){
        vec4 at=reflection*vec4(q,1.);
        vec2 coord=at.xy/at.w*.5+.5;
        float wave=.002*sin(19.*q.z+sin(q.x*3.))+.003*sin(q.z*13.+q.x*7.);
        vec3 glint=textureLod(mirror,coord+vec2(.4*wave,wave),2.35).rgb;
        float fresnel=pow(1.-abs(dot(normal,normalize(p))),3.);
        base=mix(base,min(glint,vec3(3.)),polish*(.19+.79*fresnel));
      }
      return base*shade;
    }
    void main(){
      vec3 light=texture2D(colour,st).rgb;
      vec3 p=point(st);
      if(p.z> -160.){
        // Denoise only the ambient term, never the underlying carved edge.
        vec2 blurred=vec2(0.);
        for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
          vec2 d=vec2(i,j);
          vec2 tap=texture2D(shade,st+pixel*d).rg;
          float z=(tap.g-p.z)/max(.018,-p.z*.006);
          float weight=1./(1.+dot(d,d)*.34+z*z);
          blurred+=vec2(tap.r,1.)*weight;
        }
        if(indoors)light=litFloor(light,p,faceAt(p));
        light*=blurred.x/blurred.y;
      }
      gl_FragColor=vec4(light,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
});
const screen=new T.Mesh(new T.PlaneGeometry(2,2),post);
screen.frustumCulled=false;
const loader=new T.TextureLoader(),maps=new Map();
function texture(name,srgb=false){
  if(!name)return null;
  if(!maps.has(name))maps.set(name,loader.loadAsync(name).then(t=>{
    t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.anisotropy=4;
    return t;
  }));
  return maps.get(name);
}
async function openFile(name){
  const response=await fetch(name);
  if(!response.ok)throw Error('Cannot read '+name);
  return response;
}
async function build(){
  const job=await (await openFile('scene.json')).json();
  const data=await (await openFile('church.bin')).arrayBuffer();
  if(crypto.subtle){
    const hash=await crypto.subtle.digest('SHA-256',data);
    if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!==job.geometry)
      throw Error('Changed mesh data');
  }
  let offset=0;
  const read=(n,channels,Type=Float32Array)=>{
    const result=new T.BufferAttribute(new Type(data,offset,n*channels),channels);
    offset+=n*channels*4;
    return result;
  };
  const objects=[],interior={value:false};
  for(const p of job.parts){
    const g=new T.BufferGeometry();
    g.setAttribute('position',read(p.vertices,3));
    g.setAttribute('normal',read(p.vertices,3));
    g.setAttribute('uv',read(p.vertices,2));
    g.setAttribute('color',read(p.vertices,3));
    g.setIndex(read(p.indices,1,Uint32Array));
    const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
      roughness:p.rough,metalness:p.metal,opacity:p.opacity,
      transparent:p.opacity<1,depthWrite:p.opacity===1,aoMapIntensity:p.ao});
    // Limit the peak at the cathedral's clerestory to the irradiance of
    // a broad source. Point lights otherwise clip the adjacent vault webs.
    if(job.site==='kosice')m.onBeforeCompile=shader=>{
      const lights=T.ShaderChunk.lights_pars_begin.replace(
        'max( pow( lightDistance, decayExponent ), 0.01 )',
        '( pow( lightDistance, decayExponent ) + 8.0 )');
      // Approximate warm bounce from the flagged floor. Its solid angle
      // falls away with height. Keep the same diffuse field when moving
      // around a statue or looking back down the nave.
      shader.uniforms.inChurch=interior;
      shader.fragmentShader='uniform bool inChurch;\n'+shader.fragmentShader
        .replace('#include <lights_pars_begin>',lights)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          if(inChurch)roughnessFactor=max(roughnessFactor,.46);`)
        .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
          if(inChurch){
            vec3 worldN=normalize(normal*mat3(viewMatrix));
            vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
            float low=1./(1.+.057*at.y*at.y);
            float facing=1.-.62*worldN.y;
            vec3 floorBounce=vec3(.22,.184,.142)*facing*low;
            vec3 sideBounce=vec3(.088,.082,.071)*(1.-.47*abs(worldN.y));
            reflectedLight.indirectDiffuse+=material.diffuseColor*(floorBounce+sideBounce);
            reflectedLight.indirectSpecular+=material.specularColor*(floorBounce*.26+sideBounce*.42);
            reflectedLight.directSpecular*=.72;
          }`);

    };
    if(job.site==='presov'&&p.key==='render')m.onBeforeCompile=shader=>{
      // In WebGL the sky probe also lights covered plaster. Approximate
      // the diminishing visible hemisphere in the north entrance barrel.
      // The spring and landing bounds are in building metres.
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 place=cameraPosition-vViewPosition*mat3(viewMatrix);
        vec3 axisN=normalize(normal*mat3(viewMatrix));
        float cover=(1.-smoothstep(1.68,2.11,abs(place.x-8.5)))*
          smoothstep(3.8,3.94,place.y)*(1.-smoothstep(4.41,4.59,place.y))*
          smoothstep(-16.76,-16.55,place.z)*(1.-smoothstep(-13.56,-13.38,place.z))*
          smoothstep(.28,.84,-axisN.y);
        float recess=smoothstep(-16.8,-13.5,place.z);
        vec3 spill=mix(vec3(.73,.76,.84),vec3(.24,.285,.35),recess);
        reflectedLight.indirectDiffuse*=mix(vec3(1.),spill,cover);
        reflectedLight.indirectSpecular*=1.-cover*(.26+.54*recess);`);
    };
    m.emissive.fromArray(p.glow);
    m.normalScale.setScalar(p.bump);
    const obj=new T.Mesh(g,m);
    obj.name=p.name;
    if(p.key==='polychrome')obj.userData.flat=g.attributes.normal;
    obj.userData.role=p.role;
    obj.receiveShadow=true;obj.castShadow=!m.transparent;
    objects.push(obj);scene.add(obj);
    texture(p.map,true);texture(p.normal);texture(p.packed);
  }
  if(offset!==data.byteLength)throw Error('Unconsumed mesh data');
  await Promise.all(job.parts.map(async(p,i)=>{
    const m=objects[i].material;
    m.map=await texture(p.map,true);
    m.normalMap=await texture(p.normal);
    m.aoMap=m.roughnessMap=await texture(p.packed);
    if(p.glowMap)m.emissiveMap=m.map;
  }));
  const sky=await texture('sky.png',true);
  sky.mapping=T.EquirectangularReflectionMapping;
  scene.background=scene.environment=sky;
  const small=job.site==='zborov';
  const sun=new T.DirectionalLight(0xffefdc,4);
  sun.castShadow=true;
  sun.target.position.fromArray(job.origin);
  sun.shadow.mapSize.setScalar(2048);
  sun.shadow.bias=-.00007;
  sun.shadow.normalBias=.022;
  sun.shadow.radius=1.7;
  const r=small?25:48;
  Object.assign(sun.shadow.camera,{near:.25,far:205,left:-r,right:r,bottom:-r,top:r});
  sun.shadow.camera.updateProjectionMatrix();
  const ambient=new T.HemisphereLight(0xf8f5ff,0xffdeb9);
  scene.add(sun,sun.target,ambient);
  const panes=job.lights.map(({at,power,rgb,size})=>{
    const light=new T.PointLight(new T.Color(...rgb),power*.41,size*4.8,2);
    light.position.fromArray(at);
    scene.add(light);
    return light;
  });
  const floor=floorLight(scene,camera,objects,job,post.uniforms);
  const ids=Object.keys(job.views);
  let index=0,late=false;
  function draw(id){
    const key=id.replace(/-late$/,'');
    const {camera:pose,roles,inside,width:w,height:h}=job.views[key];
    index=ids.indexOf(key);late=id!==key;
    for(const obj of objects){
      const d=obj.userData;
      obj.visible=roles.includes(d.role);
      if(d.flat){
        if(inside)d.smooth??=carvedNormals(obj.geometry.attributes.position,d.flat);
        obj.geometry.setAttribute('normal',inside?d.smooth:d.flat);
      }
    }
    interior.value=inside;
    for(const p of panes)p.visible=inside;
    scene.environmentIntensity=inside?.099:.84;
    if(job.site==='kosice'&&inside)for(const [i,p] of panes.entries())
      p.intensity=job.lights[i].power*(p.position.y>14?.302:.365);
    if(job.site==='presov'&&inside){
      ambient.color.setHex(0xf5f1ec);
      ambient.groundColor.setHex(0xffdbb5);
    }else{
      ambient.color.setHex(0xf8f5ff);
      ambient.groundColor.setHex(0xffdeb9);
    }
    scene.backgroundIntensity=inside?1.4:1.06;
    ambient.intensity=inside?(job.site==='kosice'?.36:job.site==='presov'?.43:.22):job.site==='kosice'?1.12:.69;
    sun.position.fromArray(late?[-.84,.36,-.61]:job.sun).normalize().multiplyScalar(100).add(sun.target.position);
    sun.intensity=inside?0:4.15;
    sun.castShadow=!inside;
    renderer.toneMappingExposure=inside?1.09:1.06;
    renderer.setSize(w,h,false);frame.setSize(w,h);shade.setSize(w,h);
    post.uniforms.pixel.value.set(1/w,1/h);
    applyView(camera,pose,w,h);
    floor(renderer,inside,w,h);
    renderer.setRenderTarget(frame);renderer.render(scene,camera);
    screen.material=ambientPass;
    renderer.setRenderTarget(shade);renderer.render(screen,camera);
    screen.material=post;
    renderer.setRenderTarget(null);renderer.render(screen,camera);
    document.title=job.site+' · '+id;
  }
  window.churchFrame=id=>{
    draw(id);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
  };
  window.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')index=(index+1)%ids.length;
    else if(e.key==='ArrowLeft')index=(index+ids.length-1)%ids.length;
    else if(e.key.toLowerCase()==='l')late=!late;
    else return;
    draw(ids[index]+(late?'-late':''));
  });
  if(!window.captureChurch)draw(ids[0]);
}
window.loadedChurch=build();
