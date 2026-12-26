// Reproduce the Lab's local poses and CPU shading without downloading images.
import * as T from 'three';
import {createCanvas} from '@napi-rs/canvas';
import {mkdir,writeFile} from 'node:fs/promises';
import {softwareRenderer} from '../apps/asset-lab/software.js';
import {finishLibrary} from '../assets/materials/architecture.js';
import {studies,buildStudy} from '../assets/scenes/heritage.js';

const out=process.argv[2]??'exports/heritage';
await mkdir(out,{recursive:true});
const library=finishLibrary(true);
for(const model of studies){
  const sun=new T.DirectionalLight(0xffedd4,2.35);
  sun.position.set(-1,1.55,1.245);
  const scene=new T.Scene(),large=model.year===1910;
  scene.fog=new T.Fog(0xe4e7df,large?112:43,large?183:88);
  const root=buildStudy(model,library,true);
  scene.add(root);
  console.log(model.id,root.children.length,'batches',root.children.reduce((a,m)=>a+m.geometry.index.count/3,0),'triangles');
  const [eye,target,fov]=model.overview;
  for(const v of [{id:model.id,eye,target,fov,aspect:1.48},...model.views]){
    const h=760,w=Math.round(h*v.aspect),canvas=createCanvas(w,h);
    const prev=globalThis.document;
    globalThis.document={createElement:()=>createCanvas(12,12)};
    const renderer=softwareRenderer(canvas,sun,{wind:0});
    globalThis.document=prev;
    const camera=new T.PerspectiveCamera(v.fov,v.aspect,.045,450);
    camera.position.fromArray(v.eye);camera.lookAt(...v.target);camera.updateMatrixWorld();
    renderer.setSize(w,h);renderer.render(scene,camera);
    const ctx=canvas.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#92b4cb');sky.addColorStop(.62,'#e2e7e1');sky.addColorStop(1,'#f0eee2');
    ctx.globalCompositeOperation='destination-over';ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    await writeFile(out+'/'+v.id+'.png',canvas.toBuffer('image/png'));
  }
}
library.dispose();
