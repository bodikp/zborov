// St Nicholas, Prešov. T01–T12 establish the kinds of spaces. The landing
// heights, flight bearings and division of the reported 200 treads are
// hypotheses. Do not use these generated locations as survey controls.
import {elevation,turn,wall} from './stonework.js';
import {figure} from './mikulas-retables.js';
import {piercedWall} from './mikulas-interior.js';

const pi=Math.PI,iron=0x373439,stone=0xb09777,wood=0x795039;
const prefix='landmark.sk.presov.mikulas.tower.';
export const levels=[11,17.1,23,29.1,36.2,42.7];
const counts=[56,29,28,29,31,27];
const axis=-20.66;

function landing(f,y,lane,sign){
  // Cut a hatch over the arriving flight only. Leave a clear strip to
  // reach the next ladder outside its supporting stringers.
  const slab=(l,r,n,s)=>f.box('boards',wood,axis+(l+r)/2,y-.106,(n+s)/2,r-l,.212,s-n);
  const [lo,hi]=sign>0?[.35,2.56]:[-2.56,-.35];
  slab(-4.1,lane-.68,-4.1,4.1);
  slab(lane+.68,4.1,-4.1,4.1);
  slab(lane-.68,lane+.68,-4.1,lo);
  slab(lane-.68,lane+.68,hi,4.1);
  for(const x of [axis+lane-.67,axis+lane+.67]){
    for(const z of [lo,hi])f.box('metal',iron,x,y+.51,z,.045,1.02,.045);
    f.box('metal',iron,x,y+1.02,(lo+hi)/2,.05,.053,hi-lo);
  }
  f.box('metal',iron,axis+lane,y+1.02,sign*.35,1.37,.053,.048);
}

function flight(b,i){
  const lane=i%2?2.62:-2.62;
  const sign=i%2?-1:1;
  const y=levels[i-1],rise=levels[i]-y,n=counts[i];
  const d=elevation(b,wall(axis+lane,0,pi/2));
  landing(elevation(b),levels[i],lane,sign);
  for(let k=1;k<=n;k++){
    const t=k/n,z=sign*5.12*(t-.5);
    d.box('boards',wood,z-sign*2.56/n,y+rise*t-.037,0,5.12/n+.045,.074,1.08);
    if(k%5===1)for(const s of [-1,1])d.box('boards',wood,z,y+rise*t+.41,s*.565,.06,.95,.064);
  }
  for(const s of [-1,1])for(const h of [-.076,.93]){
    const start=-2.56*sign,end=-start,w=h<0?.23:.084;
    // Full thickness rail, a section extruded along the slope.
    const point=(a,j,k)=>[a?end:start,y+h+(a?rise:0)+j*w/2,s*.565+k*.047];
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let j=0;j<4;j++){
      const a=corners[j],q=corners[(j+1)%4];
      d.quad('boards',wood,point(0,...a),point(0,...q),point(1,...q),point(1,...a));
    }
  }
}

function spiral(b){
  const n=counts[0],x=-20.15,z=5.11;
  const r=1.3,at=(a,y,r)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
  const step=2*pi/16;
  const f=elevation(b);
  turn(b,x,z,[[.24,.15],[11.7,.15,stone]],12);
  // Open the lower doorway to the south pavement and the upper one to the
  // inside of the tower. Retain the octagonal exterior and roof.
  for(let j=0;j<8;j++){
    const a=j*pi/4+pi/8,q=a+pi/4;
    const l=j===1?2.48:0,h=j===5?10.05:11.75;
    f.quad('render',0xe3d7be,at(a,l,r),at(a,h,r),at(q,h,r),at(q,l,r));
    f.quad('render',stone,at(q,l,1.19),at(q,h,1.19),at(a,h,1.19),at(a,l,1.19));
  }
  const entry=elevation(b,wall(x,z+1.05));
  entry.box('boards',wood,0,1.29,0,.97,2.42,.1);
  for(const h of [.54,1.92])entry.box('metal',iron,0,h,.065,.87,.065,.045);
  f.box('bandStone',stone,x,10.94,z-1.37,1.14,.12,.62);
  f.box('bandStone',stone,x+.344,10.94,z-.68,.688,.12,.76);
  for(let j=0;j<n;j++){
    const a=pi/2+j*step,q=a+step,y=.24+(j+1)*(levels[0]-.24)/n;
    const p=[at(a,y,.14),at(q,y,.14),at(q,y,1.22),at(a,y,1.22)];
    f.quad('bandStone',stone,...p);
    f.quad('bandStone',stone,p[0],p[3],at(a,y-.2,1.22),at(a,y-.2,.14));
  }
}

