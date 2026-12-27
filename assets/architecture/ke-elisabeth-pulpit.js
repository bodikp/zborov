// Košice, St Elisabeth. KE-DSA-06 and KE-FM-335234 show the carved
// sounding board from below. The ornament is interpreted at street scale.
import {identify} from './ke-elisabeth-parts.js';
import {moulding,ogee,openPinnacle,floralBoss,flamboyantRoundel} from './gothic.js';
import {turn,elevation,wall} from './stonework.js';

const pi=Math.PI,stone='bandStone',chalk=0xe6e1d8,ash=0x9e948e,grey=0x817773,
  wood=0x503021,ebony=0x291e1b,leaf=0xf1b954,brass=0xad692d;
const face=(b,x,z,a)=>elevation(b,wall(x,z,a));

// A small low relief with shoulders, folds, sleeves and head above the
// panel. Each pose is a massing study. No individual saint is identified.
function reliefFigure(f,u,y,h,lean,gesture,robe,head,material='joinery'){
  const p=(a,b,d)=>[u+h*(a+b*lean),y+b*h,.036+d*h];
  const levels=[[0,.215,.101],[.19,.163,.122],[.49,.093,.155],
    [.61,.128,.151],[.718,.148,.142],[.781,.071,.119]];
  function fold(i,j){
    const [t,w,d]=levels[i],q=j/4;
    return p(q*w,t+(i===0?.021*Math.cos(j*2):0),d*(1-.65*q*q)+(j%2?.008:.035));
  }
  for(let i=1;i<levels.length;i++)for(let j=-4;j<4;j++)
    f.quad(material,robe,fold(i-1,j),fold(i-1,j+1),fold(i,j+1),fold(i,j),.85);
  const back=q=>[q[0],q[1],0];
  for(let j=-4;j<4;j++)f.quad(material,robe,fold(0,j),fold(0,j+1),back(fold(0,j+1)),back(fold(0,j)));
  for(const s of [-1,1]){
    for(let i=1;i<levels.length;i++){
      const m=fold(i-1,4*s),n=fold(i,4*s);
      f.quad(material,robe,m,n,back(n),back(m),.83);
    }
    const a=p(s*.111,.705,.112),b=p(s*.211,s===gesture?.651:.47,.157);
    const c=p(s===gesture?s*.245:-s*.024,s===gesture?.895:.604,.212);
    for(const [m,n,w] of [[a,b,.069],[b,c,.048]]){
      const point=(o,i)=>[o[0]+w*h*Math.cos(i*pi/3),o[1],o[2]+w*h*Math.sin(i*pi/3)];
      for(let i=0;i<6;i++)f.quad(material,robe,point(m,i),point(m,i+1),point(n,i+1),point(n,i));
    }
  }
  const contour=[[.75,.053,.14],[.82,.102,.183],[.916,.095,.167],[.968,.069,.119],[.993,0,.098]];
  const brow=([t,r,d],i)=>p(r*Math.sin(pi*i/8),t,d*Math.cos(pi*i/16));
  for(let j=1;j<contour.length;j++)for(let i=-4;i<4;i++){
    const a=contour[j-1],b=contour[j];
    f.quad(material,head,brow(a,i),brow(a,i+1),brow(b,i+1),brow(b,i),.84);
  }
}

