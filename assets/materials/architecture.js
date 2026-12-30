import {dryRoofTiles,residentialProfiles} from './residential.js';
import {mineralWall} from './mineral.js';
// Metric finishes for colour-tinted architectural meshes. The base pigment is
// supplied by the building. Only the measured-scale variation belongs to the
// tile. Preserve the library's joint depth, occlusion, normals and roughness.
import {Color} from 'three';
import {makeTile} from './tile.js';
import {surfaceMaps} from './mesh.js';
import {span} from './catalog.js';

export const architecture={
  ...residentialProfiles,
  fieldstone: {id:'fieldstone',wear:.34,contrast:1.45,bump:.92},
  courses:  {id:'courses',wear:.18,contrast:1.22,bump:.72},
  enamel:   {id:'enamel',wear:.12,contrast:.88,bump:.38,roughness:.96,metalness:.22},
  pressed:  {id:'pressed',wear:.12,contrast:.93,bump:.85,metalness:.12},
  court:    {id:'courtBlocks',wear:.23,contrast:1.22,bump:.84},
  ceramic:  {id:'terracotta',wear:.06,contrast:.85,bump:.55},
  crossing: {id:'pavers',wear:.29,contrast:.95,bump:.7},
  grid:     {id:'lattice',wear:.36,contrast:1,bump:.89},
  asphalt:  {id:'road',wear:.39,contrast:.71,bump:.57},
  patch:    {id:'repair',wear:.55,contrast:.75,bump:.57},
  stripe:   {id:'paint',wear:.45,contrast:.85,bump:.37},
  verge:    {id:'grass',wear:.34,contrast:.87,bump:.69},
  bank:     {id:'bank',wear:.43,contrast:.67,bump:.59},
  gravel:   {id:'gravel',wear:.45,contrast:.86,bump:.87},
  paving:   {id:'slab',wear:.23,contrast:.82,bump:.74},
  upright:  {id:'planed',wear:.18,contrast:.88,bump:.55},
  boards:   {id:'painted',wear:.16,contrast:.56,bump:.37},
  repairWall:{id:'spall',wear:.54,contrast:.63,bump:.75},
  render:   {id:'render',wear:.16,contrast:.33,bump:.31},
  limewash: {id:'limewash',wear:.05,contrast:.15,bump:.11},
  skim:     {id:'smooth',wear:.05,contrast:.19,bump:.12},
  clay:     {id:'beaver',wear:.21,contrast:1.18,...dryRoofTiles},
  shake:    {id:'shake',wear:.37,contrast:.94,bump:.92},
  ribbed:   {id:'corrugated',wear:.29,contrast:.76,bump:.87,metalness:.28},
  roughcast:{id:'stucco',wear:.21,contrast:.44,bump:.51},
  standing: {id:'seam',wear:.23,contrast:.84,bump:.78},
  ashlar:   {id:'sandstone',wear:.14,contrast:.64,bump:.65},
  joinery:  {id:'planed',wear:.18,contrast:.48,bump:.35},
  flags:    {id:'flagstone',wear:.10,contrast:.63,bump:.29},
  // Single timber members, aged shingle roofs and compacted courtyards.
  weatherboard:{id:'silver',wear:.61,contrast:.72,bump:.53,roughness:.92},
  oldShake: {id:'shake',wear:.62,contrast:1.12,bump:1.07,roughness:.91},
  casement: {id:'painted',wear:.24,contrast:.37,bump:.23,roughness:.69},
  masonryBase:{id:'concrete',wear:.42,contrast:.82,bump:.61,roughness:.92},
  courtyard:{id:'grit',wear:.34,contrast:1.11,bump:.81,roughness:.94},
  turf:     {id:'lawn',wear:.52,contrast:.85,bump:.76},
};

// Tile inputs change shared texture data. Bump, tint gain, AO and roughness
// are per-material controls and must never fragment the texture cache.
const limits={wear:1,wet:1,contrast:3,metalness:1,roughnessFloor:1,seed:0xffffffff,bump:3,gain:3,ao:1,roughness:1};
function parameters(name,options){
  if(!Object.hasOwn(architecture,name))throw RangeError('Unknown finish '+name);
  for(const [k,v] of Object.entries(options)){
    if(!Object.hasOwn(limits,k)||!Number.isFinite(v)||v<0||v>limits[k]||(k==='seed'&&!Number.isInteger(v)))
      throw RangeError('Invalid finish parameter '+k);
  }
  return {seed:117,wet:0,roughnessFloor:0,metalness:name==='standing'?.36:0,gain:1.19,ao:name==='flags'?.07:.54,
    roughness:{standing:.85,joinery:.76,flags:.74}[name]??1,...architecture[name],...options};
}

