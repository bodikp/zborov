// Alžbetina entrance. The close frontal KE-WM-11118773 supplies the
// outlines. The returns and alternate stone bands show in KE-WM-180760604.
import {elevation} from './stonework.js';
import {moulding,profiledRib,floralBoss,cuspedArch} from './gothic.js';
import {crocketedSpire} from './ke-elisabeth-bays.js';
import {carving} from './ke-elisabeth-relief.js';

const stone='carvedStone',pale=0xd6c8b3,edge=0xefe1ca,shadow=0x948471;
const signs=[-1,1],lintel=4.47;
const {cos,sin,PI}=Math;

function doors(f){
  for(const s of signs){
    f.box('joinery',0x492e1e,s*.596,2.28,-.313,1.187,4.38,.125);
    for(let j=0;j<7;j++){
      const x=s*(j+.5)*.17;
      f.box('joinery',j%2?0x523525:0x63412a,x,2.28,-.242,.165,4.38,.027);
      for(const y of [.37,1.12,2.63,4.12])f.ring('metal',0x9a7854,x,y,-.201,.011,.018,8);
    }
    for(const y of [.37,1.12,2.63,4.12]){
      f.box('metal',0x372e29,s*.717,y,-.216,.933,.062,.033);
      for(const k of signs)moulding(f,'metal',0x594b3e,t=>[s*(.25+.131*cos(PI*t)),
        y+k*.112*(1+sin(PI*(t-.5)))],-.194,.018,12);
    }
    f.ring('metal',0xc2a373,s*.134,1.37,-.149,.09,.028,24);
    f.box('metal',0x836341,s*.134,1.46,-.184,.096,.059,.106);
    f.box('bandStone',shadow,s*1.204,2.24,-.124,.04,4.47,.293);
  }
  f.box('bandStone',shadow,0,.046,.393,2.38,.092,1.381);
  f.box(stone,pale,0,lintel,.157,2.485,.137,.971);
}

