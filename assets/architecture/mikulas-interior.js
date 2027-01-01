import {pointedHead} from './presov-tracery.js';
import {pierRetable,figure,shrine} from './mikulas-retables.js';
import {vertices,indices,finishes as regions} from './mikulas-calvary.js';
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
export function piercedWall(f,left,right,height,holes,depth=.92,floor=0){
  let cursor=left;
  function panel(a,b,lo,hi){
    if(b>a&&hi>lo)f.box('render',shell,(a+b)/2,(hi+lo)/2,-depth/2,b-a,hi-lo,depth);
  }
  for(const [x,y,width,h,rise=width*.72,lights=3] of [...holes].sort((a,b)=>a[0]-b[0])){
    const r=width/2, spring=y+h-rise,back=-depth;
    panel(cursor,x-r,floor,height);
    panel(x-r,x+r,floor,y);
    if(lights){
      // A reverse face and stone mullions behind the existing glass.
      f.arch('glass',0x61727a,x,y,-.12,width,h,rise,0,stone,true);
      for(let i=1;i<lights;i++)
        f.box('bandStone',stone,x+width*i/lights-r,(y+spring)/2,-.22,.096,spring-y,.22);
      // Stop the uprights below the lobes. Mirror the exterior mouldings
      // about the glazing, keeping each reverse face in its own reveal.
      const reverse=elevation(f,(u,v,d)=>[x-u,v,-.08-d]);
      pointedHead(reverse,0,spring,width,rise,0,stone,lights);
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
  panel(cursor,right,floor,height);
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
  if(net||z0===rows[1]){
    // The 1996 plan and H07 show continuous diamonds. Each diagonal
    // reaches the central node of the opposite transverse arch. The next
    // bay starts at this very node. Side-choir stars also meet the long edges.
    for(const i of [0,1])for(const j of [0,1]){
      arc(i,j,1-i,.5,.145,.32);
      if(net&&z0!==rows[1])arc(i,j,.5,1-j,.135,.305);
    }
    for(const v of [.25,.75]){
      const [x,y,z]=pt(.5,v);
      f.box('bandStone',stone,x,y-.17,z,.26,.38,.26);
    }
  }else if(z0===rows[2]){
    for(const i of [0,1])for(const j of [0,1])arc(i,j,.5,1-j,.14,.31);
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
  // Inlays are flush. Intersecting top faces at the same height produced
  // black patches at the edges of the aisle in the Cycles pass.
  const block=(x0,x1,z0,z1)=>{
    f.box('bandStone',stone,(x0+x1)/2,.228,(z0+z1)/2,x1-x0-.002,.024,z1-z0-.002);
  };
  for(const sign of [-1,1]){
    block(-19,13,sign*7.11-6.34,sign*7.11+6.34);
    block(-19,-11.11,sign*.68-.09,sign*.68+.09);
    block(-10.93,13,sign*.68-.09,sign*.68+.09);
  }
  block(-11.11,-10.93,-.77,.77);
  block(-19,-11.11,-.59,.59);
  // Shared joints bound each square. The centre and four corners stay
  // separate so later finishes can distinguish the five dark inlays.
  for(let i=0;i<10;i++){
    const start=-10.93+i*1.56;
    for(const [a,b] of [[0,.58],[.98,1.56]]){
      for(let j=0;j<3;j++)block(start+a,start+b,-.59+j*1.18/3,-.59+(j+1)*1.18/3);
    }
    block(start+.58,start+.98,-.59,-.2);
    block(start+.58,start+.98,.2,.59);
    for(let j=0;j<3;j++)for(let k=0;k<3;k++)
      block(start+.58+j*.4/3,start+.58+(j+1)*.4/3,-.2+k*.4/3,-.2+(k+1)*.4/3);
  }
  block(4.67,13,-.59,.59);
}

// The closed lower wall and screened gallery are visible from both ends
// of the sanctuary. Heights are proportional to D04, D06 and D18.
function tribune(b){
  const f=elevation(b,wall(0,-3.94));
  b.part(name+'.tribune');
  const holes=[[7.61,5.06,4.79,5.85,2.48,0],[13.45,5.06,4.86,5.85,2.48,0]];
  piercedWall(f,4.6,16.84,16.16,holes,.76);
  // Two door leaves face the chancel. Concealed rooms are outside the target.
  for(const x of [6.11,14.99]){
    f.box('boards',wood,x,1.724,.095,1.23,2.968,.174);
    for(const u of [-.66,.66])f.box('bandStone',stone,x+u,1.764,.13,.134,3.05,.31);
    f.box('bandStone',stone,x,3.294,.13,1.49,.161,.34);
    for(const y of [1.1,2.382])f.box('boards',wood,x,y,.194,.962,1.117,.055);
  }
  f.box('bandStone',stone,10.81,4.91,-4.47,11.47,.3,8.02);
  for(const [x,y,w,h,r] of holes){
    for(const sign of [-1,1]){
      const at=i=>[x+sign*w/2*(2*Math.cos(i*pi/36)-1),y+h-r+r*Math.sin(i*pi/36)*2/Math.sqrt(3)];
      for(let k=0;k<12;k++)f.strip('bandStone',stone,at(k),at(k+1),.122,.211);
      f.box('bandStone',stone,x+sign*w/2,6.755,.085,.192,3.39,.232);
    }
  }
  for(const y of [5.14,6.46])f.box('boards',wood,13.45,y,.099,5.23,.145,.303);
  for(let i=-9;i<=9;i++){
    const x=13.45+i*.266;
    f.box('metal',stone,x,5.8,.118,.048,1.29,.076);
    for(const y of [5.49,6.1])f.ring('metal',stone,x,y,.146,.121,.031,12);
  }
  // End wall between the west aisle and the lower choir. The centre
  // display has two banks of separate leaves. Keep the passage to the west clear.
  const end=elevation(b,wall(4.74,-8.92,pi/2));
  end.box('render',shell,0,8.16,0,8.28,15.84,.49);
  b.part(name+'.panel.display');
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const x=(i-1.5)*.947,y=2.51+j*1.25;
    end.box('boards',wood,x,y,.327,.936,1.222,.174);
    end.box('carvedStone',stone,x,y,.44,.816,1.105,.068);
    for(const side of [-1,1])end.box('metal',stone,x+side*.431,y,.467,.024,1.16,.044);
  }
}

export function hall(b,polygon){
  const f=elevation(b);
  b.part(name+'.pavement');
  f.box('bandStone',stone,-3,.108,0,32,.216,26.9);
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
      [.92,r,stone],[10.25,r,stone],[10.71,r*.82,stone],[11.19,r*.41,stone]],8);
  }
  choirArch(b);
  tribune(b);
  for(let i=1;i<axes.length;i++)for(let j=0;j<3;j++){
    b.part(name+'.vault.'+i+'.'+j);
    vault(f,axes[i-1],axes[i],rows[j],rows[j+1],j===0&&i>=4?11.46:16.24,i>=4&&j!==0);
  }
  b.part(name+'.chancel.end');
  for(let j=0;j<3;j++){
    const z=rows[j],v=rows[j+1],h=j===0?11.46:16.24;
    // Follow the chancel facets, lifting the edge of each web over the light.
    // The three fans share their radial boundaries at the internal arcades.
    const target=[16.3,h-.32,(z+v)/2];
    const perimeter=[
      [[16.3,z],polygon[8],polygon[7],[17.82,-6.51],[16.3,v]],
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
// Extrude a moulded profile across the pew. Use a continuous rail and
// turned cheek above the seat, including the end grain visible from H09.
function rail(f,x,y,z,length,profile){
  const p=(i,s)=>[x+profile[i][0],y+profile[i][1],z+s*length/2];
  const face=(a,b,c,d)=>f.quad('boards',wood,a,b,c,d);
  for(let i=0;i<profile.length;i++){
    const j=(i+1)%profile.length;
    face(p(i,-1),p(j,-1),p(j,1),p(i,1));
    face([x,y,z+length/2],p(i,1),p(j,1),p(j,1));
    face([x,y,z-length/2],p(j,-1),p(i,-1),p(i,-1));
  }
}
function benches(f,x0,count,z,length,finishes){
  const box=(...a)=>f.box('boards',wood,...a);
  for(let i=0;i<count;i++){
    const x=x0+.98*i;
    box(x,.279,z,.98,.078,length+.06);
    box(x,.717,z,.435,.084,length);
    box(x-.21,.853,z,.078,.815,length);
    if(finishes)rail(f,x-.21,1.241,z,length+.035,[
      [-.051,-.036],[.051,-.036],[.057,-.03],[.057,-.017],[.065,-.01],[.065,.009],
      [.058,.026],[.044,.034],[.031,.036],[-.038,.036],[-.054,.032],[-.063,.022],
      [-.066,.008],[-.063,-.009],[-.054,-.014],[-.054,-.03]]);
    else box(x-.21,1.241,z,.126,.072,length+.045);
    box(x+.26,.33,z,.21,.09,length-.14);
    for(const s of [-1,1]){
      const u=z+s*(length/2-.056);
      // Individual cheeks have a rounded back and an open front below
      // the seat. The top follows the rail without a separate finial.
      box(x-.16,.777,u,.216,.91,.093);
      box(x+.124,.653,u,.265,.68,.092);
      box(x+.096,1.014,u,.321,.057,.101);
      box(x-.11,1.143,u,.21,.073,.105);
      box(x-.1,.377,u,.44,.115,.096);
      if(finishes){
        const top=Array.from({length:17},(_,j)=>[.148*Math.cos(pi*j/16),.138*Math.sin(pi*j/16)]);
        rail(f,x-.161,1.209,u,.105,[[-.087,-.111],[.089,-.111],...top]);
        rail(f,x-.161,1.209,u,.113,top.map(([i,j])=>[i*.81,j*.79]).concat([[0,-.067]]));
      }else for(let j=0;j<6;j++){
        const a=pi*(j+1)/12;
        box(x-.219+.138*Math.sin(a),1.217+.124*Math.cos(a),u,.054,.048,.091);
      }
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
      d.strip('boards',wood,[0,y+height*.092],[width*.256*sign,y],.462+.009*j,.092);
    }
    box(sign*.39,.267,.13,.165,.37);
    box(sign*.39,.361,.158,.021,.53);
  }
  // H01/H09 and D11 show a continuous carved crown behind the
  // stepped cornices. The silhouette and central niches matter at aisle scale.
  d.arch('boards',wood,0,base+height*.777,.32,width*.485,height*.171,height*.154,.079,wood,!side);
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const v=j/5;
      box(s*(.217-.199*v),.821+.11*v,.094,.08,.51,.082);
    }
    box(s*.285,.716,.104,.252,.39,.07);
    box(s*.285,.842,.136,.029,.66,.07);
    d.arch('carvedStone',wood,s*.285*width,base+.838*height,.174,
      .111*width,.091*height,.087*height,.048,wood);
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

// H03 shows three fluted supports in the south half. D01 looks between
// the two inner shafts. Their positions are estimated jointly. The north
// half and the underside of the gallery are inferred by symmetry.
function galleryArcade(b){
  const f=elevation(b);
  function column(x,z,r){
    const courses=[[.24,1.39],[1.015,1.39],[1.072,1.47],[1.125,1.36],[1.17,1.08],
      [1.208,1.13],[1.246,1],[3.154,1],[3.188,1.09],[3.217,1],[3.376,1.42],[3.419,1.46]];
    turn(b,x,z,courses.map(([y,k])=>[y,r*k,stone]),16);
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      turn(b,x+r*Math.cos(a),z+r*Math.sin(a),[[1.22,0],[1.259,r*.087,stone],
        [3.14,r*.087,stone],[3.178,0,stone]],6);
    }
    for(const [y,w,h] of [[3.449,3.13,.071],[3.506,3.51,.073]])
      f.box('bandStone',stone,x,y,z,w*r,h,w*r);
  }
  function span([x,z],[u,v]){
    const length=Math.hypot(u-x,v-z),edge=elevation(b,wall(x,z,Math.atan2(v-z,u-x)));
    const point=i=>[i*length/16,3.542+Math.sqrt(i*(16-i))*.132];
    for(let i=0;i<16;i++){
      const a=point(i),c=point(i+1);
      for(const side of [-.232,.232]){
        const q=[[...a,side],[...c,side],[c[0],5.03,side],[a[0],5.03,side]];
        edge.quad('render',shell,...(side>0?q:q.reverse()));
      }
      edge.quad('render',shell,[...a,-.232],[...c,-.232],[...c,.232],[...a,.232]);
    }
  }
  // Project the central deck out over its forward pair of shafts.
  f.box('boards',wood,-12.224,5.24,0,1.352,.45,8.66);
  const inner=[-11.91,4.02];
  span([inner[0],-inner[1]],inner);
  for(const s of [-1,1]){
    const a=[inner[0],s*inner[1]],c=[-13.13,s*5.60],d=[-13.22,s*7.30];
    column(...a,.293);
    column(...c,.173);
    column(...d,.166);
    span(a,c);
    span(c,d);
    // Fill the triangular joint between the return and the rectangular loft.
    for(const y of [5.015,5.465]){
      const p=[-11.548,y,s*4.33],q=[-12.9,y,s*4.33],r=[-12.9,y,s*5.947];
      f.quad('boards',wood,p,q,r,r);
    }
    f.quad('boards',wood,[-11.548,5.015,s*4.33],[-12.9,5.015,s*5.947],
      [-12.9,5.465,s*5.947],[-11.548,5.465,s*4.33]);
  }
}

function greatOrgan(b){
  const d=elevation(b,wall(-14.7,0,-pi/2));
  d.box('boards',wood,0,5.24,0,18.2,.45,3.6);
  galleryArcade(b);
  // Projecting central rail above the nave entrance in H01 and H07.
  for(let i=0;i<12;i++){
    const width=4.2-i*.099;
    d.box('boards',wood,0,5.004-.027*i,1.902,width,.039,1.41-i*.041);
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

function pulpit(b,f){
  // H09 places the basket between the north roundel and the main altar.
  // D18 shows its backboard and brackets carried on the projecting pier.
  const x=3.59,z=-2.797;
  f.box('boards',wood,3.79,3.52,-3.379,.445,2.187,.39);
  for(const y of [2.04,4.39])f.box('boards',wood,3.764,y,-3.181,.372,.23,.777);
  const lathe=profile=>turn(b,x,z,profile.map(([h,r])=>[h,r,wood,'boards']),16);
  lathe([[1.114,0],[1.193,.084],[1.366,.062],[1.629,.421],[1.864,.616],[1.955,.672],
    [2.048,.594],[2.963,.602],[3.038,.693],[3.171,.691],[3.171,.526],[2.116,.502],[2.116,0]]);
  lathe([[4.375,0],[4.375,.791],[4.476,.864],[4.588,.864],[4.684,.754],
    [4.912,.461],[5.032,.218],[5.032,0]]);
  for(let i=0;i<16;i++){
    const a=i*pi/8;
    const q=elevation(b,wall(x,z,a));
    q.arch('boards',wood,0,4.202,.755,.246,.208,.13,.018,stone,false);
    turn(b,x-.768*Math.sin(a),z+.768*Math.cos(a),
      [[4.112,.004],[4.159,.046,wood,'boards'],[4.417,.025,wood,'boards']],8);
    if(i%2===0)q.ring('carvedStone',stone,0,2.571,.6,.158,.042,16);
  }
  figure(b,x,z,5.032,1.193,'bishop');
}

// D18 and H09 show loose chairs forward of the benches. This is the
// photographed arrangement as an estimate, including a clear axial gap.
function chairs(f,finishes){
  function seat(x,z,sideways=false){
    const lift=z<0&&sideways ? .42 : 0;
    const box=(u,y,v,w,h,d)=>sideways
      ?f.box('boards',wood,x+v,y+lift,z-Math.sign(z)*u,d,h,w)
      :f.box('boards',wood,x+u,y,z+v,w,h,d);
    for(const s of [-1,1]){
      box(.18,.485,s*.194,.042,.49,.042);
      box(-.18,.729,s*.194,.039,.978,.039);
      if(finishes){
        for(const u of [-.18,.18])box(u,.262,s*.194,.061,.046,.061);
        box(0,.396,s*.194,.364,.027,.028);
      }
    }
    box(0,.708,0,.446,.071,.424);
    box(-.184,1.002,0,.046,.447,.394);
  }
  for(const side of [-1,1])for(let row=0;row<4;row++)for(let i=0;i<3;i++)
    seat(2.37+.892*row,side*(1.318+.54*i));
  // H04 and D18. Leave a gap to the crossing and a clear approach
  // to the sanctuary steps between the rows and the edge of the dais.
  for(let i=0;i<13;i++)seat(5.54+i*.63,9.985,true);
  for(let i=0;i<8;i++)seat(6.72+i*.65,-3.185,true);
  // H03 and D01 show loose chairs and kneelers on the south side of
  // the gallery. The wider cross aisle between pew banks stays clear.
  for(const x of [-11.49,-10.89,-10.29,-9.69,-9.09,-8.49])seat(x,5.711,true);
  for(const z of [6.875,7.991]){
    f.box('boards',wood,-7.22,.317,z,.634,.159,1.067);
    f.box('boards',wood,-7.35,1.027,z,.334,.109,1.067);
    for(const off of [-.466,.466])
      f.box('boards',wood,-7.35,.685,z+off,.301,.607,.097);
  }
}

// The right leaf (looking out) is folded back in H05 and closed in D01.
// Keep the reveal, fanlight and clear volume common to both visits.
function southEntrance(b,open){
  const frame=(z)=>elevation(b,wall(-5.27,z,pi));
  const f=frame(12.58),doors=frame(13.49);
  b.part(name+'.south.threshold');
  // An elliptical soffit above a straight reveal. Close the two spandrels
  // from each side, leaving the volume below the curve clear.
  function head(face,x,r,spring,rise,depth,top){
    for(const s of [-1,1]){
      const pt=j=>[x+s*r*Math.cos(j*pi/32),spring+rise*Math.sin(j*pi/32)];
      for(let j=0;j<16;j++){
        const a=pt(j),c=pt(j+1);
        for(const z of [0,-depth]){
          const q=[[...a,z],[...c,z],[c[0],top,z],[a[0],top,z]];
          face.quad('render',shell,...((s>0)===(z===0)?q.reverse():q));
        }
        const inner=[[...a,0],[...c,0],[...c,-depth],[...a,-depth]];
        face.quad('render',shell,...(s>0?inner:inner.reverse()));
        face.strip('bandStone',stone,a,c,.016,.084);
      }
    }
  }
  head(f,0,2.37,4.08,1.44,.91,5.97);
  const centre=.84,halfDoor=.695,jamb=centre+halfDoor,halfRecess=2.37;
  doors.box('render',shell,0,1.86,-.12,2*(centre-halfDoor),3.72,.24);
  for(const s of [-1,1]){
    const u=centre*s;
    doors.box('render',shell,s*(jamb+halfRecess)/2,2.92,-.12,halfRecess-jamb,5.84,.24);
    head(doors,u,halfDoor,2.91,.69,.24,3.72);
    doors.arch('boards',wood,u,2.69,-.04,1.39,.91,.69,0,wood,false);
    doors.box('joinery',wood,u,2.695,0,1.46,.115,.19);
    for(const side of [-1,1])
      doors.box('joinery',wood,u+side*.687,1.55,0,.052,2.66,.15);
    const folded=open&&s===1;
    // Swing one complete leaf about its outer jamb into the recess.
    const leaf=folded?elevation(b,wall(-6.805,13.425,pi*1.323)):doors;
    const cx=folded?.695:u,z=folded?0:-.044;
    leaf.box('boards',wood,cx,1.437,z,1.39,2.39,.077);
    for(const side of [-1,1])for(const h of [.876,2.005])
      leaf.box('joinery',wood,cx+side*.322,h,z+.043,.537,.916,.052);
  }
  // Pierce the roundel through the full screen between the arched heads.
  doors.box('render',shell,0,5.25,-.12,2*jamb,1.18,.24);
  for(const s of [-1,1])doors.box('render',shell,s*(jamb+.47)/2,4.19,-.12,jamb-.47,.94,.24);
  for(let i=0;i<32;i++){
    const pt=(k,r,z)=>{
      const c=Math.cos(k*pi/16),d=Math.sin(k*pi/16);
      const t=r||.47/Math.max(Math.abs(c),Math.abs(d));
      return [c*t,4.19+d*t,z];
    };
    const course=(r1,z1,r2,z2)=>doors.quad('bandStone',stone,pt(i,r1,z1),pt(i+1,r1,z1),pt(i+1,r2,z2),pt(i,r2,z2));
    doors.quad('render',shell,pt(i,0,0),pt(i+1,0,0),pt(i+1,.444,0),pt(i,.444,0));
    course(.444,0,.42,.05);
    course(.42,.05,.32,.047);
    course(.32,.047,.32,-.24);
    course(.32,-.24,0,-.24);
  }
  for(let i=0;i<6;i++)doors.ring('bandStone',stone,.213*Math.cos(i*pi/3),4.19+.213*Math.sin(i*pi/3),.041,.112,.057);
  b.part(name+'.south.oratory');
  f.box('bandStone',stone,0,5.99,-1.86,4.74,.3,5.1);
  f.box('bandStone',stone,0,6.164,.49,4.36,.104,.55);
  f.box('bandStone',stone,0,7.207,.555,4.28,.109,.29);
  for(const s of [-1,1])f.box('bandStone',stone,s*2.05,6.69,.53,.102,1.01,.245);
  // Five contiguous scrolls in a pierced balustrade. The back of every
  // ribbon faces the upper room so the gaps remain real in both directions.
  function band(a,c,w){
    const dx=c[0]-a[0],dy=c[1]-a[1],q=w/(2*Math.hypot(dx,dy));
    const edge=(p,k)=>[p[0]-k*q*dy,p[1]+k*q*dx];
    const pts=[edge(a,-1),edge(c,-1),edge(c,1),edge(a,1)];
    for(const z of [.64,.49])f.quad('carvedStone',stone,...(z===.64?pts:[...pts].reverse()).map(v=>[...v,z]));
    for(const i of [0,2]){
      const p=pts[i],r=pts[i+1];
      f.quad('carvedStone',stone,[...p,.49],[...r,.49],[...r,.64],[...p,.64]);
    }
  }
  for(let j=-2;j<=2;j++){
    const pt=t=>[j*.8+.394*Math.cos(t),6.686+.452*Math.sin(t)];
    for(let i=0;i<24;i++)band(pt(i*pi/12),pt((i+1)*pi/12),.072);
    for(const sign of [-1,1]){
      const curl=t=>[j*.8+sign*(.194+.198*Math.cos(t)),6.686-sign*.206*Math.sin(t)];
      for(let i=0;i<12;i++)band(curl(i*pi/12),curl((i+1)*pi/12),.056);
    }
  }
  // H05 shows a ribbed recess separating the balustrade from the
  // five lights in the outer porch wall, over four metres farther south.
  piercedWall(frame(13.5),-2.94,2.94,17.72,[[0,6.14,4.74,9.27,2.79,0]],3.49,6.14);
  for(const z of [13.52,16.79]){
    const arch=frame(z);
    for(const s of [-1,1]){
      const pt=i=>[s*2.37*(2*Math.cos(i*pi/36)-1),12.62+2.79*Math.sin(i*pi/36)*2/Math.sqrt(3)];
      for(let i=0;i<12;i++)arch.strip('bandStone',stone,pt(i),pt(i+1),.034,.22);
      arch.box('bandStone',stone,s*2.37,9.38,0,.16,6.48,.16);
    }
  }

  // Fixed brackets beside the balcony and door on the H05 and D01 walls.
  for(const side of [-1,1]){
    for(const [y,w,h,d] of [[6.205,.242,.184,.36],[6.392,.412,.216,.5],[6.54,.609,.104,.604]])
      f.box('carvedStone',stone,side*3.127,y,d/2-.026,w,h,d);
    f.box('joinery',wood,side*3.35,3.765,.107,.321,.762,.224);
    f.box('joinery',wood,side*3.35,3.848,.119,.672,.337,.239);
  }

  // H03 and D01 show the same narrow case east of the double door.
  // The canopy sits under the nearest light. It remains clear of the reveal.
  b.part(name+'.south.shrine');
  const u=-3.385;
  f.box('boards',wood,u,.711,.35,1.217,.99,.675);
  for(const [y,w,h] of [[1.19,1.31,.1],[1.31,1.1,.12],[2.662,1.09,.11],[2.766,1.24,.1]])
    f.box('joinery',wood,u,y,.38,w,h,.75);
  f.box('boards',wood,u,2.02,.073,.922,1.32,.106);
  for(const s of [-1,1]){
    f.box('joinery',wood,u+s*.46,2.02,.655,.078,1.32,.088);
    f.strip('joinery',wood,[u+s*.51,2.808],[u,3.11],.475,.092);
  }
  f.box('joinery',wood,u,3.138,.475,.057,.32,.082);
  f.box('joinery',wood,u,3.212,.475,.22,.05,.082);
  // The figure uses local -X as its front. Rotate the whole carving
  // to face into the church. The identity and attributes remain open.
  figure({quad(m,c,...points){
    const toRoom=([x,y,z])=>f.point(z+u,y,.401-x);
    b.quad(m,c,...points.slice(0,4).map(toRoom));
  }},0,0,1.37,1.147,'prayer');
}

// D09 places a gallery shaft in front of the end of the confessional.
// The widths and rear bay locations are estimates, not surveyed positions.
function rearFurnishings(b){
  b.part(name+'.confessional');
  const row=elevation(b,wall(-13.73,-7.3,-pi/2));
  for(const s of [-1,1]){
    const u=s*1.598;
    row.box('boards',wood,u,1.529,-.62,3.15,2.578,1.14);
    for(let i=-1;i<=1;i++){
      const x=u+i*1.02;
      row.box('boards',wood,x,1.59,.03,.96,2.55,.17);
      row.arch('glass',stone,x,1.16,.13,.672,1.316,.346,.075,wood,false);
      for(const y of [1.18,1.58,1.99])row.box('boards',wood,x,y,.146,.7,.044,.068);
      for(const sign of [-1,1])row.box('boards',wood,x+sign*.45,1.555,.148,.086,2.63,.15);
      row.box('boards',wood,x,.763,.127,.658,.541,.084);
    }
    row.box('boards',wood,u,2.89,.005,3.22,.157,.533);
    for(const k of [-1,1])row.strip('boards',wood,[u+k*.64,2.94],[u,3.386],.183,.12);
    row.box('boards',wood,u,3.412,.181,.053,.42,.05);
    row.box('boards',wood,u,3.536,.181,.267,.051,.05);
  }
  // D15–16. Both cases project from the wall, with a taller crest
  // over the one beside the window. Individual carvings are deferred.
  for(const x of [-9.31,-1.47]){
    const west=x< -5;
    b.part(name+(west?'.rear.west':'.rear.east'));
    const d=elevation(b,wall(x,-12.58));
    d.box('boards',wood,0,1.58,.154,2.48,.295,.432);
    d.box('boards',wood,0,1.794,.246,2.75,.133,.51);
    d.box('boards',wood,0,2.81,.092,1.32,2.01,.22);
    d.arch('boards',stone,0,1.919,.209,1.129,1.776,.31,.066,wood,true);
    for(const s of [-1,1]){
      for(const u of [.68,1.137]){
        d.box('boards',wood,s*u,2.841,.303,.082,2.002,.119);
        turn(b,x+s*u,-12.276,[[3.8,.102],[4.162,.012,wood,'boards']],8);
      }
      d.box('boards',wood,s*.918,2.315,.233,.401,.108,.43);
      figure(b,x+s*.918,-12.313,2.369,.795,'prayer');
    }
    for(const u of [-.4,0,.4])figure(b,x+u,-12.431,3.82,u?.428:.605,'prayer');
    if(west){
      d.box('boards',wood,0,4.37,.078,.035,1.18,.052);
      d.box('boards',wood,0,4.78,.078,.373,.035,.052);
    }
  }
}

// Regions are the successive mesh ends recorded by the Blender builder.
const calvaryPaint={cross:0x3f2319,terminal:0x9f713b,linen:0xaca083,blue:0x202c37,
  madder:0x552a26,veil:0x4c4e53,flesh:0x93654d,hair:0x322019};
export function furnishings(b,southDoorOpen=false,finishes=false,{drapery,calvaryBody}={}){
  if(drapery)b={...b,drapery};
  const f=elevation(b);
  b.part(name+'.pews');
  for(const side of [-1,1]){
    benches(f,-10.62,5,side*2.18,2.79,finishes);
    benches(f,-4.6,7,side*2.18,2.79,finishes);
    benches(f,-12,5,side*8.64,4.75,finishes);
    benches(f,-3.44,7,side*8.64,4.75,finishes);
  }
  b.part(name+'.chairs');
  chairs(f,finishes);
  b.part(name+'.sanctuary');
  for(let j=0;j<3;j++){
    const start=5.72+j*.38;
    f.box('bandStone',stone,(start+23)/2,.31+.14*j,0,23-start,.14,7.23);
    // Horizontal nosings and vertical joints in the risers. The diamond
    // tile pattern belongs only to the flat upper surfaces.
    if(finishes)for(let k=-4;k<=4;k++){
      const h=.31+.14*j;
      f.box('riser',k%2?0xb8aa9a:0xc7b9ab,start-.008,h,k*.803,.019,.137,.799);
      f.box('riser',0xd4c7b8,start-.009,h+.057,k*.803,.078,.028,.8);
    }
  }
  f.box('bandStone',stone,9.1,1.68,0,1.31,.18,3.17);
  for(const z of [-.98,.98])f.box('bandStone',stone,9.1,1.126,z,.96,.938,.43);
  if(finishes){
    // Rounded-over lip and stepped feet inferred from the white mensa in H09.
    // Keep the same two supports and clear space underneath.
    for(const z of [-.98,.98]){
      for(const [y,w,d,h] of [[.699,1.079,.552,.081],[.757,1.02,.49,.038],
        [1.511,1.033,.479,.038],[1.56,1.104,.527,.064]])
        f.box('carvedStone',stone,9.1,y,z,w,h,d);
    }
    f.box('carvedStone',stone,9.1,1.78,0,1.376,.032,3.212);
    f.box('carvedStone',stone,9.1,1.611,0,1.349,.035,3.199);
  }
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
  // The finish variant keeps the Blender cross and flared terminals.
  const attendants=finishes&&drapery;
  if(attendants){
    if(calvaryBody)calvaryBody(elevation(b,wall(4.43,0,pi/2)),8.627,calvaryPaint);
    const frame=elevation(b,wall(4.31,0,pi/2));
    drapery(frame,-1.78,8.627,0,1.465,calvaryPaint.blue,1,false,3.1,calvaryPaint.veil);
    drapery(frame,1.78,8.627,0,1.465,calvaryPaint.madder,1,false,-.77,0x55371d);
  }
  const firstCross=regions.findIndex(([,key])=>key==='cross');
  let region=0;
  for(let i=0;i<indices.length;i+=3){
    const a=group[indices[i]],c=group[indices[i+1]],d=group[indices[i+2]];
    if(finishes){
      if(i>=regions[region][0])region++;
      if(attendants&&region<firstCross)continue;
      const name=regions[region][1];
      if(attendants&&calvaryBody&&name!=='cross'&&name!=='terminal')continue;
      b.quad(name==='cross'?'varnishedWood':name==='terminal'?'burnishedSheet':'polychrome',calvaryPaint[name],a,c,d,d);
    }else b.quad('carvedStone',stone,a,c,d,d);
  }
  b.part(name+'.gallery.west');
  greatOrgan(b);
  rearFurnishings(b);
  b.part(name+'.pulpit');
  pulpit(b,f);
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
    for(const s of [-1,1]){
      front.strip('boards',wood,[s*.84,7.99],[0,side?8.48:9.03],-.034,.133);
      front.box('boards',wood,s*.78,7.36,-.021,.093,1.42,.155);
    }
    if(side)for(let i=-4;i<=4;i++){
      const u=i*.113,h=.68+.061*(4-i*side);
      front.box('metal',stone,u,6.69+h/2,.021,.084,h,.144);
    }
    if(side===0){
      for(let i=-4;i<=4;i++){
        const x=7.54+i*.1;
        turn(b,x,-3.02,[[6.67,.018],[6.88,.047,stone,'metal'],[8.37-.094*Math.abs(i),.047,stone,'metal']],8);
      }
      front.arch('boards',wood,0,6.63,-.13,1.12,2.04,.54,.09,wood,false);
    }
  }
  southEntrance(b,southDoorOpen);
  b.part(name+'.lamps');
  {
    const x=-4.26;
    f.box('metal',0x47413b,x,11.23,0,.027,9.29,.027);
    for(const [y,r,count] of [[6.61,.673,16],[7.57,.314,6]]){
      turn(b,x,0,[[y,r],[y+.149,r,wood,'metal']],32);
      for(let i=0;i<count;i++){
        const a=2*pi*i/count;
        const lamp=elevation(b,wall(x,0,a));
        if(i%(count===6?2:4)===0)lamp.strip('metal',wood,[0,y+1.92],[r,y+.073],0,.025);
        lamp.box('metal',wood,r,y+.09,0,.044,.18,.044);
        turn(b,x+r*Math.cos(a),r*Math.sin(a),[[y-.167,0],[y-.123,.041,stone],[y-.081,.033,stone],[y,.016,wood]],8);
      }
    }
  }
  b.part(name+'.font');
  turn(b,3.08,4.21,[[.24,.51],[.35,.49,wood,'boards'],[.48,.23,wood,'boards'],
    [.63,.18,wood,'boards'],[.8,.225,wood,'boards'],[.98,.16,wood,'boards'],
    [1.1,.44,wood,'boards'],[1.28,.55,wood,'boards'],[1.44,.55,wood,'boards'],
    [1.5,.58,wood,'boards'],[1.57,.48,wood,'boards'],[1.76,.13,wood,'boards'],[1.8,.018,wood,'boards']],24);
}
