// Small bars of exposed river gravel. Sample the waterline along the reach
// in metres, independent of the spacing of surveyed vertices.
import {sample} from '../architecture/resolve.js';
import {lotPoint} from '../architecture/sites.js';
import {patchNoise} from './catalog.js';

export function* bankStones(channel,{radius,height,shoreline,blocked,seed='bank'}){
  let distance=0,next=0;
  for(let i=1;i<channel.length;i++){
    const [u,v]=channel[i-1],[x,z]=channel[i];
    const dx=x-u,dz=z-v,length=Math.hypot(dx,dz);
    if(!length)continue;
    const a=Math.atan2(-dz,dx);
    for(;next<distance+length;next+=2){
      for(const side of [-1,1]){
        const id=seed+'/'+next+'/'+side;
        const patch=patchNoise(next,side*29,8,37);
        if(sample(id,'bar')>patch*.92)continue;
        const t=(next-distance)/length;
        const section={x:u+t*dx,z:v+t*dz,a};
        // Walk out from submerged ground. A dry centre or a wet strip
        // ending with no exposed bed does not establish a gravel bar.
        let wet=false;
        for(let offset=0;offset<=radius;offset+=.25){
          const [cx,cz]=lotPoint(section,0,side*offset);
          const ground=height(cx,cz);
          if(!Number.isFinite(ground))break;
          const shore=shoreline(cx,cz,ground);
          if(shore.edge>0)break;
          if(shore.rise<=1e-6){wet=true;continue;}
          if(!wet)break;
          const count=6+Math.floor(18*patch);
          for(let n=0;n<count;n++){
            const key=id+'/'+n;
            const along=3.8*(sample(key,'along')-.5);
            const across=offset-.46+1.74*sample(key,'depth')**2;
            const [x,z]=lotPoint(section,along,side*across);
            const y=height(x,z);
            if(!Number.isFinite(y))continue;
            const {edge,rise}=shoreline(x,z,y);
            const w=.075+.41*sample(key,'size')**2,d=w*(.56+.31*sample(key,'aspect'));
            const h=d*(.25+.28*sample(key,'height'));
            if(edge>0||rise<-.6*h||rise>.72)continue;
            const stone={x,z,y,w,d,h,a:a+2.6*(sample(key,'turn')-.5),id:key,rise};
            if(!blocked(stone))yield stone;
          }
          break;
        }
      }
    }
    distance+=length;
  }
}

// Root the skirt in the same triangulated surface as the bank. The crown
// remains above it and darkens near water. Winding faces out and upward.
export function gravelStone(batch,stone,point,height){
  const {id,w,d,h,rise}=stone;
  const colour=[0x978677,0x898479,0x706962,0xb2a18b][Math.floor(sample(id,'stone')*4)];
  const light=.56+.42*Math.min(1,Math.max(0,rise/.33));
  const ring=[];
  for(let i=0;i<6;i++){
    const angle=-i*Math.PI/3,r=.37+.13*sample(id,i);
    const vertex=(scale,lift)=>{
      const [x,z]=lotPoint(stone,scale*w*r*Math.cos(angle),scale*d*r*Math.sin(angle));
      return point(x,height(x,z)+lift,z);
    };
    ring.push([vertex(1,-.035),vertex(.72,h*(.53+.32*sample(id,'lip/'+i)))]);
  }
  const peak=point(stone.x,stone.y+h,stone.z);
  for(let i=0;i<6;i++){
    const [a,b]=ring[i],[c,d]=ring[(i+1)%6];
    batch.quad('ashlar',colour,a,c,d,b,[.25,.25,light,light]);
    batch.quad('ashlar',colour,b,d,peak,peak,[light,light,light*1.09,light*1.09]);
  }
}