// The paired curves rise to a small central gable. Each successive
// order turns through the square shoulder below the upper panel.
function orders(batch,f){
  for(const s of signs){
    for(let j=0;j<6;j++){
      const x=1.205+j*.131,z=.068+j*.126;
      for(const [lo,hi,c] of [[.097,.39,shadow],[.39,1.63,pale],[1.63,2.12,0x82776c],
        [2.12,2.81,pale],[2.81,3.39,0x726961],[3.39,4.12,pale],[4.12,lintel,shadow]]){
        f.box('bandStone',c,s*x,(lo+hi)/2,z-.114,.176,hi-lo,.322);
        moulding(f,stone,c,t=>[s*x,lo+t*(hi-lo)],z+.055,.075,1,10);
      }
      for(const [y,h,r] of [[.264,.232,.131],[.417,.082,.097],[4.354,.12,.095],[4.441,.055,.124]]){
        f.box(stone,edge,s*x,y,z+.026,2*r,h,2*r);
      }
      const curve=Array.from({length:15},(_,k)=>{
        const a=k*PI/28;
        return [s*(.511+.043*j+(x-.511-.043*j)*cos(a)),lintel+(.611+j*.121)*sin(a)];
      });
      const [u,v]=curve.at(-1);
      curve.push([u,v+.084],[u,v+.208]);
      if(j<2)curve.push([0,v+.583-j*.04]);
      else curve.push([u*.84,v+.209],[0,v+.209]);
      profiledRib(f,j%2?pale:edge,curve,s*.127,[[-.59,z-.127],[-.56,z+.045],
        [-.37,z+.088],[-.14,z+.114],[.21,z+.109],[.42,z+.081],[.56,z+.148]]);
    }
    const path=Array.from({length:15},(_,j)=>{
      const a=j*1.12/14;
      return [s*(.316+1.751*cos(a)),lintel+1.626*sin(a)];
    });
    path.push([s*1.081,6.218],[s*1.081,6.568],[s*.62,6.568]);
    profiledRib(f,pale,path,s*.245,[[-.47,.61],[-.47,.947],[-.284,.993],[-.197,.896],
      [.12,.926],[.156,1.02],[.38,1.055],[.5,.973],[.5,.039]]);
    for(let j=0;j<4;j++){
      // Suspended cusps follow the outer curve from capital to shoulder.
      const arc=t=>{
        const a=(j+t)*.291,r=.165*sin(t*PI);
        return [s*(.421+(1.419+r)*cos(a)),lintel+(1.407+r)*sin(a)];
      };
      moulding(f,stone,edge,arc,.928,.037,12);
      const [a,b]=arc(0);
      floralBoss(f,stone,pale,a,b,.945,.089,5);
    }
    for(let j=0;j<5;j++){
      const a=.175+.281*j;
      const x=s*(.461+1.521*cos(a)),y=lintel+1.543*sin(a);
      floralBoss(f,stone,shadow,x,y,.961,.138,5);
    }
    // Lateral shafts have a niche between the clustered pedestal and canopy.
    const x=s*2.162;
    f.box('bandStone',pale,x,3.025,.502,.381,6.05,1.034);
    for(const k of signs)for(let j=0;j<3;j++){
      const u=x+k*(.146+.044*j);
      moulding(f,stone,j===1?pale:edge,t=>[u,.371+5.628*t],.942+.054*j,.043,1);
    }
    const niche=carving(f,x,2.519);
    niche.robe(0,0,1.004,1.047,s,'fold');
    for(const y of [3.634,3.731])f.box(stone,edge,x,y,1.088,.369,.093,.349);
    cuspedArch(f,x,3.738,1.188,.39,.259,.037);
    for(const y of [.236,2.38,4.407,6.153])f.box(stone,shadow,x,y,.948,.512,.16,.432);
    for(const t of signs){
      f.box(stone,edge,x+t*.168,3.15,1.067,.082,5.827,.14);
      crocketedSpire(batch,f,x+t*.181,5.405,1.038,.956,.107);
    }
    cuspedArch(f,x,4.603,1.19,.373,.451,.044);
    crocketedSpire(batch,f,x,6.17,.936,2.194,.259);
  }
}

function reliefs(batch,f){
  // Low register and central triangle above the door.
  f.box(stone,shadow,0,4.807,.104,2.351,.61,.187);
  f.quad(stone,pale,[-.7,5.1,.198],[.7,5.1,.198],[0,5.72,.198],[0,5.72,.198]);
  const lower=carving(f,0,4.543);
  for(let j=-4;j<=4;j++){
    const side=j<0?1:-1;
    lower.robe(j*.232,0,j===0?.877:.623-.034*Math.abs(j),.226,side,j%2?'reach':'seat');
  }
  // A second recessed field behind the three hanging cusps.
  f.box(stone,shadow,0,5.856,.031,1.273,1.112,.289);
  for(const y of [5.951,6.372,6.516])f.box(stone,pale,0,y,.448,2.053,.092,1.057);
  for(let j=-1;j<=1;j++){
    cuspedArch(f,j*.674,6.073,.971,.674,.277,.047);
    for(const s of signs)floralBoss(f,stone,pale,j*.674+s*.19,6.208,.885,.079,5);
  }
  for(const s of signs)for(const a of [.337,1.011]){
    f.box(stone,edge,s*a,6.086,.887,.078,.28,.202);
    floralBoss(f,stone,pale,s*a,5.968,1.009,.103,5);
  }
  f.box(stone,pale,0,7.141,.297,1.268,1.237,.586);
  f.box(stone,shadow,0,7.944,.181,1.265,.434,.376);
  for(const s of signs){
    const path=t=>[s*.62*(2*cos(t*PI/3)-1),8.125+.925*sin(t*PI/3)];
    moulding(f,stone,edge,path,.487,.058,17);
    for(let j=0;j<17;j++){
      const a=path(j/17),b=path((j+1)/17);
      f.quad(stone,pale,[...a,.382],[...b,.382],[b[0],8.063,.382],[a[0],8.063,.382]);
    }
  }
  f.arch(stone,shadow,0,7.748,.391,1.271,.884,.878);
  const upper=carving(elevation(batch,(x,y,z)=>f.point(x,y,z+.196)),0,6.602);
  for(const j of [-2,-1,0,1,2])upper.robe(j*.231,.019,1.01-.071*Math.abs(j),.416,j<0?1:-1,j%2?'seat':'fold');
  // Reclining figure across the group. Preserve the sloping torso
  // and bent knees without assigning identities to worn faces.
  upper.head(-.397,.598,.628,.858,1,true);
  upper.stroke(t=>[-.328+.468*t,.529-.101*t-.042*sin(t*PI)],.627,.083,pale,10);
  for(const s of signs){
    upper.line([.089,.418],[.314,.401+s*.053],.631+s*.036,.061,pale);
    upper.line([.314,.401+s*.053],[.358+s*.051,.148],.631+s*.036,.046,edge);
    upper.line([-.24,.495],[-.162+s*.113,.263],.702,.037,pale);
  }
  f.box(stone,edge,0,7.697,.622,1.26,.069,.124);
  moulding(f,stone,pale,t=>[.44*cos(2*PI*t),7.973+.217*sin(2*PI*t)],.673,.04,32);
  for(let i=-1;i<=1;i++)upper.head(i*.144,1.388,.489,.676,i||1);
}

