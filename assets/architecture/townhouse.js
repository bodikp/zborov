import {shopAwning} from './shop-stock.js';
import {displayDepth,shopDisplay,shopOpening,shopFascia} from './shop-display.js';
import {numberPlate,tradeSign} from './street-details.js';
import {reveals,curtains} from './reveals.js';
import {wall,elevation,hip,turn} from './stonework.js';

// Street frontage in metres. The two ends are ordered left to right when
// viewed from outside. Width and address-specific overrides belong to the site.
export const types={
  merchant:{en:'Merchant house',sk:'Meštiansky dom',levels:2,bays:4,ground:4.1,storey:3.95,pitch:33,shop:true},
  tenement:{en:'Balcony house',sk:'Nájomný dom',levels:3,bays:4,ground:4.45,storey:3.85,pitch:29,shop:true,balcony:true},
  palace:{en:'Palace frontage',sk:'Palácové priečelie',levels:2,bays:9,ground:4.8,storey:4.95,pitch:36,portal:true},
  plain:{en:'Restrained frontage',sk:'Jednoduché priečelie',levels:3,bays:5,ground:3.85,storey:3.3,pitch:30}
};
export function resolveFront(spec){
  if(!Object.hasOwn(types,spec.type))throw Error('Unknown frontage '+spec.type);
  const a={depth:14,paint:0xe6d6ae,roof:0xa05339,trim:0xf3ead2,...types[spec.type],...spec};
  const [[x,z],[x1,z1]]=a.line;
  const width=Math.hypot(x1-x,z1-z),angle=Math.atan2(z1-z,x1-x);
  if(!(width>2&&a.depth>1&&a.bays>=1&&a.levels>=2&&Number.isInteger(a.bays)&&Number.isInteger(a.levels)))throw Error('Invalid frontage '+spec.id);
  const eave=a.ground+(a.levels-1)*a.storey+.62;
  return {...a,x,z,width,angle,eave,rise:Math.min(a.depth*.5,7)*Math.tan(a.pitch*Math.PI/180)};
}
const shadow=0x4f4840,iron=0x343632;
export function sash(d,x,y,w,h,trim,style,seed,wood=seed%4?0xe0d9c9:0x735e49,face=d,lights=2){
  const {pane,box}=d;
  const {strip}=face;
  const inset=face!==d,offset=inset?.098:0;
  // Deep lining behind the stucco surround, with a separate inner bead.
  for(const side of [-1,1]){
    box('joinery',wood,x+side*(w/2+.021),y,.098+offset,.048,h+.05,.132);
    box('joinery',wood,x,y+side*h*.485,.085+offset,w,.054,.092);
    pane('metal',0x908778,x+side*w*.453,y-.12,.091+offset,.013,h*.53);
  }
  pane('render',shadow,x,y,.022,w+.25,h+.19);
  if(inset){
    // Room behind the blind. Keep the exterior pane on the same moving
    // reflection as the shops and leave the meeting rails in front.
    const room=[0x242325,0x403934,0x262c2e,0x494440][seed%4];
    pane('render',room,x,y,.042,w,h,[.91,.82,.39,.32]);
    pane('glazing',0x54636a,x,y,.136,w,h);
  }else{
    pane('glass',[0x445057,0x4b5356,0x374245,0x5b6261][seed%4],x,y,.042,w,h);
    pane('glass',0x86918c,x,y+h*.32,.046,w,.31*h);
  }
  for(const k of [-1,1]){
    face.box('skim',trim,x+k*(w/2+.135),y,.09,.16,h+.25,.17);
    pane('joinery',wood,x+k*(w/2-.035),y,.056+offset,.066,h);
    if(!inset&&seed%3===1)pane('boards',0xc2b9a2,x+k*w*.39,y-h*.1,.053,w*.14,h*.69);
  }
  if(inset){
    curtains(d,x,y,w,h,seed);
    for(const k of [-1,1]){
      if(lights===2)pane('joinery',wood,x+k*w*.223,y,.062+offset,.025,h);
      face.pane('skim',trim,x+k*(w*.5+.04),y,.036,.06,h+.16);
    }
    face.box('standing',0x998b79,x,y-h*.5-.026,.013,w+.49,.037,.49);
  }
  for(let i=1;i<lights;i++)box('joinery',wood,x+w*(i/lights-.5),y,.066+offset,.055,h,.05);
  box('joinery',wood,x,y+.18*h,.07+offset,w,.067,.05);
  face.box('bandStone',trim,x,y-.5*h-.11,.14,w+.57,.16,.31);
  face.box('skim',trim,x,y+.5*h+.12,.11,w+.44,.16,.23);
  if(style){
    const a=y+.5*h+.27,b=a+(style===2?.31:0);
    for(const k of [-1,1]){
      strip('skim',trim,[x,a+.01],[x+k*(w*.5+.4),a+.01],.18,.13);
      if(style===2)strip('skim',trim,[x,b],[x+k*(w*.5+.4),a],.20,.13);
      face.box('skim',trim,x+k*w*.39,y-.5*h-.29,.13,.17,.22,.18);
    }
    face.box('skim',trim,x,b,.12,.25,.24,.18);
  }
}
function balcony(d,x,y,w,c){
  d.box('bandStone',c,x,y,.57,w,.2,1.36);
  for(let i=0;i<3;i++)d.box('skim',c,x+w*(i-1)*.39,y-.26,.33,.26,.37,.87);
  for(const h of [.17,.92,1.07])d.box('metal',iron,x,y+h,1.21,w,.045,.05);
  const n=Math.ceil(w/.18);
  for(let i=0;i<=n;i++){
    const u=x-w/2+w*i/n;
    d.pane('metal',iron,u,y+.56,1.205,.028,1);
    if(i%3===1)d.ring('metal',iron,u,y+.56,1.215,.17,.026,8);
  }
  for(const s of [-1,1]){
    for(let i=0;i<7;i++)d.box('metal',iron,x+s*w/2,y+.57,.15+i*.15,.04,1,.035);
    d.box('metal',iron,x+s*w/2,y+1.08,.65,.052,.048,1.1);
  }
}

