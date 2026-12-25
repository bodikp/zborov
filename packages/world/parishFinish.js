// Contemporary work on the parish pair. +Z faces each street portal.
// See docs/landmarks/{margaret,chapel}/versions/2026.md for source decisions.
import {Group} from 'three'
import {painter,tint} from './villageCraft.js'
import {panel,pigment} from './landmarkFinish.js'

const {PI,cos,sin,sqrt}=Math,quarter=PI/4,half=PI/2
const ivory=0xeee8d9,lime=0xe2dbcb,stone=0xcbbda3,ochre=0xd5aa72,
      lead=0x494747,iron=0x222328,shade=0x231e1a,copper=0x68736e

// An arch is a succession of cross-sections through the reveal. All radii
// are measured from the spring line. For a lancet the centres move apart.
function arch({Q},y,sections,point=0,from=-1,to=1,n=20){
 const at=(i,r,d)=>{
  const a=half*(from+(to-from)*i/n),x=sin(a)
  return [x*r,y+r*(point?sqrt(Math.max(0,(1+point)**2-(Math.abs(x)+point)**2)):cos(a)),d]
 }
 for(let i=0;i<n;i++){
  for(let j=1;j<sections.length;j++){
   const [r0,d0]=sections[j-1],[r,d,c,m='wall']=sections[j]
   Q(m,c,at(i,r0,d0),at(i+1,r0,d0),at(i+1,r,d),at(i,r,d),.96)
  }
 }
}
function segment({Q},c,x,y,X,Y,d,w,m='plain'){
 const s=w*.5/Math.hypot(X-x,Y-y),u=(y-Y)*s,v=(X-x)*s
 Q(m,c,[x-u,y-v,d],[X-u,Y-v,d],[X+u,Y+v,d],[x+u,y+v,d])
}
function surround(P,a,y,bottom,r,profile,point=0,fill=true){
 const f=P.turned(0,0,a),{Q}=f
 if(fill){
  const d=profile[0][1]
  Q('plain',shade,[-r,bottom,d],[r,bottom,d],[r,y,d],[-r,y,d])
  arch(f,y,[[.0001,d],[r,d,shade,'plain']],point)
 }
 arch(f,y,profile,point)
 for(const s of [-1,1])for(let i=1;i<profile.length;i++){
  const [u,z]=profile[i-1],[v,t,c,m='wall']=profile[i]
  Q(m,c,[s*u,bottom,z],[s*v,bottom,t],[s*v,y,t],[s*u,y,z])
 }
 return f
}

function dial(P,a){
 const f=P.turned(0,0,a),{B}=f,y=27.34
 B('plain',0x787776,0,y,4.31,2.13,1.94,.099)
 B('plain',0xe9e9e6,0,y,4.375,2,1.81,.035)
 // Engraved chapter ring and hands. The displayed time is illustrative.
 for(let i=0;i<60;i++){
  const t=i*PI/30,x=sin(t),v=cos(t),length=i%5?.029:.122
  segment(f,iron,.7*x,y+.7*v,(.7-length)*x,y+(.7-length)*v,4.401,i%5?.014:.041)
  segment(f,lead,.735*x,y+.735*v,.735*sin(t+PI/30),y+.735*cos(t+PI/30),4.402,.015)
 }
 for(const [t,r,w] of [[-1.3,.51,.072],[1.22,.66,.046]]){
  const x=sin(t),v=cos(t)
  segment(f,iron,-.15*x,y-.15*v,r*x,y+r*v,4.413,w)
  segment(f,iron,.53*r*x,y+.53*r*v,.79*r*x,y+.79*r*v,4.416,w*2)
 }
 B('plain',iron,0,y,4.427,.146,.146,.044)
}

function lancet(P,a,y,large){
 const r=large?.535:.27,base=y-(large?1.25:.84),spring=y+(large?.58:.52),splay=large?.33:.25
 const w=r+splay
 const f=surround(P,a,spring,base,r,[[r,4.267],[r+.045,4.328,0x4b433b],
  [w-.057,4.375,0xb9ac91],[w,4.383,stone],[w+.18,4.392,stone],[w+.18,4.231,lime]],.31)
 const {B,Q}=f
 B('metal',lead,0,base,4.334,2*w+.086,.045,.221)
 P.sill(4.25*sin(a),base-.19,4.25*cos(a),2*w+.36,a)
 B('wall',stone,0,base-.104,4.287,2*w+.36,.17,.182)
 // Inclined sheet blades narrow inside the pointed head.
 const pitch=large?.156:.127
 for(let h=base+.036;h<spring+r*1.10;h+=pitch){
  const k=Math.max(0,(h+pitch*.66-spring)/r)
  const x=r*(sqrt(Math.max(0,1.31**2-k*k))-.31)
  if(x<.02)break
  Q('plain',large?0xb2b1af:0x766d64,[-x,h,4.342],[x,h,4.342],[x,h+pitch*.84,4.272],[-x,h+pitch*.84,4.272],.44)
 }
}

