// Metric finishes for colour-tinted architectural meshes. The base pigment is
// supplied by the building. Only the measured-scale variation belongs to the
// tile. Preserve the library's joint depth, occlusion, normals and roughness.
import {makeTile} from './tile.js';
import {surfaceMaps} from './mesh.js';
import {span} from './catalog.js';

export const architecture={
  limewash: {id:'limewash',wear:.12,contrast:.55,bump:.36},
  skim:     {id:'smooth',wear:.15,contrast:.66,bump:.44},
  clay:     {id:'beaver',wear:.21,contrast:1.18,bump:1.17},
  standing: {id:'seam',wear:.23,contrast:.84,bump:.78},
  ashlar:   {id:'sandstone',wear:.14,contrast:.64,bump:.65},
  joinery:  {id:'planed',wear:.18,contrast:.48,bump:.35},
  flags:    {id:'flagstone',wear:.31,contrast:.73,bump:.56},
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
    const tint=231+contrast*(value-mean);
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
    m.aoMapIntensity=.54;
    m.roughness={clay:.66,standing:.85,joinery:.76,flags:.74}[name]??1;
    if(name==='standing')m.metalness=.36;
    m.needsUpdate=true;
  }
  function dispose(){
    for(const maps of cache.values())for(const tex of new Set(Object.values(maps)))tex.dispose();
    cache.clear();
  }
  return {get,apply,dispose};
}
