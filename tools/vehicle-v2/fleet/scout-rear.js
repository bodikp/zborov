import * as T from 'three';
import {panelKit} from './panel-kit.js';
import {deformSurface} from '../../../assets/vehicles/body-fit.js';

const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;

export function scoutRear(car){
  const hatch=car.children.filter(m=>m.userData.joint?.startsWith('Hatch:'));
  const pocket=deformSurface((x,y,z,out)=>{
    out.fill(0);
    const d=Math.max(Math.abs(z)-.292-.29*(y-.932),Math.abs(y-.932)-.067);
    out[0]=.031*(1-smooth(d/.064))*smooth((-x-2.12)/.098);
  });
  for(const m of hatch){
    const g=m.geometry;
    if(m.material.name==='enamel')pocket(g);
    if(m.material.name==='seals'){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const y=p.getY(i);
        if(y>.97&&y<1.05&&Math.abs(p.getZ(i))<.43)p.setY(i,1.026+.56*(y-1.01));
      }
    }
    if(['plate','frame'].includes(m.material.name))g.translate(.029,.023,0);
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
  // Follow the shoulder around to the wheel flare. The guard is inset
  // below the dark polymer and carries two separate exhaust surrounds.
  const {patch,finish}=panelKit(car,hatch[0].userData.joint);
  const plastic=new T.MeshStandardMaterial({name:'bumper polymer',color:0x232529,roughness:.43,side:T.DoubleSide});
  const trim=new T.MeshStandardMaterial({name:'sill trim',color:0xdadadd,metalness:.72,roughness:.24,side:T.DoubleSide});
  const recess=new T.MeshStandardMaterial({name:'exhaust recess',color:0x0c0e11,roughness:.58,side:T.DoubleSide});
  const point=(z,y,h=0)=>{
    const a=Math.abs(z),bend=Math.max(0,(a-.548)/.372);
    const r=smooth((y-.47)/.123);
    return [-2.348+.056*r+.008*a*a+.193*bend*bend+h,y,z];
  };
  for(const m of car.children){
    const g=m.geometry;
    if(g.boundingBox.min.x> -2.12||g.boundingBox.min.y>.59||m.userData.joint)continue;
    const inset=deformSurface((x,y,z,out)=>{
      out.fill(0);
      out[0]=.038*smooth((-x-2.06)/.19)*smooth((.622-y)/.072);
    });
    inset(g);
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
  patch(plastic,120,28,(u,v)=>{
    const z=(u-.5)*1.824;
    return point(z,.301+.284*v+.018*z*z,.014+.016*(1-v)**6);
  });
  for(const s of [-1,1]){
    patch(plastic,30,18,(u,v)=>{
      const [x,y]=point(s*.912,.316+.284*v,.014+.016*(1-v)**6);
      return [mix(x,-1.805+.032*v,u),y-.06*v*u,s*(.912+.031*Math.sin(u*Math.PI/2))];
    });
  }
  const guard=(u,v,h=0)=>{
    const z=(u-.5)*1.47*(.94+.06*v);
    return point(z,.309+.112*v+.024*(1-z*z*1.7),.006*(1-v)**4+h);
  };
  patch(trim,96,12,guard);
  patch(recess,56,6,(u,v)=>guard(.242+.516*u,.12+.68*v,-.0004));
  for(const s of [-1,1]){
    patch(recess,32,8,(u,v)=>guard(.5+s*(.301+.157*u+.021*v),.179+.561*v,-.00045));
  }
  finish();
}
