// Hlavná, Košice. South portico datum in the square frame. See the landmark
// evidence for the photographic constraints and the estimated roof section.
import {elevation,wall,turn,hip} from './stonework.js';

export const theatreId='landmark.sk.kosice.ke-theatre';
const axis=wall(-12.3,-149,-.322);
const pt=(x,y,z)=>axis(x,y+.66,z);
const cream=0xeee6d2,stone=0xccc1aa,light=0xf7efde,bronze=0x404444,
  iron=0x353639,glass=0x39434a,oak=0x513c34;

function lightBay(f,x,y,w,h,rise,closed=false){
  const spring=y+h-rise;
  f.arch(closed?'skim':'glass',closed?stone:glass,x,y,.076,w,h,rise,.19,light,false);
  if(!closed){
    for(const k of [-1,0,1]){
      const v=spring+rise*Math.sqrt(1-k*k*.25);
      f.box('joinery',oak,x+k*w*.25,(y+v)/2,.125,.066,v-y,.093);
    }
    for(const v of [spring,(spring+y)/2])f.box('joinery',oak,x,v,.14,w,.075,.075);
  }
  f.box('bandStone',light,x,y-.1,.16,w+.62,.2,.36);
  f.box('skim',light,x,y+h,.165,.36,.46,.26);
}

function rail(f,x,y,d,w){
  for(const h of [0,.88])f.box('bandStone',light,x,y+h,d,w,.15,.32);
  const n=Math.ceil(w/.31);
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5);
    f.box('skim',cream,u,y+.44,d,.12,.8,.15);
    f.box('skim',light,u,y+.32,d,.2,.29,.21);
  }
}

function pediment(f,y,d,r,rise){
  for(const s of [-1,1]){
    const a=[s*r,y,d],p=[0,y+rise,d];
    f.quad('skim',cream,[0,y,d],a,p,p);
    for(const dy of [0,.32])f.strip('bandStone',light,[s*r,y+dy],[0,y+rise+dy],d+.13,.23);
    for(let i=1;i<18;i++){
      const t=i/18;
      f.box('skim',light,s*r*t,y+rise*(1-t)-.17,d+.08,.16,.18,.29);
    }
  }
  f.box('bandStone',light,0,y,d,2*r+.5,.31,.64);
  f.ring('skim',stone,0,y+rise*.41,d+.18,.72,.17,24);
  f.ring('skim',light,0,y+rise*.41,d+.22,.51,.09,20);
}

