// Žigmund Tower, viewed from Alžbetina and the north square (KE-WM-11314642,
// 139698967, 80649081). Heights in the cathedral frame.
import {elevation,turn,wall} from './stonework.js';
import {recessedBay} from './ke-elisabeth-bays.js';

const {PI,cos,sin,tan}=Math;
const stone='bandStone',metal='metal',base=0xa0927f,pale=0xd4c8b4,trim=0xe7dcc7,
  bronze=0x413933,gold=0xdca843;
const facet=(b,x,z,a,r)=>elevation(b,wall(x-r*sin(a),z+r*cos(a),a));

export function belfry(batch,x,z){
  // The square ends in four little shoulders. The stair interrupts the north
  // facet, leaving the northwest diagonal clear for another window.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const p=(u,v,h)=>[x+sx*u,h,z+sz*v];
    const corner=p(4.075,4.075,19),a=p(1.73,4.19,19.4),b=p(4.19,1.73,19.4);
    batch.quad(stone,base,corner,a,b,b);
    batch.quad(stone,base,corner,p(1.68,4.075,19),a,a);
    batch.quad(stone,base,corner,p(4.075,1.68,19),b,b);
  }
  const stages=[
    // bottom, cornice, apothem, sill, arch point, clear span
    [19,26.6,4.2,20.32,25.3,1.51],
    [26.6,33.61,4.17,27.86,32.36,1.59],
    [33.61,40.3,4.14,34.54,39.04,1.7]
  ];
  for(const [lo,hi,r,sill,head,span] of stages){
    const width=2*r*tan(PI/8);
    for(let k=0;k<8;k++){
      const f=facet(batch,x,z,k*PI/4,r);
      if(k===4)f.pane(stone,pale,0,(lo+hi)/2,0,width,hi-lo);
      else {
        recessedBay(f,{width,lo,hi,sill,head,span,rise:span*.79,depth:.55});
        if(lo>30)for(const s of [-1,1])for(let j=0;j<11;j++){
          const y=sill+j*.275,u=s*span/4;
          f.quad('boards',bronze,[u-.38,y,-.42],[u+.38,y,-.42],
            [u+.38,y+.22,-.53],[u-.38,y+.22,-.53]);
        }
      }
      // The frieze sits below the projecting string and stops at each arris.
      for(let i=-3;i<=3;i++){
        const u=i*width/7;
        f.ring(stone,base,u,hi-.49,.046,.212,.078,12);
        for(let j=0;j<4;j++)f.ring(stone,trim,u+.102*cos(j*PI/2),hi-.49+.102*sin(j*PI/2),.079,.092,.043,8);
      }
    }
    const R=r/cos(PI/8);
    turn(batch,x,z,[[hi-.78,R],[hi-.71,R+.12,base],[hi-.66,R,trim],
      [hi-.29,R,base],[hi-.13,R+.24,base],[hi+.025,R+.24,pale],[hi+.145,R-.04,trim]]);
  }
  turn(batch,x,z,[[18.7,4.47],[18.96,4.82,base],[19.14,4.82,pale],[19.35,4.54,trim]]);
  turn(batch,x,z,[[40.3,4.52],[41.78,4.52,pale],[41.84,4.69,base],[42.05,4.69,trim],[42.16,4.42,bronze,metal]]);
  // MP-180 way 972295290, © OpenStreetMap contributors, ODbL.
  // The axis is west of the low dial, behind its left shoulder.
  stairHead(batch,18.76,-26.46);
}

// Arched openings cut through the sheet-metal crown. The soffit and
// the jambs remain visible at the silhouette.
export function arcade(f,u,bottom,top,r,depth){
  const spring=top-r*.86-.115;
  for(const s of [-1,1]){
    f.box(metal,bronze,u+s*r,(bottom+spring)/2,-depth/2,.114,spring-bottom,depth);
    const p=t=>[u+s*r*cos(t*PI/2),spring+.86*r*sin(t*PI/2)];
    for(let i=0;i<8;i++){
      const a=p(i/8),b=p((i+1)/8);
      f.quad(metal,bronze,[...a,0],[...b,0],[b[0],top,0],[a[0],top,0]);
      f.quad(metal,bronze,[...a,0],[...b,0],[...b,-depth],[...a,-depth]);
      f.strip(metal,gold,a,b,.012,.066);
    }
    f.box(metal,gold,u+s*r,spring,0,.19,.087,.164);
  }
}

function stairHead(batch,x,z){
  // The narrower foot runs behind the low clock face. Step it out
  // beyond the coping only once the shaft has cleared the dial.
  turn(batch,x,z+.336,[[10.64,1.331],[15.53,1.331,pale],[15.81,1.346,base],
    [16.58,1.361,pale]]);
  turn(batch,x,z,[[15.76,.927],[15.97,1.23,base],[16.62,1.42,pale],[40.27,1.42,pale],
    [41.73,1.39,pale],[42,1.59,trim],[42.16,1.48,bronze,metal],[42.91,1.48,bronze,metal]]);
  for(const y of [18.96,26.6,33.61,40.3]){
    const r=1.42;
    turn(batch,x,z,[[y-.27,r],[y-.07,r+.175,base],[y+.095,r+.175,trim],[y+.21,r,pale]]);
  }
  for(let k=0;k<8;k++){
    const f=facet(batch,x,z,k*PI/4,1.37);
    arcade(f,0,42.87,43.79,.566,.15);
    f.ring(metal,gold,0,42.51,.02,.161,.073);
    if(k<3||k>5)continue;
    for(const y of [21.47,28.18,35.6]){
      f.box(stone,base,0,y,.003,.343,1.06,.043);
      f.pane(metal,bronze,0,y,.026,.188,.91);
      f.box(stone,trim,0,y-.536,.046,.41,.086,.151);
    }
  }
  turn(batch,x,z,[[43.77,0],[43.77,1.64],[43.95,1.61],[44.09,1.31],[44.49,1.27],
    [44.82,1.086],[45.12,.729],[45.31,.195],[45.49,.248],[45.64,.195],[45.75,0]]
    .map(([y,r])=>[y,r,y===43.95||y>45?gold:bronze,metal]),16);
}
