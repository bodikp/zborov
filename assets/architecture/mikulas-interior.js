import {pierRetable,figure,shrine} from './mikulas-retables.js';
import {vertices,indices} from './mikulas-calvary.js';
// Prešov, St Nicholas. Coordinates before the site's rotation. Horizontal axes
// follow the 1996 plan. Vertical dimensions except the reported 16 m vault
// are provisional. See the calibration ledger for support by photograph.
import {elevation,turn,wall} from './stonework.js';

const shell=0xf4ead3,stone=0xb09777,wood=0x70432a;
const pi=Math.PI;
const rows=[-12.58,-4.3,4.3,12.58];
const axes=[-15.66,-8.8,-2.25,4.6,10.55,16.3];
const name='landmark.sk.presov.mikulas';

// Carve each light through the wall. Keep the exterior jambs, bars and
// glazing in their original coordinates. The rear mouldings sit just inside the room.
export function piercedWall(f,left,right,height,holes,depth=.92){
  let cursor=left;
  function panel(a,b,lo,hi){
    if(b>a&&hi>lo)f.box('render',shell,(a+b)/2,(hi+lo)/2,-depth/2,b-a,hi-lo,depth);
  }
  for(const [x,y,width,h,rise=width*.72,lights=3] of [...holes].sort((a,b)=>a[0]-b[0])){
    const r=width/2, spring=y+h-rise,back=-depth;
    panel(cursor,x-r,0,height);
    panel(x-r,x+r,0,y);
    if(lights){
      // A reverse face and stone mullions behind the existing glass.
      f.arch('glass',0x61727a,x,y,-.12,width,h,rise,0,stone,true);
      for(let i=1;i<lights;i++){
        const u=width*i/lights-r;
        const head=spring+rise*Math.sqrt((4-(1+Math.abs(u/r))**2)/3);
        f.box('bandStone',stone,x+u,(y+head)/2,-.22,.096,head-y,.22);
      }
      f.box('bandStone',stone,x,y-.05,back,width+.36,.14,.36);
    }
    for(const s of [-1,1]){
      const u=x+s*r;
      f.box('bandStone',stone,u,(spring+y)/2,back,.14,spring-y,.2);
      const pt=(j,z)=>[x+s*r*(2*Math.cos(j*pi/24)-1),spring+rise*Math.sin(j*pi/24)*2/Math.sqrt(3),z];
      for(let i=0;i<8;i++){
        const a=pt(i,0),b=pt(i+1,0),c=pt(i+1,back),d=pt(i,back);
        for(const [p,q] of [[a,b],[c,d]]){
          const face=[p,q,[q[0],height,p[2]],[p[0],height,p[2]]];
          f.quad('render',shell,...((p[0]>q[0])===(p[2]===0)?face.reverse():face));
        }
        const soffit=[a,b,c,d];
        f.quad('render',shell,...(s>0?soffit:soffit.reverse()));
        f.strip('bandStone',stone,c,d,back-.035,.17);
      }
    }
    cursor=x+r;
  }
  panel(cursor,right,0,height);
}

// Sweep a moulded rib along the same surface as its two adjoining webs.
function rib(f,at,width,drop){
  const n=12,profile=[[-1,0],[-.9,.57],[-.48,.69],[-.33,1],[.33,1],[.48,.69],[.9,.57],[1,0]];
  const a=at(0),b=at(1),len=Math.hypot(b[2]-a[2],b[0]-a[0]);
  const dx=(b[2]-a[2])*width/len,dz=(a[0]-b[0])*width/len;
  let prev;
  for(let i=0;i<=n;i++){
    const [x,y,z]=at(i/n);
    const ring=profile.map(([u,v])=>[x+u*dx,y-v*drop+.045,z+u*dz]);
    if(prev)for(let j=1;j<ring.length;j++)f.quad('bandStone',stone,prev[j-1],prev[j],ring[j],ring[j-1]);
    prev=ring;
  }
}