export function buildKosiceNationalTheatre(b){
  const f=elevation(b,pt),part=name=>b.part(theatreId+'.exterior.'+name);
  function lathe(x,z,profile,n=16){
    const [u,v,w]=pt(x,0,z);
    turn(b,u,w,profile.map(([h,r,c,m])=>[h+v,r,c,m]),n);
  }
  part('auditorium');
  f.box('render',cream,0,8.5,-24,30,19,48);
  hip(f,'standing',bronze,0,-24,31,49,18,5,9);
  for(const sign of [-1,1]){
    const flank=elevation(b,(u,y,v)=>pt(sign*(15+v),y,-24-sign*u));
    part(sign>0?'east':'west');
    for(const y of [.42,6.2,6.65,9.1,15.9,17.42,17.91])
      flank.box('bandStone',stone,0,y,.085,48,.25,.45);
    for(let i=-5;i<=5;i++){
      const x=i*4.26;
      lightBay(flank,x,.5,2.08,4.62,1.02);
      lightBay(flank,x,9.54,2.06,4.55,1.08);
      flank.box('skim',light,x-1.82,11.37,.2,.42,9.62,.56);
      for(const y of [6.98,15.54,15.86])flank.box('skim',light,x-1.82,y,.24,.86,.23,.71);
      flank.ring('skim',stone,x,14.92,.17,.32,.12);
      if(Math.abs(i)<=1)rail(flank,x,9.62,.59,3.82);
    }
    for(let k=1;k<14;k++)flank.pane('render',0xb1a895,0,k*.438,.026,48,.022);
    // Shallow side pavilion with its own entrance and roof.
    flank.box('render',cream,0,3.06,.57,12,6.34,1.18);
    hip(flank,'standing',bronze,0,.6,12.56,2.36,6.18,1.1,9);
    const porch=elevation(b,(u,y,v)=>flank.point(u,y,v+1.18));
    for(let j=-1;j<=1;j++)lightBay(porch,j*3.61,.08,2.4,4.8,1.23);
  }

  part('south.loggia');
  for(let i=0;i<5;i++)f.box('bandStone',stone,0,i*.132-.07,2.1,28-i*.22,.14,5-i*.54);
  for(let j=-1;j<=1;j++){
    const x=j*6;
    lightBay(f,x,.5,3.36,4.65,1.56);
    lightBay(f,x,7.38,3.39,6.62,1.65);
    rail(f,x,7.08,2.73,5.21);
    // Barrel soffits between independent piers. Leave the air below open.
    for(const [y,r] of [[4.05,2.12],[12.85,2.48]]){
      const p=(i,z)=>[x+2.43*Math.cos(i*Math.PI/20),y+r*Math.sin(i*Math.PI/20),z];
      for(let i=0;i<20;i++){
        const a=p(i,2.72),c=p(i+1,2.72);
        f.quad('skim',stone,a,c,p(i+1,.23),p(i,.23));
        f.quad('render',cream,a,c,[c[0],y+r+.65,2.72],[a[0],y+r+.65,2.72]);
        f.strip('skim',light,a,c,2.79,.24);
      }
      f.box('skim',light,x,y+r+.12,2.83,.43,.66,.35);
    }
  }
  for(const x of [-9,-3,3,9]){
    f.box('bandStone',stone,x,2.23,1.61,1.38,3.82,2.37);
    for(let k=0;k<10;k++)f.box('skim',cream,x,.7+k*.366,2.76,1.47,.337,.32);
    for(const s of [-1,1])lathe(x+s*.42,2.59,[[6.96,.55],[7.6,.55,stone],[7.78,.43,light],
      [7.93,.36,stone],[14.77,.32,light],[15.02,.46,stone],[15.34,.58,light],[15.62,.59,cream]]);
  }
  for(const y of [6.34,6.88,15.78,16.31,17.8])f.box('bandStone',light,0,y,1.52,20.7,.36,3.53);
  for(let i=-22;i<=22;i++)f.box('skim',stone,i*.45,17.46,3.18,.22,.36,.47);
  pediment(f,17.85,3.08,9.93,4.22);
  // Rusticated portico, arch imposts and carved courses below the tympanum.
  for(const x of [-9,-3,3,9]){
    f.box('bandStone',stone,x,5.09,1.54,1.18,2.51,2.35);
    f.box('bandStone',light,x,4.02,1.62,1.76,.27,2.91);
    f.box('bandStone',light,x,6.04,1.6,1.71,.24,2.82);
    for(const y of [7.4,15.63])f.box('skim',light,x,y,2.55,2.15,.31,1.42);
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(1.6+i*1.7),h=19.42-i*.37;
      f.ring('skim',stone,x,h,3.24,.33-i*.042,.13,16);
      f.strip('skim',light,[x-s*.77,h+.37],[x+s*.8,h-.24],3.22,.12);
    }
    for(const v of [0,1,2])lathe(s*(9.59-v),2.7,[[18+v*.4,.22],[18.42+v*.4,.26,stone],
      [18.91+v*.4,.12,bronze],[19.22+v*.4,.21,bronze],[19.69+v*.4,.03,iron]]);
  }
  part('south.turrets');
  for(const s of [-1,1]){
    const x=s*12.24;
    lathe(x,-.63,[[-.5,2.86],[.5,2.86,stone],[.66,2.62,cream],[6.1,2.62,cream],
      [6.4,2.85,stone],[6.84,2.7,light],[16.8,2.7,cream],[17,2.93,stone],[17.38,2.34,light],
      [21.43,2.34,cream],[21.7,2.59,light],[21.9,2.65,bronze,'standing'],[23,2.16,bronze,'standing'],
      [23.75,1.05,bronze,'standing'],[24.1,.31,bronze,'standing'],[25.61,.04,iron,'metal']]);
    const face=elevation(b,(u,y,v)=>pt(x+u,y,1.99+v));
    lightBay(face,0,.43,2.06,4,1.05);
    lightBay(face,0,7.24,1.96,3.6,1);
    rail(face,0,7.02,.66,3.46);
    face.ring('bandStone',light,0,13.31,.18,.91,.24,24);
    face.ring('glass',glass,0,13.31,.15,.49,.77,24);
    lightBay(elevation(b,(u,y,v)=>pt(x+u,y,1.69+v)),0,17.86,1.59,2.88,.78);
  }

  part('north.stage');
  const rear=elevation(b,(u,y,v)=>pt(-u,y,-48-v));
  for(const s of [-1,1]){
    rear.box('render',cream,s*11,3.41,.88,8,7.92,2.15);
    hip(rear,'standing',bronze,s*11,.9,8.42,2.88,7.37,1.52,5);
    hip(rear,'standing',bronze,s*12,-2.38,6.49,5.63,18,3.1,3);
    for(const x of [8.25,10.32,13.36]){
      for(const y of [8.71,12.41])lightBay(rear,x*s,y,1.2,2.43,.63);
      const ground=elevation(b,(u,y,v)=>rear.point(u,y,v+1.99));
      for(const y of [1.13,4.19])lightBay(ground,x*s,y,1.06,1.57,.2);
    }
  }
  rear.box('render',cream,0,11.83,-1.24,13.87,24.73,5.21);
  const back=elevation(b,(u,y,v)=>rear.point(u,y,v+1.39));
  for(const x of [-3.5,0,3.5]){
    lightBay(back,x,8.36,1.72,4.27,.87,true);
    back.ring('glass',glass,x,14.69,.15,.39,.74,12);
    back.ring('skim',light,x,14.69,.21,.78,.2,12);
    for(const s of [-1,1])back.box('skim',light,x+s*1.48,12.19,.2,.34,8.53,.41);
  }
  for(const y of [7.62,16.74,17.22])back.box('bandStone',light,0,y,.24,14.55,.3,.69);
  pediment(back,17.3,.51,5.4,2.25);
  back.arch('glass',glass,0,19.93,.1,7.68,3.85,3.78,.21,light,false);
  for(let i=-6;i<=6;i++){
    const h=3.77*Math.sqrt(1-(i/7)**2);
    back.box('metal',bronze,i*.545,19.95+h/2,.19,.085,h,.16);
  }
  for(let j=1;j<7;j++)back.box('metal',bronze,0,19.93+j*.53,.2,7.6*Math.sqrt(1-(j/7)**2),.073,.18);
  pediment(back,24.14,.21,6.84,2.92);
  for(const s of [-1,1]){
    hip(back,'standing',bronze,s*5.61,-1.24,2.92,3.66,24.17,1.83,1.55);
  }
  back.box('glass',0x313335,0,3.68,.22,4.05,7.35,.29);
  for(let j=-2;j<=2;j++)back.box('metal',iron,j,.5+3.14,.44,.09,7.31,.18);
  for(let j=1;j<=6;j++)back.box('metal',iron,0,j*1.13,.43,4.14,.09,.2);

  // Buttresses, corner caps and fanlight reveals on the taller stage house.
  for(const s of [-1,1]){
    back.box('render',cream,s*5.57,20.48,.23,2.44,7.51,.57);
    for(let j=0;j<15;j++)back.box('skim',light,s*5.57,17.71+j*.433,.54,2.46,.39,.12);
    back.ring('bandStone',stone,s*5.57,20.79,.63,.39,.17,20);
    for(const y of [17.37,23.71,24.03])back.box('bandStone',light,s*5.57,y,.35,2.94,.19,.88);
    for(const h of [0,1,2,3,4,5])back.box('skim',light,5.57*s,1.08*h+.51,.2,2.41,1.034,.64);
    back.box('bandStone',stone,s*4.48,4.32,.55,3.92,.39,.88);
    back.box('bandStone',stone,s*2.24,5,.62,.31,10.35,.86);
  }
  part('lantern');
  const roof=[[17.9,8.47],[21.24,8.47],[22.04,8.96],[22.31,8.73],[25.41,7.8],[27.7,6.22],
    [29.01,3.94],[29.48,2.07],[30.35,1.83],[30.62,1.94],[31.41,.91],[31.57,.29],[34.53,.09]];
  lathe(0,-10,roof.map(([h,r])=>[h,r,bronze,'standing']),24);
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8;
    const rib=elevation(b,(u,y,v)=>pt(Math.cos(angle)*u-Math.sin(angle)*v,y,-10+Math.sin(angle)*u+Math.cos(angle)*v));
    for(let j=3;j<8;j++){
      const [h,r]=roof[j],[H,R]=roof[j+1];
      rib.strip('metal',iron,[r,h],[R,H],0,.23);
    }
    rib.box('metal',iron,8.7,22.54,0,.23,1.06,.25);
  }
}