function portal(P){
 const f=surround(P,0,2.51,.06,1.025,[[1.025,4.164],[1.045,4.31,0x948776],
  [1.083,4.376,stone],[1.114,4.332,0xb7a78f],[1.22,4.35,lime],[1.252,4.4,stone],[1.29,4.37,lime],[1.29,4.237,stone]],0,false)
 const {B,Q}=f
 for(const s of [-1,1]){
  B('wall',stone,s*1.17,.272,4.35,.39,.51,.38)
  for(const y of [.16,.48,.57,2.49,2.57])B('wall',tint(stone,.85),s*1.17,y,4.36,.44,.058,.411)
  for(const y of [.12,.23,.34,.45,.56,.67,.78,.89,.99])B('wall',stone,s*1.163,y+1.42,4.378,.196,.009,.029)
  for(const [t,c] of [[0,lead],[.072,stone],[.171,lead]]){
   segment(f,c,1.49*s,4.068+t,.46*s,4.865+t,4.56,.088)
   Q('wall',stone,[1.49*s,4.068+t,4.56],[.46*s,4.865+t,4.56],[.46*s,4.865+t,4.24],[1.49*s,4.068+t,4.24])
  }
  const roll=panel(P,.299*s,4.529)
  roll.arc(lead,0,4.28,.074,.074,.012,.027)
  roll.arc(stone,0,4.28,.072,.072,.021,.022)
  B('wall',stone,.31*s,4.191,4.41,.188,.173,.19)
 }
 for(const [y,w,h,c] of [[3.868,2.83,.11,stone],[3.973,2.98,.095,0x786e60],[4.048,3.09,.065,lead]]){
  B('wall',c,0,y,4.391,w,h,.392)
 }
 B('wall',stone,0,4.27,4.39,.33,.391,.34)
 for(const [y,w] of [[4.466,.43],[4.56,.26],[4.68,.19],[4.81,.143]])B('wall',0x998d77,0,y,4.402,w,.117,w)
 B('plain',lead,0,5.011,4.4,.067,.32,.07)
 B('plain',lead,0,5.045,4.4,.232,.059,.083)
}

