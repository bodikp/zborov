// Canvas fallback for devices without a WebGL 2 context. The Lab rasterizer
// consumes one mesh synchronously. Reuse one buffer even for a full crown.
import * as T from 'three';
import {softwareRenderer} from './software.js';
import {blockSize,midPixels,finePixels} from './assets/vegetation/leaf-clusters.js';

const mix=(a,b,c,u,v)=>(a+(b-a)*u)*(1-v)+c*v;
const {smoothstep}=T.MathUtils;
function meshBuffer(){
  let p,c,uv,n,ids;
  return (o,count,triangles,normals)=>{
    if(!p||p.length<3*count){
      p=new Float32Array(count*3);c=new Float32Array(count*3);
      uv=new Float32Array(count*2);n=new Float32Array(count*3);
    }
    if(!ids||ids.length<triangles*3)ids=new Uint32Array(triangles*3);
    const attributes={position:{array:p,count},color:{array:c},uv:{array:uv}};
    if(normals)attributes.normal={array:n};
    const geometry={attributes,index:{array:ids.subarray(0,triangles*3)}};
    const object={isMesh:true,userData:o.userData,geometry,material:o.material,matrixWorld:o.matrixWorld};
    return {object,p,c,uv,n,ids};
  };
}

export function softwareMeshes(options){
  const stream=meshBuffer(),fixed=new WeakMap(),eye=new T.Vector3(),inverse=new T.Matrix4();
  function panels(o){
    if(fixed.has(o))return fixed.get(o);
    const g=o.geometry,src=g.attributes.position.data.array,idx=g.index.array;
    const dynamic=g.drawRange.count!==Infinity;
    const total=dynamic?g.drawRange.count:idx.length;
    // The last triangle closes the centre of the final patch.
    const count=idx[total-1]+1;
    const {object,p,c,uv,n,ids}=(dynamic?stream:meshBuffer())(o,count,total/3,true);
    ids.set(idx.subarray(0,total));
    for(let i=0;i<count;i++){
      const j=i*8,k=i*3;
      p[k]=src[j];p[k+1]=src[j+1];p[k+2]=src[j+2];
      uv[2*i]=src[j+3];uv[2*i+1]=src[j+4];
      c[k]=src[j+5];c[k+1]=src[j+6];c[k+2]=src[j+7];
    }
    for(let k=0;k<count*3;k+=12){
      const a=p[k+3]-p[k],b=p[k+4]-p[k+1],d=p[k+5]-p[k+2];
      const e=p[k+9]-p[k],f=p[k+10]-p[k+1],h=p[k+11]-p[k+2];
      const x=b*h-d*f,y=d*e-a*h,z=a*f-b*e;
      const q=1/(Math.sqrt(x*x+y*y+z*z)||1);
      for(let j=k;j<k+12;j+=3){n[j]=x*q;n[j+1]=y*q;n[j+2]=z*q}
    }
    if(!dynamic)fixed.set(o,object);
    return object;
  }
  function blades(o,camera){
    const g=o.geometry,attr=g.attributes,count=g.instanceCount;
    if(!count)return null;
    const records=o.material.userData.poses.image.data;
    const vertices=attr.position.count,idx=g.index.array;
    const {object,p,c,uv,ids}=stream(o,vertices*count,count*idx.length/3,false);
    const {focal,full,debug}=options;
    const [p0,p1,p2,u0,u1,u2]=['p0','p1','position','st0','st1','uv'].map(key=>attr[key].array);
    eye.copy(camera.position).applyMatrix4(inverse.copy(o.matrixWorld).invert());
    for(let i=0;i<count;i++){
      const base=attr.blockBase.array[Math.floor(i/blockSize)];
      const r=16*(base+i%blockSize);
      const x=records[r+3],y=records[r+7],z=records[r+11];
      const px=focal*records[r+15]/Math.max(.001,Math.hypot(x-eye.x,y-eye.y,z-eye.z));
      const u=full?1:smoothstep(px,midPixels,11),v=full?1:smoothstep(px,finePixels,45);
      const red=debug?mix(.14,2.9,.02,u,v):records[r+12];
      const green=debug?mix(.44,.92,1.1,u,v):records[r+13];
      const blue=debug?mix(3.3,.05,.85,u,v):records[r+14];
      for(let j=0;j<vertices;j++){
        const k=3*j,a=mix(p0[k],p1[k],p2[k],u,v),b=mix(p0[k+1],p1[k+1],p2[k+1],u,v),d=mix(p0[k+2],p1[k+2],p2[k+2],u,v);
        const m=3*(i*vertices+j),t=2*(i*vertices+j);
        p[m]=x+records[r]*a+records[r+1]*b+records[r+2]*d;
        p[m+1]=y+records[r+4]*a+records[r+5]*b+records[r+6]*d;
        p[m+2]=z+records[r+8]*a+records[r+9]*b+records[r+10]*d;
        c[m]=red;c[m+1]=green;c[m+2]=blue;
        uv[t]=mix(u0[j*2],u1[j*2],u2[j*2],u,v);
        uv[t+1]=mix(u0[j*2+1],u1[j*2+1],u2[j*2+1],u,v);
      }
      for(let j=0;j<idx.length;j++)ids[i*idx.length+j]=i*vertices+idx[j];
    }
    return object;
  }
  const frustum=new T.Frustum(),matrix=new T.Matrix4();
  return {
    begin(camera){frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))},
    prepare(o,camera){
      const a=o.geometry.attributes;
      if(a.blockBase)return blades(o,camera);
      if(o.frustumCulled&&!frustum.intersectsObject(o))return null;
      if(a.position.isInterleavedBufferAttribute)return panels(o);
      return o;
    }
  };
}

