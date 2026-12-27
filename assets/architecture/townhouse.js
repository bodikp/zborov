import {wall,elevation,hip} from './stonework.js';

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
function sash(d,x,y,w,h,trim,style,seed){
  const {pane,box,strip}=d;
  const wood=seed%4?0xe0d9c9:0x735e49;
  pane('render',shadow,x,y,.022,w+.25,h+.19);
  pane('glass',[0x445057,0x4b5356,0x374245,0x5b6261][seed%4],x,y,.042,w,h);
  pane('glass',0x86918c,x,y+h*.32,.046,w,.31*h);
  for(const k of [-1,1]){
    box('skim',trim,x+k*(w/2+.135),y,.09,.16,h+.25,.17);
    pane('joinery',wood,x+k*(w/2-.035),y,.056,.066,h);
    if(seed%3===1)pane('boards',0xc2b9a2,x+k*w*.39,y-h*.1,.053,w*.14,h*.69);
  }
  box('joinery',wood,x,y,.066,.055,h,.05);
  box('joinery',wood,x,y+.18*h,.07,w,.067,.05);
  box('bandStone',trim,x,y-.5*h-.11,.14,w+.57,.16,.31);
  box('skim',trim,x,y+.5*h+.12,.11,w+.44,.16,.23);
  if(style){
    const a=y+.5*h+.27,b=a+(style===2?.31:0);
    for(const k of [-1,1]){
      strip('skim',trim,[x,a+.01],[x+k*(w*.5+.4),a+.01],.18,.13);
      if(style===2)strip('skim',trim,[x,b],[x+k*(w*.5+.4),a],.20,.13);
      box('skim',trim,x+k*w*.39,y-.5*h-.29,.13,.17,.22,.18);
    }
    box('skim',trim,x,b,.12,.25,.24,.18);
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

export function buildFront(batch,spec){
  const a=resolveFront(spec),{width:w,depth:d,eave:h,ground:g,trim,paint,bays:n,levels:l}=a;
  const point=wall(a.x,a.z,a.angle),f=elevation(batch,point),{pane,box}=f;
  const step=w/n,seed=a.seed??7;
  box('render',paint,w/2,h/2,-d/2,w,h,d);
  box('bandStone',0x9b9180,w/2,.34,.02,w,.68,.21);
  for(const [b,z,t] of [[g-.16,.17,.24],[g+.11,.28,.14],[h-.57,.14,.18],[h-.32,.21,.16],[h-.1,.34,.22]])
    box('skim',trim,w/2,b,z/2,w+.08,t,z+.13);
  if(a.type!=='plain'){
    for(let i=1;i<g/.43;i++)pane('render',0x948676,w/2,i*.43,.025,w,.019);
    for(let i=0;i<w/.4;i++)box('skim',trim,.18+i*.4,h-.43,.19,.13,.17,.23);
    for(const x of [.25,w-.25]){
      box('skim',trim,x,h/2,.07,.39,h-.68,.19);
      for(let y=.5;y<g-.25;y+=.46)box('skim',trim,x,y,.14,.49,.41,.21);
    }
  }
  if(a.attic)attic(f,w,h,step,trim);
  if(a.gable)gable(f,w,h,trim);
  for(let j=0;j<l-1;j++){
    const y=g+a.storey*(j+.48);
    if(j)box('skim',trim,w/2,g+a.storey*j,.065,w,.14,.12);
    for(let i=0;i<n;i++){
      const x=(i+.5)*step;
      const style=a.type==='plain'?0:j===0?2:1;
      const onBalcony=a.balcony&&j===0&&Math.abs(i-(n-1)/2)<1;
      const height=a.storey*(onBalcony?.69:.5);
      sash(f,x,y-(onBalcony?.39:0),Math.min(1.49,step*.51),height,trim,style,seed+i+j);
      if(i===0&&onBalcony===false&&a.type==='palace')box('skim',trim,w/2,g+.52,.05,w,.13,.14);
    }
  }
  if(a.balcony)balcony(f,w/2,g+.11,Math.min(.75*w,step*(n%2?1.44:2.13)),trim);
  const openings=a.shops??(a.shop?Math.max(2,Math.round(w/3.6)):n);
  const stride=w/openings;
  for(let i=0;i<openings;i++){
    const x=(i+.5)*stride,door=i===Math.floor(openings/2),ww=Math.min(stride*.76,3.45);
    if(door&&a.portal){
      f.arch('boards',0x4c3928,x,.04,.23,ww,g-.31,ww*.45,.29,trim,false);
      box('metal',iron,x,1.5,.26,.055,3,.04);
      for(const k of [-1,1]){
        box('bandStone',trim,x+k*ww*.67,1.6,.21,.34,3.15,.47);
        box('bandStone',trim,x+k*ww*.67,3.22,.23,.59,.23,.61);
      }
    }else if(a.shop){
      const hh=g-.96;
      box('joinery',shadow,x,hh*.5,.09,ww+.24,hh,.22);
      for(const k of [-1,1]){
        pane('glass',door?0x303c40:0x435050,x+k*ww*.24,hh*.54,.211,ww*.45,hh*.8);
        pane('glass',0x6c7877,x+k*ww*.24,hh*.83,.22,ww*.45,hh*.15);
      }
      const frame=a.joinery??(seed%2?0x38433c:0x623f2f);
      if(a.joinery!=null)for(const s of [-1,1]){
        box('joinery',frame,x+s*ww*.513,hh*.5,.21,.187,hh,.328);
        box('joinery',frame,x+s*ww*.513,hh-.082,.284,.269,.172,.31);
      }
      for(const s of [-1,1]){
        const u=x+s*ww*.24;
        box('joinery',frame,u,hh*.76,.236,ww*.48,.066,.083);
        box('joinery',frame,u,hh*.07,.237,ww*.48,hh*.14,.1);
        if(door){
          box('metal',0xb19662,x+s*.12,1.24,.31,.041,.61,.083);
          box('joinery',frame,u,.65,.235,ww*.48,.08,.09);
        }else{
          pane('glass',0x79827e,u,.72,.224,ww*.445,.46);
          if(seed%3)for(let j=0;j<3;j++){
            const h=.2+.09*((seed+i+j)%4);
            pane('boards',[0x8b8375,0x5d6966,0x6c5142][(seed+i+j)%3],
              u+(j-1)*ww*.122,.92+h/2,.226,ww*.104,h);
          }
        }
      }
      box('joinery',frame,x,hh*.5,.24,.08,hh,.07);
      box('boards',a.shopSigns??(seed%2?0x365348:0x764935),x,hh+.29,.17,ww+.34,.48,.24);
      if(a.awning&&!door){
        f.quad('render',a.awning,[x-ww/2,2.42,1.44],[x+ww/2,2.42,1.44],[x+ww/2,2.96,.22],[x-ww/2,2.96,.22]);
        pane('render',a.awning,x,2.34,1.44,ww,.17);
      }
    }else if(door){
      box('joinery',shadow,x,1.57,.14,1.62,3.14,.27);
      pane('boards',0x67492d,x,1.44,.29,1.43,2.78);
    }else sash(f,x,2.15,Math.min(1.34,stride*.5),1.94,trim,0,i+seed);
  }
  for(const x of [.07,w-.07])box('standing',0x66594a,x,h*.5,.33,.088,h,.085);
  if(a.returnWall){
    const s=a.returnWall,pt=(u,y,z)=>point(s>0?w+z:-z,y,-d/2-s*u);
    const side=elevation(batch,pt);
    for(let i=0;i<Math.floor(d/3);i++)for(let j=0;j<l;j++)
      sash(side,-d/2+1.65+i*3,j?g+a.storey*(j-.52):2.1,1.22,1.9,trim,j?1:0,i+seed);
    for(const y of [g,h-.25])side.box('skim',trim,0,y,.1,d,.21,.35);
  }
  // Party walls share a roof edge. Only end buildings turn the ridge back.
  hip(f,a.sheet?'standing':'clay',a.roof,w/2,-d/2,w+.1,d+.53,h,a.rise,a.returnWall?w*.65:w);
  for(let i=1;i<=Math.ceil(w/10);i++){
    const x=i*w/(Math.ceil(w/10)+1),y=h+a.rise;
    box('render',0xbca489,x,y-.2,-d*.62,.83,2.9,.77);
    box('clay',0x784639,x,y+1.29,-d*.62,.98,.16,.94);
  }
  return a;
}
