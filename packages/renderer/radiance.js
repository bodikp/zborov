import * as T from 'three'
import {shadowCenter} from './display.js'
// PCF compares neighboring depth texels. A fixed offset in metres
// lets the outer samples land inside the receiving wall as resolution
// changes. Size the normal offset to the close map's filter footprint.
export function closeShadowFilter(shadow){
  const {left,right}=shadow.camera
  const pitch=(right-left)/shadow.mapSize.x
  shadow.radius=.75
  shadow.normalBias=pitch*(shadow.radius+.7)
  shadow.bias=-.000021
}
// Two stabilized shadow maps use the renderer's own packing, PCF and bias.
// Only the broad sun emits. Blend its visibility into the close cascade, once.
const lightBlock=T.ShaderChunk.lights_fragment_begin.replace(/directLight.color \*= .*?directionalShadowMap\[ i \].*?;/,original=>`
#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS == 2
  if (directLight.visible && receiveShadow) {
    float vis = getShadow(directionalShadowMap[0], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[0]);
    vec3 localUV=vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w;
    // Blend on distance from the viewer, within the area that the old
    // and next snapped maps both cover. A recentre cannot move the seam.
    float localMix=nearWeight*(1.-smoothstep(5.4,8.55,length(geometryPosition)));
    if (localMix>0. && localUV.z>0. && localUV.z<1.) {
      DirectionalLightShadow tight = directionalLightShadows[1];
      vis = mix(vis,getShadow(directionalShadowMap[1],tight.shadowMapSize,tight.shadowIntensity,tight.shadowBias,tight.shadowRadius,vDirectionalShadowCoord[1]),localMix);
    }
    directLight.color*=vis;
  }
#elif NUM_DIR_LIGHT_SHADOWS != 2
  `+original+`
#endif`)

