import {shot as cameraShot} from '../packages/renderer/shot.js';
import {meshStreams} from '../packages/renderer/mesh.mjs';
// Send the exact indexed meshes, UVs, deterministic recipe and lens to Cycles.
// No village data, reference photographs, imported furnishings or private assets.
import * as T from 'three';
import {createCanvas} from '@napi-rs/canvas';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {assembly,defaults,disposeAsset,studies,walkLayout} from '../assets/household/catalog.js';
import {display,fitDistance} from '../assets/household/display.js';
import {daylightLayout} from '../assets/household/daylight.js';
import {library,subjects} from '../assets/household/recipes.js';
import {enableTextures} from '../assets/household/surfaces.js';

import {roomName,roomStudy,fromRecipe} from '../assets/household/households.js';
enableTextures();
const out=process.env.CYCLES_DIR||'exports/cycles';
await mkdir(out,{recursive:true});
const written=new Set(), args=process.argv.slice(2), jobs=[];
const vector=(...p)=>new T.Vector3(...p);
const forms='ABC';
async function tile(m){
  const t=m.map?.image;
  if(!t)return null;
  const key=m.userData.pattern+'.png';
  if(written.has(key))return key;
  const c=createCanvas(t.width,t.height),ctx=c.getContext('2d'),im=ctx.createImageData(t.width,t.height);
  for(let y=0;y<t.height;y++){
    const at=(t.height-1-y)*t.width*4;
    im.data.set(t.data.subarray(at,at+t.width*4),y*t.width*4);
  }
  ctx.putImageData(im,0,0);
  await writeFile(join(out,key),c.toBuffer('image/png'));
  written.add(key);
  return key;
}

async function prepare(name,recipe,shot='studio'){
  const {id,config:p}=recipe;
  const saved=library();
  if(recipe.version===1)saved.restore(recipe);
  const a=recipe.version===2?fromRecipe(recipe):assembly(id,p,saved.get,saved.populated(id));
  const visual=display(a), bounds=new T.Box3().setFromObject(visual,true);
  const size=bounds.getSize(vector()), target=bounds.getCenter(vector());
  const camera=new T.PerspectiveCamera(shot==='room'?48:shot==='hearth'?47:26,4/3,.001,400);
  const pos=camera.position;
  if(shot!=='studio'){
    pos.fromArray(a.design.eye);target.fromArray(a.design.target);
    camera.fov=a.design.fov;
  }else{
    const axis=vector(...(id==='H2'?[p.side?.88:-.88,.55,1]:a.house?[-.61,.31,1]:
      id==='19'?[-.48,.28,1]:['15','16','11','12'].includes(id)?[.46,.54,1]:[.56,.35,1])).normalize();
    pos.copy(target).add(axis);camera.lookAt(target);
    pos.copy(target).addScaledVector(axis,fitDistance(bounds,camera,4/3,1.09));
  }
  if(shot!=='studio'&&!walkLayout(a).clear(pos.x,pos.z))throw Error('Blocked camera '+name);
  const table=a.byKey?.get('table')?.position;
  const anchor=table?[table.x,table.z]:a.house?.placements['01']||a.house?.placements['09'];
  const meta={name,recipe,shot,table:anchor?[anchor[0],a.house.floor,anchor[1]]:undefined,...cameraShot({eye:pos.toArray(),target:target.toArray(),fov:camera.fov,aspect:camera.aspect}),
    extent:size.toArray(),base:bounds.min.y,house:!!a.house};
  if(a.design){
    meta.windows=[];
    rootPanes: for(const child of a.root.children){
      if(a.items.includes(child))continue rootPanes;
      child.traverse(m=>{
        if(m.material?.name!=='glass')return;
        const b=new T.Box3().setFromObject(m,true), q=b.getCenter(vector()),s=b.getSize(vector());
        if(s.y>.4)meta.windows.push([...q.toArray(),s.x<s.z?0:1,Math.max(s.x,s.z)*s.y]);
      });
    }
  }
  if(a.house){
    const map=daylightLayout(visual,true);
    meta.daylight=map.meta;
    meta.roomCenter=[a.house.room[0],a.house.floor,a.house.room[1]];
    await writeFile(join(out,name+'.receivers'),map.receivers);
  }
  const buffers=[], groups=[], meshList=[];
  visual.traverse(o=>{if(o.isMesh)meshList.push(o)});
  for(const {geometry:g,material:m} of meshList){
    const {position,normal,uv}=g.attributes;
    buffers.push(...meshStreams(g,'indexed'));
    groups.push({material:m.name,pane:m.name==='glass'&&meshList[groups.length].parent===visual,tile:await tile(m),color:m.color.toArray(),
      emission:m.emissive.toArray(),rough:m.roughness,metal:m.metalness,
      count:position.count,indices:g.index.count});
  }
  await writeFile(join(out,name+'.bin'),Buffer.concat(buffers));
  await writeFile(join(out,name+'.json'),JSON.stringify({...meta,groups}));
  jobs.push(name);
  disposeAsset(visual);disposeAsset(a.root);
}

for(const name of args.filter(s=>s.endsWith('.json'))){
  const doc=JSON.parse(await readFile(name,'utf8'));
  await prepare('custom-'+doc.id,doc);
}
for(const {id} of studies)for(const v of [0,1,2]){
  const name=id+forms[v];
  if(!args.length||args.includes(id)||args.includes(name))
    await prepare(name,{version:1,id,config:defaults(id,v)});
  if(subjects[id]&&v===1)for(const style of [0,1]){
    const key=roomName(id,style);
    if(!args.length||args.includes(key)){
      const a=roomStudy(id,style);
      disposeAsset(a.root);
      await prepare(key,a.recipe,'room');
    }
  }
}
if(!jobs.length)throw Error('Choose a study number, a form such as 01B, room, hearth, or a saved JSON recipe');
await writeFile(join(out,'queue.json'),JSON.stringify(jobs));
console.log('Prepared',jobs.length,'shots under',out);