function soffit(batch,x,z){
  const key='interior.nave.pulpit.canopy.soffit',tan=Math.tan(pi/8);
  identify(batch,key);
  // The broad front faces are normal to the eight panel axes. The
  // octagon's apothem equals its turned radius times cos(π/8).
  turn(batch,x,z,[[6.032,0],[6.032,.267,ebony,'joinery'],[6.115,.267,brass,'metal'],
    [6.126,.314,wood,'boards'],[6.166,.325,leaf,'metal'],[6.166,.576,ebony,'joinery'],
    [6.214,.596,brass,'metal'],[6.276,.624,wood,'joinery'],[6.276,1.346,wood,'joinery'],
    [6.238,1.351,leaf,'metal'],[6.222,1.378,brass,'metal'],[6.222,1.432,wood,'joinery'],
    [6.241,1.448,leaf,'metal'],[6.265,1.474,wood,'boards'],[6.265,1.537,ebony,'boards'],
    [6.277,1.556,brass,'metal'],[6.347,1.57,wood,'joinery']]);
  for(let j=0;j<8;j++){
    const a=j*pi/4,s=Math.sin(a),c=Math.cos(a);
    const f=elevation(batch,(u,r,h)=>[x+r*s+u*c,6.276-h,z+r*c-u*s]);
    const edge=(r,sign=1,d=0)=>[sign*r*tan,r,d];
    // A recessed gilt ground, broad brown figures and narrow gilded
    // ribs. The leading rib is shared with the following panel.
    identify(batch,key+'.panels');
    f.quad('metal',j%3?0xe5a54c:0xc5823c,edge(.572,-1,.002),edge(.572,1,.002),
      edge(1.237,1,.002),edge(1.237,-1,.002));
    for(const [u,r,h,tilt,hand] of [
      [-.074,.609,.572,.14*Math.cos(a),j%2?1:-1],
      [.154,.797,.382,.12*Math.sin(a),j%3?0:-1],
      [-.228,.867,.318,-.19,j%2?-1:0]
    ])reliefFigure(f,u,r,h,tilt,hand,j%3?0x724227:0x532c1a,0x8f5730);
    for(const [p,q] of [[edge(.542),edge(1.238)],[edge(1.234,-1),edge(1.234)]]){
      const line=t=>p.map((v,i)=>v+(q[i]-v)*t);
      moulding(f,'joinery',wood,line,.042,.042,1);
      moulding(f,'metal',leaf,line,.079,.012,1);
      for(let k=1;k<14;k++){
        const [u,r]=line(k/14);
        f.ring('metal',brass,u,r,.087,.013,.012,6);
      }
    }
    identify(batch,key+'.spandrels');
    for(const sign of [-1,1]){
      const inner=edge(.28,sign,.113),outer=edge(.549,sign,.113);
      const m=[0,.641,.113],b=[0,.293,.113];
      f.quad('joinery',j%2?0x244e51:0x273454,b,inner,outer,m);
      for(const [p,q] of [[inner,outer],[outer,m]]){
        if(p===inner&&sign<0)continue;
        const line=t=>p.map((v,i)=>v+(q[i]-v)*t);
        moulding(f,'joinery',0x90391a,line,.129,.047,1);
        moulding(f,'metal',leaf,line,.167,.019,1);
      }
      f.quad('joinery',sign>0?0xdaa56b:0x966b3e,[0,.389,.124],[sign*.145,.476,.128],
        [sign*.087,.498,.151],[0,.436,.159]);
    }
    f.ring('metal',leaf,0,.486,.155,.064,.022,10);
    identify(batch,key+'.bosses');
    floralBoss(f,'metal',leaf,0,.641,.172,.074);
    floralBoss(f,'metal',leaf,...edge(.549,1,.172),.068);
    floralBoss(f,'metal',leaf,...edge(1.235,1,.087),.077);
  }
  medallion(batch,x,z,key);
}

