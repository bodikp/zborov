// The pedestrian strip runs obliquely across the local frame. Keep a ten
// centimetre grid along it without allocating a full city bounding rectangle.
import {streetLevel} from './kosice-hlavna.js';

export function kosiceGround(model,buildStreetGround){
  const g=(_x,z)=>streetLevel(z);
  const support=buildStreetGround(model,{
    width:2200,length:10300,u:(x,z)=>10*(x-.35*z+62),v:(_x,z)=>10*(z+761),
    trees:model.parts.Trees.children.map(t=>[t.position.x,t.position.z]),grade:g,base:g
  });
  return (x,z)=>{
    // Keep the visit on the public side of the street, including the short
    // side returns. The corners beyond the two termini are context only.
    const offset=x-.35*z;
    if(z>266||z< -758)return null;
    if((z>91||z< -109)&&(offset< -18||offset>107))return null;
    return support(x,z);
  };
}
