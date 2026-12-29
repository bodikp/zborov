// Native-frame silhouette benchmark. Never use a rendered background or
// shadow to define the car, or fit the reference mask to the model.
import {createCanvas,Path2D} from '@napi-rs/canvas';
import {Vector3} from 'three';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {vehicle} from '../assets/vehicles/transport.js';
import {subjects} from '../apps/asset-lab/photo-subjects.js';
import {projectPoint} from '../apps/asset-lab/photo-fit.js';
import {raster} from './vehicle-raster.mjs';

// --glb=path selects one static, texture-free candidate for all views.
const glb=process.argv.find(arg=>arg.startsWith('--glb='))?.slice(6);
let candidate;
if(glb){
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const bytes=readFileSync(glb);
  candidate=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene;
}
const materials=process.argv.includes('--materials');
const [folder,key='golf',file='assets/object/vehicle/'+key+'/cameras.json',factor]=process.argv.slice(2).filter(arg=>arg!=='--materials'&&!arg.startsWith('--glb='));
const views=JSON.parse(readFileSync(file));
mkdirSync(folder,{recursive:true});
const models=new Map();
const stats={};
for(const [id,v] of Object.entries(views)){
  const subject=subjects[v.source];
  if(!subject)continue;
  const variant=JSON.stringify([subject.wheels,subject.rightHandDrive,subject.privacyGlass]);
  if(!models.has(variant)){
    const car=candidate??vehicle(key,true,subject);
    car.updateMatrixWorld(true);
    models.set(variant,car);
  }
  const car=models.get(variant);
  if(v.crop||v.actions)throw Error('Expected a parked full-frame camera');
  const [w,h]=factor?[v.width*factor,v.height*factor]:v.original;
  const filename=ext=>join(folder,id+ext);
  const ref=createCanvas(w,h),ctx=ref.getContext('2d');
  ctx.scale(w/v.width,h/v.height);
  ctx.fillStyle='#fff';ctx.fill(new Path2D(subject.path));
  writeFileSync(filename('-mask.png'),ref.toBuffer('image/png'));
  const eye=new Vector3(...v.pose);
  const [,,,yaw,pitch]=v.pose.map(x=>x*Math.PI/180);
  const forward=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
  const model=raster(car,w,h,p=>{
    const q=projectPoint(v.pose,p.toArray(),v.width,v.width/v.height,1,v.shiftX);
    return [q[0]*w/v.width,q[1]*h/v.height,1/p.sub(eye).dot(forward)];
  },factor?filename('.f32'):null,materials?filename('-materials'):null);
  const target=ctx.getImageData(0,0,w,h).data;
  const view=model.getContext('2d'),out=view.getImageData(0,0,w,h),b=out.data;
  let hit=0,missing=0,excess=0;
  for(let i=0;i<b.length;i+=4){
    const photo=target[i+3]>=128,mesh=b[i+3]!==0;
    if(!mesh&&!photo)continue;
    if(photo&&mesh){hit++;b[i]=47;b[i+1]=64;b[i+2]=72}
    else if(photo){missing++;b[i]=0;b[i+1]=225;b[i+2]=255}
    else{excess++;b[i]=255;b[i+1]=87;b[i+2]=49}
    b[i+3]=255;
  }
  view.putImageData(out,0,0);
  writeFileSync(filename('-error.png'),model.toBuffer('image/png'));
  stats[id]={width:w,height:h,hit,missing,excess,iou:hit/(hit+missing+excess)};
  console.log(id,stats[id]);
}
if(!Object.keys(stats).length)throw Error('No annotated cameras');
writeFileSync(join(folder,'stats.json'),JSON.stringify(stats,null,2));
