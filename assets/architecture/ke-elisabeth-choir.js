// KE-WM-54777435 and KE-WM-3915086. The south porch, transept and choir
// have separate setbacks but their open parapets share a common level.
import {recessedBay,smallArch,crocketedSpire,quatrefoilRail} from './ke-elisabeth-bays.js';
import {elevation,wall,turn} from './stonework.js';
import {floralBoss,ogee,moulding,openQuatrefoil} from './gothic.js';

const pale=0xd4c8b4,base=0xa99982,trim=0xe7dcc7;
const stone='dressedCourse',band='bandStone',carved='carvedStone';

function cornice(f,w,pendants=false){
  for(const [y,h,d] of [[22.997,.217,.362],[23.199,.167,.504],[24.348,.149,.357]])
    f.box(band,y>23?trim:base,0,y,.104,w+.06,h,d);
  if(!pendants){
    quatrefoilRail(f,w,Math.round(w/1.156),23.779,.143);
    return;
  }
  // The projecting drip course carries a pierced rail with a spout
  // between the middle pair of loops (KE-WM-53530624).
  const count=w<4?2:4,p=w/count;
  for(let i=0;i<count;i++){
    const u=(i+.5-count/2)*p;
    openQuatrefoil(f,u,23.779,.043,p,.962,.192,pale);
  }
  for(const [y,h,d] of [[22.814,.087,.233],[23.067,.092,.363],[23.296,.074,.405]])
    f.box(band,trim,0,y,d/2,w+.039,h,d);
  f.box(carved,pale,0,23.813,.174,.131,1.075,.283);
  const spout=(t,k)=>[k*(.099+.048*t),23.211-.134*t+.048*t*t,.19+t*1.045];
  for(const s of [-1,1]){
    const lip=(t,k)=>spout(t,k).map((q,i)=>i===1?q+.102:q);
    f.quad(carved,base,spout(0,s),spout(1,s),lip(1,s),lip(0,s));
    f.quad(carved,pale,lip(0,s),lip(1,s),lip(1,s*.55),lip(0,s*.55));
    f.quad(carved,base,lip(0,s*.55),lip(1,s*.55),spout(1,s*.55),spout(0,s*.55));
    f.quad(carved,pale,spout(0,s),spout(1,s),[0,22.981,1.235],[0,22.756,.19]);
  }
  f.quad(carved,base,spout(0,-1),spout(1,-1),spout(1,1),spout(0,1));
  floralBoss(f,carved,pale,0,23.033,1.221,.133,5);
  const pitch=w/5;
  for(let i=-2;i<=2;i++){
    const u=i*pitch;
    smallArch(f,u,22.314,.102,pitch,.527,.057);
    if(i===2)continue;
    const x=u+pitch/2;
    f.box(carved,pale,x,22.011,.078,.077,1.69,.152);
    floralBoss(f,carved,trim,x,21.146,.162,.181,6);
  }
}

// KE-WM-54777435. At each setback the lower shaft continues into
// the next stage as a tall pinnacle. The exposed arrises carry darker
// turned-back leaves, and the shoulder behind is divided by blind arches.
function shoulder(batch,f,tip,lo,hi,w,r){
  const dark=0x857562,h=hi-lo;
  const section=(u,y,d)=>f.point(u,y,tip+d);
  for(const side of [-1,1]){
    const back=elevation(batch,(u,y,d)=>section(side*(w/2+d),y,-r-.31-side*u));
    for(const i of [-1,0,1]){
      const x=i*.194;
      smallArch(back,x,hi-.51,.026,.194,.183,.022);
      back.box(carved,trim,x-.097,lo+h/2-.129,.026,.034,h-.44,.062);
    }
    // A roll at each corner returns under the weathering.
    const [x,,z]=section(side*r*.88,lo,-r*.811);
    turn(batch,x,z,[[lo,.081],[lo+.141,.102,dark,band],[lo+.246,.065,pale,band],
      [hi-.246,.065,pale,carved],[hi-.19,.104,dark,band],[hi-.126,.103,trim,band]],8);
  }
  const height=h*.937,depth=.075;
  crocketedSpire(batch,f,0,lo+.034,tip+depth,height,w*.352);
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const t=.155+i*.073,y=lo+.034+t*height;
      const u=side*w*.352*(.886-(t-.126)*1.084);
      const p=(a,b,c)=>[u+side*a,y+b,tip+depth+c];
      const fold=p(.104,.068,.073),toe=p(-.035,-.033,.008),end=p(.118,.151,.022);
      // Curl the tip back over the leaf instead of a straight spike.
      moulding(f,carved,dark,t=>[u+side*(.062+.053*Math.sin(3.44*t)),
        y+.075-.062*Math.cos(3.44*t)],tip+depth+.04,.043,6,5);
      for(const sign of [-1,1]){
        const edge=p(.068,.08,sign*.093);
        f.quad(carved,dark,toe,p(-.029,.024,sign*.053),edge,fold);
        f.quad(carved,sign===1?base:pale,fold,edge,p(.091,.14,sign*.051),end);
      }
    }
    floralBoss(f,carved,dark,side*.123,lo+height*.827,tip+depth+.06,.123,5);
  }
}

