// Full path-traced control for registered parish cameras. The job contains no
// reference pixels. Regenerate it from the same detail groups as Photo Lab.
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createCanvas,ImageData,loadImage} from '@napi-rs/canvas';
import {Group} from 'three';
import {landmarks,frames} from '../packages/world/heritage.js';
import {closedDoors} from '../packages/world/landmarkFinish.js';
import {angle} from '../packages/world/atlas.js';
import {finishLibrary,applyLandmarkFinish} from '../assets/materials/architecture.js';
import {cameraRecord,parishGrade} from '../apps/asset-lab/landmark-view.js';
import {registerLandmarks} from './landmark-register.mjs';

const records=registerLandmarks().filter(r=>['margaret','chapel'].includes(r.site)&&r.pose);
const ids=process.argv.slice(2);
const views=(ids.length?ids:records.map(r=>r.id)).map(id=>{
  // Keep the trial outside the nine registered defaults. The same photo
  // and buildings are rendered at the alternative sightline on request.
  const trial=id.endsWith('-near');
  const r=records.find(v=>trial?v.joint&&v.id+'-near'===id:v.id===id);
  if(!r)throw Error('Select a placed parish view from '+records.map(r=>r.id).join(', '));
  const row=trial?{...r,pose:r.joint.pose,points:[...r.points,...r.joint.eaves]}:r;
  const {camera,closed}=cameraRecord(r,row,trial?'trial':r.points?'fitted':'estimated');
  return {id,camera,interior:r.interior,church:r.site==='margaret',chapel:!r.interior,
    vestibule:closed&&r.site==='margaret',chapelDoor:closed&&r.site==='chapel'};
});
const out=resolve(process.env.LANDMARK_OUTPUT||'exports/landmarks/study');
mkdirSync(out,{recursive:true});
const textures=new Map();
function image(texture){
  if(!texture)return;
  if(textures.has(texture))return textures.get(texture);
  const {width:w,height:h,data}=texture.image;
  const c=createCanvas(w,h),pixels=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)pixels.set(data.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4);
  c.getContext('2d').putImageData(new ImageData(pixels,w,h),0,0);
  const file='surface-'+textures.size+'.png';
  writeFileSync(resolve(out,file),c.toBuffer('image/png'));
  textures.set(texture,file);
  return file;
}
const sky=createCanvas(2048,1024),ctx=sky.getContext('2d');
ctx.fillStyle='#777768';ctx.fillRect(0,0,2048,1024);
ctx.drawImage(await loadImage('assets/scenes/kloofendal-sky.webp'),0,0,2048,512);
writeFileSync(resolve(out,'sky.png'),sky.toBuffer('image/png'));

const groups=frames.map(()=>new Group()),library=finishLibrary(),meshes=[];
landmarks({},groups,[],true,true);
function record(group,index,role){
  group.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const {material:m,geometry:g}=mesh,key=mesh.name.split(' · ').pop();
    applyLandmarkFinish(library,mesh,index);
    const {position,color,uv,normal}=g.attributes;
    // The offline scene contains one building per role. Pass its measured
    // weathering locations and the exterior mask along with the metric maps.
    const marks=g.userData.plaster?.ranges.flatMap(r=>r.coat.marks??[]);
    const exposed=marks?.length?Array.from({length:position.count},(_,j)=>g.attributes.sillRange.getW(j)>0?1:0):undefined;
    const rgb=m.color.toArray();
    meshes.push({key,role,marks,exposed,position:[...position.array],normals:g.userData.strips?[...normal.array]:undefined,triangles:[...g.index.array],
      tint:[...color.array].map((n,i)=>n*rgb[i%3]),uv:[...uv.array],
      rough:m.roughness,metal:m.metalness,opacity:m.opacity,bump:m.normalScale.x,
      map:image(m.map),normal:image(m.normalMap),orm:image(m.roughnessMap)});
  });
}
if(views.some(v=>v.church))record(groups[2],2,'church');
if(views.some(v=>v.chapel))record(groups[3],3,'chapel');
if(views.some(v=>v.vestibule))record(closedDoors(frames[2],2),2,'vestibule');
if(views.some(v=>v.chapelDoor))record(closedDoors(frames[3],3),3,'chapelDoor');
const job={views,grade:parishGrade(),rotation:frames[2][3]+angle,meshes};
writeFileSync(resolve(out,'study.json'),JSON.stringify(job));
library.dispose();
const result=spawnSync(process.env.BLENDER||'blender',['-b','--factory-startup','-t',process.env.THREADS||'4',
  '--python-exit-code','1','-P','tools/landmark-cycles.py','--',out],{stdio:'inherit'});
if(result.error||result.status!==0)throw result.error||Error('Landmark render failed');
