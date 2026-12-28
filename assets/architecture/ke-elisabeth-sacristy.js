// North sacristy, KE-WM-80649081. The two blocked openings have a
// single rectangular vent between the surviving cusps. The upper arcade
// has three openings per bay with the shallow roof visible behind.
import {memorial} from './ke-elisabeth-memorial.js';
import {rakocziPlaque} from '../../places/sk/localities/kosice/plan.js';
import {identify} from './ke-elisabeth-parts.js';
import {elevation,wall,turn} from './stonework.js';
import {openQuatrefoil,cuspedArch,floralBoss,ogee} from './gothic.js';
import {recessedBay,crocketedSpire,quatrefoilRail} from './ke-elisabeth-bays.js';

const stone='dressedCourse',band='bandStone',carved='carvedStone';
const pale=0xd6cbbb,trim=0xeee4d1,base=0x988974;

function infill(f,{span,sill,spring,rise,depth}){
  const z=-depth;
  f.arch(stone,0xb3a99a,0,sill,z,span,spring+rise-sill,rise);
  const w=span/3-.092;
  f.pane('metal',0x171516,0,spring-.23,z+.007,w,.396);
  for(let j=-2;j<=2;j++)f.box('metal',0x403935,j*w/5,spring-.23,z+.026,.018,.405,.023);
  for(const s of [-1,1])f.box(band,base,0,spring-.23+s*.23,z+.034,w,.068,.113);
}
function shoulders(f,span,y,rise,z){
  for(const s of [-1,1]){
    cuspedArch(f,s*span/3,y,z,span/3,.465,.051);
    f.box(band,trim,s*span/6,y+.403,z,.123,.806,.182);
  }
  cuspedArch(f,0,y+.792,z,span/3,rise-.833,.047);
}