// The red porch in LM-MARG-06 and -31 is low enough to leave the upper
// lights visible. MP-167 separates its eaves from the two polygonal bays.
// Coordinates are in the tower frame. The hidden roof returns are estimates.
function parishBays(P){
 const clay=0x9f5541
 function bay(ring,centre,h,rise,c,window){
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length]
   const dx=X-x,dz=Z-z,w=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
   const {B,Q,f}=P.turned((X+x)/2,(Z+z)/2,a)
   const edge=t=>f(w*t,h,0)
   const top=t=>[centre[0]+(dx*t)*.002,h+rise,centre[1]+(dz*t)*.002]
   P.face('metal',c,edge(-.5),edge(.5),top(.5),top(-.5),.84)
   B('metal',lead,0,h-.065,-.069,w+.05,.13,.16)
   if(i===ring.length-1)continue
   const y=h-.1
   B('wall',ivory,0,(y-.5)/2,-.426,w+.196,y+.5,.462)
   B('wall',stone,0,.284,-.208,w+.076,.862,.132)
   B('wall',tint(ivory,.91),0,y-.106,-.186,w+.135,.247,.276)
   const [u,,v]=f(0,0,-.426)
   P.rect(u,(y-.5)/2,v,w+.196,y+.5,.462,a)
   const opening=(at,b,t,r,door=false)=>{
    const wood=0x63361e
    const {Q,B}=P.turned(u+cos(a)*at,v-sin(a)*at,a)
    const fill=door?'oak':'glass',color=door?wood:0x202323
    B(fill,color,0,(t+b)/2,.257,2*r,t-b,.049)
    arch({Q},t,[[.0001,.281],[r,.281,0x1b1919,'plain'],[r+.098,.357,stone],[r+.133,.248,lime]],door?0:.35)
    for(const s of [-1,1])B('wall',stone,s*(r+.05),(b+t)/2,.298,.1,t-b,.127)
    B('metal',lead,0,b,.305,2*r+.25,.054,.28)
    B('oak',wood,0,(b+t+r)/2,.308,.059,t+r-b,.074)
    B('oak',wood,0,t,.306,2*r,.061,.067)
    if(door)for(const s of [-1,1])B('glass',0x312e2c,r*.506*s,t-.515,.294,r*.813,.922,.022)
   }
   if(c===clay){
    if(!i)opening(.2,.113,1.927,.727,true)
    if(i===2)for(const at of [-1.83,0,1.83])opening(at,1.25,2.456,.213)
   }else if(window.includes(i)){
    opening(0,2.867,h-1.91,.388)
    B('wall',lime,.5*w-.262,3.644,.027,.52,7.73,.717)
    Q('metal',0x8a9593,[.5*w-.58,7.51,.452],[.5*w+.052,7.51,.452],[.5*w+.052,7.907,-.211],[.5*w-.58,7.907,-.211])
   }
  }
 }
 bay([[6.177,-6.784],[10.801,-6.784],[12.292,-8.532],[12.292,-15.88],[6.191,-15.88]],[7.31,-10.873],3.672,1.708,clay,[])
 bay([[6.423,-14.821],[9.884,-14.821],[11.946,-16.394],[11.946,-19.517],[10.46,-21.419],[6.421,-21.7]],[8.77,-18.124],9.22,2.139,copper,[1,2,3])
 bay([[4.766,-21.556],[7.12,-21.709],[8.96,-23.244],[8.96,-26.131],[6.171,-28.134],[4.784,-28.134]],[5.955,-24.837],8.944,2.365,copper,[2,3])
 bay([[-6.421,-22.44],[-8.616,-22.224],[-10.192,-20.993],[-10.192,-18.124],[-8.698,-16.58],[-6.412,-16.58]],[-7.813,-19.471],9.016,1.873,copper,[1,2,3])
 bay([[-6.411,-16.782],[-9.318,-16.782],[-9.318,-5.998],[-6.408,-5.998]],[-6.387,-11.961],6.498,1.45,copper,[])
}


