import {createCanvas} from '@napi-rs/canvas';
import {Vector3} from 'three';
import {writeFileSync} from 'node:fs';
const point=new Vector3();

// Depth test at pixel centres. Draw both sides of thin sheets and glass.
export function raster(body,width,height,project,output,materials=null){
  const depth=new Float32Array(width*height).fill(-Infinity);
  const surfaces=materials&&new Uint16Array(width*height);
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
      if(z>depth[k]){depth[k]=z;ids[k]=id;if(surfaces)surfaces[k]=surface}
    }
  }
  let id,surface;
  const labels=['background'];
  const index=new Map();
  body.traverseVisible(m=>{
    if(!m.isMesh)return;
    if(surfaces){
      const mat=m.material;
      const label=[mat.name,mat.color.getHexString(),mat.opacity].join(' ');
      if(!index.has(label))index.set(label,labels.push(label)-1);
      surface=index.get(label);
    }
    id=m.material.name==='safety glass'?2:m.material.name==='tyres'?3:1;
    const p=m.geometry.attributes.position,idx=m.geometry.index;
    const vertices=Array.from({length:p.count},(_,i)=>project(point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)));
    const at=i=>vertices[idx?idx.getX(i):i];
    for(let i=0;i<(idx?.count??p.count);i+=3)triangle(at(i),at(i+1),at(i+2));
  });
  if(surfaces){
    writeFileSync(materials+'.u16',surfaces);
    writeFileSync(materials+'.json',JSON.stringify(labels));
  }
  if(output)writeFileSync(output,depth);
  const canvas=createCanvas(width,height),ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(width,height);
  const colors=[[0,0,0,0],[40,74,73,255],[155,203,201,255],[27,38,44,255]];
  for(let i=0;i<ids.length;i++)pixels.data.set(colors[ids[i]],i*4);
  ctx.putImageData(pixels,0,0);
  return canvas;
}
