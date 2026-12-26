// A 1.2 m repeat for the existing metric tile pipeline. All heights in mm.
// Cast shadows, runoff, larger repairs and plant cover belong to the placement.
import {hash,step,mod} from './fields.js';

export function exterior(name,tile,wear,seed){
  const {n,rgb,height,rough}=tile;
  const course=name==='courses', paint=name==='enamel', roof=name==='pressed';
  const ceramic=name==='terracotta';
  const w=course?200:roof?200:ceramic?300:120;
  const h=course?60:roof?300:ceramic?300:120;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=j*n+i,x=i*1200/n,y=j*1200/n,s=hash(i,j,seed)-.5;
    let value,relief,r;
    if(paint){
      const pits=step(.99-wear*.05,1,s+.5);
      value=186+6*s-pits*53;
      relief=s*.065-.3*pits;
      r=104+16*s+pits*80;
    }else{
      const row=Math.floor(y/h),k=x+(course&&row%2?w*.5:0);
      const u=mod(k,w),v=mod(y,h);
      const tone=hash(Math.floor(k/w)%(1200/w),row,seed)-.5;
      if(roof){
        const wave=(1+Math.cos(2*Math.PI*u/w))/2;
        const lap=step(0,11,v);
        relief=wave**3*13+9*(1-v/h)*lap;
        value=156+tone*17+s*10+wave*15-52*(1-lap);
        r=139+tone*21+s*8;
      }else{
        const bevel=course?5:ceramic?2.5:4.4;
        const face=step(0,bevel,Math.min(u,w-u))*step(0,bevel,Math.min(v,h-v));
        value=169+tone*(ceramic?12:32)+s*(ceramic?9:40)-(1-face)*(course?48:70);
        relief=(face-1)*(ceramic?2:course?5:3.2)+s*(ceramic?.13:.5)+tone*.55;
        r=ceramic?148:214+27*s;
      }
    }
    rgb.fill(value,4*a,4*a+3);rgb[4*a+3]=255;
    rough[a]=r; height[a]=relief;
  }
}