// Low parapet with raised, clipped heads. The first head spans two bays.
function attic(f,w,h,step,c){
  f.box('skim',c,w/2,h+.131,.051,w,.29,.34);
  for(const [x,b,rise] of [[step,step*.94,.61],[step*2.5,step*.78,.36],[step*3.5,step*.78,.36]]){
    const y=h+.24;
    f.box('skim',c,x,y+rise/2,.08,b*.53,rise,.32);
    f.box('bandStone',c,x,y+rise,.109,b*.61,.087,.39);
    for(const sign of [-1,1]){
      const s=sign*b/2,t=.51*s;
      for(const d of [-.072,.236])
        f.quad('skim',c,[x+s,y,d],[x+t,y,d],[x+t,y+rise,d],[x+t,y+rise,d]);
      f.quad('bandStone',c,[x+s,y,-.085],[x+t,y+rise,-.085],[x+t,y+rise,.26],[x+s,y,.26]);
      f.box('skim',c,x+sign*b*.14,y+.44*rise,.26,.098,rise*.88,.115);
    }
  }
}

// Narrow brick-edged gable with paired round-headed attic lights.
function gable(f,w,h,trim){
  const brick=0x97472e,x=w/2,rise=w*.565,b=w*.32;
  for(const sign of [-1,1]){
    const p=t=>[x+sign*b*(1-t),h+rise*t];
    const a=p(0),c=p(1);
    for(const z of [.13,.464])
      f.quad('skim',trim,[x,h,z],[...a,z],[...c,z],[...c,z]);
    f.quad('clay',brick,[...a,.12],[...c,.12],[...c,.54],[...a,.54]);
    f.strip('clay',brick,a,c,.49,.145);
    for(let j=0;j<6;j++){
      const [u,v]=p((j+.5)/6);
      f.box('clay',brick,u,v,.48,.256,.33,.096);
    }
    f.arch('glass',0x415056,x+sign*.282,h-.04,.49,.406,1.168,.227,.095,trim,false);
    for(let j=0;j<10;j++){
      const a=i=>[x+sign*.682*Math.cos(i*Math.PI/20),h+.977+.812*Math.sin(i*Math.PI/20)];
      f.strip('bandStone',trim,a(j),a(j+1),.562,.134);
    }
  }
  f.box('clay',brick,x,h+rise-.043,.301,.46,.699,.514);
  f.box('clay',brick,x,h+rise+.32,.302,.57,.159,.621);
}

