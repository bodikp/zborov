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
    for(const s of [-1,1]){
      const g=elevation(batch,(u,y,v)=>f.point(s*r/2+(u+s*v)/Math.SQRT2,y,tip-r/2+(v-s*u)/Math.SQRT2));
      const span=r*1.067;
      for(const sign of [-1,1])g.box(carved,trim,sign*span/2,lo+h/2,.031,.078,h,.108);
      const spring=hi-(lo<5?.442:.779);
      smallArch(g,0,spring,.094,span,.328,.048);
      if(lo<5)continue;
      ogee(g,carved,pale,0,spring,.126,span+.072,.6,.048);
      crocketedSpire(batch,g,0,spring+.459,.058,hi>22?1.881:2.314,w*.213);
    }
  }
  crocketedSpire(batch,f,0,23.517,depth*(full?.284:.48),3.593,.363);
}

export function upperBay(batch,f,w,withPier){
  recessedBay(f,{width:w,lo:12.02,hi:23.4,sill:14.03,head:21.69,span:Math.min(2.91,w*.574),
    lights:3,rise:2.382,depth:.417});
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
      const tint=[0x79879e,0x718297,0x8792a5,0x7a8b9a][(j*7+k)%4];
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
  const start=i===1?2.254:0;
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
}

// The stair lantern in KE-WM-54777435 has open pointed heads and a
// short stepped cap. The taller pinnacle stands beside the lantern.
export function southLantern(batch,x,z){
  const r=1.251*Math.cos(Math.PI/8),width=2*r*Math.tan(Math.PI/8);
  turn(batch,x,z,[[20.03,0],[20.03,1.251,base],[20.171,1.317,trim],
    [20.266,1.251,base],[22.71,1.251,pale,stone],[22.82,1.342,base],[22.938,1.319,trim],
    [23.01,1.251,base],[23.01,0,pale]]);
  for(let i=0;i<8;i++){
    const f=elevation(batch,wall(x,z,i*Math.PI/4));
    if(i%2===1){
      f.box(band,base,0,21.891,r+.024,.631,1.134,.105);
      f.pane('glass',0x262420,0,21.881,r+.082,.426,.816);
    }
    for(const s of [-1,1]){
      f.box(stone,pale,s*(width+.486)/4,23.784,r-.116,(width-.486)/2,1.552,.232);
      const point=(t,d)=>[s*.243*(2*Math.cos(t*Math.PI/3)-1),24.56+.523*Math.sin(t*Math.PI/3),d];
      for(let j=0;j<10;j++){
        const a=point(j/10,r),b=point((j+1)/10,r);
        f.quad(stone,pale,a,b,[b[0],25.087,r],[a[0],25.087,r]);
        f.quad(band,base,a,b,point((j+1)/10,r-.232),point(j/10,r-.232));
      }
      f.pane(stone,pale,s*(width+.486)/4,24.823,r,(width-.486)/2,.527);
    }
  }
  // An arris and a recessed jamb on both sides of the arched lights.
  // The cap continues the polygon of the shaft, with a small finial.
  for(let i=0;i<8;i++){
    const g=elevation(batch,wall(x,z,i*Math.PI/4));
    for(const side of [-1,1]){
      g.box(carved,trim,side*.274,23.765,r+.026,.066,1.61,.096);
      g.box(carved,pale,side*.442,23.985,r+.032,.083,2.055,.084);
      g.box(band,base,side*.274,24.547,r+.058,.116,.079,.122);
    }
    smallArch(g,0,24.542,r+.045,.573,.452,.04);
  }
  const roof=[[25.018,0],[25.018,1.319,base],[25.149,1.352,trim]];
  for(let i=0;i<5;i++){
    const y=25.149+i*.271,r=1.341-i*.225;
    roof.push([y+.213,r-.237,base],[y+.271,r-.191,pale]);
  }
  turn(batch,x,z,[...roof,[26.633,.091,base],[26.743,.124,trim],[26.876,0,base]]);
  turn(batch,x,z,[[26.65,.081],[26.953,.067,base,carved],[27.002,.142,trim,carved],
    [27.09,.095,pale,carved],[27.144,.128,base,carved],[27.241,0,pale,carved]]);
  const f=elevation(batch,wall(x-1.121,z+.543));
  f.box(stone,pale,0,22.756,.153,.493,5.483,.651);
  for(const s of [-1,1])f.box(carved,trim,s*.211,22.756,.491,.106,5.483,.129);
  crocketedSpire(batch,f,0,25.43,.115,2.757,.294);
}
