// Render actual evaluated GLB triangles and their split normals without
// environment lighting or denoising. For surface review, never presentation.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Vector3,Matrix3} from 'three';
import {readFileSync,writeFileSync} from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {projectPoint} from '../../apps/asset-lab/photo-fit.js';
const cams=JSON.parse(readFileSync(new URL('fitted.json',import.meta.url)));
const [path,...views]=process.argv.slice(2);
const bytes=readFileSync(path);
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
scene.updateMatrixWorld(true);
for(const key of views){
 const {pose,width,height}=cams['fabia'+key],w=width*2,h=height*2;
 const eye=new Vector3(...pose),a=pose[3]*Math.PI/180,b=pose[4]*Math.PI/180;
 const view=new Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));
 const depth=new Float32Array(w*h).fill(-Infinity),normal=new Float32Array(w*h*3);
 const dirs=new Float32Array(w*h*3);
 scene.traverse(m=>{
  if(!m.isMesh)return;
  const g=m.geometry,pos=g.attributes.position,n=g.attributes.normal;
  const mat=new Matrix3().getNormalMatrix(m.matrixWorld);
  const pts=Array.from({length:pos.count},(_,i)=>{
    const p=new Vector3().fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
    const q=projectPoint(pose,p.toArray(),w,w/h,1),ray=p.sub(eye);
    return [...q,1/ray.dot(view),...new Vector3().fromBufferAttribute(n,i).applyNormalMatrix(mat).toArray(),...ray.toArray()];
  });
  const at=i=>pts[g.index?g.index.getX(i):i];
  for(let t=0;t<(g.index?.count??pos.count);t+=3){
    const A=at(t),B=at(t+1),C=at(t+2),[x,y]=A;
    const dx=B[0]-x,dy=B[1]-y,ex=C[0]-x,ey=C[1]-y,det=dx*ey-dy*ex;
    if(Math.abs(det)<1e-8)continue;
    const l=Math.max(0,Math.floor(Math.min(x,B[0],C[0]))),r=Math.min(w,Math.ceil(Math.max(x,B[0],C[0])));
    const top=Math.max(0,Math.floor(Math.min(y,B[1],C[1]))),bottom=Math.min(h,Math.ceil(Math.max(y,B[1],C[1])));
    for(let j=top;j<bottom;j++)for(let i=l;i<r;i++){
      const u=((i+.5-x)*ey-(j+.5-y)*ex)/det,v=((j+.5-y)*dx-(i+.5-x)*dy)/det;
      if(u<0||v<0||u+v>1)continue;
      const k=j*w+i,wa=(1-u-v)*A[2],wb=u*B[2],wc=v*C[2],z=wa+wb+wc;
      if(z<=depth[k])continue;
      depth[k]=z;
      for(let s=0;s<3;s++){
        normal[3*k+s]=wa*A[3+s]+wb*B[3+s]+wc*C[3+s];
        dirs[3*k+s]=wa*A[6+s]+wb*B[6+s]+wc*C[6+s];
      }
    }
  }
 });
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h);
 const N=new Vector3(),R=new Vector3();
 for(const mode of ['clay','stripe']){
  for(let k=0;k<w*h;k++){
    if(depth[k]===-Infinity)continue;
    N.fromArray(normal,3*k).normalize();
    R.fromArray(dirs,3*k).normalize();
    if(N.dot(R)>0)N.negate();
    R.reflect(N);
    const c=mode==='stripe'?Math.sin((R.y+.24*R.x)*28)>0?230:51:
      118+78*N.y+15*N.x+42*Math.exp(-80*(R.y-.45)**2);
    im.data.set([c,c+3,c+5,255],4*k);
  }
  ctx.putImageData(im,0,0);
  writeFileSync(path.slice(0,-4)+key+'-'+mode+'.png',canvas.toBuffer('image/png'));
 }
}
