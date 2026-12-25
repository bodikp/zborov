import * as T from 'three';
import {defaults} from './catalog.js';
import {daylightLayout} from './daylight.js';

let catalogue;
export function presetKey(id,p) {
  const expected=defaults(id,p.variant);
  return Object.keys(expected).every(k=>p[k]===expected[k])?id+'ABC'[p.variant]:null;
}

// Keep the native Three.js material, normal map, moving highlights, glazing
// and tone mapping. Replace diffuse incident light once, without adding a
// second sun or multiplying the base colour twice. Negative UVs flag trim
// with no chart. In Three r180 lightMap.channel=1 selects the uv1 attribute.
export function applyDaylight(layout,texture) {
  texture.channel=1;
  texture.flipY=false;
  texture.colorSpace=T.NoColorSpace;
  texture.generateMipmaps=false;
  texture.minFilter=texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  const bound=[];
  for(const {mesh,uv} of layout.layers) {
    const original=mesh.material;
    const m=original.clone();
    m.lightMap=texture;
    m.lightMapIntensity=0;
    m.customProgramCacheKey=()=>'zborov-diffuse-v1';
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        if(vLightMapUv.x >= 0.0){
          vec3 encoded=texture2D(lightMap,vLightMapUv).rgb;
          vec3 daylight=4.0*encoded*encoded;
          reflectedLight.indirectDiffuse=material.diffuseColor*(0.078+daylight*1.10);
          reflectedLight.directDiffuse*=0.035;
        }`);
    };
    mesh.geometry.setAttribute('uv1',new T.BufferAttribute(uv,2));
    mesh.material=m;
    bound.push({mesh,original});
  }
  return ()=>{
    for(const {mesh,original} of bound) {
      mesh.geometry.deleteAttribute('uv1');
      mesh.material.dispose();
      mesh.material=original;
    }
    texture.dispose();
  };
}

// Revalidate on every change. A slow request can never write into a newer
// model, including when the same A/B/C tab is rebuilt while an image loads.
export function requestDaylight(visual,key,onStatus,recipe) {
  let cancelled=false,release;
  async function load(){
    catalogue??=fetch('./cycles/light.json').then(r=>r.ok?r.json():[]);
    const map=(await catalogue).find(m=>m.name===key);
    if(cancelled)return;
    if(!map){onStatus('missing');return}
    if(map.recipe?.version===2){
      const equal=(a,b)=>a&&b&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
      const r=map.recipe;
      if(!recipe||r.id!==recipe.id||r.style!==recipe.style||!equal(r.config,recipe.config)||
          r.items.length!==recipe.items.length||!r.items.every(({key,id,config},i)=>{
            const item=recipe.items[i];
            return key===item.key&&id===item.id&&equal(config,item.config);
          })){onStatus('stale');return}
    }
    const layout=daylightLayout(visual);
    if(layout.meta.signature!==map.signature){onStatus('stale');return}
    const img=new Image();
    img.src='./cycles/'+key+'-'+map.signature+'.png';
    await img.decode();
    if(cancelled)return;
    if(img.naturalWidth!==map.width||img.naturalHeight!==map.height)throw Error('Lightmap size');
    release=applyDaylight(layout,new T.Texture(img));
    onStatus('baked');
  }
  load().catch(()=>{if(!cancelled)onStatus('missing')});
  return ()=>{cancelled=true;release?.()};
}
