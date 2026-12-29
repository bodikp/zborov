import {slattedBench} from '../architecture/slatted-bench.js';
import {carving} from './neptune.js';
// PO-WM-11878102, 54553149 and 62079194. Fractions follow the visible
// axes, not cadastral subdivisions. Hidden shop interiors are illustrative.
import {elevation,wall} from '../architecture/stonework.js';
import {sash} from '../architecture/townhouse.js';
import {reveals} from '../architecture/reveals.js';
import {numberPlate} from '../architecture/street-details.js';
import {shopDisplay,displayDepth} from '../architecture/shop-display.js';

const stone='bandStone',timber=0x553425;
const layouts={
  'po-81':{axes:[.126,.402,.641,.883],gate:2,span:2.36},
  'po-83':{axes:[.19,.593,.834],gate:0,span:2.47,trade:'gallery'},
  'po-85':{axes:[.171,.5,.829],gate:0,span:1.66,trade:'coffee'},
  'po-87':{axes:[.166,.5,.834],gate:1,span:1.78,trade:'fashion'},
  'po-90':{axes:[.103,.296,.49,.685,.884],gate:1,span:2.12}
};
export function localFacade(id){
  return layouts[id]?house:undefined;
}
function arc(f,c,x,y,r,rise,z,t){
  const point=i=>[x+r*Math.cos(i*Math.PI/32),y+rise*Math.sin(i*Math.PI/32)];
  for(let i=0;i<32;i++)f.strip('skim',c,point(i),point(i+1),z,t);
}
function house(batch,f,a){
  const {width:w,ground:g,eave:h,paint,trim,id,depth:d}=a;
  const {axes,gate,span,trade}=layouts[id],xs=axes.map(t=>t*w);
  const rectory=id==='po-81',slavia=id==='po-85',east=id==='po-90';
  const lining=elevation(batch,(x,y,z)=>f.point(x,y,z-.34));
  const full=trade?displayDepth:.34;
  f.box('render',paint,w/2,g/2,-(d+full)/2,w,g,d-full);
  f.box('render',paint,w/2,(g+h)/2,-(d+.34)/2,w,h-g,d-.34);
  const top=g+(h-g)*.464,wh=east?2.85:2.36,ww=rectory?1.34:1.14;
  reveals(f,paint,w,g,h,.34,xs.map(x=>({x,y:top,w:ww,h:wh})));
  const openings=xs.map((x,i)=>{
    if(i===gate)return {x,y:1.686,w:span,h:3.372};
    return trade?{x,y:1.51,w:1.52,h:3.02}:{x,y:2.06,w:ww,h:2.18};
  });
  reveals(f,paint,w,0,g,full,openings);
  for(const [i,x] of xs.entries()){
    sash(lining,x,top,ww,wh,trim,slavia&&i===1?2:rectory?0:1,i+a.seed,timber,f);
    const o=openings[i];
    if(i===gate){
      const arch=slavia||east;
      const r=arch?.64:0;
      if(arch){
        arc(f,trim,x,o.h-r,span/2+.1,r+.13,.22,.24);
        for(let k=0;k<24;k++){
          const u=(k+.5)/12-1,t=r*(1-Math.sqrt(1-u*u));
          f.box('render',paint,x+u*span/2,o.h-t/2,-.136,span/24+.003,t+.02,.314);
        }
      }else f.box(stone,trim,x,o.h+.145,.104,span+.69,.29,.45);
      for(const s of [-1,1]){
        const u=x+s*span*.25;
        f.box(stone,trim,x+s*(span/2+.1),(o.h-r)/2,.06,.22,o.h-r,.39);
        for(const y of [.23,o.h-r-.1])f.box(stone,trim,x+s*(span/2+.1),y,.12,.36,.28,.45);
        f.box('boards',timber,u,1.69,-.258,span*.493,3.38,.115);
        for(const [y,height] of [[.54,.75],[1.83,1.53]]){
          f.box('joinery',0x805639,u,y,-.176,span*.408,height,.06);
          f.pane('boards',0x493022,u,y,-.14,span*.349,height-.139);
        }
        f.box('metal',0xb39057,x+s*.11,1.17,-.106,.047,.36,.107);
      }
      f.box(stone,0x958575,x,.076,.019,span+.24,.152,.782);
      f.pane('glass',0x354141,x,2.985,-.184,span,.71);
      for(let k=-2;k<=2;k++)f.box('joinery',timber,x+k*span*.19,2.985,-.12,.042,.73,.1);
      f.box('joinery',timber,x,2.64,-.119,span,.103,.12);
      numberPlate(f,x+span/2+.51,2.23,.07,id.slice(3));
    }else if(trade){
      shopDisplay(batch,f,x,o.w,o.h,false,a.seed+i,'case',trade);
      lining.pane('glazing',0x657574,x,o.y,.211,o.w,o.h,1,4);
      for(const s of [-1,1])lining.box('joinery',timber,x+s*(o.w/2-.055),o.y,.255,.11,o.h,.111);
      for(const y of [.22,2.42,2.98])lining.box('joinery',timber,x,y,.25,o.w,y<1?.44:.085,.115);
      f.box(stone,0x928478,x,.086,.03,o.w+.126,.172,.391);
    }else sash(lining,x,o.y,ww,o.h,trim,0,i+4,timber,f);
    if(slavia||id==='po-87'){
      if(!slavia||i!==1)arc(f,trim,x,top+1.35,.941,.457,.192,.106);
      f.box('skim',trim,x,top-1.72,.07,1.46,.49,.125);
      f.pane('render',paint,x,top-1.72,.14,1.275,.35);
    }
    if(rectory){
      for(const y of [3.35,top+1.43])for(const s of [-1,1])
        f.strip('skim',trim,[x+.203*s,y],[x,y+.216],.146,.072);
    }
  }
  const end=xs[gate]-span/2;
  for(const [l,r] of [[0,end],[end+span,w]])f.box(stone,0x948779,(l+r)/2,.219,.02,r-l,.44,.186);
  for(const y of [g-.084,h-.37,h-.12,h+.08]){
    f.box('skim',trim,w/2,y,.091,w,.157,.309);
    f.box('standing',0x837463,w/2,y+.098,.114,w,.037,.345);
  }
  if(rectory){
    // Blind attic and devotional niche between the inner sashes.
    f.box('render',paint,w/2,h+2,-.28,w,4,.63);
    for(let i=0;i<=5;i++)f.box('skim',trim,.18+(w-.36)*i/5,h+2,.084,.21,4,.156);
    for(let i=0;i<5;i++)arc(f,trim,.18+(w-.36)*(i+.5)/5,h+2.96,1.38,.344,.128,.106);
    for(const y of [h+3.85,h+4.12])f.box('skim',trim,w/2,y,.012,w,.18,.837);
    const x=(xs[1]+xs[2])/2;
    f.arch('render',0xad795b,x,top-1.58,.083,1.45,3.32,.78,.12,trim,false);
    f.ring('metal',0xcaa05e,x,top+.67,.167,.38,.052);
    for(const s of [-1,1]){
      f.quad(stone,0xbc9c74,[x,top+.42,.13],[x+.19*s,top+.31,.14],[x+s*.47,top-.97,.19],[x,top-.92,.26]);
      arc(f,trim,x+s*.5,top-1.46,.37,.24,.16,.081);
    }
    f.box(stone,0xdbbe91,x,top+.61,.174,.29,.35,.21);
  }else if(slavia){
    f.box('render',paint,w/2,h+.42,-.154,w,.84,.47);
    for(const s of [-1,1]){
      const edge=w/2+s*w/2;
      f.quad('render',paint,[edge,h+.81,.08],[w/2,h+3.17,.08],[w/2,h+3.17,.08],[w/2,h+.81,.08]);
      for(const k of [0,.22])f.strip('skim',trim,[edge,h+.81+k],[w/2,h+3.17+k],.193,.182);
    }
    arc(f,trim,w/2,h+.28,w*.412,1.528,.217,.232);
    f.ring(stone,trim,w/2,h+1,.166,.421,.112);
  }else if(east){
    f.box('render',paint,w/2,h+.71,-.181,w,1.42,.45);
    for(let i=0;i<8;i++){
      const x=(i+.5)*w/8;
      f.pane('glass',0x4b453e,x,h+.774,.065,.343,.51);
      arc(f,trim,x,h+.879,.25,.267,.127,.086);
    }
    f.box(stone,trim,w/2,h+1.47,.022,w,.186,.719);
  }
}

