import * as T from 'three';
import {panelKit} from './panel-kit.js';
import {panelBox} from './geometry.js';
import {deformSurface} from '../../../assets/vehicles/body-fit.js';

const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const pi=Math.PI;
export function t5Rear(car){
  const hatch=car.children.filter(m=>m.userData.joint?.startsWith('Hatch:'));
  const joint=hatch[0].userData.joint;
  const {mesh,patch,tube,finish}=panelKit(car,joint);
  const material=(name,color,roughness=.38,metalness=.12)=>new T.MeshStandardMaterial({
    name,color,roughness,metalness,side:T.DoubleSide
  });
  const paint=car.children.find(m=>m.material.name==='enamel').material;
  const glass=hatch.find(m=>m.material.name==='safety glass').material;
  const black=material('seals',0x15181b),chrome=material('chrome',0xe2e3e4,.2,.83);
  const red=material('rear reflector',0x970915,.18,.28);
  const tuck=deformSurface((x,y,z,out)=>{
    out.fill(0);
    const t=ease((-x-1.99)/.29)*ease((.823-y)/.205);
    out[0]=.154*t;
    out[1]=.114*t*ease((.47-y)/.219);
    out[2]=-.078*t*z;
  });
  for(const m of [...car.children]){
    const g=m.geometry;
    if(m.material.name==='stop light'&&g.boundingBox.min.y>.8)
      m.material.color.setHex(0x880012);
    if(m.material.name==='ribbed acrylic')m.material.color.setHex(0x70000a);
    if(hatch.includes(m)||m.material.name==='rear reflector'||
      (m.material.name==='stop light'&&g.boundingBox.max.y<.6&&g.boundingBox.max.x<0)){
      car.remove(m);
    }else if(!m.userData.joint&&g.boundingBox.min.x< -1.99&&g.boundingBox.min.y<.823){
      tuck(g);
      g.computeBoundingBox();
      g.computeBoundingSphere();
    }
  }
  // Constant-width door, with a stamped pocket behind the number plate.
  const panel=(z,y)=>{
    const d=Math.hypot(Math.max(0,Math.abs(z)-.258),Math.max(0,Math.abs(y-.956)-.076));
    const pocket=.046*(1-ease((d-.009)/.038));
    const rib=.022*ease((y-.688)/.019)*ease((.791-y)/.017);
    return [-2.394+.054*(z/.749)**2+.064*(y-.96)+pocket-rib,y,z];
  };
  patch(paint,144,76,(u,v)=>panel(1.486*(u-.5),.548+.684*v),true);
  tube(black,.004,u=>panel(1.486*(u-.5),.549),true);
  for(const s of [-1,1])tube(black,.004,v=>panel(s*.743,.548+.684*v),true);
  const box=(x,y,z,l,h,w,r,m)=>mesh(panelBox(l,h,w,r).translate(x,y,z),m,true);
  box(-2.365,.955,0,.017,.137,.392,.007,material('frame',0x212527));
  box(-2.376,.955,0,.006,.114,.37,.003,material('plate',0xe1e0d8));
  box(-2.394,1.084,0,.049,.064,.626,.016,paint);
  box(-2.414,1.055,0,.009,.009,.592,.003,black);
  box(-2.431,.643,0,.02,.031,.212,.009,black);
  for(const [r,x,m] of [[.068,-2.385,chrome],[.058,-2.392,black]]){
    mesh(new T.CylinderGeometry(r,r,.012,48).rotateZ(pi/2).translate(x,1.18,0),m,true);
  }
  for(const s of [-1,1]){
    tube(chrome,.005,u=>[-2.4,1.222-u*.043,s*.023*(1-u)],true);
    tube(chrome,.005,u=>[-2.4,1.204-u*.065,s*(.046-.027*u)],true);
    tube(chrome,.005,u=>[-2.4,1.139+u*.035,s*.019*(1-u)],true);
  }
  const pane=(u,v)=>{
    const t=2*u-1;
    const corner=.042*(1-v)**18+.021*v**18;
    return [-2.352+.114*v+.06*t*t-.012*Math.sin(pi*v),
      1.299+.59*v+.018*t**8*(1-2*v),t*(.737-.006*v-corner)];
  };
  patch(glass,80,40,pane,true);
  for(const k of [0,1]){
    const border=u=>k?[-2.151+.034*(2*u-1)**2,1.959-.021*(2*u-1)**6,1.542*(u-.5)]:panel(1.486*(u-.5),1.232);
    patch(paint,76,12,(u,v)=>blend(pane(u,k),border(u),v),true);
    tube(black,.008,u=>pane(u,k),true);
    tube(black,.009,v=>pane(k,v),true);
    const s=k?1:-1;
    const jamb=v=>blend(panel(s*.743,1.232),[-2.117,1.938,s*.771],v);
    patch(paint,14,40,(u,v)=>blend(pane(k,v),jamb(v),u),true);
    tube(black,.003,jamb,true);
    // Fixed returns close the D pillar between the door and quarter glass.
    patch(paint,20,32,(u,v)=>blend(jamb(v),[-2.124+.079*v,1.205+.718*v,s*(.942-.051*v)],u));
    // Stations follow the lower and upper lens rails after body fitting.
    const low=[[-2.355,.88,.787],[-2.329,.878,.852],[-2.298,.875,.914],
      [-2.252,.865,.955],[-2.179,.859,.963]];
    const high=[[-2.329,1.118,.771],[-2.318,1.138,.805],[-2.293,1.152,.868],
      [-2.253,1.159,.929],[-2.182,1.158,.948]];
    const rail=(points,t)=>{
      const f=t*4,i=Math.min(3,Math.floor(f));
      const [x,y,z]=blend(points[i],points[i+1],f-i);
      return [x+.005,y,s*(z-.004)];
    };
    const shoulder=t=>blend(jamb(0),[-2.124,1.205,s*.942],t);
    patch(paint,36,14,(u,v)=>blend(rail(high,u),shoulder(u),v));
    patch(paint,36,32,(u,v)=>{
      const [x,y,z]=rail(low,u);
      const h=mix(.529,y,v),a=panel(s*.743,h);
      return [mix(a[0],x,.07+.93*u**.55)+.018*(1-v),h,z];
    });
    patch(paint,14,18,(u,v)=>{
      const [x,y,z]=rail(low,1);
      return blend([x+.018*(1-v),mix(.529,y,v),z],[-2.08,.514+.324*v,s*.94],u);
    });
    patch(paint,10,38,(u,v)=>{
      const y=mix(.529,1.232,v);
      const q=ease((y-.88)/.238);
      const b=blend(rail(low,0),rail(high,0),q);
      const a=panel(s*.743,y);
      return blend(a,[b[0]+.013,y,b[2]],u);
    });
    patch(paint,12,36,(u,v)=>blend(blend(rail(low,1),rail(high,1),v),
      [-2.097,.838+.34*v,s*.944],u));
    // Fixed jamb return seen behind the open door.
    patch(black,6,32,(u,v)=>[-2.326+.19*u+.16*v*v,.53+1.38*v,s*(.745-.022*u)]);
  }
  box(-2.18,1.926,0,.032,.032,.32,.012,material('stop light',0xb5241c));
  tube(black,.013,u=>{
    const p=pane(.5+.343*u,.043-.017*u);
    p[0]-=.02;
    return p;
  },true);
  box(-2.375,1.325,.087,.033,.024,.208,.009,black);

  // The bumper runs under the liftgate. End caps taper to the arch lip.
  const rows=[[.296,-2.294,.81],[.33,-2.409,.897],[.377,-2.441,.941],
    [.444,-2.446,.963],[.478,-2.443,.969],[.492,-2.431,.97],[.5,-2.389,.966],[.532,-2.365,.96]];
  const bumper=(t,j)=>{
    const [y,x,w]=rows[j],a=Math.abs(t),turn=ease((a-.672)/.328);
    const corner=Math.max(0,(a-.672)/.328);
    const z=a<.672?w*a/.846:w*(1-(1-.672/.846)*(1-corner)**2);
    return [mix(x+.069*a*a,-1.996,corner**2.32),y+turn*.046,Math.sign(t)*z];
  };
  patch(paint,180,rows.length-1,(u,v)=>bumper(2*u-1,Math.round(v*(rows.length-1))));
  for(const s of [-1,1]){
    patch(red,24,6,(u,v)=>{
      const p=blend(bumper(s*(.51+.161*u),2),bumper(s*(.51+.161*u),3),.25+.6*v);
      p[0]-=.004;
      return p;
    });
  }
  patch(paint,64,6,(u,v)=>[-2.426+.369*v,.544-.009*v,1.51*(u-.5)]);
  patch(paint,96,4,(u,v)=>blend(bumper(u*2-1,7),[-2.391+.176*(2*u-1)**4,.536,1.89*(u-.5)],v));
  finish();
  // Raise the complete hatch assembly and bumper towards the roof.
  // Fade to zero at the hinge and at the forward end of the bumper.
  const adjust=deformSurface((x,y,z,out)=>{
    out.fill(0);
    const centre=1-ease((Math.abs(z)-.68)/.31);
    out[1]=(.054+.012*centre)
      *ease((1.957-y)/.445)*ease((-x-1.996)/.171);
    out[0]=.026*ease((.81-y)/.267)*ease((y-.49)/.05)*centre*ease((-x-1.996)/.171);
  });
  for(const m of car.children){
    // Gasket and clear optics share meshes with the headlamps. Filter
    // those by position inside adjust, keeping the nose stationary.
    const lamp=['clear optic','optic gasket'].includes(m.material.name);
    if(!lamp&&(m.geometry.boundingBox.min.x> -2.105||m.geometry.boundingBox.max.x> -1.94))continue;
    const g=m.geometry;
    adjust(g);
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
}