function parapet(f,w){
  for(const [y,h,d,c] of [[11.18,.109,.144,base],[11.39,.294,.264,pale],
    [11.62,.164,.393,base],[11.759,.122,.474,trim],[13.09,.117,.391,base],[13.19,.095,.475,trim]])
    f.box(band,c,0,y,d/2-.029,w,h,d+.077);
  const pitch=(w-.67)/3;
  for(let i=-1;i<=1;i++){
    const x=i*pitch,r=pitch*.422;
    cuspedArch(f,x,12.6,.311,2*r,.393,.068);
    for(const sign of [-1,1]){
      const u=x+sign*(pitch/2+r)/2;
      f.box(band,pale,u,12.421,.155,pitch/2-r,1.233,.269);
      f.box(carved,trim,u,12.209,.307,.071,.778,.085);
      f.box(carved,base,u,11.908,.276,.119,.171,.179);
      const arch=t=>[x+sign*r*Math.cos(t),12.6+.393*Math.sin(t)];
      for(let k=0;k<9;k++){
        const a=arch(k*Math.PI/18),b=arch((k+1)*Math.PI/18);
        for(const d of [.02,.29])f.quad(band,pale,[...a,d],[...b,d],[b[0],13.06,d],[a[0],13.06,d]);
        f.quad(band,base,[...a,.02],[...b,.02],[...b,.29],[...a,.29]);
      }
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*w/8;
    cuspedArch(f,x,10.947,.104,w/8,.252,.033);
    floralBoss(f,carved,pale,x+w/16,10.924,.141,.119,5);
  }
  // Channel and carved terminal projecting below the middle arch.
  f.box(band,base,0,11.422,.681,.242,.16,1.062);
  for(const s of [-1,1])f.box(carved,pale,s*.109,11.565,.713,.073,.175,1.046);
  floralBoss(f,carved,pale,0,11.39,1.239,.163,6);
}

// MP-180 ways 972295230/231/238/239/240, © OpenStreetMap contributors,
// ODbL 1.0 https://www.openstreetmap.org/copyright. Each outer toe and
// its taller inner pinnacle have different axes.
const posts=[[68.54,-21.14,69.76,-22.27],[64.55,-21.09,64.63,-22.87],[60.055,-21.165]];
function pier(batch,[x,z,X,Z]){
  if(X!==undefined){
    const angle=Math.atan2(x-X,Z-z),depth=Math.hypot(x-X,z-Z);
    const f=elevation(batch,wall(x,z,angle));
    for(const [lo,hi,r] of [[.04,1.33,.861],[1.33,4.25,.764],[4.25,6.49,.614],[6.49,9.24,.437]]){
      const d=depth-.861;
      const [u,,v]=f.point(0,lo,d);
      turn(batch,u,v,[[lo,r],[hi-.16,r,pale,stone],[hi-.09,r+.091,base],
        [hi+.023,r+.091,trim],[hi+.164,r-.07,base],[hi+.164,0,pale]],4,angle);
      f.box(stone,pale,0,(hi+lo)/2,d/2-.13,r*1.84,hi-lo,d+.26);
    }
    for(const s of [-1,1]){
      const g=elevation(batch,(u,y,v)=>f.point(s*.218+(u+s*v)/Math.SQRT2,y,depth-.642+(v-s*u)/Math.SQRT2));
      for(const k of [-1,1])g.box(carved,trim,k*.214,7.647,.043,.075,2.278,.094);
      cuspedArch(g,0,8.771,.069,.426,.358,.042);
      ogee(g,carved,pale,0,8.79,.109,.537,.681,.049);
    }
    crocketedSpire(batch,f,0,9.255,depth-.861,3.545,.436);
  }
  const g=elevation(batch,wall(x,z,Math.PI));
  g.box(stone,pale,0,6.666,0,.751,13.292,.709);
  if(X===undefined){
    for(const [lo,hi,r] of [[.04,2.301,.783],[2.301,6.498,.624],[6.498,9.21,.412]]){
      turn(batch,x,z,[[lo,r],[hi-.126,r,pale,stone],[hi-.047,r+.074,base],
        [hi+.069,r+.074,trim],[hi+.15,r-.088,base],[hi+.15,0,pale]],5,-Math.PI/2);
    }
    crocketedSpire(batch,g,0,9.256,.469,3.573,.277);
  }
  for(const s of [-1,1]){
    g.box(carved,trim,s*.292,10.16,.391,.098,5.958,.144);
    crocketedSpire(batch,g,s*.294,12.367,.372,1.879,.144);
  }
  cuspedArch(g,0,12.393,.397,.554,.538,.053);
  crocketedSpire(batch,g,0,13.3,0,3.5,.422);
}

export function sacristy(batch){
  for(const p of posts)pier(batch,p);
  for(let i=1;i<posts.length;i++){
    const [x,z]=posts[i-1],[X,Z]=posts[i],w=Math.hypot(X-x,Z-z);
    const f=elevation(batch,wall((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)));
    recessedBay(f,{width:w,lo:.04,hi:11.74,sill:2.793,head:10.104,span:2.152,
      rise:1.659,lights:3,depth:.391,glaze:infill},shoulders);
    for(const h of [1.092,2.094,2.258])f.box(band,base,0,h,.059,w,.129,.231);
    parapet(f,w);
  }
}

// The short diagonal return has just two narrow shafts. Its parapet
// changes back to the rounded four-lobed openings of the aisle.
function pairedHead(f,span,y,rise,z){
  for(const sign of [-1,1])cuspedArch(f,sign*span/4,y,z,span/2,.334,.043);
  f.ring(carved,pale,0,y+rise*.486,z,.171,.07,16);
}

export function sacristyReturn(batch,f,w){
  recessedBay(f,{width:w,lo:.04,hi:11.974,sill:2.69,head:9.981,span:1.144,
    rise:1.164,lights:2,depth:.408},pairedHead);
  for(const y of [1.09,2.094,2.258,11.781,11.975,13.148])
    f.box(band,y>10?trim:base,0,y,.114,w,.156,.367);
  quatrefoilRail(f,w,3,12.559,.152);
  pier(batch,[56.42,-21.23,57.44,-22.73]);
}

// MP-180 ways 972295233–236, 242 and 243. The northeast projection
// turns twice around the diagonal buttress. Its middle face looks out
// towards Urban Tower. The narrow fold to the west is solid.
const fold=[[55.85,-21.77],[54.015,-24.825,55.28,-26.13],
  [50.89,-26.09,51.11,-27.68],[48.65,-25.53,48.63,-27.16],[44.05,-25.37]];

function plinth(f,w,vent){
  const course=.416;
  for(let i=0;i<6;i++){
    const y=(i+.5)*course;
    const seam=((i%2?.27:-.16)+.062*Math.sin(i))*w;
    for(const side of [-1,1]){
      const end=side*w/2;
      const tint=[0x958981,0x807b78,0xb6a694,0x726e6b,0xab9d92][(5+i+side)%5];
      f.pane(stone,tint,(end+seam)/2,y,.009,Math.abs(end-seam)-.008,course-.008);
    }
  }
  for(const y of [.217,2.411,2.556])f.box(band,base,0,y,.112,w,.134,.273);
  if(!vent)return;
  // The two low grilles in 80649081 have stepped rectangular surrounds.
  for(const s of [-1,1]){
    f.box(band,pale,s*.376,.847,.113,.134,1.133,.258);
    f.box(band,trim,s*.304,.847,.179,.063,1.069,.113);
    f.box(band,pale,0,.847+s*.507,.142,.997,.122,.306);
  }
  f.pane('metal',0x292728,0,.847,.027,.649,.958);
  for(let j=-3;j<=3;j++)f.box('metal',0x47423f,j*.083,.847,.071,.027,.938,.043);
}

export function northProjection(batch){
  const d=elevation(batch);
  for(let j=1;j<fold.length;j++){
    identify(batch,j===3?'exterior.aisles':'exterior.aisles.north.paired');
    const [x,z]=fold[j-1],[X,Z]=fold[j],w=Math.hypot(X-x,Z-z);
    const f=elevation(batch,wall((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)));
    if(j===3)f.box(stone,pale,0,6,-.112,w,12,.224);
    else recessedBay(f,{width:w,lo:j===4?1.86:.04,hi:11.985,sill:j===4?3.377:2.934,sillDrop:.357,
      head:10.056,span:1.166,rise:1.17,lights:2,depth:.387},pairedHead);
    if(j===4){
      // KE-WM-43629211. The crypt opening lies left of the twin lights.
      const [px,pz]=rakocziPlaque;
      const centre=((px-(x+X)/2)*(X-x)+(pz-(z+Z)/2)*(Z-z))/w;
      const u=centre-1.278;
      const frame=wall((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x));
      memorial(elevation(batch,(a,b,c)=>frame(centre+a,b,c)),u-centre);
      for(const side of [-1,1]){
        const edge=u+side*.553,end=side*w/2;
        f.pane(stone,pale,(edge+end)/2,.93,0,Math.abs(end-edge),1.86);
        for(const y of [.49,.612])f.box(band,base,(edge+end)/2,y,.054,Math.abs(end-edge),.12,.19);
      }
      f.pane(stone,base,u,.22,0,1.106,.44);
      for(const y of [2.837,2.94])f.box(band,trim,0,y,.04,w,.091,.17);
    }else plinth(f,w,j<3);
    for(const y of [11.714,11.871,12.011,13.116])f.box(band,y<11.8?base:trim,0,y,.116,w,.141,.402);
    const count=Math.max(2,Math.round(w/1.129));
    for(let i=0;i<count;i++)openQuatrefoil(f,(i+.5-count/2)*w/count,12.564,.053,w/count,.988,.191,pale);
    if(j<4)pier(batch,fold[j]);
  }
  // Cap only the area outside the old lean-to. The vault line and
  // all existing room surfaces stay on the original inner chord.
  identify(batch,'exterior.aisles');
  const at=([x,z])=>[x,12.15,z];
  const a=at(fold[0]),b=at(fold[1]),c=at(fold[2]),e=at(fold[3]);
  const m=at([51.5,-26.18]),n=at([48.39,-24.95]);
  d.quad('standing',0x61504a,a,b,m,m);
  d.quad('standing',0x61504a,m,c,e,n);
  d.quad('standing',0x61504a,n,e,at(fold[4]),at(fold[4]));
}
