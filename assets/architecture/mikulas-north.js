// St Nicholas, Prešov. East/up/south metres, before site rotation. The plan
// fixes the order of bays. Widths and levels are estimates from E06–09, E15–17.
import {elevation,turn,wall} from './stonework.js';
import {piercedWall} from './mikulas-interior.js';

const shell=0xf4ead3,stone=0xb09777,wood=0x70432a,iron=0x383735,clay=0x813328;
const prefix='landmark.sk.presov.mikulas.north.',pi=Math.PI;
const cornice=11.7;

// Fill from a curved soffit up to a level lintel. The returns are visible
// from the side walk and from inside the portico. No solid block above the shafts.
function arcade(f,r,spring,rise,top,front,back){
  const at=(t,z)=>[r*Math.sin(t),spring+rise*Math.cos(t),z];
  for(let i=0;i<24;i++){
    const a=(i-12)*pi/24,b=(i-11)*pi/24;
    const p=at(a,front),q=at(b,front),u=at(a,back),v=at(b,back);
    const cap=k=>[k[0],top,k[2]];
    f.quad('render',shell,p,q,cap(q),cap(p));
    f.quad('render',shell,v,u,cap(u),cap(v));
    f.quad('render',shell,u,v,q,p);
  }
}

// One oval reveal in a rectangular panel. Join the reveals to the edges
// of the cut, so the oculi read from below as well as from across the street.
function opening(f,w,h,rx,ry,depth){
  const at=(i,outer,z)=>{
    const t=i*pi/16,c=Math.cos(t),s=Math.sin(t);
    const k=1/Math.max(Math.abs(c),Math.abs(s));
    return [c*(outer?w*k:rx),s*(outer?h*k:ry),z];
  };
  for(let i=0;i<32;i++){
    const a=at(i,false,0),b=at(i+1,false,0),p=at(i,false,-depth),q=at(i+1,false,-depth);
    f.quad('render',shell,a,at(i,true,0),at(i+1,true,0),b);
    f.quad('render',shell,b,q,p,a);
    f.quad('render',shell,q,at(i+1,true,-depth),at(i,true,-depth),p);
    f.quad('glass',iron,p,q,[0,0,-depth],[0,0,-depth]);
    f.strip('bandStone',stone,a,b,.014,.085);
  }
}

// The gate lies in front of the closed leaves. Two layers of square-section
// wrought iron catch light on different edges. The bar depths are inferred.
function grille(f,x,y,h,w,finishes){
  if(finishes){
    f.box('varnishedWood',0x39261d,x,y+h/2,-.143,w+.004,h+.01,.069);
    const n=w>.8?8:4;
    for(let j=0;j<n;j++){
      const u=x+((j+.5)/n-.5)*w;
      f.box('varnishedWood',j%3===1?0x5a3b29:0x4b3123,u,y+h/2,-.098,w/n-.006,h,.025);
    }
    for(const s of [-1,1]){
      f.box('wroughtIron',iron,x+s*(w/2-.019),y+h/2,.036,.039,h,.056);
      f.box('wroughtIron',iron,x,y+(s+1)*h/2,.036,w,.044,.056);
    }
    if(w>.8){
      f.box('wroughtIron',iron,x,y+h/2,.045,.038,h,.061);
      f.box('wroughtIron',0x53463a,x,y+h*.453,.054,w,.04,.052);
      f.box('burnishedSheet',0x926b42,x+.048,y+h*.453,.097,.089,.153,.023);
    }
  }else f.box('metal',iron,x,y+h/2,-.105,w+.004,h+.01,.07);
  for(const s of [-1,1]){
    f.box('bandStone',stone,x+s*(w/2+.047),y+h/2,.01,.094,h+.16,.27);
    for(let j=finishes?-6:-5;j<14;j++){
      const low=Math.max(y,y+j*.21),high=Math.min(y+h,y+j*.21+w);
      const u=t=>x+s*(t-y-j*.21-w/2);
      if(high<=low)continue;
      if(!finishes){f.strip('metal',iron,[u(low),low],[u(high),high],.019,.022);continue;}
      const corner=(v,l,d)=>[u(v)+l*.009,v-l*s*.009,d+s*.012];
      const rim=[[-1,-.01],[1,-.01],[1,.013],[-1,.013]];
      for(let k=0;k<4;k++){
        const a=rim[k],b=rim[(k+1)%4];
        f.quad('wroughtIron',k===2?0x696358:iron,corner(low,...a),corner(low,...b),
          corner(high,...b),corner(high,...a));
      }
    }
  }
  for(const v of [y,y+h])f.box('bandStone',stone,x,v,0,w+.21,.085,.28);
}

