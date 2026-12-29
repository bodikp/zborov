import {Vector3,Raycaster} from 'three';

// A front is seen from the public side of its line. Stop short of the
// opposite wall, even on narrow cross streets. Balcony depth is under 1.5 m.
export function frontageView({x,z,angle,width,eave,rise,mainLine},buildings){
  if(mainLine){
    const [[u,v],[X,Z]]=mainLine;
    x=u;z=v;angle=Math.atan2(Z-v,X-u);width=Math.hypot(X-u,Z-v);
  }
  const along=new Vector3(Math.cos(angle),0,Math.sin(angle));
  const outward=new Vector3(-along.z,0,along.x);
  const centre=new Vector3(x,0,z).addScaledVector(along,width/2);
  const height=eave+rise;
  let distance=Math.min(29,Math.max(14,width*.76,height));
  const eyeHeight=Math.min(5.4,height*.37);
  for(const side of [-.65,0,.65]){
    const origin=centre.clone().addScaledVector(along,side);
    origin.y=eyeHeight;
    const hit=new Raycaster(origin,outward,1.8,distance+1.5).intersectObjects(buildings,true)[0];
    if(hit)distance=Math.min(distance,Math.max(2.5,hit.distance-1.5));
  }
  const eye=centre.clone().addScaledVector(outward,distance);
  eye.y=eyeHeight;
  const up=Math.atan2(height-eyeHeight,distance),down=Math.atan2(eyeHeight,distance);
  centre.y=eyeHeight+distance*Math.tan((up-down)/2);
  const fov=Math.min(97,Math.max(up+down,2*Math.atan2(width*.375,distance))*180/Math.PI+8);
  return {eye:eye.toArray(),target:centre.toArray(),fov};
}
