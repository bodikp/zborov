// Temporary furnishings south of St Nicholas, PO-WM-62103685. The photo
// constrains the railing, awnings and planting. Seating layout is inferred.
import {elevation,wall,turn} from '../architecture/stonework.js';

const tau=2*Math.PI,iron=0x353434,timber=0x93552e;
function canopy(f,x,tint){
  const hub=2.881;
  f.box('metal',iron,x,1.46,0,.059,2.83,.059);
  f.box('metal',0x4c4334,x,hub,0,.088,.146,.088);
  for(let i=0;i<8;i++){
    const at=(u,r,y)=>{
      const a=tau*i/8;
      return [x+r*(Math.cos(a)-u*.4142*Math.sin(a)),y,r*(Math.sin(a)+u*.4142*Math.cos(a))];
    };
    const cloth=(u,t,h=0)=>{
      const sag=(1-u*u)*t*.042+Math.sin(t*Math.PI)*.048;
      return at(u,t*1.634,hub-.492*t-sag+h);
    };
    for(let j=0;j<12;j++){
      const u=j/6-1,v=(j+1)/6-1;
      for(let k=0;k<5;k++){
        const r=k/5,t=(k+1)/5;
        f.quad('render',tint,cloth(u,t),cloth(v,t),cloth(v,r),cloth(u,r),.93);
      }
      const hem=q=>cloth(q,1,-.103-.046*Math.sin((q+1)*Math.PI*2)**2);
      f.quad('render',tint,hem(u),hem(v),cloth(v,1),cloth(u,1),.82);
    }
    f.quad('metal',iron,cloth(-1,1),cloth(-1,1,-.024),cloth(-1,0,-.024),cloth(-1,0));
    f.quad('metal',iron,at(0,0,2.09),at(0,0,2.133),cloth(-1,.57,-.018),cloth(-1,.57,-.046));
  }
}

function seats(b,frame,x){
  const f=elevation(b,frame);
  for(let i=-3;i<=3;i++)f.box('boards',i%2?0x865531:0x734429,x,.846,i*.113,1.297,.058,.108);
  for(const s of [-1,1]){
    f.box('metal',iron,x+s*.436,.46,0,.07,.746,.07);
    f.box('metal',iron,x+s*.436,.125,0,.11,.061,.703);
    for(const j of [-1,1]){
      const axis=wall(x+.388*j,.8*s,(s>0?Math.PI:0)+.182*Math.sin(16*x+j));
      const chair=elevation(b,(...p)=>frame(...axis(...p)));
      for(const q of [-1,1]){
        for(const k of [-1,1])chair.box('metal',iron,q*.224,.327,k*.207,.029,.47,.031);
        chair.box('metal',iron,q*.224,.747,-.207,.028,.466,.028);
        chair.box('metal',iron,q*.224,.713,0,.044,.036,.452);
        chair.box('metal',iron,q*.224,.613,.207,.03,.197,.03);
      }
      for(let k=-2;k<=2;k++){
        chair.box('boards',0x47342c,0,.55,.083*k,.45,.044,.078);
        chair.box('boards',0x49382d,0,.827+.061*k,-.215,.456,.055,.033);
      }
    }
  }
}

// Tiered floral display on a narrow pole. Trailing stems break up the
// silhouettes and leave the metal support visible between the baskets.
function baskets(b,x,z){
  let state=819;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  turn(b,x,z,[[0,.46],[.17,.46,iron,'metal'],[.35,.12,iron,'metal'],[3.91,.086,iron,'metal']],12);
  for(let j=0;j<5;j++){
    const y=.54+.817*j,r=.558-j*.048;
    turn(b,x,z,[[y-.28,.128],[y-.142,r*.73,iron,'metal'],[y,r,iron,'metal'],[y,.009,0x47311f,'bank']],16);
    for(let k=0;k<202;k++){
      const a=rand()*tau,d=r*(.29+.97*Math.sqrt(rand())),h=y+.26+.19*rand()-.43*(d/r)**3;
      const p=(u,v,w)=>[x+(d+w)*Math.cos(a)-u*Math.sin(a),h+v,z+(d+w)*Math.sin(a)+u*Math.cos(a)];
      const leaf=rand()<.6?0x40511f:0x5d762f;
      b.quad('leaf',leaf,p(0,-.12,-.13),p(-.088,-.078,.012),p(0,.037,.108),p(.056,0,0),.57);
      if(rand()<.46){
        const c=[0xf2dcdc,0x8d3766,0xe283a7,0xbd2365,0xe8dbed][(j+Math.floor(rand()*2))%5];
        for(let n=0;n<5;n++){
          const t=tau*n/5;
          const petal=(s,r)=>p(r*Math.sin(t+s),r*Math.cos(t+s),.084+r*.39);
          b.quad('render',c,petal(0,.002),petal(-.68,.036),petal(0,.055),petal(.68,.036),.77);
        }
      }
    }
  }
}

export function terrace(b){
  const frame=wall(-4.4,40.85,.935),f=elevation(b,frame);
  f.box('boards',0x43302b,0,.039,0,11.36,.074,3.72);
  for(let i=0;i<80;i++)
    f.box('boards',i%3?0x765338:0x785a42,(i-39.5)*.142,.084,0,.138,.031,3.69);
  for(const s of [-1,1]){
    const z=s*1.802;
    for(let j=0;j<=8;j++){
      const x=(j-4)*1.4;
      f.box('boards',timber,x,.589,z,.108,.984,.105);
      if(j===8||s<0&&j===4)continue;
      f.box('boards',0x754a30,x+.7,1.064,z,1.403,.074,.145);
      f.box('boards',0x503623,x+.7,.235,z,1.355,.185,.052);
      f.strip('boards',0xb76d33,[x,.18],[x+1.4,1.043],z+.046,.137);
      f.strip('boards',0x8f4f2f,[x,1.043],[x+1.4,.18],z-.046,.119);
      for(const u of [.071,1.329])f.ring('metal',iron,x+u,.996,z+.061,.017,.019,10);
    }
  }
  for(const [i,x] of [-3.72,0,3.72].entries()){
    seats(b,frame,x);
    canopy(f,x,i===1?0xe6dcc1:0xfff4d6);
  }
  baskets(b,9.2,19.7);
}