function vault(f,x0,x1,z0,z1,crown,net){
  const pt=(u,v)=>{
    const a=Math.abs(2*u-1),b=Math.abs(2*v-1);
    const rise=t=>.22*t+.78*t*t;
    return [x0+(x1-x0)*u,crown-.32*(a+b)-(crown-10.5)*rise(a)*rise(b),z0+(z1-z0)*v];
  };
  const n=12;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const p=(a,b)=>pt((i+a)/n,(j+b)/n);
    f.quad('render',shell,p(0,0),p(1,0),p(1,1),p(0,1));
  }
  const arc=(a,b,c,d,w=.108,h=.245)=>rib(f,t=>pt(a+t*(c-a),b+t*(d-b)),w,h);
  arc(0,0,0,1,.145,.34);
  arc(0,0,1,0,.152,.38);
  if(net){
    for(const i of [0,1])for(const j of [0,1]){
      arc(i,j,1-i,.5);
      arc(i,j,.5,1-j);
    }
  }else if(z0===rows[1]){
    // Crossed ribs with short returns in the west nave. Avoid continuing
    // the inner returns through the arch into the sanctuary.
    for(const side of [0,1]){
      arc(0,side,1,1-side);
      arc(0,.5,1,side);
      arc(.23,.5+.24*(2*side-1),.71,.5-.24*(2*side-1));
    }
  }else{
    arc(0,0,1,1);
    arc(0,1,1,0);
  }
}

// H01, H07 and H09 show a deep choir arch around the beam. Its continuous
// soffit and stepped inner orders are distinct from the narrow vault ribs.
function choirArch(b){
  b.part(name+'.choir.arch');
  const f=elevation(b);
  const section=[[3.69,0],[3.85,0],[3.86,-.095],[4,-.095],[4.07,-.19],
    [4.14,-.19],[4.19,-.25],[5.02,-.25],[5.16,-.11],[5.51,0]];
  for(const side of [-1,1]){
    let prev;
    for(let i=0;i<=24;i++){
      const a=i*pi/72;
      const z=side*3.345*(2*Math.cos(a)-1),y=10.02+4.72*Math.sin(a)/Math.sin(pi/3);
      const next=[[3.69,16.22,z],...section.map(([x,dy])=>[x,y+dy,z]),[5.51,16.22,z]];
      if(prev)for(let j=1;j<next.length;j++)
        f.quad('bandStone',stone,prev[j-1],prev[j],next[j],next[j-1]);
      prev=next;
    }
    // Individual consoles supporting the orders at the painted pier faces.
    turn(b,3.69,side*3.91,[[6.5,.045],[6.59,.2,stone],[6.82,.35,stone],
      [6.93,.43,stone],[7.04,.43,stone],[7.06,.37,stone],[7.14,.4,stone],[7.145,0,stone]],8);
  }
}

function aisleFloor(f){
  const course=(x,z,w,d)=>f.box('bandStone',stone,x,.245,z,w,.011,d);
  for(const s of [-1,1])course(-4,s*.68,19.2,.135);
  for(let i=0;i<12;i++){
    const x=-12.85+1.56*i;
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)
      if((j+k)%2===0)course(x+.133*j,.133*k,.129,.129);
    for(const j of [-1,1])course(x+.396*j,0,.009,1.28);
  }
  for(const z of [-.44,-.22,.22,.44])course(-4,z,19.2,.008);
  course(-11.02,0,.185,1.54);
}