// A street passing beneath the upper storeys. Both mouths stay open.
// The rear centre can move along the wall as the street bends.
function carriageway(batch,f,a){
  const {width:w,eave:h,depth:d,ground:g,paint,trim,passage:p}=a;
  const {from,to,span,spring,rise}=p,r=span/2,beam=g-.28;
  const label=s=>{if(a.part)batch.part(a.part+'.passage.'+s)};
  if(!(from>r+.4&&to>r+.4&&from+r<w-.1&&to+r<w-.1&&span>1&&spring>0&&rise>0&&
       spring+rise<beam&&p.shopEnd<=from-r))throw Error('Invalid through arch '+a.address);
  const shift=(v,t)=>v+(to-from)*t;
  const panel=(mat,c,l,b,y,z,t,u)=>{
    f.quad(mat,c,[l,y,z],[b,y,z],[b,t,u],[l,t,u]);
  };
  f.box('render',paint,w/2,(h+beam)/2,-d/2,w,h-beam,d);
  for(const [edge,start] of [[0,from-r],[w,from+r]]){
    for(const [t,z] of [[0,0],[1,-d]]){
      const end=shift(start,t);
      panel('render',paint,edge,end,0,z,beam,z);
      panel('bandStone',0x968878,edge,end,0,z+(t?-.018:.018),.68,z+(t?-.018:.018));
      if(!t)for(let j=1;j<beam/.43;j++)panel('render',0x948676,edge,end,j*.43,.025,j*.43+.019,.025);
    }
    f.box('render',paint,edge,beam/2,-d/2,.018,beam,d);
  }
  label('reveals');
  for(const sign of [-1,1]){
    const x=from+sign*r,u=to+sign*r;
    f.quad('render',0xb5a380,[x,0,0],[u,0,-d],[u,spring,-d],[x,spring,0]);
    for(const y of [.57,spring-.085])f.box('bandStone',trim,x+sign*.052,y,.078,.38,.24,.272);
    for(const t of [0,1])f.box('bandStone',trim,x+t*(to-from)+sign*.116,spring/2,-t*d,.216,spring,.152);
  }
  label('vault');
  const q=(i,z)=>[from+(to-from)*(-z/d)+r*Math.cos(i*Math.PI/24),spring+rise*Math.sin(i*Math.PI/24),z];
  for(let i=0;i<24;i++){
    f.quad('render',0xb6a78a,q(i,0),q(i+1,0),q(i+1,-d),q(i,-d));
    for(const z of [0,-d]){
      const l=q(i,z),u=q(i+1,z);
      f.quad('render',paint,l,u,[u[0],beam,z],[l[0],beam,z]);
      f.strip('bandStone',i%3?trim:0xdccbad,l,u,z+(z?-.065:.065),.174);
    }
  }
  label('road');
  for(const [s,t,c] of [[-r,-1.17,0xb6afa5],[-1.17,1.17,0x766d5d],[1.17,r,0xb6afa5]]){
    const y=s===-1.17?.046:.105;
    f.quad('graniteSetts',c,[from+s,y,.14],[from+t,y,.14],[to+t,y,-d],[to+s,y,-d]);
    if(y>.05){
      const u=s===-r?t:s;
      f.quad('bandStone',0x948672,[from+u,.046,.14],[from+u,y,.14],[to+u,y,-d],[to+u,.046,-d]);
      for(const [x,z,end,low] of [[from,.14,.94,.033],[to,-d,-d-.85,.034]]){
        f.quad('graniteSetts',c,[x+s,y,z],[x+t,y,z],[x+t,low,end],[x+s,low,end]);
        for(const u of [s,t])f.quad('bandStone',0x948672,[x+u,0,z],[x+u,y,z],[x+u,low,end],[x+u,0,end]);
        f.quad('bandStone',0x948672,[x+s,0,end],[x+t,0,end],[x+t,low,end],[x+s,low,end]);
      }
    }
  }
  if(a.part)batch.part(a.part);
}