function medallion(batch,x,z,key){
  const f=elevation(batch,(u,v,h)=>[x+u,6.032-h,z+v]);
  identify(batch,key+'.medallion');
  const p=(j,r,h)=>[Math.cos(j*pi/8)*r,Math.sin(j*pi/8)*r,h];
  const middle=p(0,0,.006);
  for(let j=0;j<16;j++){
    const a=p(j,j%2?.255:.167,.006),b=p(j+1,j%2?.167:.255,.006);
    f.quad('metal',j%2?0xeabb61:0xd29844,a,b,middle,middle);
    const edge=p(j%2?j+1:j,.244,.006);
    f.quad('joinery',j%4<2?0x214949:0x9c3016,b,a,edge,edge);
    f.strip('metal',brass,a,b,.011,.012);
    if(j%2)f.strip('metal',leaf,p(j,.259,0),p(j+2,.259,0),.009,.016);
  }
  identify(batch,key+'.medallion.dove');
  const ivory=0xffeecf;
  // The breast projects below two banks of extended feathers.
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const a=.121-.025*j,w=.192-.009*j;
      f.quad('joinery',ivory,[s*.021,.044,.048],[s*w,a,.047],
        [s*(w-.009),a-.038,.061],[s*.019,-.042,.074]);
    }
    for(let j=0;j<3;j++){
      const u=s*(j*.023-.008);
      f.quad('joinery',0xe3d5bb,[0,-.03,.029],[u,-.137,.061],
        [u+s*.034,-.124,.052],[s*.024,-.036,.043]);
    }
  }
  const profile=[[-.078,.024,.031],[-.025,.051,.081],[.039,.043,.096],
    [.064,.024,.074],[.095,.031,.078],[.119,.019,.056],[.147,0,.043]];
  const point=([v,r,h],i)=>[r*Math.sin(i*pi/10),v,.026+(h-.026)*Math.cos(i*pi/10)];
  for(let j=1;j<profile.length;j++)for(let i=-5;i<5;i++){
    const a=profile[j-1],b=profile[j];
    f.quad('joinery',j===6?brass:ivory,point(a,i),point(a,i+1),point(b,i+1),point(b,i),.87);
  }
}

