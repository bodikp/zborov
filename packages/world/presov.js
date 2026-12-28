import {grade} from './presov-terrain.js';
// Hlavná's plazas have one walking surface. Index the actual mesh after
// assembly so a new bench, wall return or rail also blocks a visitor.
import {eyeHeight} from '../renderer/navigation.js';
import {trees} from '../../places/sk/localities/presov/plan.js';

const c=Math.cos(Math.PI*24/180),s=Math.sin(Math.PI*24/180);
const scale=10,width=120*scale,length=200*scale;
const u=(x,z)=>((c*x-s*z)+56)*scale,v=(x,z)=>((s*x+c*z)+80)*scale;
export function streetGround(model){
  // Centimetres above the assumed level plaza. -128 represents missing
  // support. Test the swept body against both sides of thin triangle edges.
  const floor=new Int8Array(width*length).fill(-128),wall=new Uint8Array(floor.length);
  function line(x,y,a,b){
    const n=Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b)))||1;
    for(let i=0;i<=n;i++){
      const j=Math.floor(x+(a-x)*i/n),k=Math.floor(y+(b-y)*i/n);
      if(j>=0&&k>=0&&j<width&&k<length)wall[k*width+j]=1;
    }
  }
  function face(x,y,a,b,d,e,h,solid){
    if(solid){line(x,y,a,b);line(a,b,d,e);line(d,e,x,y)}
    const det=(a-x)*(e-y)-(b-y)*(d-x);
    if(Math.abs(det)<.01)return;
    const left=Math.max(0,Math.floor(Math.min(x,a,d))),right=Math.min(width-1,Math.floor(Math.max(x,a,d)));
    const top=Math.max(0,Math.floor(Math.min(y,b,e))),bottom=Math.min(length-1,Math.floor(Math.max(y,b,e)));
    for(let k=top;k<=bottom;k++)for(let j=left;j<=right;j++){
      const p=((j+.5-x)*(e-y)-(k+.5-y)*(d-x))/det;
      const q=((k+.5-y)*(a-x)-(j+.5-x)*(b-y))/det;
      if(p<0||q<0||p+q>1)continue;
      const i=k*width+j;
      if(solid)wall[i]=1;
      else floor[i]=Math.max(floor[i],h);
    }
  }
  for(const [part,layer] of Object.entries(model.parts)){
    if(part==='Trees')continue; // canopy LODs change, trunk sites are fixed
    for(const mesh of layer.children){
      if(!mesh.isMesh)continue;
      const {index,attributes:{position}}=mesh.geometry;
      const xyz=position.array,idx=index?.array;
      for(let j=0;j<(idx?.length??position.count);j+=3){
        const i=3*(idx?idx[j]:j),k=3*(idx?idx[j+1]:j+1),l=3*(idx?idx[j+2]:j+2);
        const low=Math.min(xyz[i+1],xyz[k+1],xyz[l+1]),high=Math.max(xyz[i+1],xyz[k+1],xyz[l+1]);
        if(low>1.9||high<-.04)continue;
        const solid=high>.24;
        if(!solid&&high-low>.015)continue;
        face(u(xyz[i],xyz[i+2]),v(xyz[i],xyz[i+2]),u(xyz[k],xyz[k+2]),v(xyz[k],xyz[k+2]),
          u(xyz[l],xyz[l+2]),v(xyz[l],xyz[l+2]),Math.round(high*100),solid);
      }
    }
  }
  for(const [x,z] of trees){
    const a=u(x,z),b=v(x,z);
    for(let i=-2;i<=2;i++)line(a-2,b+i,a+2,b+i);
  }
  function support(x,z){
    const a=u(x,z),b=v(x,z),j=Math.floor(a),k=Math.floor(b);
    if(j<3||j>=width-3||k<3||k>=length-3)return null;
    const h=floor[k*width+j];
    if(h===-128)return null;
    for(let i=k-3;i<=k+3;i++)for(let l=j-3;l<=j+3;l++){
      if(wall[i*width+l]&&(i+.5-b)**2+(l+.5-a)**2<3.45**2)return null;
    }
    return h/100+grade(x,z);
  }
  return support;
}

export function pedestrian(support,start){
  let x,z,y;
  function place(a,b){
    const h=support(a,b);
    if(h===null)return false;
    x=a;z=b;y=h;
    return true;
  }
  if(!place(...start))throw Error('Blocked Hlavná start '+start);
  function step(a,b){
    const h=support(a,b);
    return h!==null&&Math.abs(h-y)<=.18&&place(a,b);
  }
  return {place,get eye(){return [x,y+eyeHeight,z]},move(dx,dz){
    const n=Math.ceil(Math.hypot(dx,dz)/.045);
    for(let i=0;i<n;i++){
      const a=x+dx/n,b=z+dz/n;
      if(!step(a,b)){
        if(dx)step(a,z);
        if(dz)step(x,b);
      }
    }
  }};
}