// Canted oriel with a stepped sheet-metal crown. The projecting faces use
// the same sash builder as the street and return walls.
function cornerTower(batch,f,a){
  const {ground:g,storey,levels,eave:h,trim,accent,roof}=a;
  const [x,y,z]=f.point(.57,0,-.57),r=1.84;
  const profile=[[g-.52,.74],[g-.17,r,trim],[g,r+.16,accent],[g+.18,r,trim],
    [h-.35,r,a.paint],[h-.23,r+.2,trim],[h,r+.24,accent],[h+.33,r,trim],
    [h+.8,1.59,roof],[h+1.19,1.34,accent],[h+1.34,1.51,trim],[h+1.5,1.41,accent],
    [h+3.46,.87,accent],[h+3.61,1.03,accent],[h+3.76,.7,trim],[h+4.46,.64,accent],
    [h+4.61,.8,accent],[h+5,.21,accent],[h+5.47,.16,0xb98a44],[h+5.53,.29,0xb98a44],[h+6.31,.015,0x484541]];
  turn(batch,x,z,profile.map(([v,w,c])=>[y+v,w,c,v>h?'standing':'skim']),8,a.angle+Math.PI/8);
  for(let i=0;i<=2;i++){
    const side=wall(x,z,a.angle+i*Math.PI/4);
    const face=elevation(batch,(u,v,d)=>side(u,y+v,d+r*Math.cos(Math.PI/8)));
    for(let j=0;j<levels-1;j++){
      sash(face,0,g+storey*(j+.48),.93,storey*.53,trim,j?1:2,j,0xeee6ce);
      face.box('skim',accent,0,g+storey*j+.08,.05,1.48,.17,.21);
    }
    for(const sign of [-1,1])for(let k=0;k<(h-g-.33)/.43;k++)
      face.box('skim',accent,.65*sign,g+.26+k*.43,.08,.18,.37,.19);
  }
}

// The opening, its plaster surround and the joinery use the same axes.
// Where a balcony serves a group of arches, keep the spring line level.
export function upperOpening(a,i,j){
  const n=a.bays,step=a.width/n;
  const x=(a.centres?.[i]??(i+.5)/n)*a.width;
  const round=!j&&a.roundBays?.includes(i);
  const balcony=a.balcony&&!j&&Math.abs(i-(n-1)/2)<1;
  const landing=round&&a.balcony&&a.balconyWidth&&Math.abs(x-a.width/2)<a.balconyWidth/2;
  const y=a.ground+a.storey*(j+.48);
  const width=Math.min(a.sashWidth??1.49,step*.55);
  const height=a.storey*(landing?.68:balcony?.69:.5);
  const centre=y-(landing?.09*a.storey:balcony&&!round?.39:0);
  return {x,y:centre,width,height,balcony,round};
}

