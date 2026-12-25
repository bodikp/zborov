// Offline QA for the complete public comparison set, after npm run build.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { createHash } from 'node:crypto';
import { strict as assert } from 'node:assert';
import * as T from 'three';
import { assembly, disposeAsset, studies, walkLayout } from '../assets/household/catalog.js';
import {roomName,fromRecipe} from '../assets/household/households.js';
import { library } from '../assets/household/recipes.js';

const index=JSON.parse(await readFile('dist/cycles/index.json','utf8'));
const queue=studies.flatMap(a=>Array.from('ABC',v=>a.id+v)).concat(studies.filter(a=>a.id.startsWith('H')).flatMap(a=>[roomName(a.id,0),roomName(a.id,1)]));
assert.deepEqual(index.map(d=>d.name).sort(),queue.slice().sort());
const unique=new Set(), sheet=createCanvas(6*218,Math.ceil(queue.length/6)*187);
const ctx=sheet.getContext('2d');
ctx.fillStyle='#f7f7f4';
ctx.fillRect(0,0,sheet.width,sheet.height);
for(const [i,name] of queue.entries()){
  const d=index.find(d=>d.name===name);
  const bytes=await readFile('dist/cycles/'+name+'.jpg'),img=await loadImage(bytes);
  unique.add(createHash('sha256').update(bytes).digest('hex'));
  assert(img.width===d.width&&img.height===d.height);
  const x=(i%6)*218+3,y=Math.floor(i/6)*187;
  ctx.drawImage(img,x,y,212,159);
  ctx.fillStyle='#2d4035';ctx.font='bold 13px sans-serif';
  ctx.fillText(name,x+4,y+175);
  const rgb=ctx.getImageData(x,y,212,159).data;
  let max=0,min=255;
  for(let j=0;j<rgb.length;j+=4){max=Math.max(max,rgb[j]);min=Math.min(min,rgb[j])}
  assert(max-min>45,name+' blank frame');
  const bank=library(),id=bank.restore(d.recipe);
  const a=d.recipe.version===2?fromRecipe(d.recipe):assembly(id,bank.get(id),bank.get,bank.populated(id));
  const camera=new T.PerspectiveCamera(d.fov,d.width/d.height,.001,500);
  camera.position.fromArray(d.eye);
  camera.lookAt(new T.Vector3(...d.target));
  camera.updateMatrixWorld();
  if(d.shot==='studio'){
    // Every vertex of every isolated configuration must be inside its crop.
    const p=new T.Vector3();
    a.root.traverse(o=>{
      if(!o.isMesh)return;
      const pos=o.geometry.attributes.position;
      for(let j=0;j<pos.count;j++){
        p.fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld).project(camera);
        assert(Math.max(Math.abs(p.x),Math.abs(p.y))<.999&&p.z<1&&p.z>-1,name+' clipped '+o.name);
      }
    });
  }else{
    assert(walkLayout(a).clear(d.eye[0],d.eye[2]),name+' camera blocked');
  }
  disposeAsset(a.root);
}
assert.equal(unique.size,queue.length);
await mkdir('exports/review',{recursive:true});
await writeFile('exports/review/cycles.jpg',sheet.toBuffer('image/jpeg',94));
console.log('Validated',unique.size,'distinct images, matching recipes and camera coverage');
