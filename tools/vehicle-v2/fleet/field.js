import {deformSurface} from '../../../assets/vehicles/body-fit.js';
import {types} from '../../../assets/vehicles/types.js';

// Tensor cubic B-splines. Normalize the two truncated end spans.
function span(u,n,w){
  const x=u*(n-1),a=Math.max(0,Math.floor(x)-1);
  let sum=0;
  for(let i=0;i<4;i++){
    const d=Math.abs(a+i-x);
    const r=Math.max(0,2-d),s=Math.max(0,1-d);
    w[i]=a+i>=n?0:(r*r*r-4*s*s*s)/6;
    sum+=w[i];
  }
  for(let i=0;i<4;i++)w[i]/=sum;
  return a;
}

export function refine(car,knots,stabilize=false){
  const {L,H,W,B,O,r}=types[car.name],f=L/2-O;
  const U=[],V=[],Z=[];
  const controls=Float64Array.from(knots.flat(),x=>x*.001);
  const deform=deformSurface((x,y,z,out)=>{
    const dist=Math.hypot(Math.min(Math.abs(x-f),Math.abs(x-f+B)),Math.max(0,y-r));
    const t=Math.min(1,Math.max(0,(dist-r-.045)/.22));
    out.fill(0);
    if(!t)return;
    const a=span(.5+x/L,12,U),b=span(y/H,7,V),c=span(Math.abs(z)*2/W,4,Z);
    for(let i=0;i<4&&a+i<12;i++)for(let j=0;j<4&&b+j<7;j++){
      const base=3*((7*(a+i)+b+j)*4+c);
      const h=U[i]*V[j]*t*t*(3-2*t);
      for(let k=0;k<4&&c+k<4;k++){
        const q=base+k*3,v=h*Z[k];
        out[0]+=v*controls[q];
        out[1]+=v*controls[q+1];
        out[2]+=v*controls[q+2];
      }
    }
    const rZ=Math.max(0,Math.min(1,(Math.abs(z)-.29)/.46));
    out[2]*=Math.sign(z)*rZ*rZ*(3-2*rZ);
    if(stabilize){
      const u=Math.min(1,Math.max(0,(y/H-.71)/.23));
      out[1]*=1-.94*u*u*(3-2*u);
      out[2]*=1-.49*u*u*(3-2*u);
      const end=Math.min(1,Math.max(0,(Math.abs(x)-L*.235)/(L*.159)));
      const restraint=.16+.84*end*end*(3-2*end);
      out[1]*=restraint;
      out[2]*=restraint;
    }
  });
  for(const m of car.children)if(!m.userData.joint?.startsWith('wheel:'))deform(m.geometry);
}

// Bound both overhangs independently. Start the taper beyond each tyre,
// preserving steering centres, track and wheel diameter. Rigid plates and
// their frames translate as a pair with the metal directly behind them.
export function envelope(car){
  const {L,W,H,O,B,r}=types[car.name];
  const start=[B+O-L/2+r+.047,L/2-O+r+.047];
  const end=[0,0];
  let top=0;
  const moving=m=>m.userData.joint?.startsWith('wheel:');
  const span=m=>{
    m.geometry.computeBoundingBox();
    return m.geometry.boundingBox;
  };
  for(const m of car.children){
    if(moving(m))continue;
    const {min,max}=span(m);
    end[0]=Math.max(end[0],-min.x);
    end[1]=Math.max(end[1],max.x);
    top=Math.max(top,max.y);
  }
  function shift(x){
    const i=x>0?1:0;
    const t=Math.max(0,(Math.abs(x)-start[i])/(end[i]-start[i]));
    return Math.sign(x)*t*(L/2-end[i]);
  }
  const adapt=deformSurface((x,y,z,out)=>{
    out[0]=shift(x);
    const t=Math.min(1,Math.max(0,(y/H-.69)/.31));
    out[1]=(H-top)*t*t*(3-2*t);
    // Roll under the sill without moving the window frames or mirrors.
    const low=Math.min(1,Math.max(0,(.82-y)/.45));
    const over=Math.max(0,Math.abs(z)-W/2+.027);
    out[2]=-Math.sign(z)*low*low*(3-2*low)*over*over/(over+.03);
  });
  for(const m of car.children){
    if(moving(m))continue;
    if(['frame','plate'].includes(m.material.name)){
      const {min,max}=m.geometry.boundingBox;
      const x=min.x>0?max.x:-min.x;
      const face=x+(m.material.name==='frame'?.0055:0);
      m.geometry.translate(shift(min.x>0?face:-face),0,0);
    }else adapt(m.geometry);
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
}