export function buildFront(batch,spec,facade){
  const a=resolveFront(spec),{width:w,depth:d,eave:h,ground:g,trim,paint,bays:n,levels:l}=a;
  const local=wall(a.x,a.z,a.angle);
  const origin=a.base?(u,y,v)=>local(u,y+a.base,v):local;
  // A tapering party wall follows its surveyed rear corners. Keep the
  // shopfront square to the street and distribute the offset with depth.
  const point=a.rearLine?(u,y,v)=>{
    const [x,h,z]=origin(u,y,v);
    if(v>=0)return [x,h,z];
    const [[i,j],[k,l]]=a.rearLine;
    const [p,,q]=origin(u,0,-d);
    return [x-v/d*(i+(k-i)*u/w-p),h,z-v/d*(j+(l-j)*u/w-q)];
  }:origin;
  const f=elevation(batch,point),{pane,box}=f;
  if(facade){
    facade(batch,f,a);
    return roof(f,a);
  }
  if(a.plinth)box('bandStone',0x938879,w/2,-a.plinth/2,-d/2,w,a.plinth,d);
  const step=w/n,seed=a.seed??7,accent=a.accent??trim;
  if(a.turret)cornerTower(batch,f,a);
  if(a.frieze)for(let i=0;i<Math.floor(w/.65);i++){
    const x=(i+.5)*w/Math.floor(w/.65);
    box('skim',accent,x,h-.83,.07,.53,.27,.11);
    pane('bandStone',trim,x,h-.83,.132,.41,.17);
  }
  const inset=a.recessed&&!a.passage;
  const depth=inset?.32:0;
  const lining=inset?elevation(batch,(u,y,z)=>point(u,y,z-depth)):f;
  const retail=!!(inset&&a.shop&&a.shops!==0&&d>displayDepth);
  a.displayCase=retail;
  const shopHoles=[];
  const groundSashes=inset&&a.groundSashes&&!a.shop;
  if(a.passage)carriageway(batch,f,a);
  else{
    if(retail){
      box('render',paint,w/2,g/2,-(d+displayDepth)/2,w,g,d-displayDepth);
      box('render',paint,w/2,(h+g)/2,-(d+depth)/2,w,h-g,d-depth);
    }else box('render',paint,w/2,h/2,-(d+depth)/2,w,h,d-depth);
    if(inset&&!retail&&!groundSashes)reveals(f,paint,w,0,g,depth,[]);
    if(!retail&&!groundSashes)box('bandStone',0x9b9180,w/2,.34,.02,w,.68,.21);
  }
  for(const [b,z,t] of [[g-.16,.17,.24],[g+.11,.28,.14],[h-.57,.14,.18],[h-.32,.21,.16],[h-.1,.34,.22]])
    box('skim',trim,w/2,b,z/2,w+.08,t,z+.13);
  if(a.type!=='plain'){
    if(!a.passage&&!retail)for(let i=1;i<g/.43;i++)pane('render',0x948676,w/2,i*.43,.025,w,.019);
    for(let i=0;i<w/.4;i++)box('skim',trim,.18+i*.4,h-.43,.19,.13,.17,.23);
    for(const x of [.25,w-.25]){
      box('skim',trim,x,h/2,.07,.39,h-.68,.19);
      for(let y=.5;y<g-.25;y+=.46)box('skim',trim,x,y,.14,.49,.41,.21);
    }
  }
  if(a.pediment){
    const y=h+.06;
    for(const sign of [-1,1]){
      const corner=[w/2+sign*a.pediment/2,y],peak=[w/2,y+a.pediment*.214];
      f.quad('render',paint,[w/2,y,.11],[...corner,.11],[...peak,.11],[...peak,.11]);
      for(const k of [0,.19])f.strip('skim',trim,[corner[0],y+k],[w/2,peak[1]+k],.27,.15);
      f.quad('standing',a.roof,[...corner,.31],[...peak,.31],[...peak,-4],[...corner,-4]);
    }
    f.ring('skim',trim,w/2,y+.77,.19,.45,.15,24);
  }
  if(a.attic)attic(f,w,h,step,trim);
  if(a.gable)gable(f,w,h,trim);
  for(let j=0;j<l-1;j++){
    const holes=[];
    if(j)box('skim',trim,w/2,g+a.storey*j,.065,w,.14,.12);
    for(let i=0;i<n;i++){
      const {x,y:centre,width,height,balcony:onBalcony,round}=upperOpening(a,i,j);
      if(a.turret&&x<2.75)continue;
      const style=inset&&a.hoods===null?0:a.hoods==='flat'?1:a.type==='plain'?0:j===0?2:1;
      if(round){
        const r=width*.5;
        f.arch('glass',0x38454b,x,centre-height*.5,.056,width,height+r,r,.16,accent,false);
        box('joinery',trim,x,centre,.12,.076,height,.09);
        box('joinery',trim,x,centre+height/2,.12,width,.08,.09);
        for(const k of [-1,1])f.strip('joinery',trim,[x,centre+height/2],[x+k*r*.707,centre+height/2+r*.707],.13,.045);
        box('skim',accent,x,centre-height*.5,.13,width+.44,.15,.29);
      }else{
        if(inset)holes.push({x,y:centre,w:width,h:height});
        sash(lining,x,centre,width,height,trim,style,seed+i+(inset?7:1)*j,
          (Array.isArray(a.sashColour)?a.sashColour[j]:a.sashColour)??(inset?(seed%4?0xe0d9c9:0x735e49):undefined),f,width>2?4:2);
      }
      if(a.accent){
        for(const s of [-1,1])box('skim',accent,x+s*(width/2+.24),centre,.12,.09,height+.38,.18);
        box('skim',accent,x,centre-height/2-.21,.14,width+.61,.072,.31);
      }
      if(a.hoods&&j===0&&!round){
        // Project a hood on console blocks above the window surround.
        const span=Math.min(2.06,step*.84),top=centre+height*.5+.29;
        for(const side of [-1,1]){
          box('skim',trim,x+side*(span/2-.16),top-.12,.21,.14,.26,.22);
          if(a.hoods==='pediment')f.strip('skim',trim,[x+side*span*.51,top+.025],[x,top+.36],.28,.094);
        }
        box('skim',trim,x,top,.16,span,.12,.44);
        box('standing',0x827668,x,top+.08,.18,span+.075,.036,.46);
      }
      if(i===0&&onBalcony===false&&a.type==='palace')box('skim',trim,w/2,g+.52,.05,w,.13,.14);
    }
    if(inset)reveals(f,paint,w,g+j*a.storey,j===l-2?h:g+(j+1)*a.storey,depth,holes);
  }
  if(a.balcony){
    const rail=a.balconyDepth?elevation(batch,(x,y,z)=>point(x,y,z*a.balconyDepth)):f;
    balcony(rail,w/2,g+.11,a.balconyWidth??Math.min(.75*w,step*(n%2?1.44:2.13)),trim);
  }
  const openings=a.shops??(a.shop?Math.max(2,Math.round(w/3.6)):n);
  const run=a.passage?.shopEnd??w;
  const ends=a.shopEdges??Array.from({length:openings+1},(_,i)=>i/openings);
  if(openings&&(ends.length!==openings+1||ends[0]!==0||ends.at(-1)!==1||
      ends.some((t,i)=>i&&!(t>ends[i-1]))))throw Error('Invalid shop edges');
  for(let i=0;i<openings;i++){
    const stride=(ends[i+1]-ends[i])*run,x=(ends[i+1]+ends[i])*run/2;
    const {door,ww,hh:head}=shopOpening(a,i,openings,stride);
    if(groundSashes){
      const u=(a.centres?.[i]??(i+.5)/n)*w,span=door?1.58:a.sashWidth??1.16;
      const height=door?3.39:2.417,y=door?height/2:2.296;
      shopHoles.push({x:u,y,w:span,h:height});
      sash(lining,u,y,span,height,trim,0,i,0xe5e2d5,f);
      if(door){
        lining.box('joinery',0xd6d3ca,u,.559,.186,span,1.118,.121);
        for(const s of [-1,1])lining.box('metal',0x896c47,u+s*.094,1.292,.251,.032,.396,.061);
        box('bandStone',trim,u,height+.178,.192,span+.723,.169,.493);
        box('bandStone',0x928377,u,.061,.086,span+.23,.122,.78);
      }else{
        for(let k=-2;k<=2;k++)
          lining.pane('joinery',0xeee8dd,u+k*span*.166,y+.816,.181,.028,.694);
      }
      continue;
    }
    if(a.arcade||a.archBays?.includes(i)){
      const hh=g-.46,rise=Math.min(ww*.47,hh*.34),c=a.joinery??iron;
      if(retail&&!door){
        const spring=hh-rise;
        shopHoles.push({x,y:spring/2,w:ww,h:spring});
        shopDisplay(batch,f,x,ww,spring,false,seed+i);
        f.arch('glazing',0x414f52,x,.045,.085,ww,hh,rise,.195,trim,false);
        // The fanlight has a dark lining above the display ceiling.
        f.arch('glass',0x374549,x,spring,.035,ww,rise+.045,rise,0,trim,false);
        box('joinery',c,x,spring*.073,.11,ww,spring*.146,.12);
        box('bandStone',trim,x,.055,.162,ww+.13,.11,.35);
      }else f.arch(door?'boards':'glass',door?0x513429:0x415157,x,.045,.085,ww,hh,rise,.195,trim,false);
      box('joinery',c,x,hh-rise,.16,ww,.111,.148);
      for(const side of [-1,1]){
        box('bandStone',trim,x+side*(ww/2+.085),hh-rise,.16,.32,.14,.36);
        box('joinery',c,x+side*ww*.49,(hh-rise)/2,.14,.095,hh-rise,.156);
        if(door){
          for(let row=0;row<4;row++)for(let col=0;col<2;col++){
            const u=x+side*ww*(.146+.204*col),v=(row+.5)*(hh-rise)/4;
            box('boards',0x895638,u,v,.125,ww*.179,(hh-rise)*.222,.064);
            box('boards',0x5f3a25,u,v,.165,ww*.135,(hh-rise)*.169,.038);
          }
          box('metal',0xb69860,x+side*.12,1.21,.21,.046,.51,.062);
        }
      }
      box('joinery',c,x,hh*.5,.154,.092,hh,.136);
      for(const k of [-2,-1,1,2]){
        const angle=k*Math.PI/6;
        f.strip('joinery',c,[x,hh-rise],[x+Math.sin(angle)*ww/2,hh-rise+rise*Math.cos(angle)],.17,.048);
      }
    }else if(door&&a.portal&&retail&&a.shopfront){
      // Recess the carriage doors behind the street-side piers.
      const high=g-.39;
      shopHoles.push({x,y:high/2,w:ww,h:high});
      box('bandStone',0x8d8174,x,.042,-.69,ww,.09,1.77);
      for(const s of [-1,1]){
        const u=x+s*ww*.25;
        box('boards',0x422e21,u,high/2,-1.429,ww*.495,high,.144);
        for(const t of [.23,.71]){
          box('joinery',0x624736,u,high*t,-1.34,ww*.443,high*.408,.068);
          pane('boards',0x36281f,u,high*t,-1.302,ww*.394,high*.355);
        }
        box('metal',0xc2985f,x+s*.109,1.21,-1.236,.055,.472,.104);
        box('skim',trim,x+s*(ww/2+.18),high/2,.14,.36,high,.36);
        for(const t of [.33,high-.25])
          box('bandStone',trim,x+s*(ww/2+.18),t,.154,.51,.39,.476);
      }
      box('skim',trim,x,high+.091,.18,ww+.91,.19,.51);
    }else if(door&&a.portal){
      f.arch('boards',0x4c3928,x,.04,.23,ww,g-.31,ww*.45,.29,trim,false);
      box('metal',iron,x,1.5,.26,.055,3,.04);
      for(const k of [-1,1]){
        box('bandStone',trim,x+k*ww*.67,1.6,.21,.34,3.15,.47);
        box('bandStone',trim,x+k*ww*.67,3.22,.23,.59,.23,.61);
      }
    }else if(a.shop){
      const hh=head??g-.96;
      const shop=retail?lining:f;
      if(retail){
        shopHoles.push({x,y:hh/2,w:ww+.12,h:hh});
        shopDisplay(batch,f,x,ww,hh,door,seed+i,a.shopfront,a.trades?.[i]);
        shop.box('joinery',shadow,x,hh*.968,.208,ww,.068*hh,.115);
      }else{
        shop.box('joinery',shadow,x,hh*.5,.09,ww+.24,hh,.22);
      }
      if(!retail)for(const k of [-1,1]){
        shop.pane('glass',door?0x303c40:0x435050,x+k*ww*.24,hh*.54,.211,ww*.45,hh*.8);
        shop.pane('glass',0x6c7877,x+k*ww*.24,hh*.83,.22,ww*.45,hh*.15);
      }
      const frame=(door?a.doorFrame:null)??a.joinery??(seed%2?0x38433c:0x623f2f);
      // Recess the glazing behind the shop piers and fascia.
      for(const k of [-1,1]){
        if(!a.shopfront)box('bandStone',trim,x+k*(ww*.5+.14),hh*.5,.18,.16,hh,.39);
        shop.box('joinery',frame,x+k*ww*.476,hh*.5,.262,.075,hh,.146);
      }
      box('bandStone',0x827669,x,.06,.25,ww+.27,.12,.52);
      if(!a.shopfront)box('metal',0x645c52,x,hh+.55,.21,ww+.4,.055,.48);
      if(!a.shopfront&&a.joinery!=null)for(const s of [-1,1]){
        shop.box('joinery',frame,x+s*ww*.513,hh*.5,.21,.187,hh,.328);
        shop.box('joinery',frame,x+s*ww*.513,hh-.082,.284,.269,.172,.31);
      }
      for(const s of [-1,1]){
        const u=x+s*ww*.24;
        shop.box('joinery',frame,u,hh*.76,.236,ww*.48,.066,.083);
        shop.box('joinery',frame,u,hh*.07,.237,ww*.48,hh*.14,.1);
        if(door){
          shop.box('metal',0xb19662,x+s*.12,1.24,.31,.041,.61,.083);
          shop.box('joinery',frame,u,.65,.235,ww*.48,.08,.09);
        }else if(!retail){
          shop.pane('glass',0x79827e,u,.72,.224,ww*.445,.46);
          if(seed%3)for(let j=0;j<3;j++){
            const h=.2+.09*((seed+i+j)%4);
            shop.pane('boards',[0x8b8375,0x5d6966,0x6c5142][(seed+i+j)%3],
              u+(j-1)*ww*.122,.92+h/2,.226,ww*.104,h);
          }
        }
      }
      if(!a.shopfront||door)shop.box('joinery',frame,x,hh*.5,.24,.08,hh,.07);
      else if(ww>3.4)for(const s of [-1,1])
        shop.box('joinery',frame,x+s*ww/6,hh*.5,.265,.053,hh,.076);
      const sign=a.shopSigns??(inset?[0x334d43,0x71392c,0x29343f,0x847352,0x473735][seed%5]:seed%2?0x365348:0x764935);
      if(a.shopfront)shopFascia(f,a,i,x,ww,hh,door);
      else if(!door||!a.doorFrame)box('boards',sign,x,hh+.29,.17,ww+.34,.48,.24);
      if(inset){
        // Modern display units use the four-interface glazing model.
        const interfaces=retail&&a.shopfront?4:1;
        shop.pane('glazing',retail?0x414f52:0x89989a,x,hh*.54,.278,ww*.94,hh*.795,1,interfaces);
        if(door)box('bandStone',0x908477,x,.072,.31,ww+.13,.051,.59);
      }
      if(a.awning&&!door){
        if(a.trades)shopAwning(f,x,ww,a.awning);
        else{
          f.quad('render',a.awning,[x-ww/2,2.42,1.44],[x+ww/2,2.42,1.44],[x+ww/2,2.96,.22],[x-ww/2,2.96,.22]);
          pane('render',a.awning,x,2.34,1.44,ww,.17);
        }
      }
    }else if(door){
      box('joinery',shadow,x,1.57,.14,1.62,3.14,.27);
      pane('boards',0x67492d,x,1.44,.29,1.43,2.78);
    }else sash(f,x,2.15,Math.min(1.34,stride*.5),1.94,trim,0,i+seed);
  }
  if(inset){
    const address=a.number??a.address;
    numberPlate(f,.405,2.16,.294,address);
    if(retail&&seed%3===1)tradeSign(f,w-.36,3.48,a.joinery??0x39504a,seed%2);
    box('standing',0x6e6055,w/2,h+.02,.313,w,.126,.161);
    for(const x of [.07,w-.07])for(let v=.4;v<h;v+=2.01)
      box('metal',0x524a43,x,v,.29,.137,.048,.226);
  }
  if(groundSashes){
    reveals(f,paint,w,0,g,depth,shopHoles);
    const door=shopHoles[Math.floor(n/2)];
    for(const [l,r] of [[0,door.x-door.w/2],[door.x+door.w/2,w]])
      box('bandStone',0x9e968e,(l+r)/2,.486,.037,r-l,.972,.119);
  }
  if(retail){
    reveals(f,paint,w,0,g,displayDepth,shopHoles);
    let start=0;
    for(const hole of [...shopHoles,{x:w,w:0}]){
      const end=hole.x-hole.w/2;
      box('bandStone',0x988e7b,(start+end)/2,.29,.025,end-start,.58,.11);
      for(let k=1;k<g/.45;k++)pane('render',0x827562,(start+end)/2,.45*k,.009,end-start,.017);
      start=end+hole.w;
    }
  }
  for(const x of a.passage?[.07]:[.07,w-.07])box('standing',0x66594a,x,h*.5,.33,.088,h,.085);
  if(a.returnWall){
    const s=a.returnWall,pt=(u,y,z)=>point(s>0?w+z:-z,y,-d/2-s*u);
    const side=elevation(batch,pt);
    for(let i=0;i<Math.floor(d/3);i++)for(let j=a.turret?1:0;j<l;j++)
      sash(side,-d/2+1.65+i*3,j?g+a.storey*(j-.52):2.1,1.22,1.9,trim,j?1:0,i+seed);
    for(const y of [g,h-.25])side.box('skim',trim,0,y,.1,d,.21,.35);
  }
  return roof(f,a);
}