export function hall(b,polygon){
  const f=elevation(b);
  b.part(name+'.pavement');
  f.box('bandStone',stone,-3,.12,0,32,.24,26.9);
  aisleFloor(f);
  for(let j=1;j<polygon.length;j++){
    const a=polygon[j-1],c=polygon[j],p=[13,.24,0];
    f.quad('bandStone',stone,p,[a[0],.24,a[1]],[c[0],.24,c[1]], [c[0],.24,c[1]]);
  }
  for(const s of [-1,1])for(let i=1;i<axes.length;i++){
    const x=axes[i],z=s*4.3,r=i===4?.55:.595;
    b.part(name+'.pier.'+(s<0?'north':'south')+'.'+i);
    if(i===3){
      f.box('render',shell,x,5.14,z,1.82,9.8,1.91);
      continue;
    }
    turn(b,x,z,[[.23,r*1.29],[.42,r*1.29,stone],[.5,r*1.21,stone],[.8,r*1.21,stone],
      [.92,r,stone],[9.45,r,stone],[9.62,r*1.14,stone],[9.76,r*1.18,stone],[10.1,r*1.18,stone],
      [10.56,r*.56,stone]],8);
  }
  choirArch(b);
  for(let i=1;i<axes.length;i++)for(let j=0;j<3;j++){
    b.part(name+'.vault.'+i+'.'+j);
    vault(f,axes[i-1],axes[i],rows[j],rows[j+1],j===0&&i>=4?14.75:16.24,i>=4&&j!==0);
  }
  b.part(name+'.chancel.end');
  for(let j=0;j<3;j++){
    const z=rows[j],v=rows[j+1],h=j===0?14.75:16.24;
    // Follow the chancel facets, lifting the edge of each web over the light.
    // The three fans share their radial boundaries at the internal arcades.
    const target=[16.3,h-.32,(z+v)/2];
    const perimeter=[
      [[16.3,z],polygon[8],polygon[7],[22.81,v],[16.3,v]],
      [[16.3,z],[22.81,z],polygon[6],polygon[5],polygon[4],polygon[3],[16.3,v]],
      [[16.3,z],polygon[3],polygon[2],polygon[1],[16.3,13.5]]
    ][j];
    for(let i=1;i<perimeter.length;i++){
      const [x1,z1]=perimeter[i-1],[x2,z2]=perimeter[i];
      const path=(t,s)=>{
        const outer=4*s*(1-s);
        const apex=i===1||i===perimeter.length-1?h-.38:Math.min(h,15.48);
        const edge=9.86+(apex-9.86)*outer;
        return [16.3+t*(x1+(x2-x1)*s-16.3),target[1]+(edge-target[1])*(.22*t+.78*t*t),
          target[2]+t*(z1+(z2-z1)*s-target[2])];
      };
      rib(f,t=>path(t,0),.12,.3);
      rib(f,s=>path(1,s),.12,.29);
      for(let k=0;k<12;k++)for(let l=0;l<10;l++){
        const a=k/12,c=(k+1)/12,u=l/10,w=(l+1)/10;
        f.quad('render',shell,path(a,u),path(c,u),path(c,w),path(a,w));
      }
    }
  }
}

// Built-in furniture. Counts and positions remain study estimates pending
// reverse views. Individual members let sightlines pass through the cases.
function benches(f,x0,count,z,length){
  const box=(...a)=>f.box('boards',wood,...a);
  for(let i=0;i<count;i++){
    const x=x0+.98*i;
    box(x,.279,z,.98,.078,length+.06);
    box(x,.717,z,.435,.084,length);
    box(x-.21,.853,z,.078,.815,length);
    box(x-.21,1.274,z,.145,.082,length+.045);
    box(x+.26,.33,z,.21,.09,length-.14);
    for(const s of [-1,1]){
      const u=z+s*(length/2-.056);
      box(x-.035,.708,u,.548,.94,.112);
      box(x-.036,1.178,u,.6,.081,.15);
      box(x-.185,1.25,u,.16,.19,.126);
      for(const y of [.43,1.08])box(x-.035,y,u+s*.057,.44,.05,.064);
      for(const h of [-.195,.195])box(x+h,.756,u+s*.057,.047,.65,.064);
      turn(f,x-.185,u,[[1.322,.088],[1.37,.073,wood,'boards'],[1.396,.014,wood,'boards']],8);
    }
  }
}