// March 2026, PO-WM-186115450 and 186273092. Carry the courses round
// the corner, with the deeper hoods facing the narrow school passage.
export function schoolReturn(batch,f,a){
  const side=elevation(batch,(x,y,z)=>f.point(a.width+z,y,-x));
  const trim=0xffedc5;
  for(const y of [a.ground-.27,a.ground+a.storey-.36,a.ground+a.storey+.12,a.eave-.774])
    side.box('skim',trim,a.depth/2,y,.11,a.depth,.104,.198);
  for(let i=0;i<8;i++){
    const x=1.65+3*i;
    for(let j=0;j<3;j++){
      const y=j?a.ground+a.storey*(j-.52):2.1;
      for(const s of [-1,1]){
        side.box('skim',trim,x+s*.89,y,.111,.093,2.33,.167);
        if(j===1)side.strip('skim',trim,[x+s*1.05,y+1.29],[x,y+1.69],.291,.148);
      }
      side.box(stone,trim,x,y+1.24,.16,2.18,.125,.41);
      side.box('skim',0xdbad6f,x,y-1.45,.084,1.45,.39,.121);
      side.pane('glazing',0x778481,x,y,.088,1.18,1.83);
      for(const k of [-1,0,1])side.box('joinery',0xf9efda,x+k*.55,y,.127,.072,1.87,.062);
      side.box('joinery',0xf8f1dd,x,y+.36,.131,1.16,.09,.064);
    }
  }
}

