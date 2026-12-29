import {turn} from './stonework.js';

// A shallow stage visible through the window. The stock is illustrative,
// not a claim about which tenant occupied a particular unit in 2026.
export const displayDepth=1.58;
const wood=0x876041,brass=0xc2a369;
const covers=[0xa2523c,0xb79966,0x3a6260,0x5c4a45,0xe0d2ac,0x6b7b8a];

export function shopDisplay(batch,f,x,width,height,door,seed){
  const {pane,box}=f,w=width,top=height*.75,low=height*.14;
  const back=.015-displayDepth;
  const style=seed%4;
  const stain=[0x513a35,0x475750,0x7b5a4b,0x46525d][style];
  // Inside corners, skirting, transom and the seam below the counter.
  pane('boards',stain,x,height/2,back,w+.12,height,[.24,.31,.69,.51]);
  box('boards',0x52463d,x,.036,back/2,w+.12,.07,-back);
  box('boards',0x64533f,x,height-.055,back/2,w+.12,.11,-back);
  box('joinery',stain,x,top+.04,-.62,w,.073,1.03);
  for(const s of [-1,1]){
    const u=x+s*w*.34;
    box('metal',brass,u,height-.21,-.68,.023,.34,.023);
    box('ceramic',0xf6d699,u,height-.394,-.68,.23,.11,.22);
    box('joinery',0x352e25,x+s*w*.49,height/2,-.71,.08,height,1.56);
  }
  if(door){
    // Return glass in a second pair of leaves beyond the entry mat.
    box('boards',0x373236,x,.086,-.54,w*.82,.028,.75);
    for(const s of [-1,1]){
      pane('glass',0x566361,x+s*w*.208,1.3,back+.051,w*.39,2.35,[.34,.41,.76,.5]);
      box('joinery',wood,x+s*w*.404,1.3,back+.076,.068,2.49,.105);
      box('metal',brass,x+s*.109,1.19,back+.14,.024,.43,.045);
    }
    box('joinery',wood,x,1.3,back+.074,.067,2.49,.105);
    return;
  }
  const counter=low+.13+(seed%3)*.081;
  box('boards',stain,x,counter/2,-.67,w*.96,counter,.85);
  box('boards',0xc1a07c,x,counter-.028,-.67,w*.98,.056,.91);
  box('metal',brass,x,counter-.092,-.241,w*.96,.013,.021);
  const blind=.12+.09*(seed%5);
  pane('boards',0xb3a38a,x,top-blind/2,-.184,w*.94,blind,[.6,.65,.41,.42]);
  box('metal',0x4c4943,x,top-blind,-.184,w*.94,.031,.036);
  if(style===0||style===2){
    // Books toward the rear, with larger jackets facing the street.
    for(let k=0;k<3;k++){
      const y=counter+.22+k*.42;
      box('boards',wood,x,y-.026,-1.306,w*.955,.052,.41);
      for(let j=0;j<17;j++){
        const t=(seed+k*11+j*7)%23;
        if(t===5||t===12)continue;
        const h=.18+.008*t,u=x+(j-8)*w*.052;
        box('boards',covers[t%6],u,y+h/2,-1.29,w*.049,h,.26+.016*(t%4));
      }
    }
    for(let j=-1;j<=1;j++){
      const u=x+w*.246*j,y=counter+.204,d=-.451+.053*j;
      box('boards',covers[(seed+3+j)%6],u,y,d,w*.141,.408,.066);
      pane('ceramic',0xe4d8b9,u,y+.086,d+.035,w*.112,.103);
      pane('boards',stain,u,y+.084,d+.037,w*.087,.021);
    }
  }else if(style===3){
    // Staggered ceramic vessels. The narrower neck and the lip catch
    // different light as the pedestrian passes the window.
    const row=(y,d,n,scale)=>{
      for(let j=0;j<n;j++){
        const index=(j*3+seed+n)%7;
        const [cx,cy,cz]=f.point(x+w*.83*((j+.5)/n-.5),y,d+.043*(j%2));
        const radius=Math.min(.142,w*.35/n)*scale,high=(.26+index*.056)*scale;
        const c=[0xe2cfad,0xa85e43,0x497e81,0xcc9948,0x59756e,0xfbdfcb,0xc67248][index];
        const neck=index%2?.37:.67;
        turn(batch,cx,cz,[[0,.67],[.18,1],[.61,.93],[.78,neck],[.96,neck],[1,neck+.07],[1,neck-.09]]
          .map(([v,r])=>[cy+high*v,r*radius,c,'ceramic']),10);
      }
    };
    row(counter,-.519,5,1);
    for(let j=0;j<2;j++){
      const y=counter+.33+.62*j;
      box('boards',wood,x,y-.026,-1.27,w*.91,.052,.443);
      row(y,-1.274,7+j,.81);
    }
  }else{
    // Suspended prints with a separate mat, backing board and narrow edge.
    for(const s of [-1,1]){
      const u=x+s*w*.218,y=counter+.77+.09*s,d=s===1?-.91:-.645;
      for(const sign of [-1,1])
        box('metal',brass,u+sign*w*.119,(top+y)/2,d,.01,top-y,.011);
      box('joinery',wood,u,y,d,w*.317,.743,.055);
      pane('boards',0xe7dbc3,u,y,d+.03,w*.294,.681);
      pane('boards',covers[(seed+s+2)%6],u,y+.027,d+.033,w*.237,.492,[.44,.74,1,.75]);
      for(let j=0;j<8;j++){
        const x0=j/8-.5,x1=x0+.125;
        const p=(t,v)=>[u+t*w*.237,y+v,d+.034];
        const ridge=t=>-.044+.065*Math.sin(t*9+seed+s)+.04*Math.cos(t*16+s);
        f.quad('boards',0x384d50,p(x0,-.219),p(x1,-.219),p(x1,ridge(x1)),p(x0,ridge(x0)));
      }
      pane('metal',0x866a47,u,y-.274,d+.035,w*.106,.018);
    }
  }
}