function tower(P){
 parishBays(P)
 const B=P.block,D=P.round
 for(let j=0;j<4;j++){
  const a=j*half,{B,Q}=P.turned(0,0,a)
  for(const y of [18.5,23.45])lancet(P,a,y,true)
  if(!j)for(const y of [9.23,13.93])lancet(P,a,y,false)
  // The pale quoins alternate at each return, above the lower plain stage.
  for(const s of [-1,1])for(let n=0;n<31;n++){
   const w=(n+j)%2?.45:.75
   B('wall',n%3?0xe3d9c2:0xe9deca,s*(4.26-w/2),11.035+n*.49,4.24,w,.489,.04)
  }
  B('wall',ivory,0,27.071,4.066,8.49,2.184,.384)
  Q('wall',ivory,[-2.117,28.14,4.262],[2.117,28.14,4.262],[.003,30.44,4.262],[-.003,30.44,4.262])
  dial(P,a)
  // Continuous cornice, sheet returns over the clock gable, and small cross.
  for(const s of [-1,1]){
   B('wall',0xb7a98d,3.19*s,28.163,4.261,2.37,.144,.445)
   B('metal',lead,3.229*s,28.265,4.284,2.374,.094,.514)
   Q('metal',0x8f9a9c,[2.14*s,28.3,4.54],[2.14*s,28.3,1.98],[0,30.547,1.98],[0,30.547,4.54])
   for(const [y,c] of [[28.08,stone],[28.21,lime],[28.3,lead]])
    segment({Q},c,2.14*s,y,0,y+2.25,4.541,.127)
  }
  B('metal',0xb9b6ad,0,30.703,4.406,.066,.476,.066)
  B('metal',0xb9b6ad,0,30.752,4.406,.321,.064,.072)
  // A hooded vent follows each inclined roof face, with cheek flashings.
  const z=2.19
  B('plain',shade,0,32.64,z,.632,1.229,.038)
  for(let i=0;i<9;i++)B('plain',lead,0,32.137+.122*i,z+.029,.616,.064,.058)
  for(const s of [-1,1]){
   Q('metal',0xc5cccd,[.34*s,32,z+.044],[.34*s,32,1.93],[.34*s,33.26,1.42],[.34*s,33.26,z+.044])
   Q('metal',0x797d7d,[.45*s,33.238,z+.128],[.45*s,33.238,1.34],[0,33.559,1.34],[0,33.559,z+.128])
   segment({Q},lead,.45*s,33.238,0,33.559,z+.133,.089)
  }
 }
 for(const y of [15.6,21,26]){
  B('wall',stone,0,y-.083,0,8.71,.148,8.71)
  B('metal',lead,0,y+.016,0,8.867,.091,8.867)
  if(y===26)B('wall',0xb3a58e,0,25.784,0,8.649,.115,8.649)
 }
 // Stepped corner supports. The two front diagonals reach towards the
 // street. Their sloped weatherings are visible in both M02 and M03.
 for(const s of [-1,1]){
  const {B,Q}=P.turned(4.58*s,4.58,s*quarter)
  for(const [lo,hi,d] of [[-.49,8.18,1.214],[8.18,13.04,1.018]]){
   B('wall',0xd5ccb9,0,(lo+hi)/2,d-1.29,1.34,hi-lo,2.58)
   for(let h=Math.max(0,lo)+.68;h<hi;h+=.627)B('wall',0xbeb69e,0,h,d,1.33,.012,.016)
   B('wall',stone,0,hi-.07,d-.091,1.46,.133,.33)
   const rise=hi>10?1.09:.249,back=hi>10?-1.329:.658
   Q('metal',0x9da1a0,[-.76,hi,d+.161],[.76,hi,d+.161],[.76,hi+rise,back],[-.76,hi+rise,back])
   for(const t of [-1,1])Q('wall',lime,[.664*t,hi-.01,d+.133],[.664*t,hi-.01,back],[.664*t,hi+rise,back],[.664*t,hi+.008,d+.133])
  }
  B('wall',0xd9c9ab,0,.417,.52,1.443,.908,1.52)
 }
 portal(P)
 P.roof('metal',copper,0,28.227,0,8.741,8.741,1.233,4.001,4.001)
 D('metal',0xd3d8dc,0,0,28.72,3.028,.092,10.78,8,PI/8)
 finial(P,39.5,1.47,true)
 // LM-MARG-31 and M01. The belfry on the nave ridge has a dark open
 // drum under a flared, weathered roof and a separate finial.
 D('metal',0x37413f,0,-17.5,13.15,1.006,1.006,3.31,8,PI/8)
 for(let i=0;i<8;i++){
  const {B}=P.turned(0,-17.5,i*quarter)
  B('plain',iron,0,15.38,.937,.472,1.42,.048)
  for(const s of [-1,1])B('metal',copper,.271*s,15.411,.967,.067,1.52,.083)
  B('metal',lead,0,15.492,.972,.531,.055,.067)
 }
 for(const [y,r,R,h] of [[16.28,1.107,1.61,.194],[16.474,1.61,1.109,1.023],[17.497,1.109,.076,4.036]])D('metal',0x5b786e,0,-17.5,y,r,R,h,8,PI/8)
 D('plain',iron,0,-17.5,21.533,.039,.032,1.21,8)
 D('metal',0x827867,0,-17.5,21.686,.067,.209,.178)
 D('metal',0x827867,0,-17.5,21.864,.209,.069,.178)
 B('plain',iron,0,22.472,-17.5,.482,.05,.04)
 // Weatherings along the nave supports return into the body of the wall.
 for(const s of [-1,1])for(const z of [-8.43,-13.59,-18.75,-23.91]){
  const {Q,B}=P.turned(6.55*s,z,s*half)
  B('wall',stone,0,4.6,.434,1.121,.117,.904)
  Q('metal',0x858987,[-.59,6.909,.936],[.59,6.909,.936],[.59,7.614,-.06],[-.59,7.614,-.06])
  for(const t of [-1,1])Q('wall',ivory,[.498*t,6.796,.823],[.498*t,6.796,-.02],[.498*t,7.566,-.02],[.498*t,6.96,.823])
 }
}

function finial(P,y,h,double=false){
 const d=double?.285:.138
 P.round('plain',iron,0,0,y,.053,.022,h,8)
 for(let k=0;k<6;k++){
  const r=i=>d*Math.max(.05,sin(i*PI/6))
  P.round('metal',double?0x8c8272:lead,0,0,y+h*.316+k*d/3,r(k),r(k+1),d/3,12)
 }
 P.block('plain',iron,0,y+h*.856,0,.553,.045,.055)
 if(double)P.block('plain',iron,0,y+h*.952,0,.357,.046,.061)
}