function portico(b,finishes){
  const x=8.5,z=-13.5,f=elevation(b,wall(x,z,pi));
  b.part(prefix+'landing');
  f.box('bandStone',stone,0,.12,1.69,6.14,.24,3.38);
  f.box('bandStone',stone,0,.31,.23,2.12,.14,.72);
  f.box('bandStone',stone,0,.44,.12,1.98,.12,.56);
  b.part(prefix+'gate');
  // E16. The closed grille, not a wall across the landing, stops the visitor.
  grille(f,0,.5,2.13,1.24,finishes);
  f.arch('metal',iron,0,2.6,-.07,1.24,.68,.62,.09,stone,false);
  for(const side of [-1,1]){
    grille(f,side*1.29,1.16,1.29,.56,finishes);
    f.box('render',shell,side*1.97,2.15,.08,.32,3.82,.32);
    f.box('bandStone',stone,side*1.97,3.8,.12,.44,.18,.36);
  }
  b.part(prefix+'arcade');
  const span=1.705;
  for(const s of [-1,1]){
    // Keep the taper continuous and sample closer to the foot, where
    // rising damp and spalled stone change more quickly.
    const shaftStone=finishes?'shaftLime':'bandStone';
    const shaft=finishes?[.58,.79,1.08,1.93,3.48].map(h=>[h,.292-(h-.44)*.039/3.28,stone,shaftStone]):[];
    for(const r of [2.04,2.69]){
      turn(b,x+s*r,z-2.82,[[.24,.313],[.38,.313,stone,shaftStone],[.44,.292,stone,shaftStone],
        ...shaft,[3.72,.253,stone,shaftStone],[3.77,.297,stone,shaftStone],[3.84,.297,stone,shaftStone]],finishes?64:20);
      f.box('bandStone',stone,s*r,3.89,2.82,.65,.1,.71);
    }
    f.box('render',shell,s*2.35,4.445,2.82,1.29,1.01,.78);
    const side=elevation(b,wall(x+s*2.605,z-1.315,-s*pi/2));
    arcade(side,1.115,3.94,.775,4.95,.39,-.39);
    side.box('render',shell,-1.285*s,2.09,0,.34,3.7,.78);
    side.box('bandStone',stone,-1.285*s,3.865,0,.44,.15,.83);
  }
  // The front arch continues as a barrel. A crossing pair of arches
  // springs from the same impost on the two flanks (E09).
  arcade(f,span,3.94,.455,4.95,3.21,0);
  for(const s of [-1,1])f.box('render',shell,s*1.96,4.445,1.215,.51,1.01,2.43);
  b.part(prefix+'pediment');
  f.box('render',shell,0,5.1,1.605,5.99,.3,3.21);
  for(const [y,width,h,d] of [[4.97,6.11,.09,3.3],[5.28,6.27,.14,3.39]]){
    f.box('bandStone',stone,0,y,d/2,width,h,d);
  }
  for(const s of [-1,1]){
    const r=s*3.26;
    f.quad('clay',clay,[0,6.49,0],[0,6.49,3.51],[r,5.33,3.51],[r,5.33,0]);
    f.quad('render',shell,[0,5.31,3.29],[s*3.16,5.31,3.29],[0,6.45,3.29],[0,6.45,3.29]);
    for(const [w,y,d] of [[3.23,6.43,3.47],[2.48,6.13,3.36]])
      f.strip('bandStone',stone,[0,y],[s*w,5.33],d,.14);
  }
  f.box('bandStone',stone,0,5.43,3.33,5.5,.13,.11);
}

function vestibule(b){
  const x=-5.56,f=elevation(b,wall(x,-13.5,pi));
  b.part(prefix+'west.entry');
  f.box('bandStone',stone,0,.12,1.17,3.25,.24,2.31);
  for(const s of [-1,1]){
    // E15 and E17 see opposite sides of the same shallow vestibule.
    const side=elevation(b,wall(x+s*1.65,-14.67,-s*pi/2));
    for(const k of [-1,1]){
      side.box('render',shell,k*.85,1.32,-.15,.36,2.64,.3);
      side.box('bandStone',stone,k*.73,1.39,-.08,.15,2.3,.37);
    }
    side.box('boards',wood,0,1.35,-.152,1.38,2.22,.11);
    side.box('bandStone',stone,0,2.54,-.075,1.62,.17,.42);
    side.box('render',shell,0,3.27,-.15,2.06,1.42,.3);
    f.box('bandStone',stone,s*1.03,1.42,2.375,.16,2.84,.21);
    f.box('render',shell,s*1.34,1.99,2.192,.58,3.98,.296);
  }
  f.box('render',shell,0,1.18,2.16,2.1,2.36,.25);
  opening(elevation(b,(u,v,d)=>f.point(u,v+3.17,d+2.285)),1.05,.81,.49,.34,.25);
  f.box('bandStone',stone,0,.91,2.351,3.37,.079,.12);
  arcade(f,.96,2.77,.82,3.98,2.39,2.28);
  const peak=[0,5.5,1.13];
  for(const [a,c] of [[[-1.82,2.5],[1.82,2.5]],[[1.82,2.5],[1.82,-.12]],[[-1.82,-.12],[-1.82,2.5]]])
    f.quad('clay',clay,[a[0],3.98,a[1]],[c[0],3.98,c[1]],peak,peak);
  f.quad('clay',clay,[1.82,3.98,-.12],[-1.82,3.98,-.12],peak,peak);
}

