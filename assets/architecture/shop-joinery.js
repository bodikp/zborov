// Whole shopfronts in local metres. Unlike a sign above an individual
// opening, the cornice and base run across the wall between windows.
import {inscription} from './shop-stock.js';

export function ribbonFront(f,a){
  const w=a.width,x=w/2,t=a.ground-1.07;
  const metal=0xd7d4cb,ink=0xb7221b;
  f.box('metal',metal,x,t+.284,.081,w-.14,.73,.232);
  for(let i=0;i<3;i++){
    const u=(i+.5)*w/3;
    f.box('boards',ink,u,t+.278,.205,w/3-.162,.53,.06);
    inscription(f,['POISTENIE','INFO','SLUŽBY'][i],u,t+.271,.245,w/3-.52,.207,0xfff9ed);
    f.pane('boards',ink,u,1.175,-.028,w/3-.789,.18);
    for(const s of [-1,1]){
      const v=u+s*(w/6-.119);
      f.box('metal',metal,v,t/2,.066,.222,t,.212);
      f.pane('metal',0x827d77,v,t/2,.174,.018,t);
    }
  }
  f.box('metal',0x716963,x,t+.687,.147,w-.073,.064,.363);
  f.box('metal',metal,x,t-.036,.11,w-.133,.086,.293);
}

export function coffeeHouse(f,a){
  const w=a.width,h=a.ground-1.07,c=a.joinery,brass=0xbe995f;
  f.box('joinery',c,w/2,h+.25,.186,w-.12,.623,.406);
  for(const dy of [-.013,.52])f.box('metal',brass,w/2,h+dy,.403,w-.139,.026,.039);
  for(const dy of [-.093,.601])f.box('joinery',0x422c26,w/2,h+dy,.233,w-.071,.092,.531);
  for(let i=0;i<=4;i++){
    const u=w*i/4+(i===0?.232:i===4?-.232:0);
    f.box('joinery',c,u,h/2,.186,.406,h,.433);
    for(const s of [-1,1])f.box('joinery',0x472b20,u+s*.148,h/2,.406,.042,h,.059);
    for(const y of [.153,h-.17])f.box('joinery',c,u,y,.228,.534,.292,.479);
    for(const y of [.339,h-.38])f.box('metal',brass,u,y,.277,.489,.042,.423);
    f.pane('boards',0x52321e,u,h*.5,.408,.178,h-.99);
  }
  for(const [u,label] of [[.175,'KÁVA'],[.5,'KAVIAREŇ'],[.825,'ČAJ']]){
    inscription(f,label,w*u,h+.231,.412,w*.245,u===.5?.274:.181,0xf5d797);
    for(const s of [-1,1])f.ring('metal',brass,w*u+s*w*.102,h+.246,.415,.067,.017);
  }
}

// Swept timber hood above the display, with a central brass medallion.
export function sweptFront(f,a,x,w,h,door){
  const c=a.joinery;
  if(door){
    f.box('joinery',c,x,h+.07,.146,w+.34,.144,.346);
    return;
  }
  for(const s of [-1,1]){
    f.box('joinery',c,x+s*(w/2+.132),h*.5,.203,.266,h,.427);
    f.box('joinery',0x532d22,x+s*(w/2+.14),.269,.224,.347,.427,.462);
    f.box('joinery',c,x+s*w*.157,h*.49,.053,.138,h*.978,.194);
    for(const u of [.128,.205])f.box('joinery',0xb57654,x+s*(w/2+u),h*.5,.422,.028,h,.039);
    for(let k=0;k<24;k++){
      const p=(i,y,z)=>{
        const t=i/24;
        return [x+s*(w/2+.283)*t,h+.556*(1-t)**2+y,z];
      };
      f.quad('joinery',c,p(k,-.631,.38),p(k+1,-.631,.38),p(k+1,0,.38),p(k,0,.38));
      f.quad('standing',0x53342e,p(k,0,.57),p(k+1,0,.57),p(k+1,.122,0),p(k,.122,0));
      for(const y of [0,-.143,-.564]){
        f.quad('joinery',0x532a1d,p(k,y,.558),p(k+1,y,.558),p(k+1,y-.061,.558),p(k,y-.061,.558));
        f.quad('joinery',0xac634b,p(k,y,.558),p(k+1,y,.558),p(k+1,y+.016,.365),p(k,y+.016,.365));
      }
    }
  }
  f.ring('metal',0xa27e56,x,h+.155,.582,.221,.049,24);
  inscription(f,'MÓDA',x,h+.13,.592,.389,.096,0xf5d4aa);
  f.box('joinery',c,x,.272,.208,w,.416,.316);
}