// Stepped octagonal courses. The radii are measured at the vertices.
function courses(P,profile,folds=0,door=false){
 for(let i=1;i<profile.length;i++){
  const [y,r]=profile[i-1],[Y,R,c,m='wall']=profile[i]
  if(!door)P.round(m,c,0,0,y,r,R,Y-y,8,PI/8)
  else for(let j=0;j<8;j++){
   const {Q}=P.turned(0,0,j*quarter)
   const edge=(r,h,s)=>[s*r*sin(PI/8),h,r*cos(PI/8)]
   if(j)Q(m,c,edge(r,y,-1),edge(r,y,1),edge(R,Y,1),edge(R,Y,-1))
   else for(const s of [-1,1])Q(m,c,edge(r,y,s),[s*.733,y,r*cos(PI/8)],[s*.733,Y,R*cos(PI/8)],edge(R,Y,s))
  }
  if(folds)for(let j=0;j<8;j++){
   const {Q}=P.turned(0,0,j*quarter)
   for(let k=0;k<folds;k++){
    const u=(2*k/folds-1)*sin(PI/8)
    const p=(r,y,t)=>[r*u+t,y,r*cos(PI/8)+.012]
    Q('plain',0x424846,p(r,y,-.013),p(r,y,.013),p(R,Y,.013),p(R,Y,-.013))
   }
  }
 }
}

function fanlight(P,a,y,r){
 const f=P.turned(0,0,a),{B,Q}=f
 arch(f,y,[[.0001,3.529],[r,3.529,shade,'plain']])
 arch(f,y,[[r,3.524],[r+.017,3.608,0x907254],[r+.066,3.654,ochre],
  [r+.123,3.633,0xe4bb83],[r+.156,3.666,ochre],[r+.179,3.644,ochre],[r+.184,3.471,ochre]])
 for(const t of [-quarter,0,quarter])segment(f,0x4d3a32,0,y,r*sin(t),y+r*cos(t),3.558,.037)
 Q('wall',ochre,[-.089,y+r-.03,3.684],[.089,y+r-.03,3.684],[.142,y+r+.223,3.686],[-.142,y+r+.223,3.686])
 P.sill(3.5*sin(a),y-.144,3.5*cos(a),2*r+.367,a)
 B('wall',ochre,0,y-.067,3.552,2*r+.367,.154,.19)
 B('wall',0xc69c67,0,y-.013,3.584,2*r+.426,.056,.243)
}

