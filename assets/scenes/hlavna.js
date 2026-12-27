// Local streetscape details. Paving and lamp profiles are photo estimates,
// independent of the surveyed street chords and mapped tree positions.
import {elevation,wall,turn} from '../architecture/stonework.js';

const iron=0x35423f, rim=0x53615a, tau=2*Math.PI;

// Carry the two dark margins around each bend without overlapping rectangles.
function walk(b,points,width){
  const path=[];
  for(let i=1;i<points.length-1;i++){
    const p=points[i],near=j=>p.map((u,k)=>u*.72+points[i+j][k]*.28);
    path.push(near(-1),near(1));
  }
  path.unshift(points[0]);path.push(points.at(-1));
  const sections=path.map(([x,z],i)=>{
    const a=path[Math.max(i-1,0)],q=path[Math.min(i+1,path.length-1)];
    const dx=q[0]-a[0],dz=q[1]-a[1],len=Math.hypot(dx,dz);
    return u=>[x+u*dz/len,.024,z-u*dx/len];
  });
  for(let i=1;i<sections.length;i++){
    const p=sections[i-1],q=sections[i],r=width/2;
    const band=(a,d,m,c)=>b.quad(m,c,p(a),q(a),q(d),p(d));
    band(-r,r,'limestoneFlags',0xc8b5a5);
    for(const s of [-1,1]){
      band(s*r,s*(r+.19),'graniteSetts',0x625b54);
      band(s*(r+.19),s*(r+.29),'bandStone',0xaa9680);
    }
  }
}

function lamp(b,x,z){
  const metal='metal';
  turn(b,x,z,[[0,.214],[.17,.214,iron,metal],[.24,.161,rim,metal],[.77,.147,iron,metal],
    [.87,.172,rim,metal],[.93,.114,iron,metal],[1.23,.09,rim,metal],[4.18,.062,iron,metal],
    [4.3,.128,rim,metal],[4.42,.082,iron,metal],[4.51,.201,iron,metal],[4.57,.21,rim,metal],
    [5.09,.315,0xc9bfa7,'glass'],[5.11,.376,rim,metal],[5.19,.36,iron,metal],[5.37,.126,rim,metal],
    [5.4,.106,iron,metal],[5.45,.065,rim,metal],[5.54,.088,iron,metal],[5.69,0,iron,metal]],8);
  for(let i=0;i<8;i++){
    const d=elevation(b,wall(x,z,(i+.5)*tau/8));
    d.strip(metal,iron,[.193,4.55],[.313,5.11],0,.029);
    d.box(metal,rim,.141,.52,0,.023,.49,.027);
  }
}

// Clipped crowns along the museum verge (110097374, 109479227). A
// lobed inner canopy and a porous outer layer share the same envelope.
function pollard(b,x,z,seed){
  const bark=0x554635,h=3.46+.13*Math.sin(seed*7);
  turn(b,x,z,[[0,.155],[.47,.109,bark,'boards'],[2.58,.079,bark,'boards'],[h,.05,bark,'boards']]);
  for(let j=0;j<5;j++){
    const f=elevation(b,wall(x,z,j*tau/5));
    f.strip('boards',bark,[0,2.02],[.74,3.35],0,.092);
  }
  const crown=(a,t,r)=>{
    const k=r*(1+.054*Math.sin(a*7+t*5+seed)+.036*Math.sin(13*a-4*t));
    return [x+k*1.57*Math.cos(a)*Math.cos(t),h+k*1.19*Math.sin(t),z+k*1.57*Math.sin(a)*Math.cos(t)];
  };
  for(let i=0;i<40;i++)for(let j=-10;j<10;j++){
    const p=(u,v)=>crown(tau*u/40,tau*v/40,.933+.029*Math.sin(71*u+44*v+seed));
    b.quad('leaf',j<0?0x334324:0x475825,p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j));
  }
  // Small sprays grow along a spiral, then split in different directions.
  // Work in a tangent frame so even the pole leaves retain their width.
  const palette=[0x677834,0x445927,0x879c47,0x596c28,0x778b38];
  for(let i=0;i<1840;i++){
    const a=i*2.39996+seed,t=Math.asin((i+.5)/920-1),r=.981+.061*Math.sin(i*76);
    const centre=crown(a,t,r),ct=Math.cos(t),st=Math.sin(t),ca=Math.cos(a),sa=Math.sin(a);
    const point=(u,v,d)=>[centre[0]-sa*u-ca*st*v+ca*ct*d,
      centre[1]+ct*v+st*d,centre[2]+ca*u-sa*st*v+sa*ct*d];
    for(let j=0;j<3;j++){
      const angle=i*3.72+j*2.1,c=Math.cos(angle),s=Math.sin(angle);
      const len=.089+.023*Math.sin(43*i+j*4),reach=.071+.044*Math.cos(6*i+j*11);
      const a=point(0,0,-.038),tip=point(c*len,s*len,reach);
      const side=k=>point(c*len*.46-k*s*.032,s*len*.46+k*c*.032,.017+k*.019);
      const light=.72+.19*st;
      b.quad('leaf',palette[(j*3+i)%5],a,side(1),tip,side(-1),
        [.42*light,light,1.18*light,.76*light]);
    }
  }
}