export function schoolCourt(b){
  slattedBench(b,-14.14,.04,-30.55,Math.PI-.27);
  const f=elevation(b,wall(-19.46,-30.1,-.18));
  const {sweep,loft,stoneForm}=carving(f),bronze=0x493c2e;
  f.box('graniteSetts',0xc4bcaa,0,.074,0,2.27,.144,1.64);
  f.box(stone,0xe1d7c3,0,.194,0,1.48,.132,1.02);
  // Interpret the silhouette of the dark, robed figure. Back inferred.
  loft(bronze,[[.25,0,0,.47,.34],[.35,0,0,.513,.37],[.73,0,0,.39,.3],
    [1.3,.014,0,.25,.207],[1.67,0,0,.368,.261],[1.91,0,0,.442,.222],
    [2.05,0,0,.19,.14],[2.12,0,0,.106,.09]],32,'carvedStone',.083);
  stoneForm(bronze,-.036,2.18,.104,.145,.191,.153,22);
  stoneForm(bronze,-.038,2.147,.239,.031,.046,.05);
  for(const s of [-1,1]){
    sweep(bronze,[[s*.22,1.93,0,.156],[s*.409,1.72,.06,.163],
      [s*.34,1.62,.18,.124],[s*.052,1.75,.29,.063]]);
    for(let j=0;j<4;j++)sweep(0x5a4b38,[[s*(j+.3)*.102,.31,.33-j*.043,.052],
      [s*(j+.1)*.075,.91,.245-j*.03,.04],[s*j*.05,1.42,.19,.018]],7);
  }
}
