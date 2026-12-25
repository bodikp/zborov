// Compare actual browser captures with Blender without moving either camera.
// Strong edges are a framing diagnostic. Mean luma also responds to differences
// in the sky, ground, lights, tone mapping and shadow passes.
import {createCanvas,loadImage} from '@napi-rs/canvas';
const root='research/rendering/';
const w=480;
async function measure(path,h){
  const ctx=createCanvas(w,h).getContext('2d');
  ctx.drawImage(await loadImage(path),0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h).data;
  const y=new Float32Array(w*h),edges=y.slice();
  for(let i=0;i<w*h;i++)y[i]=.2126*pixels[i*4]+.7152*pixels[i*4+1]+.0722*pixels[i*4+2];
  for(let i=w+1;i<w*(h-1)-1;i++)edges[i]=Math.hypot(y[i+1]-y[i-1],y[i+w]-y[i-w]);
  return {y,edges};
}
for(const name of ['fricka','duklianska','sophia','sophia-production','homestead','homestead-production']){
  const id=name.split('-')[0],h=id==='duklianska'?300:360;
  const a=await measure(root+'pilots/'+id+'.jpg',h), b=await measure(root+'live/'+name+'.jpg',h);
  let peak=-1,offset,light=0,count=0;
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    let aa=0,bb=0,ab=0;
    for(let y=10;y<h-10;y++)for(let x=10;x<w-10;x++){
      const i=y*w+x,j=i+dy*w+dx;
      aa+=a.edges[i]**2;bb+=b.edges[j]**2;ab+=a.edges[i]*b.edges[j];
      if(!dx&&!dy){light+=b.y[i]-a.y[i];count++}
    }
    const score=ab/Math.sqrt(aa*bb);
    if(score>peak){peak=score;offset=[dx,dy]}
  }
  if(!Number.isFinite(peak)||peak<=0)throw Error('Check blank frame '+name);
  console.log(name,offset,peak.toFixed(3),(light/count).toFixed(1));
}
