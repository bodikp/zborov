import {parishMaterials} from '../../packages/world/parishReconstruction.js';
// The asset turntable and photo viewer share surfaces and lighting, including
// the offline comparison build. No reference photograph is baked into a map.
import * as T from 'three';
import {finishPanels} from '../../packages/world/studio/light.js';
import {landmarkIds} from '../../packages/world/heritage.js';
import {finishLibrary,applyLandmarkFinish} from '../../assets/materials/architecture.js';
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
        // Hard sunlight in M02–03 leaves the return in cool skylight.
        // Keep this ratio in lighting so a turn or a different sky can change it.
        vec3 outdoor=vec3(.052)+daylight*${['.54','.97','vec3(.087,.117,.169)','.68'][index]};
        vec3 hall=${index===1?'vec3(.148,.115,.081)+daylight*vec3(1.12,.97,.79)':
          index===2?'vec3(.158,.149,.142)+daylight*vec3(1.16,1.13,1.11)':
          'vec3(.181,.147,.122)+daylight*vec3(1.04,.97,.94)'};
        reflectedLight.indirectDiffuse=material.diffuseColor*mix(outdoor,hall,inHall);
        reflectedLight.directDiffuse*=${index===2?'mix(.86,.14,inHall)':index===3?'.46':'.27'};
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
  const releases=[],library=finishLibrary(cpu),textures=new Set(),pages=new Map(),reflective=[];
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
    const id=landmarkIds[i],entry=register[id];
    const {signature}=charts(root),meshes=[],receivers=[];
    if(i===2)releases.push(parishMaterials(root,redraw));
    root.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const key=type(mesh),m=mesh.material;
      if(i===2){
        receivers.push(mesh);
        if(['glass','metal','gilt'].includes(key))reflective.push(m);
        return;
      }
      const recipe=applyLandmarkFinish(library,mesh,i);
      if(key==='glass'){
        // Physical reflections replace the flat survey gradient.
        m.onBeforeCompile=()=>{};
        m.roughness=.15;
        m.metalness=.14;
        m.envMapIntensity=.75;
      }else if(key==='metal')m.envMapIntensity=.54;
      else if(key==='tile')m.envMapIntensity=.23;
      else if(key==='gilt')m.envMapIntensity=.55;
      if(['glass','metal','tile','gilt'].includes(key))reflective.push(m);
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
    if(!entry||signature!==entry.signature||entry.resolution!==resolution){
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
  // The glazed passage doors can move independently of the receiver atlas.
  function door(group,index){
    if(index===2)releases.push(parishMaterials(group,redraw));
    for(const mesh of group.children){
      const key=type(mesh),m=mesh.material;
      if(index!==2&&key==='oak')library.apply(mesh,'joinery');
      if(key==='glass'||key==='gilt'){
        if(key==='glass')m.onBeforeCompile=()=>{};
        // Alpha blending scales the reflected light with the pane.
        // Recover the two interfaces on the clear vestibule panes.
        m.envMapIntensity=key==='glass'?(m.userData.clearPane?1.52/m.opacity:.92):.59;
        reflective.push(m);
      }
    }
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
    for(const release of releases)release();
    library.dispose();
    textures.forEach(t=>t.dispose());
  }
  return {apply,door,dispose,library,pages,lighting,room,get sky(){return sky}};
}
