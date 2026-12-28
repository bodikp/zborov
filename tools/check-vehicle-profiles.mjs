// Usage: node tools/check-vehicle-profiles.mjs /path/to/private/reference/directory
// Read the four transparent imhd.sk profile PNGs named in the collection README.
// No source pixels or artwork are copied to the Lab.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {motorVehicle} from '../assets/vehicles/fleet.js';

// Pixel stations on the published drawings. Fit a single isotropic scale
// from axle centres, no outline fitting or independent vertical scaling.
const checks=[
  ['ro','im182.pic',141,370,121,5.40,0],
  ['rto','im48.pic',141,372,126,5.45,0],
  ['c734','im55.pic',124,354,123,5.60,0],
  ['tr14','im33.pic',148,354,221,5.42,101]
];
for(const [key,file,back,front,ground,base,cut] of checks){
  const image=await loadImage(readFileSync(join(process.argv[2],file)));
  const pad=48,w=image.width+2*pad,h=image.height+pad;
  const ctx=createCanvas(w,h).getContext('2d');
  ctx.drawImage(image,pad,pad);
  const raw=ctx.getImageData(0,0,w,h).data,scale=(front-back)/base;
  const model=motorVehicle(key);
  const tyre=model.children.find(m=>m.name==='tyres').geometry.attributes.position;
  let station=-Infinity;
  for(let i=0;i<tyre.count;i++)if(tyre.getY(i)<.0001)station=Math.max(station,tyre.getX(i));
  // Rasterize all triangles at pixel centres using inclusive horizontal spans.
  const mask=new Uint8Array(w*h);
  let clipped=0;
  for(const mesh of model.children){
    const g=mesh.geometry, p=g.attributes.position, index=g.index.array;
    for(let k=0;k<index.length;k+=3){
      const pts=[0,1,2].map(j=>{
        const n=index[k+j];
        const x=pad+front+(p.getX(n)-station)*scale,y=pad+ground-p.getY(n)*scale;
        if(x<0||x>w||y<0)clipped++;
        return [x,y];
      });
      const ys=pts.map(q=>q[1]);
      for(let y=Math.max(cut?cut+pad:0,Math.ceil(Math.min(...ys)-.5));y<Math.min(h,Math.max(...ys)-.5);y++){
        const xs=[];
        for(let j=0;j<3;j++){
          const [a,b]=pts[j],[c,d]=pts[(j+1)%3];
          if((b>y+.5)!==(d>y+.5))xs.push(a+(c-a)*(y+.5-b)/(d-b));
        }
        if(xs.length!==2)continue;
        const l=Math.max(0,Math.ceil(Math.min(...xs)-.5)),r=Math.min(w,Math.ceil(Math.max(...xs)-.5));
        if(l<r)mask.fill(1,y*w+l,y*w+r);
      }
    }
  }
  let both=0,union=0;
  for(let i=cut?(cut+pad)*w:0;i<mask.length;i++){
    const ref=raw[4*i+3]>=128;
    if(ref&&mask[i])both++;
    if(ref||mask[i])union++;
  }
  console.log(key,'silhouette IoU', (both/union).toFixed(4), 'outside padded frame',clipped>0);
}