function buttress(f,x,height,width,projection){
  const h=height-1.55;
  f.box('bandStone',stone,x,h/2,projection/2-.05,width,h,projection+.1);
  for(const y of [.95,h*.47,h*.72])
    f.box('bandStone',stone,x,y,projection/2,width+.105,.17,projection+.18);
  for(const s of [-1,1]){
    const u=x+s*width/2,a=[u,h,projection],p=[u,h+1.05,0];
    f.quad('bandStone',stone,[u,h,0],a,p,p);
  }
  f.quad('patinatedSheet',iron,[x-width/2,h,projection],[x+width/2,h,projection],
    [x+width/2,h+1.05,0],[x-width/2,h+1.05,0]);
}

// The central choir retains its high north wall. The lower choir leans
// against it, leaving a second, much lower lean-to in the eastern angle.
function returns(b,polygon,light,finishes){
  const f=elevation(b),h=17.7;
  const facet=(p,q)=>{
    const dx=q[0]-p[0],dz=q[1]-p[1];
    return [elevation(b,wall(...p,Math.atan2(dz,dx))),Math.hypot(dx,dz)];
  };
  b.part(prefix+'east');
  for(const i of [3,4,5]){
    const [d,w]=facet(polygon[i],polygon[i+1]);
    // E06 and the 1996 plan put the blind arch on the axial face.
    // Its south neighbour is narrower than a standard window bay.
    const holes=i===4?[]:[[w/2,4.46,i===3?2.09:2.41,9.47]];
    piercedWall(d,0,w,h,holes);
    if(i===4)d.arch('render',shell,w/2,4.46,.025,2.07,9.47,1.53,.19,stone);
    if(i!==4)light(d,holes[0][0],4.46,holes[0][2],9.47,0,stone,true);
    for(const [y,t] of [[.46,.92],[1,.12],[17.55,.3]])d.box('bandStone',stone,w/2,y,.02,w+.03,t,.32);
    buttress(d,0,15.27,1.07,1.18);
    const peak=[18.83,25.82,-1.05],pt=j=>[polygon[j][0],h,polygon[j][1]];
    f.quad('clay',clay,pt(i),pt(i+1),peak,peak);
  }
  b.part(prefix+'east.entry');
  const z=-10.03;
  const door=elevation(b,wall(20.315,z,pi));
  piercedWall(door,-2.495,2.495,4.32,[[0,0,1.53,3.4,.86,0]],.34);
  door.arch('boards',wood,0,0,-.105,1.53,3.4,.86,.14,stone,true);
  door.box('bandStone',stone,0,.055,0,1.68,.11,.57);
  door.box('boards',wood,0,1.63,-.075,.045,3.17,.09);
  const cheek=elevation(b,wall(22.81,z,-pi/2));
  cheek.box('render',shell,-1.93,2.16,-.18,3.18,4.32,.36);
  cheek.quad('render',shell,[0,4.32,0],[-3.52,4.32,0],[-3.52,7.49,0],[-3.52,7.49,0]);
  buttress(cheek,-3.52,13,.92,1.1);
  f.quad('clay',clay,[17.69,4.21,z-.2],[17.69,7.55,-6.44],[22.95,7.55,-6.44],[22.95,4.21,z-.2]);
  // A light emerges above the lean-to where the choir returns east.
  const end=elevation(b,wall(17.82,-9.59,-pi/2));
  piercedWall(end,-3.08,0,cornice,[[-1.52,6.95,1.77,2.88]]);
  light(end,-1.52,6.95,1.77,2.88,0,stone,true);
  const upper=elevation(b,wall(4.6,-6.51,pi));
  upper.box('render',shell,-9.105,14.58,-.32,18.21,6.24,.64);
  upper.box('render',shell,-15.715,5.73,-.32,4.99,11.46,.64);
  f.box('render',shell,17.65,2.16,-9.81,.34,4.32,.44);
  f.quad('render',shell,[17.82,4.32,-10.03],[17.82,4.32,-9.59],[17.82,4.77,-9.59],[17.82,4.77,-9.59]);
  const [diag,w]=facet(polygon[7],polygon[8]);
  const [lower,l]=facet(polygon[8],polygon[9]);
  for(const [d,a] of [[diag,w],[lower,l]]){
    const width=Math.min(1.98,a*.62);
    opening(elevation(d,(u,v,k)=>[u+a/2,v+1.5,k]),a/2,1.5,.674,.801,.92);
    piercedWall(d,0,a,cornice,[[a/2,3.18,width,6.68,width*.72,2]],.92,3);
    light(d,a/2,3.18,width,6.68,0,stone,true,2);
    for(const [y,t] of [[.36,.64],[3,.11],[cornice-.09,.18]])d.box('bandStone',stone,a/2,y,.035,a+.07,t,.36);
  }
  buttress(diag,0,8.31,.77,1.08);
  buttress(lower,0,10.17,.79,1.22);
  const p=[4.6,cornice,-13.5],q=[13,cornice,-13.5],u=[15.78,cornice,-12.81],
    v=[17.82,cornice,-9.59],t=[17.82,cornice,-6.51],peak=[14.18,14.92,-6.51],
    shoulder=[4.6,14.92,-6.51],start=[4.6,h,-6.51],finish=[22.81,h,-6.51],
    a=[4.6,29,0],c=[11.88,29.02,0],d=[18.83,25.82,-1.05];
  // E08 and E15. The central choir joins the high tiled roof above the
  // lower lean-to. The precise concealed valley line remains inferred.
  const pitches=finishes?[[start,c,d]]:[[start,a,c],[start,c,d]];
  for(const [i,j,k] of [[p,shoulder,peak],[p,peak,q],[q,peak,u],[u,peak,v],[v,peak,t],
      ...pitches,[start,d,finish]])f.quad('clay',clay,i,j,k,k);
  // Terminate the lower volume against the central choir. D04 and D18
  // look over the organ loft into a much lower ribbed ceiling.
  f.box('render',shell,19.445,8.55,-4.31,5.21,17.1,.67);
  // Wall to the west of the lower choir and the end of the main slope.
  f.box('render',shell,4.84,14.7,-9.975,.48,6,6.95);
  if(finishes){
    const end=[4.6,h,-14];
    f.quad('clay',clay,end,a,c,c);
    f.quad('clay',clay,end,c,start,start);
    for(const [y,w,t] of [[17.77,.21,.18],[17.52,.25,.29],[17.32,.19,.1]])
      f.box(y>17.7?'metal':'render',y>17.7?0x423938:0xd1b997,5.105,y,-10.24,w,t,7.62);
    f.box('metal',0x443936,8.79,11.78,-13.53,8.42,.16,.15);
  }else{
    f.quad('render',shell,[4.6,h,-14],a,start,start);
  }
}