// A seated figure in a single cusped field, flanked by narrow projecting
// niches. Use different hands, books and robe folds in adjacent panels.
// Views support the arrangement, not the identity of individual figures.
function basket(batch,x,z,j){
  const key='interior.nave.pulpit.basket',a=j*pi/4;
  const f=face(batch,x,z,a);
  const sign=j%2?1:-1,tilt=.072*Math.cos(a*3);
  if(j!==6){
    identify(batch,key);
    f.box('skim',0xd2cabc,0,3.55,1.065,.856,1.207,.073);
    f.arch('skim',0xd4cbbf,0,2.985,1.108,.692,1.087,.32,.039,chalk);
    // Fine incised diaper. Stop the lattice at the base of the cusps.
    for(const s of [-1,1])for(let i=-6;i<=6;i++){
      const h=3.422+.114*i,lo=Math.max(-.337,(3.002-h)/1.18),hi=Math.min(.337,(3.797-h)/1.18);
      if(hi>lo)f.strip('skim',0xa9a196,[s*lo,h+1.18*lo],[s*hi,h+1.18*hi],1.111,.004);
    }
    for(const s of [-1,1]){
      f.box('carvedStone',chalk,s*.342,3.362,1.128,.049,.823,.076);
      const arc=t=>[s*.346*Math.cos(t*pi/2),3.769+.311*Math.sin(t*pi/2)];
      moulding(f,'carvedStone',chalk,arc,1.148,.038,12);
      for(let i=0;i<5;i++){
        const path=t=>arc((i+t)/5).map((n,k)=>{
          const m=k?3.769:0;
          return m+(n-m)*(.764+.133*Math.sin(pi*t));
        });
        moulding(f,'carvedStone',0xe8dfcc,path,1.148,.017,7);
        floralBoss(f,'carvedStone',0xd1c7b6,...path(0),1.163,.027,5);
      }
    }
    identify(batch,key+'.reliefs');
    const bone=0xded6c8;
    const carving=elevation(batch,(u,h,d)=>f.point(u,h,1.091+d));
    reliefFigure(carving,.037*sign,3.031,.792,tilt,sign,bone,0xd6cdbd,'carvedStone');
    // Break the hem at the projecting knees. Each set of pleats runs over
    // the lap, then turns down toward the footstool.
    const levels=[[3.047,.178,1.224],[3.124,.161,1.291],[3.28,.164,1.322],
      [3.325,.174,1.346],[3.368,.151,1.332],[3.413,.096,1.209]];
    const fold=(i,k)=>{
      const [y,w,d]=levels[i];
      return [w*k/5+.041*sign,y+.012*Math.sin(k*1.3+j),d+.023*Math.cos(k*2.51+i*.36)-.025*Math.abs(k)/5];
    };
    for(let i=1;i<levels.length;i++)for(let k=-5;k<5;k++)
      f.quad('carvedStone',bone,fold(i-1,k),fold(i-1,k+1),fold(i,k+1),fold(i,k),.84);
    for(const s of [-1,1]){
      const u=s*.119+.041*sign;
      f.box('carvedStone',0xc0b7ad,u,3.065,1.272,.068,.047,.143);
      const sleeve=t=>[u*(1-.56*t)+s*.082*Math.sin(pi*t),3.589-.217*t+.093*Math.pow(t,4)];
      moulding(f,'carvedStone',bone,sleeve,1.273,.042,7);
      f.box('carvedStone',0xc9bbac,...sleeve(1),1.311,.063,.055,.056);
    }
    if(j%3!==1)for(const s of [-1,1]){
      const u=.038*sign;
      f.quad('carvedStone',s>0?chalk:0xd1c3ad,[u,3.396,1.328],[u+s*.108,3.393,1.286],
        [u+s*.112,3.507,1.273],[u,3.512,1.304]);
    }
    for(let n=-3;n<=3;n++){
      const p=t=>[.038*sign+tilt*.676+n*(.014-.005*t),3.69-.129*t+.016*Math.abs(n)];
      moulding(f,'carvedStone',n%2?0xd7ccbc:0xbeaf9c,p,1.268,.009,3,5);
    }
    f.box('carvedStone',chalk,0,3.016,1.194,.653,.045,.207);
  }
  // Leave the inner corner of the entry free of carving. A projecting
  // niche here would occupy the first two steps.
  if(j!==5){
    identify(batch,key+'.niches');
    const g=face(batch,x,z,a+pi/8);
    g.box('carvedStone',0xc8bfaf,0,3.524,1.138,.124,1.371,.164);
    const [X,,Z]=g.point(0,0,1.207);
    turn(batch,X,Z,[[2.77,.069],[2.88,.096,ash],[3.081,.08,chalk],[3.194,.151,0xd1c6b8],
      [3.234,.142,chalk],[3.271,.127,ash]],8);
    const corner=elevation(batch,(u,h,d)=>g.point(.75*u,h,1.202+d));
    reliefFigure(corner,0,3.27,.531,-tilt,sign,0xcac0b3,0xcfc2b0,'carvedStone');
    openPinnacle(g,0,3.792,1.228,.115,.489,1,0xd5cbbc,chalk,'carvedStone');
    for(const s of [-1,1]){
      const over=t=>[s*.119*Math.cos(t*pi/2),3.756+.121*Math.sin(t*pi/2)];
      moulding(g,'carvedStone',chalk,over,1.327,.026,7);
    }
  }
  identify(batch,key+'.frieze');
  f.box(stone,0x9c8e7d,0,2.563,1.043,.889,.317,.116);
  for(let k=0;k<4;k++){
    const u=(k-1.5)*.211;
    const curve=t=>[u-.105*Math.cos(pi*t),2.504+.107*Math.sin(pi*t)];
    moulding(f,'carvedStone',0xdaceb9,curve,1.152,.025,10);
    for(const s of [-1,1]){
      const lobe=t=>[u+s*(.041+.046*Math.cos(t*pi)),2.509+.051*Math.sin(t*pi)];
      moulding(f,'carvedStone',0xdecfb9,lobe,1.146,.015,6);
    }
    floralBoss(f,'carvedStone',chalk,u+.105,2.47,1.168,.044,5);
  }
}