function roof(f,a){
  // A site-specific roof can accompany the shared storefront and returns.
  if(a.siteRoof)return a;
  const {width:w,depth:d,eave:h}=a,{box}=f;
  // Party walls share a roof edge. Only end buildings turn the ridge back.
  hip(f,a.sheet?'standing':'clay',a.roof,w/2,-d/2,w+.1,d+.53,h,a.rise,a.returnWall?w*.65:w);
  for(let i=0;i<(a.roofLights??0);i++){
    const x=w*(i+.5)/a.roofLights;
    const z=t=>.265-t*(d+.53)/2;
    for(const [mat,c,span,lo,hi,lift] of [['standing',0x453e37,.56,.22,.49,.04],['glass',0x83939b,.48,.24,.47,.065]]){
      const at=(u,t)=>[x+u,h+a.rise*t+lift,z(t)];
      f.quad(mat,c,at(-span,lo),at(span,lo),at(span,hi),at(-span,hi));
    }
  }
  for(let i=1;i<=Math.ceil(w/10);i++){
    const x=i*w/(Math.ceil(w/10)+1),y=h+a.rise;
    box('render',0xbca489,x,y-.2,-d*.62,.83,2.9,.77);
    box('clay',0x784639,x,y+1.29,-d*.62,.98,.16,.94);
  }
  return a;
}
