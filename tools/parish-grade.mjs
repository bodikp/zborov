import {elevation} from '../packages/world/terrain.mjs';
import {at,angle,k,dmrHeight} from '../packages/world/atlas.js';
import {frames} from '../packages/world/heritage.js';

const [u,v,h,a]=frames[2],[X,Z]=at(u,v);
const c=Math.cos(a+angle)/Math.sqrt(k),s=Math.sin(a+angle)/Math.sqrt(k);
export const parishPosition=([x,y,z])=>[X+c*x+s*z,h+y,Z+c*z-s*x];

export function parishGrade({finishes=false}={}){
  // MP-182 is a 4 m bare-earth grid, not a record of the fine paving.
  // Sample it in the same frame as the church. Cap the high estimates
  // beneath the building to avoid drawing a hillside through the floor.
  // Feather into the observed levels at the two approaches and chapel.
  const bytes=elevation('dmr');
  const dmr=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2);
  const vertices=[],faces=[],size=101;
  const unit=x=>Math.max(0,Math.min(1,x));
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
    const x=i-50,z=j-58;
    const [px,,pz]=parishPosition([x,0,z]);
    const surface=dmrHeight(dmr,px,pz)-h;
    if(!Number.isFinite(surface))throw Error('Missing comparison ground');
    let y=Math.min(.025,surface);
    const blend=(t,target)=>{y+=unit(t)*(target-y);};
    blend(Math.min(4-Math.abs(x+1),4-Math.abs(z-4)),-.074);
    blend(Math.min(3.4-Math.abs(x-7.5),4-Math.abs(z+8)),finishes?-.09:-.022);
    blend(7-Math.hypot(x-11.7,z-12),-.54);
    vertices.push(...parishPosition([x,y,z]));
    const n=i*size+j;
    if(i&&j)faces.push(n-size-1,n-size,n-1,n-1,n-size,n);
  }
  return {role:'grade',name:'Comparison grade',vertices,faces};
}
