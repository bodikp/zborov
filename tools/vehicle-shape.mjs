// node tools/vehicle-shape.mjs /tmp/shapes [vehicle ...]
// Flat orthographic study. No lighting, materials or camera fit enter the outline.
import {Box3,Vector3} from 'three';
import {createCanvas} from '@napi-rs/canvas';
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {bodyOffsets} from '../assets/vehicles/body-offsets.js';
import {types,keys} from '../assets/vehicles/types.js';
import {vehicle} from '../assets/vehicles/transport.js';
import {setVehiclePose} from '../assets/vehicles/options.js';
import {projectPoint} from '../apps/asset-lab/photo-fit.js';

const args=process.argv.slice(2);
const depthExport=args[0]==='--depth';
if(depthExport)args.shift();
const baseline=args[0]==='--base';
if(baseline)args.shift();
const override=args[0]==='--cage'?args.splice(0,2)[1]:null;
const [folder,...selection]=args;
if(override&&selection.length!==1)throw Error('Specify one vehicle for --cage');
if(override)bodyOffsets[selection[0]]=JSON.parse(readFileSync(override));
if(baseline)for(const key of Object.keys(bodyOffsets))delete bodyOffsets[key];
mkdirSync(folder,{recursive:true});
if(depthExport)writeFileSync(join(folder,'spec.json'),JSON.stringify(types));
const point=new Vector3();

// Depth test at pixel centres. Draw both sides of thin sheets and glass.
function raster(body,width,height,project,output){
  const depth=new Float32Array(width*height).fill(-Infinity);
  const ids=new Uint8Array(width*height);
  function triangle(a,b,c){
    const [x,y,d]=a,dx=b[0]-x,dy=b[1]-y,ex=c[0]-x,ey=c[1]-y;
    const det=dx*ey-dy*ex;
    if(Math.abs(det)<1e-8)return;
    const left=Math.max(0,Math.ceil(Math.min(x,b[0],c[0])-.5));
    const right=Math.min(width-1,Math.floor(Math.max(x,b[0],c[0])-.5));
    const top=Math.max(0,Math.ceil(Math.min(y,b[1],c[1])-.5));
    const bottom=Math.min(height-1,Math.floor(Math.max(y,b[1],c[1])-.5));
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const u=((i+.5-x)*ey-(j+.5-y)*ex)/det;
      const v=((j+.5-y)*dx-(i+.5-x)*dy)/det;
      if(u<0||v<0||u+v>1)continue;
      const z=d+(b[2]-d)*u+(c[2]-d)*v,k=j*width+i;
      if(z>depth[k]){depth[k]=z;ids[k]=id}
    }
  }
  let id;
  body.traverseVisible(m=>{
    if(!m.isMesh)return;
    id=m.material.name==='safety glass'?2:m.material.name==='tyres'?3:1;
    const p=m.geometry.attributes.position,idx=m.geometry.index;
    const vertices=Array.from({length:p.count},(_,i)=>project(point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)));
    const at=i=>vertices[idx?idx.getX(i):i];
    for(let i=0;i<(idx?.count??p.count);i+=3)triangle(at(i),at(i+1),at(i+2));
  });
  if(output)writeFileSync(output,depth);
  const canvas=createCanvas(width,height),ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(width,height);
  const colors=[[0,0,0,0],[40,74,73,255],[155,203,201,255],[27,38,44,255]];
  for(let i=0;i<ids.length;i++)pixels.data.set(colors[ids[i]],i*4);
  ctx.putImageData(pixels,0,0);
  return canvas;
}

const summary=[];
for(const key of selection.length?selection:keys){
  const path='assets/object/vehicle/'+key;
  const brief=readFileSync(path+'/brief.md','utf8');
  const name=brief.match(/^# (.+?) ·/m)[1];
  const body=vehicle(key,true);
  body.updateMatrixWorld(true);
  const box=new Box3().setFromObject(body,true),size=box.getSize(new Vector3());
  const mid=box.getCenter(new Vector3());
  const scale=Math.min(1080/size.x,530/size.y,490/size.z);
  const length=Math.ceil(size.x*scale)+12,height=Math.ceil(size.y*scale)+12,width=Math.ceil(size.z*scale)+12;
  const side=raster(body,length,height,p=>[length/2+scale*(p.x-mid.x),height/2-scale*(p.y-mid.y),p.z]);
  const front=raster(body,width,height,p=>[width/2-scale*(p.z-mid.z),height/2-scale*(p.y-mid.y),p.x]);
  const top=raster(body,length,width,p=>[length/2+scale*(p.x-mid.x),width/2+scale*(p.z-mid.z),p.y]);
  const sheet=createCanvas(length+width+32,height+width+26),ctx=sheet.getContext('2d');
  ctx.drawImage(side,0,0);ctx.drawImage(front,length+32,0);ctx.drawImage(top,0,height+26);
  ctx.fillStyle='#8a9996';ctx.fillRect(0,height-5,sheet.width,1);
  ctx.fillRect(length+35,height+width/2+26,scale,3);
  ctx.font='18px sans-serif';ctx.fillText('1 m',length+35,height+width/2+17);
  writeFileSync(join(folder,key+'.png'),sheet.toBuffer('image/png'));
  const dims=[size.x,size.z,size.y].map(x=>+x.toFixed(3));
  summary.push({key,name,dims});
  console.log(key,dims);
  const cameras=path+'/cameras.json';
  if(!existsSync(cameras))continue;
  const poses=JSON.parse(readFileSync(cameras));
  if(key==='octavia')Object.assign(poses,JSON.parse(readFileSync('evidence/collections/living-streets/octavia-montelimar.json')));
  if(key==='ro')Object.assign(poses,JSON.parse(readFileSync('evidence/collections/living-streets/ro-hajik.json')));
  if(key==='carriage')Object.assign(poses,JSON.parse(readFileSync('evidence/collections/living-streets/victoria-palace.json')));
  for(const [id,v] of Object.entries(poses)){
    const root=v.actions?vehicle(key,true):body;
    setVehiclePose(root,v.actions);
    const eye=new Vector3(...v.pose);
    const [,,,yaw,pitch]=v.pose.map(x=>x*Math.PI/180);
    const direction=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
    const mask=raster(root,v.width*2,v.height*2,p=>{
      const q=projectPoint(v.pose,p.toArray(),v.width,v.width/v.height,1,v.shiftX);
      // Inverse lens depth interpolates linearly in the image plane.
      return [2*q[0],2*q[1],1/p.sub(eye).dot(direction)];
    },depthExport?join(folder,key+'-'+id+'.f32'):null);
    writeFileSync(join(folder,key+'-'+id+'.png'),mask.toBuffer('image/png'));
  }
}
writeFileSync(join(folder,'index.json'),JSON.stringify(summary,null,2));