function bells(b){
  const f=elevation(b),y=levels[3];
  for(const z of [-1.96,1.96]){
    f.box('metal',iron,axis,y+3.4,z,3.6,.18,.19);
    for(const x of [-1.68,1.68])f.box('metal',iron,axis+x,y+1.69,z,.16,3.38,.16);
  }
  for(const x of [-1.52,0,1.52])f.box('metal',iron,axis+x,y+3.33,0,.18,.23,4.3);
  const positions=[[-.73,-.98,.74],[.79,-.94,.63],[-.72,.89,.48],[.76,.92,.4]];
  positions.forEach(([dx,z,r],i)=>{
    b.part(prefix+'bell.'+(i+1));
    const x=axis+dx,top=y+3.05;
    f.box('metal',iron,x,top+.09,z,1.47,.21,.22);
    const profile=[[0,.04],[.05,.46],[.18,.58],[.67,.65],[1.09,.79],
      [1.34,.99],[1.41,1],[1.41,.91],[1.08,.71],[.7,.59],[.21,.5],[.15,.035]];
    turn(b,x,z,profile.map(([v,w])=>[top-v*r,w*r,0x93734a,'metal']),24);
    turn(b,x,z,[[top-1.66*r,.044],[top-1.54*r,.114,iron,'metal'],[top-1.43*r,.04,iron,'metal'],[top,.032,iron,'metal']],10);
    const wheel=elevation(b,wall(x+.69,z,pi/2));
    wheel.ring('metal',iron,0,top,0,r,.048,24);
    for(let k=0;k<4;k++){
      const u=r*Math.cos(k*pi/4),v=r*Math.sin(k*pi/4);
      wheel.strip('metal',iron,[-u,top-v],[u,top+v],0,.034);
    }
  });
  b.part(prefix+'enclosure');
  for(let i=0;i<=36;i++)f.box('metal',iron,axis-1.8+i*.1,y+.62,2.43,.019,1.24,.024);
  for(let i=0;i<=12;i++)f.box('metal',iron,axis,y+.06+i*.1,2.43,3.71,.021,.021);
}

