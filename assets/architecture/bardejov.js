// Individual L2 exteriors. Horizontal controls are in the town survey.
// Vertical dimensions, openings and pigment are estimates for street review.
import {frame,balustrade} from './components.js';
import {elevation,hip,turn} from './stonework.js';
import {sash} from './townhouse.js';

const pale=0xf3e5c7,sand=0xd0b998,brick=0xa74e32,slate=0x48494a;
const face=t=>elevation(t.batch,t.point);
const sides=[-1,1];
function gable(t,w,d,h,rise,paint){
  hip(t,'clay',brick,0,0,w+.62,d+.52,h,rise,w+.62,false);
  for(const s of sides){
    const g=t.at(s*w/2,0,0,s*Math.PI/2);
    g.polygon('render',paint,[[-d/2,h,0],[d/2,h,0],[0,h+rise,0]]);
    for(const sign of sides)g.pipe('bandStone',pale,[sign*d/2,h,.03],[0,h+rise,.03],.14);
  }
}
function lancet(t,w,h){
  const f=face(t);
  f.arch('glass',0x39444c,0,0,.055,w,h,w*.88,.14,sand);
  for(const k of [-1,0,1])f.box('ashlar',sand,k*w/4,h*.43,.12,.072,h*.86,.12);
  f.ring('ashlar',sand,0,h-w*.66,.14,w*.19,.085,12);
  f.box('bandStone',sand,0,-.08,.12,w+.52,.18,.4);
}
function needle(b,x,z,y,r,h){
  turn(b,x,z,[[y,r,slate],[y+h*.12,r*.75,slate,'standing'],[y+h,.09,slate,'standing'],
    [y+h+.4,.24,0xd1a446,'metal'],[y+h+.7,.04,0xd1a446,'metal']],8);
  const t=frame(b).at(x,y+h,z);
  t.box('metal',0x59442d,0,1.34,0,.09,1.85,.09);
  t.box('metal',0x59442d,0,1.66,0,.96,.09,.09);
}
export function basilica(b){
  const t=frame(b).at(24,-.65,-119,.107);
  t.box('limewash',0xeedcb0,0,8,0,40,17,20);
  gable(t,40,20,16.5,10,pale);
  t.box('limewash',pale,23,7.3,0,12,15.4,12);
  hip(t,'clay',brick,23,0,13,12.6,15,7,7);
  const [x,,z]=t.point(29,0,0);
  turn(b,x,z,[[-1,6.35,pale],[14.4,6.35,pale,'limewash'],[21,.04,brick,'clay']],8);
  for(const s of sides){
    const a=t.at(0,0,s*10,s===1?0:Math.PI);
    for(let j=-2;j<=2;j++){
      lancet(a.at(j*7.2,6.8,0),2.5,8.1);
      a.box('ashlar',sand,j*7.2+3.5,6.6,.48,.88,14,1.1);
      a.box('bandStone',sand,j*7.2+3.5,3.4,.84,1.08,7.7,.92);
    }
    a.box('bandStone',pale,0,16.23,0,40,.44,.73);
    lancet(a.at(s*24,3.7,-4),2.2,9.7);
  }
  const chapel=t.at(4,0,13.2);
  chapel.box('limewash',pale,0,4.2,0,22,9.4,7);
  hip(chapel,'clay',brick,0,0,22.7,7.7,8.9,4.1,18);
  for(const i of [-9,-5,5,9])lancet(chapel.at(i,1.8,3.5),1.7,5.7);
  face(chapel.at(0,0,3.5)).arch('boards',0x624334,0,.16,.1,3.4,5.6,2.35,.36,sand);
  for(let j=0;j<3;j++)chapel.box('ashlar',sand,0,j*.116,4.5-j*.32,5,.15,1.9-j*.45);
  const tower=t.at(-14,0,8),top=40;
  tower.box('limewash',0xeee1bf,0,19.5,0,9.7,41,9.7);
  for(const y of [8,19,27,33,39.8])tower.box('bandStone',sand,0,y,0,10.3,.48,10.3);
  for(let j=0;j<4;j++){
    const f=tower.at(0,0,0,j*Math.PI/2).at(0,0,4.87);
    for(const y of [21,28.4,34.5])for(const u of [-1.5,1.5])lancet(f.at(u,y,0),1.55,4.05);
    lancet(f.at(0,10,0),1.42,5.2);
    for(const s of sides)f.box('ashlar',sand,s*4.54,19,.075,.54,40,.3);
  }
  for(const a of sides)for(const c of sides){
    const [u,,v]=tower.point(a*4.5,0,c*4.5);needle(b,u,v,39,1.32,7.5);
  }
  const [u,,v]=tower.point(0,0,0);needle(b,u,v,top-1,7.1,28);
  const [i,,k]=t.point(11,0,0);needle(b,i,k,24,1.65,8);
}

