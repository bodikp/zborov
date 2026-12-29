// Small bars of exposed river gravel. Sample the waterline along the reach
// in metres, independent of the spacing of surveyed vertices.
import {sample} from '../architecture/resolve.js';
import {lotPoint} from '../architecture/sites.js';
import {patchNoise} from './catalog.js';

function* exposedBanks(channel,{radius,height,shoreline},spacing,eligible){
  let distance=0,next=0;
  for(let i=1;i<channel.length;i++){
    const [u,v]=channel[i-1],[x,z]=channel[i];
    const dx=x-u,dz=z-v,length=Math.hypot(dx,dz);
    if(!length)continue;
    const a=Math.atan2(-dz,dx);
    for(;next<distance+length;next+=spacing){
      for(const side of [-1,1]){
        if(!eligible(next,side))continue;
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
          yield {section,side,offset,next};
          break;
        }
      }
    }
    distance+=length;
  }
}

export function* bankStones(channel,options){
  const {height,shoreline,blocked,seed='bank'}=options;
  const bar=(n,side)=>patchNoise(n,side*29,8,37);
  const eligible=(n,side)=>sample(seed+'/'+n+'/'+side,'bar')<=bar(n,side)*.92;
  for(const {section,side,offset,next} of exposedBanks(channel,options,2,eligible)){
    const id=seed+'/'+next+'/'+side,patch=bar(next,side),a=section.a;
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
  }
}

// Groups fan out from the toe into drier ground. Test the entire planting
// line because one bed can contain several independent shrub roots.
export function* bankShrubs(channel,options){
  const {height,shoreline,blocked,seed='bank'}=options;
  const eligible=(n,side)=>sample(seed+'/'+n+'/'+side,'thicket')<1.5*patchNoise(n,side*29,14,91)-.31;
  for(const {section,side,offset,next} of exposedBanks(channel,options,4,eligible)){
    const id=seed+'/'+next+'/'+side;
    const count=2+Math.floor(3*sample(id,'group'));
    const centre=.65+2.7*sample(id,'centre');
    for(let j=0;j<count;j++){
      const key=id+'/'+j;
      const along=5.4*(sample(key,'station')-.5);
      const inland=Math.max(.35,centre+3.1*(sample(key,'offset')-.5));
      const [x,z]=lotPoint(section,along,side*(offset+inland));
      const size=sample(key,'crown');
      const bed={x,z,w:.92+size+1.8*sample(key,'spread'),d:.78+size*.8+sample(key,'depth'),
        a:section.a+1.4*(sample(key,'angle')-.5),id:key,form:'loose',height:.31+1.22*size**1.5};
      if(blocked(bed))continue;
      let dry=true;
      const steps=Math.ceil(bed.w/.2);
      for(let k=0;k<=steps;k++){
        const [u,v]=lotPoint(bed,bed.w*(k/steps-.5),0);
        const y=height(u,v),shore=shoreline(u,v,y);
        if(!Number.isFinite(y)||shore.rise<.08||shore.edge>3){dry=false;break;}
      }
      if(dry)yield bed;
    }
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