function retable(b,x,z,width,base,height,side){
  const d=elevation(b,wall(x,z,pi/2));
  const box=(u,v,w,h,depth,t=.1)=>d.box('boards',wood,u*width,base+v*height,t,w*width,h*height,depth);
  box(0,.074,.96,.148,.87);
  box(0,.118,.61,.04,1.21,.42);
  box(0,.387,.56,.48,.49,0);
  box(0,.703,.44,.214,.42);
  for(const [y,w] of [[.025,1],[.16,.98],[.21,.73],[.55,.71],[.59,.73],[.8,.5]]){
    box(0,y,w,.021,.76,.16);
    box(0,y+.015,w+.026,.009,.83,.16);
  }
  for(const sign of [-1,1]){
    for(const [u,start,end,r] of [[.202,.218,.541,.026],[.31,.218,.541,.024],[.191,.62,.782,.02]]){
      const zz=z+sign*u*width,low=base+height*start,high=base+height*end;
      turn(b,x-.46,zz,[[low,r*width*1.45],[low+.16,r*width*1.45,wood,'boards'],
        [low+.25,r*width,wood,'boards'],[high-.21,r*width,wood,'boards'],
        [high-.13,r*width*1.54,wood,'boards'],[high,r*width*1.54,wood,'boards']],12);
    }
    for(let j=0;j<3;j++){
      const y=base+height*(.818+j*.023);
      d.strip('boards',wood,[0,y+height*.092],[width*.256*sign,y],.4,.092);
    }
    box(sign*.39,.267,.13,.165,.37);
    box(sign*.39,.361,.158,.021,.53);
  }
  const radius=width*.105;
  if(side){
    for(const r of [radius,radius+.08,radius+.18])d.ring('boards',wood,0,base+height*.694,.47,r,.062,32);
  }else{
    d.box('boards',wood,0,4.915,.354,2.81,3.21,.23);
    d.arch('boards',wood,0,base+.601*height,.39,width*.21,.196*height,.71,.11,wood);
  }
  if(side){
    box(0,.191,.107,.105,.7,.77);
    box(0,.25,.131,.015,.84,.77);
  }
  box(0,.95,.011,.1,.1,.32);
  box(0,.972,.069,.009,.1,.32);
}

function greatOrgan(b){
  const d=elevation(b,wall(-14.7,0,-pi/2));
  d.box('boards',wood,0,5.24,0,18.2,.45,3.6);
  for(const z of [-7.3,-3.26,3.26,7.3]){
    turn(b,-13.22,z,[[.24,.38],[.85,.38,stone],[.96,.265,stone],[4.38,.265,stone],
      [4.56,.39,stone],[4.8,.46,stone],[5.04,.46,stone]],12);
  }
  // Projecting central rail above the nave entrance in H01 and H07.
  for(let i=0;i<12;i++){
    const width=4.2-i*.099;
    d.box('boards',wood,0,4.98-.036*i,2.01,width,.041,1.66-i*.046);
  }
  for(let i=-9;i<=9;i++){
    const o=1.71+.36*Math.cos(i*.34);
    d.box('boards',wood,i,5.98,o,.99,1.12,.15);
    d.box('boards',wood,i,5.98,o+.095,.78,.81,.078);
    for(const y of [5.4,6.55])d.box('boards',wood,i,y,o,1.08,.121,.29);
  }
  for(const [u,y,h,w,t] of [[0,7.1,5.61,1.44,1.08],[-1.95,6.4,4.56,1.51,.57],
    [1.95,6.4,4.56,1.51,.57],[0,5.33,2.39,1.25,2.38],[-.97,5.41,2.77,.61,2.35],[.97,5.41,2.77,.61,2.35]]){
    d.box('boards',wood,u,y+h/2,t-.5,w,h,.88);
    for(const s of [-1,1]){
      d.box('boards',wood,u+s*w*.5,y+h/2,t+.09,.111,h,.32);
      d.strip('boards',wood,[u+s*w*.56,y+h+.16],[u,y+h+.86],t,.16);
    }
    for(const v of [y,y+h])d.box('boards',wood,u,v,t,w+.32,.235,.7);
    for(let i=-4;i<=4;i++){
      const radius=w/20,top=y+h*(.96-.068*Math.abs(i));
      turn(b,-14.7+t+.21-.012*i*i,-u-i*w/9,[[y+.16,radius*.24],[y+.38,radius,0xababab,'metal'],
        [top,radius,0xababab,'metal']],8);
    }
  }
}