function canopy(batch,f){
  for(const s of signs){
    const x=s*.721;
    for(let j=0;j<4;j++){
      const d=.497+.118*j;
      f.box(stone,pale,x,7.337,d,.141,1.706,.168);
      const arc=t=>[x*(2*cos(t*PI/3)-1),8.19+(1.024+.144*j)*sin(t*PI/3)];
      moulding(f,stone,j%2?edge:pale,arc,d,.083,20);
      if(j)for(let k=0;k<20;k++){
        const p=(t,i)=>[x*(2*cos(t*PI/3)-1),8.19+(1.024+.144*i)*sin(t*PI/3),.497+.118*i];
        f.quad(stone,shadow,p(k/20,j),p((k+1)/20,j),p((k+1)/20,j-1),p(k/20,j-1));
      }
    }
    for(const y of [6.707,8.19])f.box(stone,edge,x,y,.697,.231,.123,.626);
    crocketedSpire(batch,f,x,8.221,.883,1.627,.155);
    cuspedArch(f,s*.379,8.381,.928,.549,.426,.049);
    for(const k of signs){
      moulding(f,stone,pale,t=>[s*(.375+.238*cos(PI*t)),
        8.614+k*.226*sin(PI*t)],.824,.051,14);
      moulding(f,stone,edge,t=>[s*(.615-.551*t),
        8.127+.42*t+.219*sin(PI*t)],.982,.042,14);
    }
    floralBoss(f,stone,pale,s*.352,8.399,.982,.113,5);
  }
  cuspedArch(f,0,8.748,.936,.434,.437,.046);
  crocketedSpire(batch,f,0,9.441,.897,1.085,.171);
}

export function westernEntry(batch,f){
  doors(f);
  orders(batch,f);
  reliefs(batch,f);
  // Three narrow lights behind the crest. The middle mullions pass
  // behind the detached pinnacle, as seen from the 2025 approach.
  f.arch('glass',0x526174,0,8.23,.03,1.893,4.319,1.47);
  for(const s of signs){
    f.box(stone,pale,s*.998,9.707,.128,.16,2.905,.337);
    f.box(stone,edge,s*.315,9.707,.114,.086,2.906,.177);
    moulding(f,stone,pale,t=>[s*(2*cos(t*PI/3)-1),11.153+1.747*sin(t*PI/3)],.142,.118,18);
    cuspedArch(f,s*.416,11.659,.13,.718,.388,.051);
  }
  for(let j=-1;j<=1;j++)cuspedArch(f,j*.631,11.149,.185,.631,.497,.043);
  for(let j=0;j<5;j++)f.box('metal',0x423932,0,9.312+j*.421,.078,1.895,.035,.042);
  canopy(batch,f);
}