// Each buttress has a straight back and two angled faces meeting at the
// mapped toe. Above each setback a pair of pinnacles flanks the new shaft.
function support(batch,f,depth,full){
  const [a,,b]=f.point(0,0,0),[c,,d]=f.point(1,0,0),angle=Math.atan2(d-b,c-a);
  const courses=full?[[.06,1.31,1.27,1],[1.31,4.29,1.19,.977],[4.29,9.23,1.05,.931],
    [9.23,14.31,.941,.838],[14.31,18.58,.761,.672],[18.58,23.48,.627,.455]]:
    [[12.16,17.76,.866,1],[17.76,23.48,.657,.734]];
  for(const [lo,hi,w,k] of courses){
    const tip=depth*k,r=w*.608,stem=tip-r,h=hi-lo;
    f.box(stone,pale,0,lo+h/2,stem/2-.104,w,h,stem+.208);
    f.box(band,base,0,hi,stem/2,w+.123,.182,stem+.16);
    const [x,,z]=f.point(0,0,stem);
    turn(batch,x,z,[[lo,r],[hi-.121,r,pale,stone],[hi-.047,r+.092,base],
      [hi+.074,r+.092,trim],[hi+.193,r-.044,base],[hi+.193,0,pale]],4,angle);
    if(lo<4)continue;
    if(full&&lo>9)shoulder(batch,f,tip,lo,hi,w,r);
    for(const s of [-1,1]){
      const g=elevation(batch,(u,y,v)=>f.point(s*r/2+(u+s*v)/Math.SQRT2,y,tip-r/2+(v-s*u)/Math.SQRT2));
      const span=r*1.067;
      for(const sign of [-1,1])g.box(carved,trim,sign*span/2,lo+h/2,.031,.078,h,.108);
      const spring=hi-(lo<5?.442:.779);
      smallArch(g,0,spring,.094,span,.328,.048);
      if(lo<5){
        if(full)ogee(g,carved,trim,0,spring,.125,span+.064,.519,.042);
        continue;
      }
      ogee(g,carved,pale,0,spring,.126,span+.072,.6,.048);
      if(!full)crocketedSpire(batch,g,0,spring+.459,.058,hi>22?1.881:2.314,w*.213);
    }
  }
  crocketedSpire(batch,f,0,23.517,depth*(full?.284:.48),3.593,.363);
}

export function upperBay(batch,f,w,withPier){
  // Keep the glass in front of the outward face of the vault springing.
  recessedBay(f,{width:w,lo:12.02,hi:23.4,sill:14.03,head:21.69,span:Math.min(2.91,w*.574),
    lights:3,rise:2.382,depth:.364});
  f.pane(stone,pale,0,17.71,-.54,w,11.38);
  cornice(f,w);
  if(withPier)support(batch,elevation(batch,(x,y,z)=>f.point(x+w/2,y,z)),.948,false);
}