function east(P){
 const f=P.turned(0,0,PI),{B}=f
 // Stop the slab below the string course. LM-159 has four fittings and
 // a circular relief. The inscription is not readable in this view.
 B('stone',0x96948d,0,.852,3.539,1.073,1.732,.105)
 B('plain',0x87827b,0,.485,3.603,1.033,.946,.046)
 B('plain',0xa39f92,0,1.307,3.603,1.042,.684,.046)
 for(const s of [-1,1]){
  B('wall',lime,s*.667,1.233,3.548,.286,1.636,.195)
  B('stone',0x978e80,s*.667,2.034,3.59,.302,.142,.218)
  for(const h of [.234,1.326]){
   const f=P.turned(-s*.36,-3.639,PI)
   f.B('plain',iron,0,h+.072,.001,.058,.065,.05)
   arch(f,h,[[.051,.032],[.068,.032,iron,'plain']],0,-2,2,16)
  }
 }
 arch(f,1.317,[[.29,3.631],[.304,3.632,0x948d7c,'plain'],[.317,3.634,lime,'plain']],0,-2,2,32)
 B('wall',lime,0,1.818,3.55,1.57,.251,.186)
 B('wall',stone,0,2.002,3.55,1.617,.15,.211)
 B('wall',0x8a8071,0,2.112,3.603,1.913,.095,.264)
 B('wall',0xcbbda6,0,2.183,3.634,1.992,.05,.261)
 B('wall',stone,0,2.317,3.571,.193,.282,.211)
 B('wall',0x9b9182,0,2.483,3.599,.268,.064,.245)
 for(const s of [-1,1]){
  arch(f,1.798,[[.809,3.494],[.809,3.654,0x867d6f],[.849,3.686,stone],[.924,3.68,0x998d78],[.965,3.743,lime],[.976,3.503,stone]],0,.217*s,.741*s,12)
 }
}
function chapel(P){
 const D=P.round
 // LM-ANNE-38 and M01 put the warm pigment on the mouldings. The
 // August 2012 sequence constrains their shape under the earlier paint.
 courses(P,[[-.62,3.864],[.409,3.864,0xbeb19b],[.46,3.814,stone],
  [.478,3.807,lime]],0,true)
 courses(P,[[4.159,3.773],[4.185,3.877,ochre],[4.225,3.887,ochre],[4.26,3.939,ochre],
  [4.299,3.948,ochre],[4.32,3.879,ochre],[4.354,3.912,ochre],[4.369,3.825,ochre],
  [4.707,3.825,ivory],[4.74,3.889,ochre],[4.791,3.892,ochre],[4.815,3.965,ochre],
  [4.872,3.966,ochre],[4.911,4.014,ochre],[4.96,4.019,ochre],[5.11,4.13,ochre],
  [5.154,4.192,ochre],[5.22,4.199,ochre],[5.267,4.253,lead,'metal'],[5.30,4.256,lead,'metal']])
 for(let i=0;i<8;i++){
  const t=i*quarter+PI/8
  for(const [y,h,w,r,d] of [[2.159,4.27,.329,3.719,.382],[4.102,.099,.401,3.728,.42],
   [4.185,.116,.443,3.75,.481],[4.293,.155,.496,3.769,.457],[4.539,.433,.364,3.73,.407],
   [4.805,.163,.516,3.821,.425],[5.032,.211,.62,3.909,.438]]){
   P.block('wall',ochre,r*sin(t),y,r*cos(t),w,h,d,t)
  }
 }
 // Clear the west doorway, including the plinth. The upper opening is
 // separated from the door arch by its own projecting sill.
 surround(P,0,2.07,.034,.601,[[.601,3.434],[.618,3.563,0xb49371],[.684,3.621,ochre],[.801,3.607,ochre],[.806,3.492,ochre]],0,false)
 P.block('wall',ochre,0,2.759,3.584,.174,.147,.109)
 fanlight(P,0,2.886,.554)
 for(const a of [-half,half])fanlight(P,a,2.701,.509)
 east(P)
 courses(P,[[5.3,4.259],[5.91,3.101,0x768078,'metal'],[6.736,1.816,0x717d78,'metal'],
  [7.171,1.206,copper,'metal'],[7.344,.878,copper,'metal']],4)
 // Octagonal lantern, inset lights, capital and folded cap.
 D('wall',ochre,0,0,7.318,.773,.773,1.481,8,PI/8)
 courses(P,[[7.31,.905],[7.382,.836,lead,'metal'],[7.421,.864,ochre],[7.439,.793,ochre]])
 for(let j=0;j<8;j++){
  const a=j*quarter
  const f=surround(P,a,8.18,7.494,.161,[[.161,.721],[.179,.776,0x8e7357],[.222,.803,ochre],[.264,.811,0xe3b77e],[.271,.691,ochre]])
  f.B('wall',ochre,0,7.469,.765,.519,.095,.14)
  f.B('plain',0x503a2a,0,7.819,.751,.341,.025,.029)
  f.B('plain',0x503a2a,0,7.866,.752,.017,.785,.024)
  const t=a+PI/8
  P.block('wall',ochre,.758*sin(t),8.021,.758*cos(t),.094,1.234,.105,t)
 }
 courses(P,[[8.563,.762],[8.622,.841,ochre],[8.688,.855,ochre],[8.738,.929,ochre],
  [8.773,.905,ochre],[8.872,.917,ochre],[8.931,.987,ochre],[9.025,1.011,ochre],[9.066,1.076,lead,'metal']])
 courses(P,[[9.066,1.076],[9.265,.932,copper,'metal'],[9.593,.533,copper,'metal'],
  [9.71,.262,copper,'metal'],[9.754,.077,copper,'metal'],[9.98,.048,lead,'metal']],2)
 finial(P,9.934,1.224)
}

export function parishFinish(maps,parent,index,[u,v,h,a],solids,coat){
 const detail=new Group(),isChapel=index===3
 const P=painter(maps,detail,solids,isChapel?'St Anne trim':'St Margaret trim')
 P.trace(isChapel?'51103425':'51103422')
 P.frame(u,v,a,h)
 P.coat(coat)
 if(isChapel)chapel(P)
 else tower(P)
 P.finish()
 detail.children.forEach(pigment)
 parent.add(detail)
}
