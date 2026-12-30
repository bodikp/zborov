import scene from '../../scenes/locations/bardejov/radnicne/2026/scene.json' with {type:'json'};
import {buildStreetGround} from '../renderer/street-ground.js';

export const route=scene.views[0].path;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
// Relative heights only. Keep the walking deck separate from the moat floor.
export const level=z=>.005*Math.min(175,z)+.042*Math.max(0,z-295);
export function grade(x,z){
  // The former amphitheatre opens out south of the bridge, inside
  // the curved wall. Preserve high ground at the eastern landing.
  const floorEdge=7+10*ease((z-248)/12);
  const pit=ease((x+32)/6)*ease((floorEdge-x)/6)*ease((z-210)/18)*ease((278-z)/12);
  const east=ease((x-22)/7)*ease((75-x)/23)*ease((z-204)/15)*ease((274-z)/14);
  const edge=ease((Math.hypot(x+35,z-180)-390)/400);
  return level(Math.min(z,560))-5.9*(pit+east)+edge*(77+31*Math.sin(x*.012)+27*Math.cos(z*.021));
}

const segments=route.slice(1).map((b,i)=>({a:route[i],b,r:i===11?1.94:i>=8&&i<=12?1.28:i>=21&&i<29?1.1:1.7}));
export function nearest(x,z){
  let best=Infinity,r;
  for(const {a,b,r:radius} of segments){
    const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1];
    const t=clamp((dx*u+dz*v)/(dx*dx+dz*dz));
    const d=(u-t*dx)**2+(v-t*dz)**2;
    if(d<best){best=d;r=radius}
  }
  return {r,d:Math.sqrt(best)};
}

export function streetGround(model){
  const datum=(x,z)=>level(z);
  const meshGround=buildStreetGround({parts:{street:model.group}},{
    width:3200,length:6400,u:x=>(x+215)*10,v:(x,z)=>(z+115)*10,
    trees:model.trees.map(t=>[t.x,t.z]),base:datum,grade:datum
  });
  return (x,z)=>{
    if(!Number.isFinite(x+z))return null;
    const square=z>=-96&&z<=96&&x>11.5+.087*(z+90)&&x<Math.min(84,82-.09*z);
    const {r,d}=nearest(x,z);
    return square||d<=r?meshGround(x,z):null;
  };
}
export const avenue=[];
for(let i=0;i<12;i++){
  const z=-78+14*i;
  if(Math.abs(z+51)>6)avenue.push([16+.092*(z+80),z]);
  if(Math.abs(z+58)>6)avenue.push([80-Math.max(0,z)*.1,z]);
}