export function southReturn(batch,sign){
  // From either street the narrower outer window belongs to the porch.
  // The main arm behind it has one central opening over the aisle vault.
  const angle=-sign*Math.PI/2;
  const porch=elevation(batch,wall(38.6+sign*4.12,9.13,angle));
  recessedBay(porch,{width:5.54,lo:9.97,hi:23.06,sill:14.02,head:20.94,span:2.214,
    lights:2,rise:2.078,depth:.401});
  porch.pane(stone,pale,0,16.52,-.48,5.54,13.1);
  for(const t of [-1,1])porch.box(stone,pale,t*2.744,16.52,-.24,.072,13.1,.48);
  cornice(porch,5.54,true);
  const arm=elevation(batch,wall(38.7+sign*5.708,1.205,angle));
  recessedBay(arm,{width:10.45,lo:11.99,hi:23.39,sill:14.63,head:21.47,span:3.113,
    lights:3,rise:2.421,depth:.387});
  for(const t of [-1,1])arm.box(stone,pale,t*5.208,17.69,-.296,.056,11.4,.592);
  cornice(arm,10.45);
  for(const z of [6.32,11.72]){
    const edge=elevation(batch,wall(38.6+sign*4.12,z,angle));
    support(batch,edge,.902,false);
  }
  support(batch,elevation(batch,wall(38.7+sign*5.509,6.186,angle)),1.128,false);
}

// MP-180 parts 972295268–272 and 972295257. © OpenStreetMap
// contributors, ODbL 1.0. Keep the roof perimeter and ridge fixed.
const toes=[[63.85,-1.82],[67.06,-1.9],[71.6,-3.48],[74.62,-7.12],
  [74.78,-11.67],[71.92,-15.7]];
function apsePier(batch,x,z,i){
  const [u,v]=toes[i],dx=u-x,dz=v-z;
  support(batch,elevation(batch,wall(x,z,Math.atan2(-dx,dz))),Math.hypot(dx,dz),true);
}

// Above the three lancets two foils sit diagonally beneath a third
// upright one. All three reveal the same dark glazing as the shafts.
function choirHead(f,span,spring,rise,z){
  const pitch=span/3;
  for(let i=-1;i<=1;i++){
    const x=i*pitch;
    smallArch(f,x,spring,z,pitch,.378,.038);
    for(const side of [-1,1]){
      const trefoil=t=>[x+side*pitch*(.445-.292*t),spring+.197+.084*Math.sin(3.94*t)];
      moulding(f,carved,base,trefoil,z+.029,.028,9);
    }
    for(const s of [-1,1]){
      const head=t=>[x+s*pitch*(Math.cos(t*Math.PI/3)-.5),spring+.551*Math.sin(t*Math.PI/3)];
      moulding(f,carved,trim,head,z+.045,.042,12);
    }
  }
  const foil=(x,y,r,rotation)=>{
    const loop=t=>{
      const a=t*2*Math.PI,w=r*(.792+.208*Math.cos(4*a));
      return [x+w*Math.cos(a+rotation),spring+y+w*Math.sin(a+rotation)];
    };
    moulding(f,carved,base,loop,z-.016,.059,48);
    moulding(f,carved,trim,loop,z+.04,.038,48);
  };
  for(const s of [-1,1]){
    foil(s*span*.202,.857,span*.193,Math.PI/4);
    moulding(f,carved,pale,t=>[s*span*(.166-.166*Math.sin(Math.PI*t)),spring+1.278*t],z,.05,18);
    moulding(f,carved,pale,t=>[s*span*(.427-.427*t),spring+.713+.624*Math.sin(Math.PI*t/2)],z,.049,18);
    moulding(f,carved,pale,t=>[s*.434*Math.sin(Math.PI*t),spring+1.322+(rise-1.322)*t],z,.038,18);
  }
  foil(0,1.743,.391,0);
}

// Fourteen panels between the steep sill and the three arches.
// Map the outer face in panel coordinates so no motif straddles a
// mullion. The inward painted lights have their own geometry and UVs.
function choirPanes(f,{span,sill,spring,rise,depth}){
  const bars=14,pitch=span/3,h=(spring-sill)/bars,z=-depth;
  f.arch('glass',0x6a7490,0,spring,z,span,rise,rise);
  for(let j=0;j<bars;j++){
    const y=sill+j*h;
    if(j)f.box('metal',0x342f30,0,y,z+.025,span,.045,.048);
    for(let k=0;k<3;k++){
      const x=(k-1.5)*pitch;
      // Variations between adjacent patches of leaded glass in
      // 53530624. Avoid a continuous blue reflection from sill to head.
      const tint=[0x948e85,0x81848a,0x9a9b95,0x898780,0x858a89][(j*j+3*k+j*k)%5];
      const uv=(u,v)=>[.8*(k+u),1.2*(j+v)];
      f.quad('glass',tint,[x,y,z],[x+pitch,y,z],[x+pitch,y+h,z],[x,y+h,z],1,
        [uv(0,0),uv(1,0),uv(1,1),uv(0,1)]);
      for(const sign of [-1,1])
        f.box('metal',0x615448,x+pitch*(.5+sign*.369),y+h/2,z+.009,.014,h,.018);
    }
  }
  // The fillet on each mullion projects in front of the saddle bars.
  for(const sign of [-1,1]){
    f.box(carved,trim,sign*pitch/2,(sill+spring)/2,z+.175,.052,spring-sill,.056);
    f.box(band,pale,sign*pitch/2,sill+.042,z+.073,.16,.084,.265);
  }
}

