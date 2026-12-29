// Temporary furnishings south of St Nicholas, PO-WM-62103685. The photo
// constrains the railing, awnings and planting. Seating layout is inferred.
import {elevation,wall,turn} from '../architecture/stonework.js';
import {seats,canopy} from '../architecture/cafe.js';

const tau=2*Math.PI,iron=0x353434,timber=0x93552e;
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
