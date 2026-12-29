// Walking-scale interpretation. Preserve the photographed opening centres
// and leave tenant identities, notices and changing stock unspecified.
import {wall,elevation} from '../architecture/stonework.js';
import {distantFront} from './hlavna.js';

const iron=0x49463f;
export function streetDetails(b,a){
  const point=wall(a.x,a.z,a.angle),f=elevation(b,point);
  const {width:w,eave:h}=a;
  // Tie the existing standing seams to the wall. Cast shoes, straps and
  // sockets sit proud of the stone plinth and continue to the eaves.
  for(const x of a.passage?[.07]:[.07,w-.07]){
    f.box('metal',iron,x,.49,.33,.123,.98,.124);
    for(const y of [.13,.92,1.02])f.box('metal',0x615e53,x,y,.33,.145,.054,.142);
    for(let y=1.68;y<h-.45;y+=2.16){
      f.box('metal',iron,x,y,.161,.042,.042,.314);
      f.box('metal',0x786e5e,x,y,.331,.114,.045,.109);
    }
    f.box('standing',0x6f6254,x,h-.19,.326,.136,.37,.132);
  }
  if(a.passage)sideStreet(b,a,point,f);
}

function sideStreet(b,a,point,f){
  const {from,to,span,rise,spring}=a.passage,d=a.depth;
  const centre=z=>from+(from-to)*z/d;
  // Continue the existing Sedria passage piers into the elliptical vault.
  for(let j=0;j<5;j++){
    const z=-1.38-2.7*j;
    const arc=(k,v)=>[centre(v)+(span/2-.134)*Math.cos(k*Math.PI/24),
      spring+(rise-.134)*Math.sin(k*Math.PI/24),v];
    for(let k=0;k<24;k++){
      const [x,y]=arc(k,z),[u,t]=arc(k+1,z);
      f.strip('bandStone',k%3?0xbba582:0xc6b28e,[x,y],[u,t],z+.139,.155);
      f.quad('bandStone',0x9d8c77,arc(k,z-.138),arc(k+1,z-.138),arc(k+1,z+.138),arc(k,z+.138));
    }
  }
  // Beyond the walk boundary the cross street is scenic context only.
  // Set it back from both returns so the arch still opens onto daylight.
  const end=-d-47;
  distantFront(b,(u,y,v)=>point(centre(end)+u-20,y,end+v),40,12,17);
  for(let z=-d-36;z>end;z-=2){
    const next=Math.max(z-2,end);
    const p=(v,s)=>[centre(v)+s,.052,v];
    f.quad('graniteSetts',0x887d74,p(z,-12),p(z,12),p(next,12),p(next,-12));
  }
}

// A dark interior, suspended prints or shallow shelves and a separate
// transparent outer pane. One glazing batch covers the whole east row.
export function displayWindow(f,x,w,y,spring,seed){
  const low=y+.52,high=spring-.37,h=high-low,width=w-.15;
  const style=(seed+Math.round(w*10))%4;
  f.pane('glass',[0x475455,0x394447,0x585144,0x324046][style],x,low+h/2,.182,width,h,
    [.43,.53,1.36,1.08]);
  if(style%2){
    const mid=low+h*.48;
    for(const s of [-1,1])f.box('metal',0xb2a18c,x+s*.22*w,(mid+high)/2,.212,.009,high-mid,.012);
    f.box('joinery',iron,x,mid,.216,w*.52,.68,.035);
    f.pane('boards',0xe0ceab,x,mid,.236,w*.49,.641);
    f.pane('render',style===1?0xa25c42:0x486360,x,mid+.04,.238,w*.4,.458,[.55,.67,1.1,1.3]);
    for(let i=0;i<3;i++)f.pane('metal',iron,x,mid-.22-i*.025,.239,w*(.27-.045*i),.011);
  }else{
    for(const s of [-1,1])f.box('metal',0x99816a,x+s*width*.44,low+h/2,.204,.02,h,.027);
    for(let i=0;i<2;i++){
      const v=low+.079+i*.391;
      f.box('boards',0x886945,x,v,.214,width,.04,.06);
      for(let j=-2;j<=2;j++){
        if((j+seed+3*i)%5===0)continue;
        const u=x+j*width*.164,t=.14+.046*((seed+j+4+i)%3);
        f.box('boards',[0x7f4436,0xc0a579,0x4d635a,0x786143][(j+i+seed+4)%4],u,v+.02+t/2,.211,width*.121,t,.045);
        f.pane('skim',0xd6c4a2,u,v+.08,.235,width*.077,.049);
      }
    }
  }
  const drop=.11+.09*style;
  f.pane('boards',0xab9a79,x,high-drop/2,.245,width,drop);
  for(let i=0;i<drop;i+=.052)f.box('joinery',0x806f58,x,high-i,.25,width,.013,.02);
  f.pane('glazing',0x98adb0,x,(spring+y)/2,.266,width,spring-y-.15);
  for(const s of [-1,1])f.box('joinery',iron,x+s*(w/2-.045),(y+spring)/2,.248,.086,spring-y,.079);
  f.box('joinery',iron,x,y+.492,.256,w,.056,.068);
}
