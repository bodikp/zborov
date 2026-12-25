// The asset turntable and photo viewer share surfaces and lighting, including
// the offline comparison build. No reference photograph is baked into a map.
import * as T from 'three';
import {finishPanels} from '../../packages/world/studio/light.js';
import {finishLibrary} from '../../assets/materials/architecture.js';
import {charts,resolution} from '../../assets/lighting/panels.js';
import register from '../../assets/lighting/register.js';

const path=file=>typeof LANDMARK_MEDIA==='undefined'?'./assets/'+file:LANDMARK_MEDIA[file];
const type=mesh=>mesh.name.split(' · ').pop();

function bindLight(mesh,texture,room,index){
  const mat=mesh.material,old=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.lightMap=texture;
  mat.lightMapIntensity=0;
  mat.customProgramCacheKey=()=>key+'-landmark-daylight-'+index;
  mat.onBeforeCompile=function(shader,renderer){
    old.call(this,shader,renderer);
    if(!this.lightMap)return;
    shader.uniforms.inHall=room;
    shader.fragmentShader='uniform float inHall;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      if(vLightMapUv.x>=0.0){
        vec3 encoded=texture2D(lightMap,vLightMapUv).rgb;
        vec3 daylight=4.*encoded*encoded;
        // Keep directional highlights live. Light transport is diffuse only.
        vec3 outdoor=vec3(.065)+daylight*${index?'.915':'.638'};
        vec3 hall=vec3(.181,.147,.122)+daylight*vec3(1.04,.97,.94);
        reflectedLight.indirectDiffuse=material.diffuseColor*mix(outdoor,hall,inHall);
        reflectedLight.directDiffuse*=.27;
      }`);
  };
  mat.needsUpdate=true;
}

// Extend the Lab's CC0 upper hemisphere with neutral ground for reflection
// rays. The camera and the metalwork see the same cloud positions.
function panorama(image){
  const c=document.createElement('canvas');
  c.width=2048;c.height=1024;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#777768';ctx.fillRect(0,0,2048,1024);
  ctx.drawImage(image,0,0,2048,512);
  const sky=new T.CanvasTexture(c);
  sky.colorSpace=T.SRGBColorSpace;
  sky.mapping=T.EquirectangularReflectionMapping;
  return sky;
}

export function finishes(cpu=false,redraw=()=>{}){
  const library=finishLibrary(cpu),textures=new Set(),pages=new Map(),reflective=[];
  const loader=new T.TextureLoader();
  const room={value:0};
  let closed=false,sky;
  if(!cpu)loader.load(path('scenes/kloofendal-sky.webp'),source=>{
    if(!closed){
      sky=panorama(source.image);
      textures.add(sky);
      for(const m of reflective){m.envMap=sky;m.needsUpdate=true}
      redraw();
    }
    source.dispose();
  });
  function apply(root,i){
    const church=i===1,id=church?'sophia':'manor',entry=register[id];
    const {signature}=charts(root),meshes=[],receivers=[];
    root.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const key=type(mesh),m=mesh.material;
      const recipe={wall:church?'limewash':'skim',tile:'clay',metal:'standing',
        stone:'ashlar',wood:'joinery',oak:'joinery',marble:church?'joinery':'flags'}[key];
      if(recipe)library.apply(mesh,recipe);
      if(key==='wall'&&church)m.color.multiply(new T.Color(.985,1.025,1.113));
      if(key==='tile')m.color.multiply(church?new T.Color(1.14,.88,.82):new T.Color(.93,.85,.86));
      if(key==='glass'){
        // Physical reflections replace the flat survey gradient.
        m.onBeforeCompile=()=>{};
        m.roughness=.15;
        m.metalness=.14;
        m.envMapIntensity=.75;
      }else if(key==='metal')m.envMapIntensity=.54;
      if(['glass','metal','tile'].includes(key))reflective.push(m);
      if(key==='lumen'){
        m.emissive.setRGB(.84,.86,.95);
        m.onBeforeCompile=s=>{
          s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
            #include <emissivemap_fragment>
            totalEmissiveRadiance=vColor.r>1.25*vColor.b?vec3(1.6,.94,.36):vec3(.75,1.,1.3);`);
        };
      }else receivers.push(mesh);
      if(recipe)meshes.push(mesh);
    });
    if(!cpu)finishPanels(meshes,{});
    if(signature!==entry.signature||entry.resolution!==resolution){
      console.warn('Geometry changed. Live lighting retained for '+id);
      return;
    }
    loader.load(path('lighting/'+id+'.png'),tex=>{
      if(closed||tex.image.width!==resolution||tex.image.height!==resolution){tex.dispose();return}
      tex.channel=1;
      tex.flipY=false;
      tex.generateMipmaps=false;
      tex.minFilter=tex.magFilter=T.LinearFilter;
      tex.needsUpdate=true;
      textures.add(tex);
      for(const mesh of receivers)bindLight(mesh,tex,room,i);
      pages.set(i,{receivers,tex});
      redraw();
    },undefined,()=>console.warn('Live lighting retained for '+id));
  }
  function lighting(index,enabled){
    const page=pages.get(index);
    if(!page)return false;
    const map=enabled?page.tex:null;
    for(const {material} of page.receivers)if(material.lightMap!==map){
      material.lightMap=map;material.needsUpdate=true;
    }
    return enabled;
  }
  function dispose(){
    closed=true;
    library.dispose();
    textures.forEach(t=>t.dispose());
  }
  return {apply,dispose,library,pages,lighting,room,get sky(){return sky}};
}