export function pulpit(batch,figure){
  const x=44,z=-13.7,gold=0xb37532;
  // Free-standing shafts under the pierced gallery. Leave the dark
  // openings deep enough to read against the stone pier behind them.
  turn(batch,x,z,[[.06,.88],[.21,.88,ash],[.313,.795,chalk],[.56,.48,grey],
    [2.29,.306,ash],[2.52,1.123,chalk],[2.63,1.125,ash],[2.704,1.184,chalk],
    [2.77,1.132,grey],[2.81,1.18,ash],[2.82,1.18,chalk],[2.82,0,ash]]);
  // The straight side of the landing opens onto the first tread.
  // Return the mouldings into both jambs instead of closing the octagon.
  const courses=[[2.82,1.18],[2.951,1.132,chalk],[4.05,1.11,chalk],[4.114,1.18,ash],
    [4.177,1.128,chalk],[4.22,1.21,ash],[4.289,1.23,chalk],[4.31,1.21,chalk],[4.31,.978,ash],
    [2.82,.978,ash]];
  const point=(j,[y,r])=>[x+r*Math.cos((j+.5)*pi/4),y,z+r*Math.sin((j+.5)*pi/4)];
  for(let i=1;i<courses.length;i++){
    const a=courses[i-1],b=courses[i];
    for(let j=0;j<7;j++)batch.quad(stone,b[2],point(j,a),point(j,b),point(j+1,b),point(j+1,a),.88);
    if(i<courses.length-2)for(const j of [0,7])
      batch.quad(stone,b[2],point(j,a),point(j,b),point(j,[b[0],.978]),point(j,[a[0],.978]));
  }
  identify(batch,'interior.nave.pulpit.supports');
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4,sx=x-.881*Math.sin(a),sz=z+.881*Math.cos(a);
    turn(batch,sx,sz,[[.093,.174],[.236,.193,ash],[.317,.145,chalk],[.411,.135,ash],
      [.491,.084,0xaf884e],[1.452,.087,0xa98751],[1.503,.128,ash],[1.569,.139,chalk],
      [1.629,.092,0xbfb4a1],[1.781,.079,chalk],[2.285,.103,chalk],[2.471,.159,ash]],10);
    const g=face(batch,x,z,j*pi/4);
    for(const side of [-1,1]){
      const main=t=>[side*.338*(2*Math.cos(pi*t/3)-1),1.578+.68*Math.sin(pi*t/3)/.866];
      const toe=t=>[side*(.235+.103*Math.cos(t*pi)),1.586+.179*Math.sin(t*pi)];
      const leaf=t=>[side*.132*(2*Math.cos(pi*t/3)-1),1.586+.384*Math.sin(pi*t/3)/.866];
      for(const [r,d,c] of [[.06,.816,0xd4cab8],[.036,.874,chalk]]){
        moulding(g,'carvedStone',c,main,d,r,10);
        moulding(g,'carvedStone',c,toe,d,r*.66,8);
        moulding(g,'carvedStone',c,leaf,d,r*.65,9);
      }
      const bracket=t=>[side*(.344+.107*t),1.568+.768*Math.sqrt(t)];
      moulding(g,'carvedStone',chalk,bracket,.884,.056,9);
      floralBoss(g,'carvedStone',0xd7c8ad,side*.34,1.508,.894,.089,6);
    }
    g.box('carvedStone',chalk,0,2.377,.886,.711,.087,.432);
  }
  identify(batch,'interior.nave.pulpit.canopy');
  turn(batch,x,z,[[6.347,1.57],[6.387,1.62,wood,'joinery'],[6.417,1.63,gold,'metal'],
    [6.484,1.62,ebony,'joinery'],[6.51,1.63,gold,'metal'],
    [6.68,1.62,ebony,'boards'],[7.14,1.11,wood,'boards'],[7.47,.83,gold,'metal'],
    [8.05,.78,wood,'boards'],[10.74,.08,ebony,'boards'],[11.04,0,gold,'metal']]);
  soffit(batch,x,z);
  for(let j=0;j<8;j++){
    const a=j*pi/4;
    const f=face(batch,x-Math.sin(a),z+Math.cos(a),a);
    basket(batch,x,z,j);
    identify(batch,'interior.nave.pulpit.canopy.rim');
    for(const [h,r,c] of [[6.327,.018,brass],[6.355,.011,leaf],[6.507,.015,leaf],
      [6.549,.026,0x286462],[6.58,.013,leaf],[6.635,.019,0x973322]]){
      f.box('joinery',c,0,h,.498,1.236,2*r,.067);
    }
    for(let i=0;i<10;i++){
      const u=(i-4.5)*.123;
      ogee(f,'joinery',0xe2aa63,u,6.346,.543,.115,.143,.012);
      const [p,,q]=f.point(u+.0615,0,.532);
      turn(batch,p,q,[[6.254,.003],[6.291,.026,gold,'metal'],[6.317,.013,leaf,'metal'],
        [6.346,.018,gold,'metal']],6);
    }
    // A pierced rail stands clear of the sloping boards. The lower
    // cusps hang from the moulded lip below this separate band.
    for(const h of [6.68,6.923])f.box('joinery',wood,0,h,.49,1.236,.041,.064);
    for(let i=0;i<5;i++){
      const u=(i-2)*.244;
      const rim=t=>[u+.116*Math.cos(t*2*pi),6.802+.114*Math.sin(t*2*pi)];
      moulding(f,'joinery',0xc18c4a,rim,.492,.016,16,5);
      for(let j=0;j<4;j++){
        const a=pi*j/2+pi/4;
        const petal=t=>[u+.054*Math.cos(a)+.045*Math.cos((1.5*t-.75)*pi+a),
          6.802+.054*Math.sin(a)+.045*Math.sin((1.5*t-.75)*pi+a)];
        moulding(f,'metal',leaf,petal,.497,.011,7,4);
      }
    }
    identify(batch,'interior.nave.pulpit.canopy');
    for(let level=0;level<5;level++){
      const y=7.31+level*.635,r=.854-level*.158;
      for(let k=-1;k<=1;k++){
        const u=k*.207*r;
        ogee(f,'joinery',0xc8883d,u,y,r-.996,.213*r,.476,.024);
        f.ring('metal',0xe7b458,u,y+.403,r-.962,.049,.017,8);
      }
      f.box('joinery',0x9b5925,0,y+.486,r-1,.661*r,.059,.137);
    }
    f.ring('joinery',gold,0,6.92,.41,.18,.046);
    for(const s of [-1,1]){
      f.strip('joinery',gold,[s*.42,6.59],[0,7.15],.52,.033);
      f.strip('joinery',wood,[s*.42,6.67],[0,9.42],.22,.051);
    }
    openPinnacle(f,0,6.634,.248,.132,1.804,2,ebony,0x956332);
  }
  for(let j=0;j<12;j++){
    const a=j*pi/6,f=face(batch,x-1.51*Math.sin(a),z+1.51*Math.cos(a),a);
    const [u,,v]=f.point(0,0,-.46);
    turn(batch,u,v,[[6.94,.13],[7.6,.13,wood,'boards'],[8.07,.18,gold,'metal'],
      [8.23,.126,wood,'joinery'],[8.96,.016,wood,'joinery']],5);
    for(const s of [-1,1])f.strip('joinery',gold,[s*.33,6.68],[0,7.87],-.32,.051);
  }
  // The 2021 pair and KE-DSA-06 show the shorter dark fitting.
  // Other visits differ. Its 2026 length and mounting are unknown.
  identify(batch,'interior.nave.pulpit.canopy.pendant');
  turn(batch,x-.028,z+1.12,[[5.746,0],[5.768,.071,0x242223,'glass'],
    [5.827,.097,0x17191a,'glass'],[5.867,.099,ebony,'metal'],
    [5.876,.128,0x362b24,'metal'],[5.981,.132,0x282422,'metal'],
    [6.034,.086,ebony,'metal'],[6.052,.039,ebony,'metal'],
    [6.208,.039,ebony,'metal'],[6.23,.083,brass,'metal'],[6.288,.083,ebony,'metal']],16);
  identify(batch,'interior.nave.pulpit.basket.lectern');
  const desk=face(batch,x,z,-pi/4);
  desk.box('joinery',wood,0,4.352,.983,.494,.099,.274);
  desk.box('joinery',0x6f4830,0,4.422,.988,.571,.061,.359);
  for(let i=-3;i<=3;i++)desk.ring('joinery',brass,i*.064,4.347,1.125,.021,.011,8);
  pulpitStair(batch,x,z,figure);
  const f=face(batch,x,z,0);
  identify(batch,'interior.nave.pulpit.fence');
  for(let i=-6;i<=9;i++){
    const u=i*.228;
    f.box('metal',ebony,u,.85,1.38,.031,1.58,.041);
    f.ring('metal',ebony,u,1.34,1.408,.121,.027);
    f.strip('metal',ebony,[u,1.51],[u,1.78],1.402,.059);
  }
  for(const y of [.34,1.16,1.52])f.box('metal',ebony,.34,y,1.38,3.66,.046,.049);
}

