import { enableTextures } from "../assets/household/surfaces.js";
// Render the actual asset meshes into the library thumbnails and review contact sheets.
import * as T from 'three';
import { createCanvas } from '@napi-rs/canvas';
import { mkdir,writeFile } from 'node:fs/promises';
import { softwareRenderer } from '../apps/asset-lab/software.js';
import { kit } from '../assets/household/kit.js';
import { pathToFileURL } from 'node:url';

function draw(type,id,variant,w,h,plan){
 const config=Object.fromEntries(Object.entries(type.specs[id]).map(([key,d])=>[key,d[6+variant]]));
 const k=kit(107);type.build(id,{...config,variant,seed:107},k);
 const root=k.root, scene=new T.Scene();
 if(plan)root.children.filter(c=>c.name.startsWith('roof')).forEach(c=>c.visible=false);
 scene.add(root);root.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(root,true);
 const camera=new T.PerspectiveCamera(29,w/h,.0004,200);
 const canvas=createCanvas(w,h), sun=new T.DirectionalLight(0xffffff,3.23);
 sun.position.set(-1.3,2.2,2.3);
 const prev=globalThis.document;
 globalThis.document={createElement:()=>createCanvas(12,12)};
 const renderer=softwareRenderer(canvas,sun,{wind:0});
 globalThis.document=prev;
 renderer.setSize(w,h);
 const dir=plan?[0,1,.0001]:id==='H2'?[variant===2?.89:-.89,.67,1]:id[0]==='H'?[-.61,.42,1]:[.6,.39,1];
 const c=bounds.getCenter(new T.Vector3()),a=new T.Vector3(...dir).normalize();
 camera.position.copy(c).add(a);camera.lookAt(c);camera.updateMatrixWorld();
 const d=bounds.getSize(new T.Vector3()).multiplyScalar(.5);
 let r=0;
 for(const x of [-d.x,d.x])for(const y of [-d.y,d.y])for(const z of [-d.z,d.z]){
   const pt=new T.Vector3(x,y,z).applyQuaternion(camera.quaternion.clone().invert());
   r=Math.max(r,pt.z+Math.max(Math.abs(pt.y),Math.abs(pt.x)/camera.aspect)*4.19);
 }
 camera.position.copy(c).addScaledVector(a,r);camera.updateMatrixWorld();
 renderer.render(scene,camera);
 return canvas;
}
export async function previews(target='dist',review=false,modules=['homes','regional','stebnik','furniture','objects']){
 enableTextures();
 await mkdir(target,{recursive:true});
 const cell=review?370:148, height=review?260:132;
 for(const file of modules){
   const type=await import('../assets/household/'+file+'.js');
   const ids=Object.keys(type.specs).sort();
   const cols=ids[0]?.startsWith('H')?4:3;
   const sheet=createCanvas(cell*cols,(height+26)*ids.length),ctx=sheet.getContext('2d');
   ctx.fillStyle='#f5f5ef';ctx.fillRect(0,0,sheet.width,sheet.height);
   for(const [i,id] of ids.entries()){
     const kind=id[0]==='H'?'houses':'objects';
     if(!review){
       const tile=draw(type,id,0,cell*2,height*2,false);
       const thumb=createCanvas(cell,height);
       thumb.getContext('2d').drawImage(tile,0,0,cell,height);
       await writeFile(target+'/'+kind+'-'+id+'.png',thumb.toBuffer('image/png'));
     }else for(let j=0;j<cols;j++){
       const x=j*cell,y=i*(height+26);
       const tile=draw(type,id,j%3,cell*2,height*2,j===3);
       ctx.drawImage(tile,x,y,cell,height);
       ctx.fillStyle='#284937';ctx.font='bold 16px sans-serif';ctx.fillText(id+'   '+('ABC'[j]||'Plan'),x+14,y+height+11);
     }
   }
   if(review)await writeFile(target+'/'+file+'.png',sheet.toBuffer('image/png'));
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 await previews(process.argv[2]||'exports/review',true,process.argv.length>3?process.argv.slice(3):undefined);