export function finishMaps(name,n=256,options={}){
  const {id,wear,contrast,seed,wet,roughnessFloor}=parameters(name,options);
  const tile=makeTile(id,{n,wear,seed,wet});
  const {rgb}=tile;
  let total=0;
  for(let i=0;i<rgb.length;i+=4)total+=rgb[i]+2*rgb[i+1]+rgb[i+2];
  const mean=total/(4*n*n);
  for(let i=0;i<rgb.length;i+=4){
    tile.ormh[i+1]=Math.max(tile.ormh[i+1],255*roughnessFloor);
    const value=(rgb[i]+2*rgb[i+1]+rgb[i+2])*.25;
    const grout=name==='flags'?Math.max(0,Math.min(1,(100-tile.ormh[i+2])/18)):0;
    const tint=(1-.23*wet)*((name==='flags'?222:231)+contrast*(value-mean)*(1-grout)+32*grout);
    rgb[i]=rgb[i+1]=rgb[i+2]=tint;
  }
  architecture[name].refine?.(tile);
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
  function get(name,options={}){
    const {wear,contrast,seed,wet,roughnessFloor}=parameters(name,options);
    const key=[name,wear,contrast,seed,wet,roughnessFloor].join('/');
    if(!cache.has(key))cache.set(key,finishMaps(name,cpu?128:['clay','pressed','court','courses','brick','concreteTile'].includes(name)?512:256,options));
    return cache.get(key);
  }
  function apply(mesh,name,options={},handApplied=false){
    // Only coated elevations opt in. Landmark studies and bare infill
    // keep their own calibration even when they share the lime tile.
    const wornLime=name==='limewash'&&mesh.geometry.userData.plaster?.ranges?.some(r=>r.coat?.handApplied);
    if(wornLime)options={wear:.27,contrast:.28,bump:.3,ao:.19,...options};
    const m=mesh.material,{bump,gain,ao,roughness,metalness}=parameters(name,options);
    Object.assign(m,get(name,options));
    if(name==='limewash'||name==='skim')mineralWall(mesh,handApplied||wornLime,wornLime);
    else if(!mesh.geometry.userData.metric)metricUV(mesh.geometry);
    if(name==='upright'&&!mesh.geometry.userData.upright){
      const {uv}=mesh.geometry.attributes;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),-uv.getX(i));
      uv.needsUpdate=true;
      mesh.geometry.userData.upright=true;
    }
    m.normalScale.setScalar(bump);
    m.color.multiplyScalar(gain);
    m.aoMapIntensity=ao;
    m.roughness=roughness;
    m.metalness=metalness;
    m.needsUpdate=true;
  }
  function dispose(){
    for(const maps of cache.values())for(const tex of new Set(Object.values(maps)))tex.dispose();
    cache.clear();
  }
  return {get,apply,dispose};
}

// The visitor scene, turntable and camera comparison use a single pigment and
// roughness calibration. The building supplies its colours and local relief.
export function applyLandmarkFinish(library,mesh,i,year=2026){
  const key=mesh.name.split(' · ').pop(),m=mesh.material,church=i===1;
  if(key==='wall'||key==='worn'){
    const fineLime=year===2026&&(i===2||i===3);
    const recipe=church||fineLime?'limewash':'skim';
    const options=year===1955
      ?{wear:key==='worn'?.62:.32,contrast:.36,bump:.32,ao:.2,seed:55}
      :fineLime?{seed:i===2?245:137,wear:i===2?.3:.135,contrast:i===2?.16:.167,
        roughnessFloor:.68,bump:i===2?.34:.29,ao:.21}
      :{contrast:church?.18:.26,bump:church?.16:.23,ao:.12};
    library.apply(mesh,recipe,options,fineLime);
    if(i===0&&year===2026)m.color.multiply(new Color(.94,.98,1.06));
    if(church&&year===2026)m.color.multiply(new Color(.985,1.025,1.113));
    return recipe;
  }
  if(year===1955&&key==='metal'){
    library.apply(mesh,'standing',{seed:55,wear:.43,metalness:.23,roughness:.94,roughnessFloor:.63});
    return 'standing';
  }
  if(year!==2026)return;
  const recipe={tile:'clay',metal:'standing',
    stone:'ashlar',wood:'joinery',oak:'joinery',marble:i===0?'flags':null}[key];
  const options=key==='tile'?{roughness:.81,roughnessFloor:0,bump:1.17}:
    key==='metal'&&i>=2&&year===2026?{roughness:.95,roughnessFloor:.66,metalness:.24,wear:.36,
      contrast:i===3?.26:.84,bump:i===3?.06:.44}:
    key==='metal'&&i>=2?{roughness:.98,roughnessFloor:.66,metalness:.24,wear:.36}:{};
  if(recipe)library.apply(mesh,recipe,options);
  if(key==='marble'&&i===0)m.color.multiply(new Color(.80,.93,1.16));
  if(key==='marble'&&church)m.roughness=.66;
  if(key==='tile')m.color.multiply(church?new Color(1.14,.70,.61):new Color(.85,.78,.68));
  return recipe;
}