// Two large lights before the figure post in KE-DSA-06. A side view
// (KE-WM-11119335) shows the rail sweeping away past it. The continuation,
// lower landing, tread count and inside radius are inferred.
function pulpitStair(batch,x,z,figure){
  // The two upper panels read close to a straight run in both
  // fitted views. Turn the lower flight away behind the tall newel.
  const key='interior.nave.pulpit.stair',pitch=.889,run=4*pitch;
  const bend=2*pitch,heading=.787,radius=1.076,end=1.816;
  const angle=s=>Math.min(end,heading+Math.max(0,s-bend)/radius);
  const at=(s,y,d)=>{
    const a=angle(s),front=Math.min(bend,s),tail=Math.max(0,s-bend-radius*(end-heading));
    // Fan the top treads from the open side of the basket. At the
    // newel the risers are perpendicular to the line of the string.
    const fan=a*Math.min(1,s/bend);
    const u=front*Math.cos(heading)+radius*(Math.sin(a)-Math.sin(heading))+tail*Math.cos(end);
    const v=front*Math.sin(heading)+radius*(Math.cos(heading)-Math.cos(a))+tail*Math.sin(end);
    return [x+1.082+u+d*Math.sin(fan),y,z+.44-v+d*Math.cos(fan)];
  };
  const floor=s=>2.82-2.634*s/run,stairs=elevation(batch,at);
  identify(batch,key);
  // Continuous sloping handrail and string, with full returns at the
  // elbows. Depth runs perpendicular to the arc of each tread.
  function beam(y,h,d,w,c){
    const g=elevation(batch,(u,v,n)=>at(u,floor(u)+y+v,d+n));
    const corners=s=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([v,n])=>[s,v*h/2,n*w/2]);
    let prev=corners(0);
    g.quad(stone,c,...prev);
    for(let i=1;i<=24;i++){
      const next=corners(run*i/24);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        g.quad(stone,c,prev[j],prev[k],next[k],next[j]);
      }
      prev=next;
    }
    g.quad(stone,c,...prev.reverse());
  }
  for(const [y,h,d,w,c] of [[-.269,.325,-.431,1.058,ash],[-.234,.117,.026,.265,chalk],
    [-.056,.097,.027,.218,ash],[.036,.112,.032,.251,chalk],[1.338,.092,.011,.192,ash],
    [1.416,.099,.02,.259,chalk],[1.479,.042,.012,.283,0xd6cbb7]])beam(y,h,d,w,c);
  identify(batch,key+'.treads');
  for(let j=0;j<14;j++){
    const a=run*j/14,b=run*(j+1)/14,level=floor(a),step=(u,d)=>[u,level,d];
    stairs.quad(stone,chalk,step(a,-.957),step(a,-.059),step(b,-.059),step(b,-.957));
    stairs.quad(stone,ash,step(b,-.957),step(b,-.059),[b,floor(b),-.059],[b,floor(b),-.957]);
    stairs.quad(stone,ash,step(a,-.957),step(b,-.957),[b,floor(b)-.173,-.957],[a,floor(a)-.173,-.957]);
  }
  // Carry the last riser down to the pavement beyond the end post.
  stairs.box(stone,0xbfb3a5,run+.169,.11,-.504,.338,.152,1.04);
  identify(batch,key+'.screen');
  for(let i=0;i<4;i++){
    const mid=(i+.5)*pitch;
    flamboyantRoundel(stairs,mid,floor(mid)+.707,-.073,.396,.171,chalk);
    const a=i*pitch;
    stairs.box(stone,chalk,a,floor(a)+.702,.009,.085,1.273,.173);
    for(const sign of [-1,1]){
      const p=t=>[mid+sign*(.113+.332*t),floor(mid)+.707-sign*(.39-.117*Math.sin(t*pi*.791))];
      moulding(stairs,'carvedStone',chalk,p,.021,.042);
      const q=t=>[mid+sign*(.026+.419*t),floor(mid)+.707-sign*(.673-.281*Math.sin(t*pi*.797))];
      moulding(stairs,'carvedStone',chalk,q,.048,.031);
      // Turn the terminal into the string or handrail at full depth.
      const [u,h]=q(0);
      const target=floor(u)+(sign>0?.015:1.412);
      stairs.box('carvedStone',chalk,u,(target+h)/2,.041,.085,Math.abs(target-h)+.076,.133);
      floralBoss(stairs,'carvedStone',chalk,u,h,.106,.065,5);
    }
    for(let j=0;j<4;j++){
      const s=a+pitch*(j+.5)/4;
      const path=t=>[s-.111*Math.cos(t*pi),floor(s)-.26+.134*Math.sin(t*pi)+.074*Math.cos(t*pi)];
      moulding(stairs,'carvedStone',chalk,path,.173,.027,9);
      floralBoss(stairs,'carvedStone',chalk,s+.111,floor(s+.111)-.296,.196,.049,5);
    }
  }
  identify(batch,key+'.newels');
  for(const s of [2*pitch,run]){
    const y=floor(s),[a,,b]=at(s,0,.067);
    const g=face(batch,a,b,-angle(s));
    g.box(stone,ash,0,y+.599,0,.175,1.991,.325);
    for(const h of [-.341,.196,1.38])g.box(stone,chalk,0,y+h,0,.264,.119,.427);
    turn(batch,a,b,[[y-.369,.228],[y-.129,.153,chalk],[y+.04,.122,ash],[y+.531,.094,chalk]]);
    figure(batch,g,0,y+.268,.197,.844,0xcfbfa6);
    const h=s===run?1.303:1.96;
    openPinnacle(g,0,y+1.055,.19,.161,h,3,ash,chalk,'carvedStone');
    if(s===run)continue;
    const [u,,v]=g.point(0,0,.188);
    turn(batch,u,v,[[y+1.114,.116],[y+1.694,.103,chalk],[y+1.788,.119,ash],
      [y+1.874,.108,chalk],[y+2.521,.065,ash],[y+2.942,.026,chalk]],6);
    for(let j=0;j<6;j++){
      const t=j/6;
      floralBoss(g,'carvedStone',chalk,0,y+2.264+t*.753,.283-.075*t,.054,5);
    }
    floralBoss(g,'carvedStone',chalk,0,y+3.025,.201,.088,5);
  }
  identify(batch,key+'.arcade');
  // Small cusped arches under the visible flight, partly hidden behind
  // the iron fence. Their arrangement on the return remains uncertain.
  for(const s of [.18,1.047,1.896,2.734]){
    const [X,,Z]=at(s,0,-.129),h=floor(s)-.416;
    turn(batch,X,Z,[[.04,.132],[.203,.138,ash],[.294,.094,chalk],
      [h*.68,.076,0xac8755],[h*.714,.124,ash],[h,.119,chalk]],8);
  }
  for(const s of [.612,1.468,2.315]){
    const h=floor(s)-.394;
    for(const sign of [-1,1]){
      const over=t=>[s+sign*.424*(2*Math.cos(t*pi/3)-1),h*(.543+.404*Math.sin(t*pi/3)/.866)];
      moulding(stairs,'carvedStone',chalk,over,-.054,.071,10);
      const inner=t=>[s+sign*(.304+.116*Math.cos(t*pi)),h*.541+.231*Math.sin(t*pi)];
      moulding(stairs,'carvedStone',chalk,inner,-.017,.032,8);
      moulding(stairs,'carvedStone',chalk,t=>[s+sign*.188*Math.cos(t*pi/2),h*.545+.34*Math.sin(t*pi/2)],-.018,.033,7);
    }
  }
}