function shaftPulpit(b,f){
  // D18 shows a backing panel linking the basket to the canopy.
  f.box('boards',wood,3.66,4.37,-3.32,.28,1.57,.825);
  for(let i=0;i<16;i++){
    const a=i*pi/8;
    const q=elevation(b,wall(3.35,-3.16,a));
    q.arch('boards',wood,0,4.815,1.06,.311,.272,.153,.024,stone,false);
    turn(b,3.35-1.09*Math.sin(a),-3.16+1.09*Math.cos(a),
      [[4.662,.013],[4.765,.067,wood,'boards'],[5.022,.027,wood,'boards']],8);
    if(i%2===0)q.ring('carvedStone',stone,0,2.95,.906,.201,.056,16);
  }
}

export function furnishings(b){
  const f=elevation(b);
  b.part(name+'.pews');
  for(const side of [-1,1]){
    benches(f,-10.62,5,side*2.18,2.79);
    benches(f,-4.6,7,side*2.18,2.79);
    benches(f,-12,5,side*8.64,4.75);
    benches(f,-3.44,7,side*8.64,4.75);
  }
  b.part(name+'.sanctuary');
  for(let j=0;j<3;j++){
    const start=5.72+j*.38;
    f.box('bandStone',stone,(start+23)/2,.31+.14*j,0,23-start,.14,7.23);
  }
  f.box('bandStone',stone,9.1,1.68,0,1.31,.18,3.17);
  for(const z of [-.98,.98])f.box('bandStone',stone,9.1,1.126,z,.96,.938,.43);
  b.part(name+'.high.altar');
  retable(b,21,0,7.6,.66,11.53,false);
  shrine(b);
  b.part(name+'.south.retable');
  retable(b,18.45,8.1,6.54,.24,7.71,true);
  b.part(name+'.stalls');
  for(let i=0;i<12;i++){
    const x=4.9+i*.77;
    for(const [y,z,w,h,d] of [[1.9,12.39,.77,3.29,.137],[.68,11.96,.74,.12,.67],
        [1.05,11.96,.07,.67,.79],[1.43,12,.11,.103,.83],[3.55,12.35,.79,.14,.31],
        [.75,10.91,.77,1.02,.14],[1.31,10.91,.78,.12,.26],[1.98,12.27,.066,3.1,.096]])
      f.box('boards',wood,x,y,z,w,h,d);
  }
  b.part(name+'.calvary');
  f.box('boards',wood,4.43,8.48,0,.28,.294,7.24);
  for(const y of [8.346,8.607])f.box('boards',wood,4.43,y,0,.342,.044,7.26);
  const group=vertices.map(([u,v,w])=>[4.43+u/1000,8.627+v/1000,w/1000]);
  for(let i=0;i<indices.length;i+=3){
    const a=group[indices[i]],c=group[indices[i+1]],d=group[indices[i+2]];
    b.quad('carvedStone',stone,a,c,d,d);
  }
  b.part(name+'.gallery.west');
  greatOrgan(b);
  b.part(name+'.pulpit');
  shaftPulpit(b,f);
  turn(b,3.35,-3.16,[[1.37,.013],[1.46,.12,wood,'boards'],[1.67,.09,wood,'boards'],[1.85,.52,wood,'boards'],[2.14,.92,wood,'boards'],
    [2.28,.99,wood,'boards'],[2.38,.91,wood,'boards'],[3.41,.91,wood,'boards'],
    [3.49,1.01,wood,'boards'],[3.63,1.01,wood,'boards']],12);
  turn(b,3.35,-3.16,[[5.01,.01],[5.01,1.11,wood,'boards'],[5.17,1.22,wood,'boards'],
    [5.36,1.21,wood,'boards'],[5.49,1.09,wood,'boards'],[5.97,.12,wood,'boards']],12);
  figure(b,3.29,-3.16,5.97,1.444,'bishop');
  for(const side of [-1,1]){
    b.part(name+(side>0?'.transfiguration':'.joseph'));
    pierRetable(b,side);
  }
  b.part(name+'.side.organ');
  // D04, D06 and D18 show a three-sided projecting loft and a
  // central bundle of pipes between the pulpit and adjacent tribune.
  const organ=elevation(b,wall(7.54,-4.7));
  organ.box('boards',wood,0,5.07,.65,5.01,.32,2.01);
  for(const side of [-1,0,1]){
    const rotation=-side*.48;
    const front=elevation(b,wall(7.54+side*1.56,-3.04-Math.abs(side)*.4,rotation));
    front.box('boards',wood,0,5.9,0,1.69,1.49,.24);
    for(const y of [5.12,5.27,6.57,6.71])front.box('boards',wood,0,y,.04,1.82,.106,.39);
    for(const x of [-.64,0,.64]){
      front.box('boards',wood,x,5.91,.154,.097,1.28,.206);
      front.box('carvedStone',stone,x,6.42,.172,.153,.133,.222);
    }
    front.box('boards',wood,0,7.34,-.41,1.55,1.37,.71);
    if(side===0){
      for(let i=-4;i<=4;i++){
        const x=7.54+i*.1;
        turn(b,x,-3.02,[[6.67,.018],[6.88,.047,stone,'metal'],[8.37-.094*Math.abs(i),.047,stone,'metal']],8);
      }
      front.arch('boards',wood,0,6.63,-.13,1.12,2.04,.54,.09,wood,false);
    }
  }
  b.part(name+'.south.threshold');
  const passage=elevation(b,wall(-5.27,13.49,pi));
  for(const sign of [-1,1]){
    const u=.77*sign;
    passage.arch('boards',wood,u,.23,.03,1.39,3.37,.76,.13,stone,false);
    for(const offset of [-.33,.33]){
      passage.box('boards',wood,u+offset,1.44,.07,.65,2.4,.067);
      for(const y of [.91,2.02])passage.box('boards',wood,u+offset,y,.12,.53,.93,.08);
    }
    passage.box('render',shell,sign*1.81,2.38,-.04,.58,4.3,.116);
  }
  passage.box('render',shell,0,4.14,-.04,3.19,1.13,.12);
  passage.box('render',shell,0,2.16,-.04,.17,3.87,.12);
  for(const r of [.28,.42])passage.ring('bandStone',stone,0,4.19,.082,r,.073,24);
  for(let i=0;i<6;i++)passage.ring('bandStone',stone,.204*Math.cos(i*pi/3),4.19+.204*Math.sin(i*pi/3),.11,.084,.037);
  b.part(name+'.lamps');
  {
    const x=-4.26;
    f.box('metal',0x47413b,x,11.23,0,.027,9.29,.027);
    for(const [y,r] of [[6.61,.673],[7.57,.331]]){
      turn(b,x,0,[[y,r],[y+.149,r,wood,'metal']],32);
      for(let i=0;i<16;i++){
        const a=2*pi*i/16;
        const lamp=elevation(b,wall(x,0,a));
        if(i%4===0)lamp.strip('metal',wood,[0,y+1.92],[r,y+.073],0,.025);
        lamp.box('metal',wood,r,y+.09,0,.044,.18,.044);
        turn(b,x+r*Math.cos(a),r*Math.sin(a),[[y-.22,.021],[y-.15,.081,stone],[y-.071,.056,stone],[y,.024,wood]],8);
      }
    }
  }
  b.part(name+'.font');
  turn(b,3.08,4.21,[[.24,.51],[.35,.49,wood,'boards'],[.48,.23,wood,'boards'],
    [.63,.18,wood,'boards'],[.8,.225,wood,'boards'],[.98,.16,wood,'boards'],
    [1.1,.44,wood,'boards'],[1.28,.55,wood,'boards'],[1.44,.55,wood,'boards'],
    [1.5,.58,wood,'boards'],[1.57,.48,wood,'boards'],[1.76,.13,wood,'boards'],[1.8,.018,wood,'boards']],24);
}
