// Metric finishes for colour-tinted architectural meshes. The base pigment is
// supplied by the building. Only the measured-scale variation belongs to the
// tile. Preserve the library's joint depth, occlusion, normals and roughness.
import {Color} from 'three';
import {makeTile} from './tile.js';
import {surfaceMaps} from './mesh.js';
import {span} from './catalog.js';

export const architecture={
  limewash: {id:'limewash',wear:.05,contrast:.15,bump:.11},
  skim:     {id:'smooth',wear:.05,contrast:.19,bump:.12},
  clay:     {id:'beaver',wear:.21,contrast:1.18,bump:1.17},
  standing: {id:'seam',wear:.23,contrast:.84,bump:.78},
  ashlar:   {id:'sandstone',wear:.14,contrast:.64,bump:.65},
  joinery:  {id:'planed',wear:.18,contrast:.48,bump:.35},
  flags:    {id:'flagstone',wear:.10,contrast:.63,bump:.29},
  turf:     {id:'lawn',wear:.52,contrast:.85,bump:.76},
};

export function finishMaps(name,n=256){
  const {id,wear,contrast}=architecture[name];
  const tile=makeTile(id,{n,wear,seed:117});
  const {rgb}=tile;
  let total=0;
  for(let i=0;i<rgb.length;i+=4)total+=rgb[i]+2*rgb[i+1]+rgb[i+2];
  const mean=total/(4*n*n);
  for(let i=0;i<rgb.length;i+=4){
    const value=(rgb[i]+2*rgb[i+1]+rgb[i+2])*.25;
    const grout=name==='flags'?Math.max(0,Math.min(1,(100-tile.ormh[i+2])/18)):0;
    const tint=(name==='flags'?222:231)+contrast*(value-mean)*(1-grout)+32*grout;
    rgb[i]=rgb[i+1]=rgb[i+2]=tint;
  }
  return surfaceMaps(tile);
}

// Reproject the original quad using distances along the eave and up the slope.
// A hipped roof's diagonal is longer than its slope. Scaling by the diagonal
// alone stretches tile courses and makes them turn at dormers and hips.
export function metricUV(geometry){
  const {position:p,uv}=geometry.attributes,unit=1000/span;
  for(let i=0;i<p.count;i+=4){
    const a=3*i,v=p.array;
    const x=v[a+3]-v[a],y=v[a+4]-v[a+1],z=v[a+5]-v[a+2],length=Math.hypot(x,y,z);
    if(length<1e-6)continue;
    for(let k=0;k<4;k++){
      const j=a+k*3,dx=v[j]-v[a],dy=v[j+1]-v[a+1],dz=v[j+2]-v[a+2];
      const u=(dx*x+dy*y+dz*z)/length;
      uv.setXY(i+k,u*unit,Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-u*u))*unit);
    }
  }
  uv.needsUpdate=true;
}

export function finishLibrary(cpu=false){
  const cache=new Map();
  function get(name){
    if(!cache.has(name))cache.set(name,finishMaps(name,cpu?128:name==='clay'?512:256));
    return cache.get(name);
  }
  function apply(mesh,name){
    const m=mesh.material;
    Object.assign(m,get(name));
    metricUV(mesh.geometry);
    m.normalScale.setScalar(architecture[name].bump);
    m.color.multiplyScalar(1.19);
    m.aoMapIntensity=name==='flags'?.07:.54;
    m.roughness={clay:.52,standing:.85,joinery:.76,flags:.74}[name]??1;
    if(name==='standing')m.metalness=.36;
    m.needsUpdate=true;
  }
  function dispose(){
    for(const maps of cache.values())for(const tex of new Set(Object.values(maps)))tex.dispose();
    cache.clear();
  }
  return {get,apply,dispose};
}

// A second, non-repeating scale for pale mineral renders. Low-frequency
// variation crosses mesh joints. Fine aggregate fades with the pixel size.
// World position is measured before the turntable translation.
function limeVariation(m){
  const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-mineral-1';
  m.onBeforeCompile=function(s,r){
    prior.call(this,s,r);
    s.vertexShader='varying vec3 mineralAt;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nmineralAt=position;');
    s.fragmentShader=`
      varying vec3 mineralAt;
      float limeHash(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float pigment(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(limeHash(i),limeHash(i+vec2(1.,0.)),f.x),
                   mix(limeHash(i+vec2(0.,1.)),limeHash(i+1.),f.x),f.y)-.5;
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 limeST=vec2(mineralAt.x-.75*mineralAt.z,mineralAt.y);
      float pass= pigment(limeST*1.35)+.58*pigment(limeST*3.73);
      float streaks=pigment(limeST*vec2(9.6,.66));
      float grit=pigment(limeST*31.)*(1.-smoothstep(.014,.052,length(fwidth(limeST))));
      diffuseColor.rgb*=1.+.119*pass+.039*streaks+.06*grit;
      diffuseColor.rgb*=vec3(1.,1.+.015*pass,1.+.052*pass);
    `);
  };
}

// The visitor scene, turntable and camera comparison use a single pigment and
// roughness calibration. The building supplies its colours and local relief.
export function applyLandmarkFinish(library,mesh,i){
  const key=mesh.name.split(' · ').pop(),m=mesh.material,church=i===1;
  const recipe={wall:church?'limewash':'skim',tile:'clay',metal:'standing',
    stone:'ashlar',wood:'joinery',oak:'joinery',marble:i===0?'flags':null}[key];
  if(recipe)library.apply(mesh,recipe);
  if(key==='wall'){
    m.aoMapIntensity=.12;
    if(i>=2)limeVariation(m);
  }
  if(key==='marble'&&i===0)m.color.multiply(new Color(.80,.93,1.16));
  if(key==='marble'&&church)m.roughness=.66;
  if(key==='wall'&&church)m.color.multiply(new Color(.985,1.025,1.113));
  if(key==='tile')m.color.multiply(church?new Color(1.14,.88,.82):new Color(.93,.85,.86));
  return recipe;
}