// A fixed sun-space depth map. Project each shaded pixel back to survey metres
// using the reciprocal depth already calculated by the software rasterizer.
function lighting(scene,sun){
  const side=2048,scale=side/176,heights=new Float32Array(side*side).fill(-Infinity);
  const dir=sun.position.clone().sub(sun.target.position);
  const sx=dir.x/dir.y,sz=dir.z/dir.y;
  const px=x=>side*.5+scale*x;
  const a=new T.Vector3(),b=a.clone(),c=a.clone();
  function project(p,m){
    p.applyMatrix4(m);
    p.x=px(p.x-sx*p.y);p.z=px(p.z-sz*p.y);
    return p;
  }
  function triangle(){
    const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(side-1,Math.floor(Math.max(a.x,b.x,c.x)));
    const z0=Math.max(0,Math.ceil(Math.min(a.z,b.z,c.z))),z1=Math.min(side-1,Math.floor(Math.max(a.z,b.z,c.z)));
    const area=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
    if(x0>x1||z0>z1||Math.abs(area)<.001)return;
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/area;
      const v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/area;
      if(u<0||v<0||u+v>1)continue;
      const k=z*side+x;
      heights[k]=Math.max(heights[k],c.y+u*(a.y-c.y)+v*(b.y-c.y));
    }
  }
  scene.updateMatrixWorld();
  scene.traverseVisible(o=>{
    if(!o.isMesh||!o.castShadow||o.name==='spray')return;
    const g=o.geometry,m=o.matrixWorld;
    if(g.attributes.blockBase){
      const r=o.material.userData.poses.image.data;
      for(let i=0;i<r.length;i+=16){
        if(!r[i+15])continue;
        project(a.set(r[i+3]+r[i+1]*.5,r[i+7]+r[i+5]*.5,r[i+11]+r[i+9]*.5),m);
        const k=Math.round(a.z)*side+Math.round(a.x);
        heights[k]=Math.max(heights[k],a.y);
      }
      return;
    }
    const index=g.index?.array,position=g.attributes.position;
    const end=Math.min(index?.length??position.count,g.drawRange.count);
    for(let j=0;j<end;j+=3){
      project(a.fromBufferAttribute(position,index?.[j]??j),m);
      project(b.fromBufferAttribute(position,index?.[j+1]??j+1),m);
      project(c.fromBufferAttribute(position,index?.[j+2]??j+2),m);
      triangle();
    }
  });
  const sky=document.createElement('canvas'),ctx=sky.getContext('2d');
  sky.width=2048;sky.height=1024;
  ctx.drawImage(scene.background.image,0,0,2048,1024);
  const rgb=ctx.getImageData(0,0,2048,1024).data;
  return (camera,width,height,depth,rgba)=>{
    const m=camera.matrixWorld.elements,lens=2/(height*camera.projectionMatrix.elements[5]);
    for(let j=0,k=0;j<height;j++){
      const v=(height*.5-j-.5)*lens;
      for(let i=0;i<width;i++,k++){
        const u=(i+.5-width*.5)*lens;
        const x=m[0]*u+m[4]*v-m[8],y=m[1]*u+m[5]*v-m[9],z=m[2]*u+m[6]*v-m[10];
        const q=4*k;
        if(!depth[k]){
          if(y<=0)continue;
          const tx=Math.floor(1024+Math.atan2(z,x)*1024/Math.PI)&2047;
          const ty=Math.floor(512-Math.atan2(y,Math.sqrt(x*x+z*z))*1024/Math.PI);
          const src=4*(2048*ty+tx);
          rgba[q]=rgb[src];rgba[q+1]=rgb[src+1];rgba[q+2]=rgb[src+2];rgba[q+3]=255;
          continue;
        }
        const d=1/depth[k],h=m[13]+y*d;
        const fx=px(m[12]+x*d-sx*h),fz=px(m[14]+z*d-sz*h);
        const X=Math.floor(fx),Z=Math.floor(fz);
        if(X<1||Z<1||X>=side-1||Z>=side-1)continue;
        const id=Z*side+X,ref=h+.15,dx=fx-X,dz=fz-Z;
        const shadow=6*((1-dz)*((1-dx)*(heights[id]>ref)+dx*(heights[id+1]>ref))+
          dz*((1-dx)*(heights[id+side]>ref)+dx*(heights[id+side+1]>ref)));
        rgba[q]*=1-.071*shadow;rgba[q+1]*=1-.068*shadow;rgba[q+2]*=1-.057*shadow;
      }
    }
  };
}

export function canvasStreet(canvas,sun){
  const options={},meshes=softwareMeshes(options);
  const state={wind:0,weather:'sun',light:1,prepareMesh:meshes.prepare};
  const renderer=softwareRenderer(canvas,sun,state);
  if(!renderer)throw Error('Canvas unavailable');
  renderer.prepare=scene=>{state.shadeFrame=lighting(scene,sun)};
  renderer.select=(camera,focal,full,debug)=>{
    Object.assign(options,{focal,full,debug});
    meshes.begin(camera);
    renderer.info.reset();
  };
  return renderer;
}
