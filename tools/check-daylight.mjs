// Validate the deployed PNGs with the same UV compiler and CPU rasterizer
// used by the Lab. Set FROM_EXPORTS=1 for a check before packaging.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import * as T from 'three';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {assembly,defaults,disposeAsset} from '../assets/household/catalog.js';
import {subjects} from '../assets/household/recipes.js';
import {display} from '../assets/household/display.js';
import {enableTextures} from '../assets/household/surfaces.js';
import {daylightLayout} from '../assets/household/daylight.js';
import {applyDaylight,compatibleBake} from '../assets/household/lighting.js';
import {softwareRenderer} from '../apps/asset-lab/software.js';

const direct=process.env.FROM_EXPORTS, db='dist/cycles/', folder='exports/cycles/';
const json=async p=>JSON.parse(await readFile(p,'utf8'));
const maps=direct?null:await json(db+'light.json');
const lens=direct?null:await json(db+'index.json');
import {roomName,roomStudy} from '../assets/household/households.js';
const ids=Object.keys(subjects);
if(maps)assert.equal(maps.length,ids.length*5);
const seen=new Set();
const w=360,h=270,sheet=createCanvas(w*5,h*ids.length),ctx=sheet.getContext('2d');
ctx.fillStyle='#faf8f0';
ctx.fillRect(0,0,sheet.width,sheet.height);
globalThis.document={createElement:()=>createCanvas(1,1)};
enableTextures();
for(const [row,id] of ids.entries())for(let v=0;v<5;v++){
  const key=v<3?id+'ABC'[v]:roomName(id,v-3);
  const model=v<3?assembly(id,defaults(id,v),defaults,false):roomStudy(id,v-3);
  const visual=display(model), layout=daylightLayout(visual);
  const map=direct?await json(folder+'light/'+key+'.json'):maps.find(m=>m.name===key);
  const d=direct?await json(folder+key+'.json'):lens.find(m=>m.name===key);
  assert.equal(map.signature,layout.meta.signature,key+' is stale');
  if(!direct){
    assert(compatibleBake(visual,layout.meta,map),key+' stale materials or bake');
    const material=layout.layers[0].mesh.material,roughness=material.roughness;
    material.roughness+=.01;
    assert(!compatibleBake(visual,layout.meta,map),key+' accepted edited surface');
    material.roughness=roughness;
  }
  assert.equal(map.engine,'BLENDER_CYCLES');
  assert.equal(map.signature,d.daylight.signature);
  assert.deepEqual(map.recipe,model.recipe??{version:1,id,config:defaults(id,v)});
  assert(layout.meta.coverage>.94 && map.samples>0,key+' incomplete coverage');
  const bytes=await readFile(direct?folder+'light/'+key+'.png':db+key+'-'+map.signature+'.png');
  seen.add(createHash('sha256').update(bytes).digest('hex'));
  const image=await loadImage(bytes);
  assert.equal(image.width,map.width);
  assert.equal(image.height,map.height);
  const camera=new T.PerspectiveCamera(d.fov,w/h,.001,400);
  camera.position.fromArray(d.eye);
  camera.lookAt(new T.Vector3(...d.target));
  camera.updateMatrixWorld();
  const sun=new T.DirectionalLight(0xffe2bb,2.62);
  sun.position.set(-5,5,4);
  const canvas=createCanvas(w,h);
  const scene=new T.Scene();
  scene.add(visual);
  const renderer=softwareRenderer(canvas,sun,{wind:0});
  renderer.setSize(w,h);
  const pixels=()=>{
    renderer.render(scene,camera);
    return canvas.getContext('2d').getImageData(0,0,w,h).data;
  };
  const baseline=pixels(), release=applyDaylight(layout,new T.Texture(image));
  const lit=pixels();
  let diff=0,visible=0;
  for(let i=0;i<lit.length;i+=4)if(lit[i+3]===255){
    diff+=Math.abs(lit[i+1]-baseline[i+1]);
    visible++;
  }
  assert(visible>w*h*.08 && diff/visible>3,key+' unchanged or blank');
  ctx.drawImage(canvas,w*v,h*row);
  ctx.fillStyle='#374733';ctx.font='bold 14px sans-serif';
  ctx.fillText(key+' · '+(map.coverage*100).toFixed(1)+'%',w*v+13,h*(row+1)-12);
  console.log(key,map.signature,map.charts,'charts,',Math.round(diff/visible),'mean pixel change');
  release();
  disposeAsset(visual);disposeAsset(model.root);
}
assert.equal(seen.size,ids.length*5);
await mkdir('exports/review',{recursive:true});
await writeFile('exports/review/daylight.jpg',sheet.toBuffer('image/jpeg',90));
console.log(seen.size,'distinct Cycles light maps verified');
