// KE-WM-48773863 (main elevation) and KE-WM-131443838 (shop wing).
// Distances along each plane are estimates within the mapped parcel.
import {consoleBlock} from '../architecture/stucco.js';
import {wall,elevation} from '../architecture/stonework.js';
import {reveals,curtains} from '../architecture/reveals.js';
import {figure,relief,curl} from '../architecture/carved-figure.js';
import {streetUrn} from '../architecture/street-urn.js';
import {weathered} from '../architecture/wall-weathering.js';
import {frontage} from './urban.js';

const stone=0xb9a895,cream=0xeedbcc,ochre=0xc09655,iron=0x302d2b;
const wood=0x573323,bronze=0x90704b;

function head(f,x,spring,r,rise,depth,trim,paint){
  const at=t=>[x+r*t,spring+rise*Math.sqrt(1-t*t)];
  for(let j=-10;j<10;j++){
    const p=at(j/10),q=at((j+1)/10);
    f.quad('render',paint,[...p,0],[...q,0],[q[0],spring+rise+.02,0],[p[0],spring+rise+.02,0]);
    f.quad('skim',trim,[...p,.05],[...q,.05],[...q,-depth],[...p,-depth],.67);
    f.strip('skim',trim,p,q,.062,.113);
  }
}

function opening(f,inside,hole,i,upper,wing,centre,paint){
  const {x,w,h,y}=hole,b=y-h/2,t=y+h/2;
  const frame=upper?0xe7e3d8:wing?wood:i<5?ochre:0xebe7d7;
  const r=w/2,transom=t-(upper?.975:wing?.98:.65);
  f.pane('render',0x36363a,x,y,-.393,w,h,[.84,.81,.36,.44]);
  if(!wing||upper)curtains(inside,x,y,w,h,3+i%4);
  // The textile sits within the recess, behind the glass.
  f.pane('glazing',0x607684,x,y,-.222,w,h);
  for(const s of [-1,1]){
    f.box('joinery',frame,x+s*(r-.045),y,-.17,.092,h,.116);
    f.box('skim',cream,x+s*(r+.07),y,.031,.135,h+.076,.128);
  }
  f.box('joinery',frame,x,transom,-.16,w,.092,.125);
  f.box('joinery',frame,x,(transom+b)/2,-.178,.069,transom-b,.1);
  f.box('bandStone',stone,x,b-.05,.054,w+.42,.112,.435);
  if(upper||wing){
    head(f,x,t-.235,r,.235,.204,cream,paint);
    const arc=k=>[x+(r+.214)*k,t+.26-.229*k*k];
    for(let k=-5;k<5;k++)f.strip('skim',cream,arc(k/5),arc((k+1)/5),.169,.122);
  }else{
    f.box('skim',cream,x,t+.068,.033,w+.24,.136,.143);
    for(const s of [-1,1])f.strip('skim',cream,[x,t+.181],[x+s*(r+.12),t+.092],.12,.082);
  }
  if(upper){
    for(const s of [-1,1]){
      const u=x+s*(r+.139);
      f.box('skim',0xd9ae98,u,y,.056,.049,h+.108,.087);
      f.strip('skim',cream,[u,t+.062],[u+s*.142,t+.211],.156,.076);
      f.box('skim',cream,u,t+.053,.094,.187,.121,.234);
    }
    f.box('skim',cream,x,t+.239,.161,.143,.21,.146);
  }
  if(upper&&!centre){
    f.pane('render',paint,x,b-.343,.014,w+.29,.414,[.82,.83,.24,.24]);
    for(const s of [-1,1])consoleBlock(f,x+s*r*.899,b-.12,.105,.131,.166,cream);
    f.box('skim',cream,x,b-.134,.061,w+.28,.095,.234);
    for(const s of [-1,1]){
      f.box('skim',cream,x+s*r*.91,b-.497,.045,.049,.487,.076);
      f.box('skim',cream,x,b-.497+.23*s,.045,w*.91,.05,.076);
    }
  }
}