const vary='varying vec3 lightPoint;\n'
const header=vary+`
uniform highp sampler3D volume;
uniform vec3 fieldOrigin,fieldSize;
uniform float hasField,nearWeight,finishWeight,skyGain,bounceGain;
uniform vec3 timeMix;
float gritField(vec3 p){
  vec3 c=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec4 s=dot(c,vec3(1.,53.,139.))+vec4(0.,1.,53.,54.);
  vec4 a=fract(s*.1031),b=fract((s+139.)*.1031);
  a=fract(a*a*(a+33.33)*37.7);
  b=fract(b*b*(b+33.33)*37.7);
  vec4 k=mix(a,b,f.z);vec2 v=mix(k.xz,k.yw,f.x);
  return mix(v.x,v.y,f.y);
}
`
const indirect=`
#include <lights_fragment_end>
if(hasField>0.){
  vec3 fieldUV=(lightPoint+inverseTransformDirection(nonPerturbedNormal,viewMatrix)*.58-fieldOrigin)/fieldSize;
  vec3 fade=smoothstep(vec3(.46),vec3(.5),abs(fieldUV-.5));
  float weight=hasField*(1.-max(max(fade.x,fade.y),fade.z));
  vec4 lightCell=texture(volume,clamp(fieldUV,vec3(.001),vec3(.999)));
  float openSky=clamp(lightCell.r*1.203,0.,1.05);
  float bounce=dot(lightCell.gba,timeMix)*.30;
  // Stored sky includes the first and second diffuse transfer.
  // Local lamps, hearths and the direct sun remain independent.
  float diffuseLight=mix(1.,.368+.642*pow(openSky,.71),skyGain);
  reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(diffuseLight)*mix(vec3(1.06,.99,.91),vec3(.97,1.,1.04),openSky),weight*skyGain);
  reflectedLight.indirectSpecular*=mix(1.,.69+.32*openSky,weight*skyGain);
  reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(1.,.754,.48)*bounce*bounceGain*weight;
}
`
const finish=`
if(finishWeight>0.){
  float patchK=gritField(lightPoint*.87);
  float grainK=gritField(lightPoint*vec3(5.71,2.71,6.92));
  float wetK=gritField(lightPoint*vec3(1.38,.19,1.62));
  float ridgeK=gritField(lightPoint*vec3(11.32,.92,9.3));
  float patina=smoothstep(.45,.86,.43*patchK+.30*wetK+.27*ridgeK);
  float oxidized=metalnessFactor*patina;
  float chalk=smoothstep(.72,.99,roughnessFactor);
  diffuseColor.rgb*=mix(vec3(1.),(vec3(.898+.174*patchK+.075*(grainK-.29))*
    mix(vec3(1.),vec3(.74,.76,.71),patina*chalk)*mix(vec3(1.),vec3(.86,.61,.47),oxidized)),finishWeight);
  roughnessFactor=clamp(roughnessFactor+finishWeight*((grainK-.5)*.15-.12*wetK*chalk+.22*oxidized),.14,1.);
}
`
async function bytes(url,expected){
 if(!url)throw Error('No packaged light map')
 const response=await fetch(url)
 if(!response.ok)throw Error('Lighting file '+response.status)
 const packed=response.body.pipeThrough(new DecompressionStream('deflate'))
 const array=new Uint8Array(await new Response(packed).arrayBuffer())
 if(array.byteLength!==expected)throw Error('Lighting cache size')
 return array
}
function field(data,w=1,h=1,d=1){
 const t=new T.Data3DTexture(data,w,h,d)
 t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter
 t.unpackAlignment=1;t.needsUpdate=true
 return t
}
function radianceAt(data,index){
 const pixels=new Uint16Array(128*64*4)
 for(let i=0;i<128*64;i++){
  for(let k=0;k<3;k++)pixels[i*4+k]=T.DataUtils.toHalfFloat(2.5*(data[(index*8192+i)*3+k]/255)**2)
  pixels[i*4+3]=T.DataUtils.toHalfFloat(1)
 }
 const map=new T.DataTexture(pixels,128,64,T.RGBAFormat,T.HalfFloatType)
 map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true
 return map
}
// The field is a one metre grid of sky visibility and three time-of-day
// bounce channels. A world provides bounds, light files and probe subjects.
// All samplers, shadow projections, filtering and cache state stay here.
export function radiance(R,scene,maps,sun,small,settings,{
 initial,origin,size,volume,nearRange,reflections=[],probes,environmentIntensity=.39
}){
 const cells=size.reduce((n,m)=>n*m,1)
 const close=new T.DirectionalLight(0xffffff,0)
 scene.add(close,close.target)
 close.castShadow=true
 const s=close.shadow
 s.mapSize.setScalar(settings.software?768:small?1024:2048)
 Object.assign(s.camera,{near:4,far:260,left:-11.68,right:11.68,top:11.68,bottom:-11.68})
 s.camera.updateProjectionMatrix();closeShadowFilter(s)
 s.autoUpdate=false;s.needsUpdate=true
 const sky=document.createElement('canvas');sky.width=512;sky.height=256
 sky.getContext('2d').drawImage(maps.sky.image,0,0,512,256)
 const day=new T.CanvasTexture(sky);day.colorSpace=T.SRGBColorSpace;day.mapping=T.EquirectangularReflectionMapping
 const blank=field(new Uint8Array([216,0,0,0]))
 const u={fieldOrigin:{value:new T.Vector3(...origin)},fieldSize:{value:new T.Vector3(...size)},
   volume:{value:blank},hasField:{value:0},nearWeight:{value:0},timeMix:{value:new T.Vector3()},finishWeight:{value:1},skyGain:{value:1},bounceGain:{value:1}}
 const visited=new WeakSet()
 function upgrade(o){
  const m=o.material
  if(!m||!m.isMeshStandardMaterial||visited.has(m))return
  visited.add(m)
  let old=m.onBeforeCompile,version=m.customProgramCacheKey()
  m.onBeforeCompile=function(S,r){
   old.call(this,S,r)
   Object.assign(S.uniforms,u)
   S.vertexShader=vary+S.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 fieldPosition=vec4(transformed,1.);
   #ifdef USE_INSTANCING
     fieldPosition=instanceMatrix*fieldPosition;
   #endif
   lightPoint=(modelMatrix*fieldPosition).xyz;`)
   S.fragmentShader=header+S.fragmentShader.replace('#include <lights_fragment_begin>',lightBlock)
    .replace('#include <lights_fragment_end>',indirect)
    .replace('#include <lights_physical_fragment>',finish+'\n#include <lights_physical_fragment>')
   if(m.userData.roughSawn&&maps.carpentryOak){
    S.uniforms.oakCut={value:maps.carpentryOak}
    S.vertexShader='attribute vec4 beamEdge; varying vec4 cutSide;\n'+S.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncutSide=beamEdge;')
    S.fragmentShader='uniform sampler2D oakCut; varying vec4 cutSide;\n'+S.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 rim=min(cutSide.xy,cutSide.zw);
        float gap=min(rim.x,rim.y);
        float footprint=min(.02,.5*fwidth(gap));
        float softened=1.-smoothstep(.001-footprint,.009+footprint,gap);
        vec3 fibers=texture2D(oakCut,vMapUv*vec2(.73,2.19)).rgb;
        vec3 woodTone=vec3(.53,.46,.395)*fibers*(.85+gritField(lightPoint*vec3(1.2,4.55,2.82))*.31);
        woodTone+=vec3(.096,.073,.05)*softened;
        diffuseColor.rgb=mix(diffuseColor.rgb,woodTone+diffuseColor.rgb*.7,finishWeight);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 edgePitch=min(vec2(.024),.55*fwidth(rim));
        vec2 tilt=(vec2(1.)-smoothstep(vec2(.001)-edgePitch,vec2(.009)+edgePitch,rim))*sign(cutSide.xy-cutSide.zw);
        tilt*=vec2(.01)/(.01+edgePitch);
        normal=normalize(normal+tbn*vec3(tilt*.51*finishWeight,0.));
      `)
   }
  }
  m.customProgramCacheKey=()=>version+'-volume3'+(m.userData.roughSawn?'-oak':'')
 }
 // A material may occur in several rooms with different probes.
 const reflectors=reflections.map(({index,mesh,intensity})=>{
   mesh.material=mesh.material.clone()
   mesh.material.envMapIntensity=intensity
   return [index,mesh.material]
 })
 scene.traverse(upgrade)
 const cache=new Map(),roomMaps={},pending=new Set(),failed=new Set()
 let invalidate,roomData,current=initial,when=1,dirty=true
 function request(y){
   if(!invalidate||pending.has(y)||cache.has(y)||failed.has(y)||settings.original||!window.DecompressionStream)return
   pending.add(y)
   bytes(volume(y),cells*4).then(a=>{
     cache.set(y,field(a,...size))
     if(y===current)invalidate()
   }).catch(e=>{failed.add(y);console.warn('Using the hemisphere light',e);if(y===current)invalidate()})
   if(probes&&y===probes.key)bytes(probes.url,8192*3*probes.count).then(a=>{roomData=a;invalidate()}).catch(()=>{})
 }
 function begin(done){invalidate=done;request(current)}
 function preset(n,year){
   current=year;when=n;dirty=true
   u.timeMix.value.set(n===0?1:0,n===1?1:0,n===2?.72:0)
   request(current)
 }
 let lastFocus=new T.Vector3(1e5,0,0),lastNear=false
 function render(camera,rot,inspection){
   const active=!settings.original,valid=active&&!inspection
   // Only translation can move the footprint. A turn in place leaves
   // the same texels, occluders and blend weights on the gate and bridge.
   const focus=camera.position
   const range=nearRange(focus,current)
   const local=active&&settings.cascade&&range>0
   // Re-use both maps between changes. Camera movement never forces a
   // new far shadow render unless lights, room culling or architecture change.
   if(R.shadowMap.needsUpdate){sun.shadow.needsUpdate=true;dirty=true}
   sun.shadow.autoUpdate=false
   if(dirty||local&&(!lastNear||lastFocus.distanceToSquared(focus)>7.84)){
     if(local)lastFocus.copy(shadowCenter(focus,sun.position.clone().sub(sun.target.position),s.camera.right-s.camera.left,s.mapSize.x))
     const center=local?lastFocus:close.target.position.set(0,0,0)
     close.target.position.copy(center)
     close.position.copy(sun.position).sub(sun.target.position).normalize().multiplyScalar(127).add(center)
     s.needsUpdate=local||!s.map
     if(local)R.shadowMap.needsUpdate=true
     dirty=false
   }
   lastNear=local
   u.nearWeight.value=local?T.MathUtils.smoothstep(range,0,5):0
   u.hasField.value=valid&&cache.has(current)?1:0
   u.volume.value=cache.get(current)||blank
   u.finishWeight.value=active&&settings.detail?1:0
   u.skyGain.value=+settings.sky;u.bounceGain.value=settings.bounce?(when===1?1.32:1.08):0
   const hasEnv=active&&settings.reflections
   scene.environment=hasEnv?day:null
   scene.environmentIntensity=environmentIntensity
   scene.environmentRotation.y=rot
   for(const [i,material] of reflectors){
     const map=hasEnv&&valid&&current===probes?.key&&roomData?(roomMaps[i]??=radianceAt(roomData,i)):null
     if(material.envMap!==map){material.envMap=map;material.needsUpdate=true}
   }
   return !window.DecompressionStream||failed.has(current)?'Ambient fallback':cache.has(current)?'Ready':pending.has(current)?'Loading':'Idle'
 }
 return {begin,preset,render,upgrade}
}