function grate(b,x,z){
  const f=elevation(b,wall(x,z,-.41));
  for(const s of [-1,1]){
    f.box('metal',iron,0,.043,.73*s,1.49,.033,.051);
    f.box('metal',iron,.73*s,.043,0,.051,.033,1.45);
    for(let i=-10;i<=10;i++){
      const cut=Math.abs(i)<4?.24:0;
      f.box('metal',0x56524a,i*.067,.038,s*(.708+cut)/2,.043,.031,.708-cut);
    }
  }
}

export function publicSpace(b,front,trees){
  // Passage behind St Nicholas and the fork to the school (186273092).
  walk(b,[[-37,-15],[-28,-21],[-19,-23],[-9,-24],[4,-25],[14,-26],[23,-24]],2.24);
  walk(b,[[-13,-25.7],[-12,-30],[-10,-34],[-10,-41],[-10.8,-45]],1.63);
  for(const i of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,16])grate(b,...trees[i]);
  for(const p of [[-41,-26],[-39,1],[-29,18],[-10,35],[6,55],[12,-28],[-21,-27],[27,48],[40,73],[58,101]])
    lamp(b,...p);
  for(const [i,u] of [1.53,11.92,16.64,21.37].entries()){
    const [x,,z]=front(u,0,5.09);
    pollard(b,x,z,i+1);
  }
  // A drain grate and end stones close each break in the planting.
  const f=elevation(b,front);
  for(const u of [.42,4.7,9.47,24.45]){
    f.box('carvedStone',0xaea59a,u,.099,5.06,.096,.14,1.29);
    for(let j=-6;j<=6;j++)f.box('metal',iron,u+j*.039,.061,4.01,.023,.017,.235);
  }
  // Worn edge along the museum planting. Taper the colour towards the
  // sheltered joint at the back of each slab, leaving both entries open.
  for(const [start,end] of [[.42,4.7],[9.47,24.45]]){
    const n=Math.ceil((end-start)/.51),step=(end-start)/n;
    for(let i=0;i<n;i++){
      const x=start+step*i;
      f.quad('paving',0xb39683,[x,.059,3.79],[x+step,.059,3.79],
        [x+step,.059,4.36],[x,.059,4.36],[.98,.98,.56,.59]);
      f.box('bandStone',0x776c61,x,.055,4.08,.013,.012,.557);
      f.box('graniteSetts',0x675e54,x+step/2,.02,5.91,step,.038,.312);
    }
  }
  // Edge of the park and plaza. The stone joints continue through the
  // seating area. Vary the tone at the garden side of the kerb.
  const curb=elevation(b,wall(16,63,Math.atan2(-17,33)));
  for(let i=0;i<37;i++)if(i<12||i>16){
    curb.box('carvedStone',i%3?0xab9d86:0xbaab94,i+.5,.064,0,.987,.133,.189);
    curb.box('graniteSetts',0x706358,i+.5,.012,-.29,.999,.039,.39);
  }
  for(const [x,z] of [[-15,23],[12,25],[-24,-25],[36,65],[53,80]]){
    turn(b,x,z,[[.014,.139],[.09,.14,iron,'metal'],[.15,.051,iron,'metal'],[.48,.045,iron,'metal'],
      [.49,.234,rim,'metal'],[1.01,.255,iron,'metal'],[1.05,.27,rim,'metal'],[1.06,0,0x171c18,'metal']],16);
    for(let i=0;i<16;i++){
      const d=elevation(b,wall(x,z,tau*i/16));
      d.box('metal',rim,0,.762,.243,.024,.49,.026);
    }
  }
}
