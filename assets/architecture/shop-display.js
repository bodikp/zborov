import {merchandise,tradeLettering} from './shop-stock.js';
import {coffeeHouse,ribbonFront,sweptFront} from './shop-joinery.js';
import {letters} from './metal-letters.js';
import {turn,elevation,wall} from './stonework.js';

// A shallow stage visible through the window. The stock is illustrative,
// not a claim about which tenant occupied a particular unit in 2026.
export const displayDepth=1.58;
const wood=0x876041,brass=0xc2a369;
const covers=[0xa2523c,0xb79966,0x3a6260,0x5c4a45,0xe0d2ac,0x6b7b8a];

export function shopDisplay(batch,f,x,width,height,door,seed,front,trade){
  const {pane,box}=f,w=width,top=height*.75,low=height*.14;
  const back=.015-displayDepth;
  const style=trade==='gallery'?1:seed%4;
  if(trade==='coffee')front='cafe';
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
    // A narrow display beside a glazed entrance.
    if((trade==='gold'||trade==='photo')&&w>1.95){
      const u=x-w*.235;
      box('boards',stain,u,.438,-.529,w*.424,.877,.738);
      box('boards',0xd7c5a4,u,.892,-.529,w*.428,.031,.752);
      merchandise(batch,f,u,w*.423,top,.91,trade,seed);
    }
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
  if(trade&&merchandise(batch,f,x,w,top,counter,trade,seed))return;
  if(front==='office'){
    // Freestanding information sheets behind the lower band of film.
    for(const sign of [-1,1]){
      const u=x+sign*w*.21;
      box('metal',0xa4a29b,u,counter+.41,-.532,.026,.82,.034);
      box('metal',0xd4d1c3,u,counter+.87,-.532,w*.37,.515,.028);
      pane('boards',0xe7e2ce,u,counter+.87,-.508,w*.344,.486);
      pane('render',0x749455,u,counter+1.03,-.502,w*.323,.119);
      for(let j=0;j<5;j++)pane('metal',0x4b534f,u,counter+.936-j*.054,-.5,w*.234,.015);
    }
  }else if(front==='cafe'){
    // Espresso cups, saucers, bottles and a framed menu.
    for(let j=0;j<2;j++){
      const y=counter+.44+j*.515;
      box('boards',wood,x,y-.024,-1.26,w*.95,.048,.324);
      for(let k=0;k<9;k++){
        const [X,Y,Z]=f.point(x+w*.092*(k-4),y,-1.247);
        const tint=[0x44352a,0x354c3e,0x8a6340][(k+seed+j)%3];
        turn(batch,X,Z,[[0,.05],[.17,.05],[.23,.021],[.31,.019],[.32,.003]]
          .map(([dy,r])=>[Y+dy,r,tint,'glass']),7);
        pane('boards',0xdbc9a8,x+w*.092*(k-4),y+.095,-1.196,.074,.083);
      }
    }
    for(const k of [-1,0,1]){
      const [X,Y,Z]=f.point(x+k*.283,counter,-.474);
      turn(batch,X,Z,[[0,.107],[.015,.108],[.029,.045],[.115,.073],[.115,.064],[.072,.059]]
        .map(([dy,r])=>[Y+dy,r,0xf1debe,'ceramic']),10);
    }
    box('joinery',wood,x,counter+.587,-.859,.68,1.174,.058);
    pane('boards',0x282e29,x,counter+.6,-.822,.603,1.059);
    for(let k=0;k<9;k++)pane('ceramic',0xe4d9b9,x,counter+.984-.087*k,-.814,k%3?.444:.249,.018);
  }else if(style===0||style===2){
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

// The opening and the fittings share one measurement, including the
// clearances for the outer piers. Widths are in metres at the wall face.
export function shopOpening(a,i,n,stride){
  const door=i===Math.floor(n/2);
  const style=a.shopfront;
  const regular=Math.min(stride*.76,3.45);
  if(!style||a.arcade||a.archBays?.includes(i))return {door,ww:regular};
  const narrow=style==='plain'||style==='office';
  const width=a.shopWidths?.[i]??(style==='ribbon'?stride-.458:narrow?Math.min(stride*.58,door?1.98:2.45):regular);
  const ww=Math.min(stride-.43,width);
  const hh=a.ground-(narrow?1.31:style==='cafe'?.86:1.07);
  return {door,ww,hh};
}

// An enamelled panel, with a folded edge, wall fixings and glazing clips.
// Project the light housings well above the pedestrian envelope.
export function shopFascia(f,a,i,x,w,h,door){
  const style=a.shopfront;
  const trade=a.trades?.[i];
  if(style==='inset'||trade==='bank')return;
  if(style==='ribbon'||style==='coffeehouse'){
    if(i===0)(style==='ribbon'?ribbonFront:coffeeHouse)(f,a);
    return;
  }
  if(style==='swept')return sweptFront(f,a,x,w,h,door);
  if((style==='plain'||style==='gallery')&&!trade)return;
  const timber=style==='timber',office=style==='office',cafe=style==='cafe';
  if((cafe||office)&&door&&!trade)return;
  const y=h+(office?.51:.33),span=w+(timber?.48:.22);
  if(timber&&!trade&&!door&&(i+a.seed)%3===1){
    // A recessed timber fanlight where a run of shop windows continues.
    f.box('joinery',a.joinery,x,h+.251,.101,span,.478,.171);
    for(let j=-2;j<=2;j++){
      const u=x+j*span*.191;
      f.pane('glass',0x464642,u,h+.251,.194,span*.173,.345);
      f.ring('metal',0xa5895d,u,h+.251,.202,.118,.024);
    }
    return;
  }
  const c=a.shopSigns??a.joinery??0x41372f;
  const colour=a.signColours?.[i]??c;
  const edge=timber?0xb49458:0x807970;
  f.box('metal',0x403c35,x,y,.116,span,.48,.196);
  f.box(timber?'joinery':'boards',colour,x,y,.225,span-.041,.436,.088);
  for(const s of [-1,1]){
    f.box('metal',edge,x,y+s*.203,.278,span-.05,.023,.025);
    if(timber)f.box('joinery',colour,x+s*(w*.5+.136),h*.5,.235,.215,h,.24);
    if(w>2.4&&!office){
      const u=x+s*w*.316;
      f.box('metal',0x3f3934,u,y+.318,.394,.029,.039,.548);
      f.box('metal',0x403930,u,y+.289,.643,.212,.102,.112);
      f.pane('ceramic',0xf0d9ab,u,y+.271,.704,.173,.038);
    }
  }
  // Unbranded signs. Repeat a simple motif only across the same premises.
  if(trade){
    const index=a.trades.slice(0,i).filter(item=>item===trade).length;
    tradeLettering(f,trade,x,y,.286,span,colour,index);
    if(!office)return;
  }
  const ink=timber?0xe6c78a:(colour>>16)>196?0x533c21:0xf6efdb;
  if(door){
    // A generic entry marker, with no claim about a specific tenant.
    const size=Math.min(.214,w/6);
    for(const [j,c] of [...'VSTUP'].entries()){
      const p=(u,v)=>[x+size*(j-2+.68*(u-.5)),y+size*(v-.5)];
      for(const stroke of letters[c])for(let k=2;k<stroke.length;k+=2)
        f.strip('ceramic',ink,p(stroke[k-2],stroke[k-1]),p(stroke[k],stroke[k+1]),.286,.115*size);
    }
    return;
  }
  if(office){
    f.pane('boards',colour,x,y-h*.61,-.03,w*.92,.31);
    for(const s of [-1,1]){
      f.pane('metal',ink,x+s*w*.31,y-h*.61,-.021,.083,.19);
    }
  }
  if(trade)return;
  if(cafe){
    f.ring('ceramic',ink,x,y,.281,.109,.021,16);
    f.ring('ceramic',ink,x+.128,y,.282,.048,.018,10);
    for(const s of [-1,1])f.pane('ceramic',ink,x+s*w*.256,y,.282,w*.25,.019);
  }else if(!office&&(a.seed+i)%4===1){
    // Double mat around a small hanging print.
    for(const [u,v,c,z] of [[.38,.268,ink,.281],[.316,.213,colour,.285],[.232,.145,ink,.289]])
      f.pane('ceramic',c,x,y,z,u,v);
  }else if(!office&&(a.seed+i)%4!==3){
    // Open-book profile over the window with the book display.
    for(const s of [-1,1]){
      const p=[[0,-.119],[.14,-.057],[.246,-.055],[.246,.128],[.14,.123],[0,.058],[0,-.119]];
      for(let j=1;j<p.length;j++){
        const at=([u,v])=>[x+s*u,y+v];
        f.strip('ceramic',ink,at(p[j-1]),at(p[j]),.282,.021);
      }
    }
  }else{
    const m=office?3:timber?1:2;
    for(let j=0;j<m;j++){
      const u=x+(j-(m-1)/2)*.234;
      for(const s of [-1,1]){
        f.strip('ceramic',ink,[u-.119,y],[u,y+s*.117],.282,.026);
        f.strip('ceramic',ink,[u+.119,y],[u,y+s*.117],.282,.026);
      }
    }
    for(const s of [-1,1])f.pane('ceramic',ink,x+s*w*.298,y,.281,w*.258,.016);
  }
}

// Glazing, blinds and display fittings on the reused shop bays. The silhouettes
// suggest street activity without assigning a tenant to an unverified address.
export function shopWindows(b,a){
  const iron=0x35423f;
  const point=wall(a.x,a.z,a.angle);
  const f=elevation(b,(x,y,z)=>point(x,y+(a.base??0),z));
  const n=a.shops??Math.max(2,Math.round(a.width/3.6));
  const run=a.passage?.shopEnd??a.width;
  const shades=[0x948774,0x788882,0xb8a788,0x637479];
  for(let i=0;i<n;i++){
    if(a.arcade||a.archBays?.includes(i)||(a.portal&&i===Math.floor(n/2)))continue;
    const l=a.shopEdges?.[i]??i/n,r=a.shopEdges?.[i+1]??(i+1)/n;
    const x=run*(l+r)/2,style=(a.seed+i)%4;
    const {door,ww,hh=a.ground-.96}=shopOpening(a,i,n,run*(r-l));
    if(a.displayCase&&door){
      // Hours posted on the inside of the right-hand leaf.
      const u=x+ww*.24;
      f.box('boards',0xd5cbb2,u,1.49,-.069,.267,.374,.017);
      for(let j=0;j<6;j++)f.pane('metal',0x565145,u,1.592-j*.039,-.057,j===0?.143:.197,.014);
    }
    if(!a.displayCase)for(const s of [-1,1]){
      const u=x+s*ww*.24,w=ww*.435,low=hh*.145,high=hh*.746;
      const tone=[0x576360,0x46595e,0x676358,0x415355][style];
      // Muted shop interior below a brighter reflection of the opposite row.
      const bottom=door?.708:low;
      f.pane('glass',tone,u,(bottom+high)/2,.229,w,high-bottom,[.42,.48,1.17,1.04]);
      f.pane('glass',0x95a2a1,u,hh*.837,.231,w,hh*.121,[.72,.86,1,.86]);
      if(door){
        f.box('joinery',0x665646,u+s*(w/2-.042),hh*.456,.251,.064,hh*.61,.049);
        f.box('metal',0x8e8070,u,low*.48,.292,w,.087,.019);
        if(s===1){
          f.box('boards',0xd5cbb2,u,1.49,.252,.267,.374,.017);
          for(let j=0;j<6;j++)f.pane('metal',0x565145,u,1.592-j*.039,.264,j===0?.143:.197,.014);
        }
        continue;
      }
      const blind=Math.max(.061,(.123+.057*((a.seed+i*3+s+1)%5))*(high-low));
      f.pane('boards',shades[style],u,high-blind/2,.233,w,blind,.65);
      for(let j=1;j*.069<blind;j++)
        f.box('joinery',shades[style],u,high-j*.069,.242,w,.024,.028);
      f.box('metal',iron,u,high-blind,.257,w,.038,.038);
      if(style===1||style===3){
        // Staggered shelves and book spines.
        for(const y of [low+.095,low+.417]){
          f.box('boards',0x80654a,u,y,.247,w,.047,.058);
          for(let j=0;j<11;j++){
            const t=j+i+a.seed+s+Math.floor(y*7);
            if(t%7===0)continue;
            const h=.125+.036*(t%4);
            f.box('boards',[0xb99d69,0x805043,0x5b6154,0x8e9181,0x4f4941][t%5],
              u+w*(j-5)/12,y+.022+h/2,.245,w*.066,h,.024);
          }
        }
      }else{
        // Fine rods suspend paired frames behind the transom.
        const y=low+(high-low)*.37;
        for(const sign of [-1,1])
          f.box('metal',0x858478,u+sign*w*.205,(high+y)/2,.241,.012,high-y,.01);
        f.box('joinery',0x554738,u,y,.247,w*.56,.606,.026);
        f.pane('boards',0xd8cdb3,u,y,.263,w*.493,.539);
        f.pane('render',style?0x967052:0x597267,u,y+.045,.265,w*.407,.346);
        f.pane('metal',0x736551,u,y-.19,.265,w*.266,.014);
      }
    }
    if(!a.shopfront&&(!door||!a.doorFrame)){
      const length=ww*(.33+.047*(a.seed%6));
      f.box('metal',0xbeaa7a,x,hh+.462,.302,ww+.163,.017,.018);
      f.box('metal',0xbeaa7a,x,hh+.105,.302,ww+.163,.017,.018);
      for(const s of [-1,1]){
        f.box('metal',0xaf9262,x+s*length*.54,hh+.284,.308,length*.63,.024,.027);
        f.ring('castBronze',0xdbc79e,x+s*.065,hh+.286,.315,.089,.023,18);
      }
    }
  }
}
