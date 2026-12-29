// Summer terrace module, in the local frame of a 10 cm high deck.
import {elevation,wall} from './stonework.js';
const tau=2*Math.PI,iron=0x353434;

export function canopy(f,x,tint){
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

export function seats(b,frame,x){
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