export function hall(b){
  const t=frame(b).at(51.6,-.16,-26.5,-Math.PI/2+.079);
  t.box('limewash',0xf1d9ad,0,4.05,0,28.3,8.65,13.7);
  gable(t,28.3,13.7,8.38,10.5,pale);
  for(const y of [.34,4.1,8.19])t.box('ashlar',sand,0,y,0,28.7,.32,14.16);
  for(const s of sides){
    const end=t.at(s*14.16,0,0,s*Math.PI/2),f=face(end);
    for(let i=-1;i<=1;i++)sash(f,i*3.45,6.13,1.34,2,sand,0,i+4,0x503c31);
    for(const i of [-3,3])sash(f,i,2,.9,1.3,sand,0,i+3);
    f.arch('boards',0x5e402b,0,.2,.15,1.95,3.38,1.12,.21,sand,false);
    for(let j=0;j<3;j++){
      const y=10.2+j*2.65;
      for(const x of j===0?[-3,0,3]:[0])f.arch('glass',0x3c3330,x,y-.7,.09,.74,1.26,.38,.09,sand,false);
    }
    const side=t.at(0,0,s*6.85,s===1?0:Math.PI),wall=face(side);
    for(let i=-3;i<=3;i++){
      if(i===0&&s===-1)continue;
      sash(wall,i*3.8,6.04,1.31,2,sand,0,i+4,0x49382e);
      sash(wall,i*3.8,2,1.02,1.45,sand,0,i+4,0x49382e);
    }
    for(let i=-13;i<=13;i++)side.box('ashlar',sand,i,7.92,.21,.3,.39,.36);
  }
  const bay=t.at(0,0,-8.05,Math.PI);
  bay.box('ashlar',sand,0,3.8,0,4.1,7.6,2.5);
  hip(bay,'clay',brick,0,0,4.8,3.1,7.55,2.2,2.2);
  for(const x of [-.98,.98])sash(face(bay.at(0,0,1.26)),x,5.79,1.37,1.86,pale,0,7,0x49382e);
  for(let j=0;j<21;j++){
    const h=(j+1)*.18;
    bay.box('ashlar',0xc7b499,8.4-j*.31,h/2,0,.32,h,2.15);
  }
  bay.pipe('bandStone',sand,[8.55,1,1.05],[2.05,4.75,1.05],.12);
  balustrade(bay,0,3.8,1.53,4);
}

// Open barrel vault. Extrude the intrados, leaving the passage clear.
function vault(t,span,spring,rise,top,depth,trim){
  const r=span/2,n=24;
  for(let i=0;i<n;i++){
    const pt=j=>[-r*Math.cos(j*Math.PI/n),spring+rise*Math.sin(j*Math.PI/n)];
    const a=pt(i),b=pt(i+1),d=depth/2;
    t.quad('ashlar',sand,[...a,-d],[...b,-d],[...b,d],[...a,d]);
    for(const s of sides){
      t.quad('courses',pale,[...a,s*d],[...b,s*d],[b[0],top,s*d],[a[0],top,s*d]);
      face(t).strip('clay',trim,a,b,s*(d+.023),span*.055);
    }
  }
}

export function arcade(b,h){
  const t=frame(b).at(15.15,h,110,.044);
  t.box('limewash',pale,0,5.94,0,23.2,4.26,11.24);
  t.box('limewash',pale,0,1.8,1.41,23.2,4.2,8.42);
  hip(t,'standing',0x765a48,0,0,24.6,12.8,8.07,4.38,11.8);
  for(const y of [3.94,7.85])t.box('skim',0xefe7cc,0,y,0,23.54,.21,11.65);
  const front=t.at(5.7,0,-5.31,Math.PI),w=3.6;
  for(let i=-1;i<=1;i++){
    vault(front.at(i*w,0,0),2.94,2.09,1.34,3.87,.63,0x877870);
    sash(face(front.at(0,0,.34)),i*w,5.78,1.12,1.8,pale,0,i+5,0x4c3527);
  }
  for(let j=0;j<=3;j++){
    const x=(j-1.5)*w;
    front.box('ashlar',0xd9cbaa,x,1.94,0,.67,3.87,.67);
    for(const y of [.3,1.98])front.box('bandStone',sand,x,y,0,.88,.27,.88);
  }
  t.box('limewash',pale,-5.9,1.82,-4.2,11.4,4.1,2.8);
  const west=face(t.at(0,0,-5.63,Math.PI));
  for(const u of [2,5.8,9.6]){
    sash(west,u,5.78,1.12,1.8,pale,0,4,0x4c3527);
    sash(west,u,1.91,1.06,1.48,sand,0,5,0x4c3527);
  }
  // The short arch turns into Rhodyho and shares the end pier.
  const side=t.at(11.1,0,-3.99,Math.PI/2);
  vault(side,1.98,2.09,1.34,3.87,.67,0x877870);
  side.box('ashlar',sand,-1.32,1.94,0,.67,3.87,.67);
  const east=face(t.at(11.61,0,0,Math.PI/2));
  for(const u of [-3,0,3])sash(east,u,5.78,1.14,1.8,pale,0,u+3,0x4c3527);
  for(const u of [-3,0])sash(east,u,1.91,1.08,1.48,sand,0,5,0x4c3527);
  for(const u of [-3.6,3.6])sash(face(front.at(0,0,-2.49)),u,1.94,1.2,1.56,sand,0,2,0x4c3527);
  for(let i=0;i<10;i++){
    t.box('ashlar',0xbeb7aa,11.58,4.2+i*.37,-5.57,i%2?.48:.23,.33,i%2?.23:.48);
  }
  for(let i=0;i<4;i++)front.box('ashlar',sand,0,.09*i+.05,-1.77-i*.17,2,.17,1.27-i*.27);
  face(front.at(0,0,-2.49)).arch('boards',0x483123,0,.41,.02,1.75,2.85,.96,.18,sand,false);
}

export function bridge(b,y){
  const t=frame(b).at(-11.905,y,245.585,.02126);
  const span=37.16/5;
  for(let j=-2;j<=2;j++)vault(t.at(j*span,0,0),span-1.3,-3.77,2.81,-.27,5.85,0x994e35);
  for(let i=0;i<6;i++)t.box('courses',0xb2a18a,(i-2.5)*span,-3.5,0,1.32,6.5,5.86);
  t.box('court',0xb7a895,0,-.14,0,37.18,.48,6.08);
  for(const s of sides){
    t.box('courses',0xbba788,0,.55,s*2.75,37.14,1.04,.5);
    t.box('ashlar',0xb5a592,0,1.11,s*2.75,37.22,.16,.62);
  }
}