function portal(b,f,x){
  const r=1.24,spring=2.85;
  f.arch('boards',wood,x,.065,-.251,2*r,spring+r-.065,r,.08,stone,false);
  head(f,x,spring,r,r,.259,stone,0xdabfaf);
  for(let j=0;j<21;j++){
    const p=(i,d)=>[x+d*Math.cos(Math.PI*i/21),spring+d*Math.sin(Math.PI*i/21)];
    f.strip('bandStone',j%2?0xbba891:0xcdbca9,p(j,1.404),p(j+.97,1.404),.196,.317);
    if(j%2)f.strip('joinery',0x341f19,p(j,.174),p(j,1.119),-.179,.095);
  }
  for(const s of [-1,1]){
    const u=x+.615*s;
    f.box('joinery',wood,u,1.445,-.206,1.209,2.78,.146);
    for(let j=0;j<3;j++){
      const y=.535+.861*j;
      f.box('joinery',0x76482e,u,y,-.121,.931,.751,.076);
      f.pane('boards',0x492a20,u,y,-.074,.822,.632);
      f.pane('joinery',wood,u,y,-.069,.693,.481);
    }
    f.box('castBronze',0xba9452,x+.14*s,1.382,-.035,.053,.387,.133);
    const [X,,Z]=f.point(x+2.137*s,0,1.18);
    streetUrn(b,X,Z,1.03,s<0);
    const post=x+1.636*s;
    f.box('bandStone',stone,post,2.224,.364,.483,4.448,.74);
    for(const [y,w,h] of [[.32,.697,.64],[.68,.636,.093],[3.17,.598,.107],[3.41,.732,.27],[4.394,.808,.188]])
      f.box('bandStone',stone,post,y,.431,w,h,.823);
    curl(f,'bandStone',cream,post,3.39,.863,.161,.043,s);
  }
  f.box('joinery',0x432a1f,x,2.77,-.098,2.48,.172,.123);
  f.box('metal',iron,x,1.471,-.031,.057,2.893,.046);
  // Slight bow in plan. Preserve open space between the iron scrolls.
  const rim=t=>1.018+.317*(1-t*t);
  for(let j=-4;j<4;j++){
    const l=j*.484,u=l+.484,z=rim((j+.5)/4);
    f.box('bandStone',stone,x+l+.242,4.624,z/2,.49,.222,z);
    for(const y of [4.81,5.759])f.box('metal',iron,x+l+.242,y,z,.496,.046,.048);
    f.box('metal',iron,x+l,5.28,z,.038,1.01,.046);
    for(const s of [-1,1]){
      const y=5.28+s*.239;
      curl(f,'metal',iron,x+l+.242,y,z,.192,.021,s);
      f.strip('metal',iron,[x+l,5.28],[x+u,y],z,.026);
    }
  }
  for(const s of [-1,1]){
    const u=x+1.936*s;
    for(const y of [4.81,5.759])f.box('metal',iron,u,y,.514,.047,.044,1.04);
    for(let j=0;j<=5;j++)f.box('metal',iron,u,5.28,j*.206,.041,1,.038);
    relief(f,u,5.84,1.039,.104,bronze);
  }
}

function crest(b,f,x,h,angle){
  const profile=[[0,3.55],[.592,3.56],[.985,3.278],[1.217,2.887],[1.282,2.453],
    [1.384,2.047],[1.639,1.642],[2.254,1.221],[2.405,1.233],[2.422,.15]];
  for(const s of [-1,1]){
    for(let j=1;j<profile.length;j++){
      const p=k=>[x+s*profile[k][0],h+profile[k][1]];
      const l=p(j-1),r=p(j);
      f.quad('render',cream,[l[0],h,.192],[r[0],h,.192],[...r,.192],[...l,.192]);
      f.quad('bandStone',stone,[...l,.312],[...r,.312],[...r,-.684],[...l,-.684]);
      f.strip('skim',0xe4c3ab,l,r,.323,.189);
    }
    const u=x+s*2.369;
    f.box('bandStone',stone,u,h+.639,.028,.536,1.326,.676);
    f.box('bandStone',stone,u,h+1.343,.028,.714,.144,.799);
    curl(f,'bandStone',bronze,u,h+.923,.391,.211,.058,s);
    const [X,Y,Z]=f.point(u,h+1.413,.012);
    figure(b,X,Y,Z,angle+s*.19,1.517);
    curl(f,'bandStone',bronze,x+s*.56,h+.607,.502,.322,.091,s);
  }
  // The central shield has a broad shoulder and a tapered foot.
  const outline=[[0,.37],[.27,.55],[.46,.89],[.46,1.29],[.23,1.46],[0,1.56]];
  for(const s of [-1,1]){
    for(let j=1;j<outline.length;j++){
      const p=k=>[x+s*outline[k][0],h+outline[k][1]];
      const l=p(j-1),r=p(j);
      f.quad('castBronze',bronze,[...l,.41],[...r,.41],[x,h+1,.514],[x,h+1,.514]);
      f.quad('bandStone',stone,[...l,.19],[...r,.19],[...r,.41],[...l,.41]);
      f.strip('bandStone',0xad9569,l,r,.429,.088);
    }
    curl(f,'bandStone',bronze,x+s*.38,h+1.29,.469,.163,.061,s);
    f.strip('castBronze',0xc19b57,[x,h+.656],[x+s*.261,h+1.246],.531,.054);
  }
  f.ring('skim',0xe3c0a6,x,h+2.413,.258,.587,.094,24);
}