export function tower(b,finishes=false){
  const f=elevation(b);
  b.part(prefix+'passage');
  f.box('bandStone',stone,axis-1.67,.12,0,6.66,.24,9);
  f.box('render',stone,axis,5.47,-4.55,10,10.94,.9);
  f.box('render',stone,axis-3.1,5.47,4.55,3.8,10.94,.9);
  f.box('render',stone,axis+3.4,5.47,4.55,3.2,10.94,.9);
  f.box('render',stone,axis+.15,5,4.186,2.7,10,.17);
  f.box('render',stone,axis-.745,10.5,4.186,.91,1,.17);
  for(const sign of [-1,1]){
    const d=elevation(b,wall(axis+sign*5,0,-sign*pi/2));
    piercedWall(d,-4.1,4.1,11,[[0,.24,sign<0?2.64:2.82,4.32,1.51,0]],.9);
    for(let j=0;j<2;j++)for(const s of [-1,1]){
      d.box('bandStone',stone,s*1.57,1.65,j?-.96:.06,.28,2.84,.32);
    }
  }
  // H06 shows two stoups against the jambs on the nave side of the passage.
  for(const s of [-1,1]){
    const z=s*1.66;
    turn(b,-15.28,z,[[.24,.182],[.38,.179,stone],[1.071,.126,stone],
      [1.285,.342,stone],[1.371,.358,stone],[1.371,.28,stone],[1.204,.101,stone],[1.192,0,stone]],16);
  }
  for(const s of [-1,1])f.box('render',stone,axis,2.53,s*2.94,8.2,4.6,2.32);
  for(let j=0;j<20;j++){
    const p=(i,s)=>[axis+s*4.1,3.04+1.77*Math.sin(pi*i/20),1.79*Math.cos(pi*i/20)];
    f.quad('render',stone,p(j,-1),p(j+1,-1),p(j+1,1),p(j,1));
  }
  for(const i of [-1,1])for(const s of [-1,1]){
    const at=(j,y,z)=>[axis+2.05*i+2.05*Math.cos(j*pi/20),2.994+1.77*Math.sin(pi*j/20)+y,
      s*1.79*Math.cos(pi*j/20)+z];
    for(let j=0;j<20;j++){
      const section=[[-.064,0],[0,.087],[.079,0],[0,-.087],[-.064,0]];
      for(let k=0;k<4;k++){
        const p=section[k],q=section[k+1];
        f.quad('bandStone',stone,at(j,...p),at(j+1,...p),at(j+1,...q),at(j,...q));
      }
    }
  }
  for(const i of [-1,1])turn(b,axis+2.05*i,0,[[4.63,0],[4.69,.17,stone],[4.81,.17,stone]],16);
  f.box('boards',wood,axis,2.1,1.754,.094,1.37,.096);
  f.box('boards',wood,axis,2.405,1.745,.86,.087,.1);
  b.part(prefix+'spiral');
  spiral(b);
  for(let i=0;i<levels.length;i++){
    b.part(prefix+'level.'+(i+1));
    const y=levels[i],top=levels[i+1]??45.6;
    if(i===0)f.box('boards',wood,axis,y-.12,-.21,8.2,.24,7.78);
    else flight(b,i);
    for(let j=0;j<4;j++){
      const d=elevation(b,wall(axis,0,j*pi/2));
      // Finish returns against the inside of the perpendicular wall. The
      // ends of two overlapping boxes otherwise occupy the same outer face.
      const half=finishes&&j%2?4.1:5;
      const opening=i===0&&j===0;
      const gallery=i===5&&j<2;
      // The upper stages cut across the exterior recesses. T04, T06 and
      // T10 show short inner reveals, including two at the fifth landing.
      const sill=[0,19.2,24.01,30.19,j<2?37.04:0,0][i];
      if(opening||gallery||sill){
        const section=elevation(b,wall(axis-5*Math.sin(j*pi/2),5*Math.cos(j*pi/2),j*pi/2));
        const u=opening?.31:0,r=opening?.91:gallery?.53:.725;
        const base=sill||y,head=sill?sill+3.52:y+2.19;
        for(const [l,h] of [[-half,u-r],[u+r,half]])section.box('render',stone,(l+h)/2,(top+y)/2,-.45,h-l,top-y,.9);
        if(base>y)section.box('render',stone,u,(base+y)/2,-.45,r*2,base-y,.9);
        section.box('render',stone,u,(top+head)/2,-.45,r*2,top-head,.9);
        if(sill){
          section.arch('boards',wood,0,base,-.24,2*r,3.52,1.09,.105,stone);
          section.box('boards',wood,0,base+1.76,-.116,2*r,3.52,.11);
          for(let k=0;k<14;k++)section.box('boards',wood,0,base+.09+k*.17,-.32,2*r,.072,.1);
          section.box('boards',wood,0,base+1.48,-.37,.078,2.96,.12);
        }else if(gallery){
          section.box('boards',wood,0,y+1.095,-.15,2*r,2.19,.08);
          for(const v of [.54,1.54])section.box('boards',wood,0,y+v,-.23,.85,.8,.09);
        }
      }else d.box('render',0xf4ead3,0,(top+y)/2,4.55,2*half,top-y,.9);
    }
    if(i===1||i===2){
      // Displayed carving by the wall. Leave the stair and landing clear.
      f.box('boards',wood,axis+1.56,y+.37,3.77,.86,.74,.63);
      figure(b,axis+1.56,3.76,y+.74,1.69,'prayer');
    }
    if(i===3)bells(b);
  }
}
