import {deformSurface} from '../../../assets/vehicles/body-fit.js';
import {types} from '../../../assets/vehicles/types.js';

const smooth=u=>u<0?0:u>1?1:u*u*(3-2*u);

// Mirror the paired-photo displacement across the car. Keep the axle
// neighbourhood, overall length and maximum roof height fixed.
export function localFit(car,nodes){
  const {L,H,O,B,r}=types[car.name],axle=L/2-O;
  const deform=deformSurface((x,y,z,out)=>{
    const dz=Math.abs(z);
    out.fill(0);
    const gap=Math.hypot(Math.min(Math.abs(x-axle),Math.abs(x-axle+B)),Math.max(0,y-r));
    const pin=smooth((gap-r-.04)/.31);
    if(pin===0)return;
    for(const n of nodes){
      const u=(x-n[0])/n[3],v=(y-n[1])/n[4],w=(dz-n[2])/n[5];
      const weight=pin*Math.exp(-u*u-v*v-w*w);
      out[0]+=weight*n[6];
      out[1]+=weight*n[7];
      out[2]+=weight*n[8];
    }
    out[0]*=smooth((L/2-Math.abs(x))/.285);
    out[1]*=smooth((H-y)/.22)*smooth(y/.25);
    out[2]*=Math.sign(z)*smooth(dz/.52);
  });
  for(const m of car.children){
    if(m.userData.joint?.startsWith('wheel:')||['plate','frame'].includes(m.material.name))continue;
    deform(m.geometry);
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
}
