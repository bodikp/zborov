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
function reliefFigure(f,u,y,h,lean,gesture,robe,head){
  const p=(a,b,d)=>[u+h*(a+b*lean),y+b*h,.036+d*h];
  const levels=[[0,.215,.101],[.19,.163,.122],[.49,.093,.155],
    [.61,.128,.151],[.718,.148,.142],[.781,.071,.119]];
  function fold(i,j){
    const [t,w,d]=levels[i],q=j/4;
    return p(q*w,t+(i===0?.021*Math.cos(j*2):0),d*(1-.65*q*q)+(j%2?.008:.035));
  }
  for(let i=1;i<levels.length;i++)for(let j=-4;j<4;j++)
    f.quad('joinery',robe,fold(i-1,j),fold(i-1,j+1),fold(i,j+1),fold(i,j),.85);
  for(const s of [-1,1]){
    const a=p(s*.111,.705,.112),b=p(s*.211,s===gesture?.651:.47,.157);
    const c=p(s===gesture?s*.245:-s*.024,s===gesture?.895:.604,.212);
    for(const [m,n,w] of [[a,b,.069],[b,c,.048]]){
      const point=(o,i)=>[o[0]+w*h*Math.cos(i*pi/3),o[1],o[2]+w*h*Math.sin(i*pi/3)];
      for(let i=0;i<6;i++)f.quad('joinery',robe,point(m,i),point(m,i+1),point(n,i+1),point(n,i));
    }
  }
  const contour=[[.75,.053,.14],[.82,.102,.183],[.916,.095,.167],[.968,.069,.119],[.993,0,.098]];
  const brow=([t,r,d],i)=>p(r*Math.sin(pi*i/8),t,d*Math.cos(pi*i/16));
  for(let j=1;j<contour.length;j++)for(let i=-4;i<4;i++){
    const a=contour[j-1],b=contour[j];
    f.quad('joinery',head,brow(a,i),brow(a,i+1),brow(b,i+1),brow(b,i),.84);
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

export function pulpit(batch,figure){
  const x=44,z=-13.7,gold=0xb37532;
  // Free-standing shafts under the pierced gallery. Leave the dark
  // openings deep enough to read against the stone pier behind them.
  turn(batch,x,z,[[.06,.88],[.21,.88,ash],[.313,.795,chalk],[.56,.48,grey],
    [2.29,.306,ash],[2.52,1.123,chalk],[2.63,1.125,ash],[2.704,1.184,chalk],
    [2.77,1.132,grey],[2.81,1.18,ash],[2.951,1.132,chalk],
    [4.05,1.11,chalk],[4.114,1.18,ash],[4.177,1.128,chalk],
    [4.22,1.21,ash],[4.289,1.23,chalk],[4.31,1.21,chalk]]);
  for(let j=0;j<12;j++){
    const a=(j+.5)*pi/6,sx=x-.897*Math.sin(a),sz=z+.897*Math.cos(a);
    turn(batch,sx,sz,[[.22,.188],[.372,.19,ash],[.483,.14,chalk],[.573,.157,ash],
      [.61,.093,chalk],[1.621,.085,0xccb68e],[1.67,.138,ash],[1.76,.165,chalk],
      [1.85,.114,ash],[2.201,.085,chalk],[2.49,.18,chalk]],10);
    const g=face(batch,x,z,j*pi/6);
    ogee(g,'skim',chalk,0,1.752,.91,.46,.663,.073);
    ogee(g,'skim',ash,0,1.751,.824,.389,.541,.047);
    for(const side of [-1,1]){
      const p=t=>[side*(.175+.078*Math.cos(t*pi)),1.914+.138*Math.sin(t*pi)];
      moulding(g,'skim',0xd3c8b6,p,.957,.044,8);
    }
    g.ring('skim',0xd1ba99,0,2.443,1.019,.091,.033,9);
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
    identify(batch,'interior.nave.pulpit.basket');
    f.arch('skim',0x988674,0,2.98,.09,.69,1,.38,.061,chalk);
    figure(batch,f,0,3.01,.22,.78,chalk);
    for(const side of [-1,1]){
      figure(batch,f,.197*side,3.017,.192,.531,0xd8cfb9);
      const scallop=t=>[side*.346*(2*Math.cos(t*pi/3)-1),3.556+.485*Math.sin(t*pi/3)/.866];
      moulding(f,'skim',chalk,scallop,.221,.058,9);
      for(let k=0;k<5;k++){
        const [a,b]=scallop(k/5);
        f.ring('skim',0xdfd2bf,a,b+.075,.248,.052,.027,9);
      }
    }
    for(let k=-2;k<=2;k++){
      ogee(f,'skim',0xd9c9af,.146*k,2.403,.054,.147,.207,.025);
      f.ring('skim',chalk,k*.157,2.796,.106,.057,.02,9);
    }
    identify(batch,'interior.nave.pulpit.canopy');
    for(let i=-4;i<=4;i++){
      const u=i*.135;
      ogee(f,'joinery',0xe2aa63,u,6.368,.475,.129,.17,.017);
      f.ring('metal',0xc78f43,u,6.573,.507,.051,.019,8);
      const [p,,q]=f.point(u,0,.478);
      turn(batch,p,q,[[6.293,.006],[6.338,.032,gold,'metal'],[6.395,.011,wood,'joinery']],6);
    }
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
      identify(batch,'interior.nave.pulpit.basket');
      f.box(stone,chalk,s*.389,3.52,.15,.074,1.37,.171);
      identify(batch,'interior.nave.pulpit.canopy');
      f.strip('joinery',gold,[s*.42,6.59],[0,7.15],.52,.033);
      f.strip('joinery',wood,[s*.42,6.67],[0,9.42],.22,.051);
    }
    openPinnacle(f,0,6.634,.248,.132,1.804,2,ebony,0x956332);
  }
  for(let j=0;j<12;j++){
    const a=j*pi/6,f=face(batch,x-1.51*Math.sin(a),z+1.51*Math.cos(a),a);
    f.ring('joinery',gold,0,6.59,.044,.175,.041,10);
    const [u,,v]=f.point(0,0,-.46);
    turn(batch,u,v,[[6.94,.13],[7.6,.13,wood,'boards'],[8.07,.18,gold,'metal'],
      [8.23,.126,wood,'joinery'],[8.96,.016,wood,'joinery']],5);
    for(const s of [-1,1])f.strip('joinery',gold,[s*.33,6.68],[0,7.87],-.32,.051);
  }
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
  const key='interior.nave.pulpit.stair',pitch=1.025,run=4*pitch,radius=1.78;
  const at=(s,y,d)=>{
    const a=Math.max(0,s-2*pitch)/radius,reach=radius+d;
    return [x+.857+Math.min(s,2*pitch)+reach*Math.sin(a),y,z+.56+reach*Math.cos(a)-radius];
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
  identify(batch,key+'.screen');
  for(let i=0;i<4;i++){
    const mid=(i+.5)*pitch;
    flamboyantRoundel(stairs,mid,floor(mid)+.707,-.073,.449,.171,chalk);
    const a=i*pitch;
    stairs.box(stone,chalk,a,floor(a)+.702,.009,.085,1.273,.173);
    for(const sign of [-1,1]){
      const p=t=>[mid+sign*(.117+.356*t),floor(mid)+.707-sign*(.442-.112*Math.sin(t*pi*.941))];
      moulding(stairs,'carvedStone',chalk,p,.021,.042);
      const q=t=>[mid+sign*(.172+.208*t),floor(mid)+.707-sign*(.541-.138*Math.sin(t*pi))];
      moulding(stairs,'carvedStone',chalk,q,.048,.025);
    }
    for(let j=0;j<4;j++){
      const s=a+pitch*(j+.5)/4;
      const path=t=>[s-.116*Math.cos(t*pi),floor(s)-.26+.134*Math.sin(t*pi)+.074*Math.cos(t*pi)];
      moulding(stairs,'carvedStone',chalk,path,.173,.027,9);
      floralBoss(stairs,'carvedStone',chalk,s+.116,floor(s+.116)-.296,.196,.049,5);
    }
  }
  identify(batch,key+'.newels');
  for(const s of [2*pitch,run]){
    const y=floor(s),[a,,b]=at(s,0,.067),angle=-Math.max(0,s-2*pitch)/radius;
    const g=face(batch,a,b,angle);
    g.box(stone,ash,0,y+.599,0,.175,1.991,.325);
    for(const h of [-.341,.196,1.38])g.box(stone,chalk,0,y+h,0,.264,.119,.427);
    turn(batch,a,b,[[y-.369,.228],[y-.129,.153,chalk],[y+.04,.122,ash],[y+.531,.094,chalk]]);
    figure(batch,g,0,y+.268,.197,.844,0xcfbfa6);
    openPinnacle(g,0,y+1.055,.19,.144,1.304,2,ash,chalk,'carvedStone');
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
