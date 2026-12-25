// Export the same isolated walls, reveals, furniture and lamps as the Photo Lab.
// Bake with doors open. Movable comparison panels keep dynamic lighting.
import {mkdir,writeFile} from 'node:fs/promises';
import {Group} from 'three';
import {landmarks,frames,landmarkIds} from '../packages/world/heritage.js';
import {angle,at,k} from '../packages/world/atlas.js';
import {charts,resolution} from '../assets/lighting/panels.js';

const groups=landmarkIds.map(()=>new Group());
landmarks({},groups,[],true,true);
await mkdir('exports/landmarks',{recursive:true});
for(const [i,group] of groups.entries()){
  const id=landmarkIds[i], [u,v,h,a]=frames[i],[x,z]=at(u,v);
  const {signature,panels,height}=charts(group),meshes=[];
  group.traverse(m=>{
    if(!m.isMesh)return;
    const {position,color,uv1}=m.geometry.attributes;
    meshes.push({type:m.name.split(' · ').pop(),position:[...position.array],color:[...color.array].map(c=>c*m.material.color.r),
      uv:[...uv1.array],triangles:[...m.geometry.index.array]});
  });
  const job={id,signature,resolution,origin:[x,h,z],angle:a+angle,scale:Math.sqrt(k),meshes,
    boxes:panels.map(({x,y,w,h})=>[x,y,w,h])};
  await writeFile('exports/landmarks/'+id+'.json',JSON.stringify(job));
  console.log(id,signature,panels.length,'charts,',height,'of',resolution,'rows');
}
