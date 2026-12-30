import {LatheGeometry,Vector2} from 'three';
import {deformSurface} from '../../../assets/vehicles/body-fit.js';

// Nominal tyre sections and rim diameters. See E16 for variant and
// source limits. Van tracks retain the workshop centres.
export const fitments={
  fabia:{section:165,aspect:70,inches:14,track:[1436,1426],lip:.068,cap:.073},
  kodiaq:{section:235,aspect:50,inches:19,track:[1586,1576],lip:.096,cap:.066},
  sprinter:{section:235,aspect:65,inches:16,lip:.09,cap:.058},
  t5:{section:235,aspect:55,inches:17,lip:.094,cap:.061}
};

function casing(x,r,z,spec){
  const half=spec.section/2000,seat=spec.inches*.0127;
  const side=[[seat-.007,spec.lip-.016],[seat+.006,spec.lip-.004],
    [seat+.012,spec.lip],[seat+.018,spec.lip+.005],
    [seat+(r-seat)*.39,half*.981],[seat+(r-seat)*.53,half],
    [seat+(r-seat)*.61,half*.997],[seat+(r-seat)*.64,half*.978],
    [seat+(r-seat)*.665,half*.992],[r-.026,half*.956],[r-.014,half*.924],
    [r-.006,half*.865],[r-.002,half*.807],[r,half*.731]];
  const path=side.map(([radius,h])=>[radius,-h]);
  for(const ratio of [-.51,-.165,.165,.51]){
    const h=half*ratio;
    path.push([r,h-.004],[r-.005,h-.002],[r-.005,h+.002],[r,h+.004]);
  }
  path.push(...side.slice().reverse(),path[0]);
  // A closed section around the bead. Keep the rolling radius and the
  // centre height at the shared scene specification.
  return new LatheGeometry(path.map(p=>new Vector2(...p)),96)
    .rotateX(Math.PI/2).translate(x,r,z);
}

export function runningGear(car,override=fitments[car.name]){
  const oldRadius={fabia:.668,kodiaq:.681,sprinter:.594,t5:.648}[car.name];
  for(const m of car.children){
    const id=m.userData.joint;
    if(!id?.startsWith('wheel:'))continue;
    const [,x,r,oldZ]=id.split(':').map(Number),s=Math.sign(oldZ);
    const z=override.track?s*override.track[x>0?0:1]/2000:oldZ;
    m.userData.joint=['wheel',x,r,z].join(':');
    if(m.material.name==='tyres'){
      m.geometry.dispose();
      m.geometry=casing(x,r,z,override);
    }else{
      const old=r*oldRadius,scale=(override.inches*.0127+.01)/old;
      const rim=car.name==='fabia'?.102:car.name==='sprinter'?.104:.09;
      // Dish is an estimate. The previous centre cap projected past the
      // sidewall. Carry the outer lip on the bead and recess the hub.
      deformSurface((u,v,w,out)=>{
        const t=Math.min(1,Math.max(0,(Math.hypot(u-x,v-r)/old-.28)/.65));
        const a=t*t*(3-2*t);
        out[0]=(u-x)*(scale-1);
        out[1]=(v-r)*(scale-1);
        out[2]=z-oldZ+s*((1-a)*(override.cap-.126)+a*(override.lip-rim));
      })(m.geometry);
    }
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
}