export function north(b,polygon,light,finishes=false){
  b.part(prefix+'wall');
  const f=elevation(b,wall(0,-13.5,pi));
  // One light between the two projections. The low west vestibule
  // straddles the transverse aisle. The portico is two bays farther east.
  piercedWall(f,-4.6,19,17.7,[[-.98,2.45,2.34,6.18,1.685,2],[5.56,0,2.13,3.52,.88,0]]);
  light(f,-.98,2.45,2.34,6.18,0,stone,true,2);
  for(const x of [-4.6,2.25,8.8,15.66])buttress(f,x,17.7,.97,1.17);
  for(const [a,c] of [[-4.6,4.49],[6.63,19]]){
    f.box('bandStone',stone,(a+c)/2,.42,0,c-a,.84,.27);
    f.box('bandStone',stone,(a+c)/2,.91,0,c-a,.13,.4);
  }
  f.box('metal',iron,7.45,17.66,.5,24.1,.15,.18);
  f.box('bandStone',stone,7.2,17.51,.05,23.6,.38,.71);
  piercedWall(f,-13,-4.6,cornice,[[-9.79,1.16,.56,1.29,.01,0],[-8.5,0,1.24,3.28,.62,0],[-7.21,1.16,.56,1.29,.01,0]]);
  f.box('bandStone',stone,-8.8,cornice-.11,.05,8.42,.22,.41);
  buttress(f,-11.89,7.86,.63,.64);
  // Carry the pavement through the reveals to both sills.
  for(const [x,w] of [[-8.5,1.24],[5.56,2.13]])f.box('bandStone',stone,x,.12,-.025,w,.24,.05);
  portico(b,finishes);
  vestibule(b);
  returns(b,polygon,light,finishes);
}