function elevationBays(b,f,a){
  const {width:w,ground:g,eave:h,bays:n,paint,depth,angle}=a;
  const wing=!a.portal,step=w/n,entrance=5.5*step;
  const inside=elevation(b,(x,y,z)=>f.point(x,y,z-.348));
  f.box('render',paint,w/2,h/2,-(depth+.428)/2,w,h,depth-.428);
  const lower=[],upper=[];
  for(let j=0;j<n;j++){
    const x=step*(j+.5),centre=j===5;
    const high={x,y:centre?6.612:7.02,w:1.455,h:centre?3.502:2.686};
    upper.push(high);
    opening(f,inside,high,j,true,wing,centre,paint);
    if(centre){
      lower.push({x,y:2.045,w:2.48,h:4.09});
      portal(b,f,x);
      continue;
    }
    const door=wing&&j===1;
    const low=wing?{x,y:door?1.829:2.203,w:door?1.753:2.074,h:door?3.636:2.909}:
      {x,y:2.558,w:1.396,h:1.981};
    lower.push(low);
    opening(f,inside,low,j,false,wing,false,paint);
    f.box('bandStone',0x938679,x,.341,.018,step-.004,.68,.136);
  }
  reveals(f,paint,w,0,g,.428,lower);
  reveals(f,paint,w,g,h,.428,upper);
  f.pane('render',paint,w/2,h-.653,.009,w-.012,.83,[.91,.91,.29,.29]);
  for(const [y,t,d] of [[g-.178,.093,.213],[g,.197,.342],[g+.148,.063,.239],
    [h-1.012,.069,.26],[h-.91,.093,.356],[h-.193,.133,.439],[h-.068,.124,.543]])
    f.box('skim',cream,w/2,y,d*.39,w+.031,t,d);
  for(const x of n===1?[]:wing?[.063,w-.063]:[.063]){
    f.box('standing',0x594b43,x,h/2,.328,.112,h,.109);
    for(let k=0;k<6;k++)f.box('metal',bronze,x,.49+k*1.835,.291,.168,.061,.23);
  }
  f.box('standing',0x533f35,w/2,h+.02,.334,w,.124,.151);
  for(let j=0;j<=n;j++){
    const x=Math.max(.224,Math.min(w-.224,j*step));
    f.box('skim',cream,x,7.086,.066,.52,4.481,.157);
    for(const [y,span] of [[5.03,.602],[9.064,.641],[9.222,.792]])
      f.box('skim',cream,x,y,.096,span,.122,.257);
    for(const s of [-1,1]){
      curl(f,'skim',0xf4e6d8,x+s*.156,8.771,.172,.128,.038,s);
      f.strip('skim',cream,[x+s*.212,8.72],[x,8.228],.199,.071);
    }
    if(wing||[0,3,5,6,9].includes(j))for(let k=0;k<9;k++)
      f.box('skim',cream,x,.233+k*.516,.043,.46,.494,.117);
    if(j===n)continue;
    for(let k=0;k<3;k++){
      const u=(j+k/3+.155)*step;
      f.box('skim',cream,u,h-.544,.118,.252,.529,.312);
      for(let m=-1;m<=1;m++)f.strip('skim',0xffecda,[u,h-.743],[u+.122*m,h-.402],.284,.039);
    }
  }
  if(!wing)crest(b,f,entrance,h,angle);
  else if(n===3)f.box('castBronze',0xb3996d,w/2,4.133,.193,2.573,.682,.103);
}

export function palaceFront(batch,house){
  const b=weathered(batch,{spacing:.46});
  const joint=[21.71,47.02],end=house.mainLine[0];
  const wing=frontage(b,{...house,line:[house.line[0],joint],bays:3,portal:false,
    balcony:false,shops:0},house.id+'-wing',elevationBays);
  const dx=end[0]-joint[0],dz=end[1]-joint[1];
  const edge=elevation(b,wall(...joint,Math.atan2(dz,dx)));
  elevationBays(b,edge,{...wing,width:Math.hypot(dx,dz),depth:.92,bays:1,paint:wing.paint});
  frontage(b,{...house,line:house.mainLine,bays:9,shops:9},house.id,elevationBays);
}
