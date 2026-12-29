// Draped stone figures and relief details, first studied at the Košice Immaculata.
import {wall,elevation} from './stonework.js';

const stone=0xa49b87,light=0xc8bfa9,dark=0x716c5f;
const tau=2*Math.PI;
export function figure(b,x,y,z,angle,size,halo=false){
  const local=wall(x,z,angle);
  const f=elevation(b,(u,h,v)=>local(size*u,y+h*size,size*v));
  // Offset the centres of successive sections. Folds twist from the
  // trailing hem up to the gathered cloth and over one shoulder.
  function carve(rows,fold,c){
    const point=([h,r,u,v,d],i)=>{
      const a=tau*i/24,t=r*(1+fold*Math.sin(8*a+5*h)+fold*.5*Math.cos(5*a-4*h));
      return [u+t*Math.cos(a),h,v+d*t*Math.sin(a)];
    };
    for(let j=1;j<rows.length;j++)for(let k=0;k<24;k++){
      const lo=i=>point(rows[j-1],i),hi=i=>point(rows[j],i);
      f.quad('bandStone',c,lo(k),hi(k),hi(k+1),lo(k+1),[.57,.93,1,.63]);
    }
  }
  carve([[0,.216,0,0,.84],[.045,.213,0,0,.85],[.14,.178,-.034,.013,.84],
    [.33,.156,-.023,.022,.77],[.49,.13,.016,.012,.74],[.63,.099,.018,0,.88],
    [.74,.143,.012,0,.83],[.813,.159,0,-.014,.71],[.858,.066,-.012,0,.96],
    [.912,.054,-.026,.014,1]],.143,stone);
  carve([[.851,.031,-.029,.055,1],[.89,.064,-.03,.057,1.13],[.95,.073,-.04,.036,1.19],
    [.989,.057,-.041,.023,1.2],[1,.003,-.042,.012,1]],.035,light);
  carve([[.739,.14,.017,-.069,.64],[.87,.095,-.016,-.041,.74],[.961,.087,-.037,-.006,.72],
    [1.006,.05,-.043,.012,.85],[1.019,.006,-.039,.013,1]],.132,dark);
  // Facial planes below the cowl, and a separate overlap of the mantle.
  const side=halo?1:Math.sin(angle*3+.54)>0?1:-1;
  for(const s of [-1,1]){
    const u=-.037+s*.024;
    relief(f,u,.941,.112,.011,stone,1.66);
    relief(f,u,.931,.115,.006,dark,1.58);
    relief(f,u,.918,.109,.014,light,1.28);
    relief(f,-.04+s*.063,.932,.046,.014,stone,.65);
  }
  relief(f,-.037,.918,.123,.016,light,.54);
  relief(f,-.035,.893,.112,.005,stone,2.96);
  const fold=(t,v)=>[side*(-.14+.28*t+.031*Math.sin(3*t)),
    .782-.241*t-.1*v-.077*Math.sin(t*3),.085+.059*Math.sin(Math.PI*t)+.019*Math.cos(v*6)];
  for(let j=0;j<12;j++)for(let k=0;k<4;k++)
    f.quad('bandStone',k===3?light:stone,fold(j/12,k/4),fold((j+1)/12,k/4),
      fold((j+1)/12,(k+1)/4),fold(j/12,(k+1)/4),[.65,.68,1,.99]);
  for(const s of [-1,1]){
    carve([[.59,.034,.144*s,.077,1],[.637,.072,.15*s,.046,.96],[.73,.062,.131*s,0,1],
      [.797,.055,.13*s,-.015,1],[.824,.014,.109*s,-.01,1]],.11,stone);
    const lowered=!halo&&s===side&&Math.cos(angle*5)<.42;
    const hand=lowered?[.128*s,.471,.102]:[s*(halo?-.047:.027),.765,.165];
    if(lowered)carve([[.465,.017,.13*s,.1,1],[.501,.032,.151*s,.094,1],
      [.599,.061,.16*s,.07,1],[.644,.042,.135*s,.052,1]],.069,stone);
    else carve([[.618,.049,.148*s,.097,1],[.674,.05,.114*s,.134,1],
      [.727,.031,.067*s,.147,1],[hand[1],.018,hand[0],hand[2],1]],.054,light);
    relief(f,...hand,.03,light,.72);
    for(let k=0;k<4;k++)relief(f,hand[0]+(k-1.5)*.009,hand[1]+(lowered?-.023:.018),hand[2]+.012,.015,light,.32);
  }
  if(halo){
    f.ring('metal',0xa3824d,-.04,.964,-.053,.164,.009,36);
    for(let k=0;k<12;k++){
      const u=-.04+.165*Math.cos(k*tau/12),h=.962+.165*Math.sin(k*tau/12);
      for(let j=0;j<3;j++){
        const v=s=>[u+s*.021*Math.cos(j*tau/6),h+s*.021*Math.sin(j*tau/6)];
        f.strip('metal',0xb39549,v(-1),v(1),-.044,.008);
      }
    }
  }
}

// Lobed cloud forms and winged reliefs on the taper. Local positive
// depth faces outward from the stone. Keep the backs inside the shaft.
export function relief(f,u,h,v,r,c,stretch=1){
  const point=(j,k)=>{
    const a=tau*k/9,t=(j/5-.5)*Math.PI;
    return [u+r*stretch*Math.cos(a)*Math.cos(t),h+r*Math.sin(t),v+r*.72*Math.sin(a)*Math.cos(t)];
  };
  for(let j=0;j<5;j++)for(let k=0;k<9;k++)
    f.quad('bandStone',c,point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1),[.57,.9,1,.68]);
}
export function curl(f,material,c,x,y,z,r,width,s){
  const p=t=>[x+s*r*(1-t*.81)*Math.cos(t*8),y+r*(1-t*.81)*Math.sin(t*8)];
  for(let i=0;i<19;i++)f.strip(material,c,p(i/19),p((i+1)/19),z,width);
}