export function choirFacet(batch,f,i,w,x,z){
  // The first straight run is split by the extra support beside the
  // stair turret. Only its eastern half opens into the sanctuary.
  const start=i===1?2.43:0;
  if(i<6){
    const g=elevation(batch,(u,y,d)=>f.point(u+start/2,y,d));
    recessedBay(g,{width:w-start,lo:0,hi:23.36,sill:5.02,sillDrop:.59,head:19.948,glaze:choirPanes,
      span:Math.min(2.037,(w-start)*.588),lights:3,rise:2.375,depth:.385},choirHead);
    if(start){
      f.pane(stone,pale,(start-w)/2,11.68,0,start,23.36);
      apsePier(batch,x-w+start,z,0);
    }
    f.pane(stone,pale,0,11.68,-.472,w+.082,23.36);
  }else f.box(stone,pale,0,11.68,-.28,w+.13,23.36,.56);
  for(const y of [1.3,4.29])f.box(band,trim,0,y,.068,w+.14,.21,.314);
  cornice(f,w,true);
  if(i<toes.length)apsePier(batch,x,z,i);
  // The north side has two more shafts silhouetted above the sacristy
  // (80649081). Their bases disappear into its lean-to roof.
  if(i===6||i===7){
    const angle=i===6?Math.PI*1.055:Math.PI;
    support(batch,elevation(batch,wall(i===6?x:63.83,z,angle)),1.537,false);
  }
}

// KE-WM-80649081 shows courses running up to the inclined blocks
// of a second arch within each blind recess. The recessed face has
// neither a projecting surround nor a bottom sill above the lean-to.
export function blindClerestory(batch,f,w,withPier){
  const half=w*.358,spring=18.964,rise=2.771,low=12.02,top=23.4,depth=.173;
  f.pane(stone,pale,0,(low+top)/2,-.54,w+.019,top-low);
  f.arch(stone,0xeadecd,0,low,-depth,2*half,spring+rise-low,rise);
  for(const sign of [-1,1]){
    f.pane(stone,pale,sign*(w/2+half)/2,(low+top)/2,0,w/2-half,top-low);
    f.quad(band,base,[sign*half,low,0],[sign*half,low,-depth],
      [sign*half,spring,-depth],[sign*half,spring,0]);
    const arc=(t,r=0,z=0)=>[sign*(half-r)*(2*Math.cos(t*Math.PI/3)-1),
      spring+(rise-r*1.16)*Math.sin(t*Math.PI/3)/Math.sin(Math.PI/3),z];
    for(let j=0;j<9;j++){
      const a=j/9,b=(j+1)/9,A=arc(a),B=arc(b);
      f.quad(stone,pale,A,B,[B[0],top,0],[A[0],top,0]);
      f.quad(band,base,A,arc(a,0,-depth),arc(b,0,-depth),B);
      const start=a+.0013,end=b-.0013;
      f.quad(band,[0xd9ccb7,0xe2d6c1,0xd6ccbf][j%3],arc(start,0,-.16),
        arc(end,0,-.16),arc(end,.268,-.16),arc(start,.268,-.16));
    }
  }
  for(const [y,h,d] of [[23.007,.164,.243],[23.228,.254,.391],[24.372,.125,.317]])
    f.box(band,trim,0,y,d*.36,w+.016,h,d);
  for(let i=-2;i<=2;i++)openQuatrefoil(f,i*w/5,23.824,.071,w/5,.993,.186,pale);
  for(const s of [-1,1])f.box(carved,base,s*w*.2,23.076,.237,.176,.279,.406);
  if(withPier)support(batch,elevation(batch,(x,y,z)=>f.point(x-w/2,y,z)),1.137,false);
}
