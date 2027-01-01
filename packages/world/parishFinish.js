// Contemporary work on the parish pair. +Z faces each street portal.
// See places/sk/localities/zborov/landmarks/{margaret,chapel}/2026/brief.md for source decisions.
import {parishInterior,finishFurnishings} from './parishInterior.js'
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
  const a=[s*u,bottom,z],b=[s*v,bottom,t],d=[s*v,y,t],e=[s*u,y,z]
  if(s<0)Q(m,c,b,a,e,d)
  else Q(m,c,a,b,d,e)
 }
 return f
}

function dial(P,a){
 const f=P.turned(0,0,a),{B}=f,y=27.34
 B('plain',0x787776,0,y,4.31,2.13,1.94,.099)
 B('plain',0xe9e9e6,0,y,4.375,2,1.81,.035)
 // The quarter marks are legible in LM-MARG-26. Time is illustrative.
 const glyphs={I:[[0,0]],V:[[-.059,0],[.059,0]],X:[[-.047,.047],[.047,-.047]]}
 for(const [label,x,h] of [['XII',0,.664],['III',.689,0],['VI',0,-.657],['IX',-.689,0]]){
  for(const [i,c] of [...label].entries()){
   const u=x+.116*(i-(label.length-1)/2)
   for(const [l,r] of glyphs[c])segment(f,iron,u+l,y+h+.106,u+r,y+h-.106,4.401,.028)
  }
 }
 arch(f,y,[[.001,4.402],[.292,4.402,0x89919b,'plain'],[.336,4.402,0x4c5257,'plain']],0,-2,2,32)
 for(let i=0;i<24;i++){
  const t=i*PI/12
  segment(f,lead,.354*sin(t),y+.354*cos(t),.438*sin(t),y+.438*cos(t),4.405,.019)
 }
 for(const [t,r,w] of [[-1.3,.51,.072],[1.22,.66,.046]]){
  const x=sin(t),v=cos(t)
  segment(f,iron,-.15*x,y-.15*v,r*x,y+r*v,4.413,w)
  segment(f,iron,.53*r*x,y+.53*r*v,.79*r*x,y+.79*r*v,4.416,w*2)
 }
 B('plain',iron,0,y,4.427,.146,.146,.044)
}

// The upper stages are hollowed into the tower. Each face runs up to the
// actual arched opening, including its soffit, splayed jambs and stone sill.
function towerFace(P,a,study){
 const f=P.turned(0,0,a),{Q,B}=f
 const panel=(l,b,r,t)=>Q('facade',0xfdf7e9,[l,b,4.25],[r,b,4.25],[r,t,4.25],[l,t,4.25])
 let cursor=a?10.82:study?3.59:3.58
 if(!a)B('wall',ivory,0,7.2,3.65,8.5,7.24,.04)
 function lancet(y,large){
  const r=large?.535:.248,base=y-(large?1.23:.84),spring=y+(large?.56:.46)
  const depth=3.69
  const w=r+(large?.46:.489),throat=r+(large?.122:.117)
  const top=spring+throat*1.35
  panel(-4.25,cursor,4.25,base)
  for(const sign of [-1,1]){
   panel(sign<0?-4.25:throat,base,sign<0?-throat:4.25,top)
  }
  const edge=i=>{
   const x=sin(i*PI/20)
   return [x*throat,spring+throat*sqrt(Math.max(0,1.31**2-(Math.abs(x)+.31)**2)),4.25]
  }
  for(let i=-10;i<10;i++){
   const l=edge(i),r=edge(i+1)
   Q('facade',0xfdf7e9,l,r,[r[0],top,4.25],[l[0],top,4.25])
  }
  cursor=top
  surround(P,a,spring,base,r,[[r,depth],[r,depth+.07,0x463f36],
   [throat,4.286,0xd5c9b0],[throat+.04,4.315,0xf7efd8],[w,4.31,0xe6dcc5],[w,4.241,lime]],.31)
  B('metal',lead,0,base,4.104,2*throat+.078,.044,.709)
  B('wall',0xe3d8bf,0,base-.089,4.258,2*w,.139,.11)
  P.sill(4.25*sin(a),base-.16,4.25*cos(a),2*throat,a)
  if(!large){
   for(const s of [-1,1])for(let h=base+.412;h<spring;h+=.421)
    segment(f,0x978d7d,s*(throat+.03),h,s*w,h,4.316,.013)
  }
  if(y<10){
   B('plain',0xb5b7b9,0,base+.58,3.999,.354,.372,.218)
   arch(f,base+.58,[[.001,4.11],[.116,4.11,0x868889,'plain'],[.14,4.11,0xd7d8db,'plain']],0,-2,2)
  }
  // Leave a dark pocket over the inclined blades.
  const pitch=large?.118:.091,d=depth+.137
  for(let h=base+.029;h<spring+(large?.262:.02);h+=pitch){
   const k=Math.max(0,(h+pitch*.81-spring)/r)
   const x=r*(sqrt(Math.max(0,1.31**2-k*k))-.31)
   const back=d-.082
   Q('plain',large?0x92908d:0x5b5851,[-x,h,d],[x,h,d],[x,h+pitch*.79,back],[-x,h+pitch*.79,back],.89)
   Q('plain',large?0xa4a09a:0x76736a,[-x,h-.014,d],[x,h-.014,d],[x,h,d],[-x,h,d])
  }
 }
 if(!a)for(const y of [9.23,13.93])lancet(y,false)
 if(!study||a!==PI)lancet(18.5,true)
 lancet(23.45,true)
 panel(-4.25,cursor,4.25,26.003)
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
   segment(f,c,1.49*s,4.068+t,.46*s,4.865+t,4.56,.063)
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

// On each side of the post the flat end of the scroll faces inward.
// The roll crosses its crown before descending around the outer edge.
// Each section carries the exposed carved edge back into a stone drum.
function volute(Q,side){
 const face=(...v)=>Q('wall',stone,...(side<0?v.reverse():v))
 const point=(t,r,z)=>[side*(.296+r*cos(t)),4.249+r*sin(t),z]
 const disk=t=>point(t,.106,4.482)
 for(let i=0;i<48;i++){
  const u=disk(i*PI/24),v=disk((i+1)*PI/24)
  const centre=point(0,0,4.482)
  face(u,v,centre,centre)
  face(u,[u[0],u[1],4.36],[v[0],v[1],4.36],v)
 }
 const section=i=>{
  const t=i/96,a=2.093-3.8*PI*t,r=.111-.104*t,w=.025-.019*t
  const z=4.543-.026*t
  return [[-1,4.457],[-1,z-.009],[-.79,z],[.74,z],[1,z-.009],[1,4.457]]
   .map(([d,depth])=>point(a,r+d*w,depth))
 }
 let prev=section(0)
 for(let i=1;i<=96;i++){
  const next=section(i)
  for(let j=1;j<next.length;j++)face(prev[j-1],next[j-1],next[j],prev[j])
  prev=next
 }
 for(const i of [0,96]){
  const p=section(i)
  if(i)p.reverse()
  face(p[0],p[1],p[4],p[5])
  face(p[1],p[2],p[3],p[4])
 }
}

// LM-MARG-08. Spring and abacus sit at different levels. Return the
// nested beads into the plinth and continue them around the archivolt.
function westPortal(P){
 const f=surround(P,0,2.47,.55,.95,[[.95,4.15],[.95,4.31,stone],
  [1.227,4.31,lime],[1.227,4.38,stone],[1.33,4.38,stone],[1.33,4.23,stone]],0,false)
 const {B,Q}=f
 // Carry each roll around its mitre to the inner edge of the jamb.
 for(const [r,w,h] of [[.979,.024,.713],[1.044,.026,.645],[1.12,.033,.581]]){
  const section=Array.from({length:11},(_,i)=>{
   const a=i*PI/10
   return [r-w*cos(a),4.309+.053*sin(a),stone]
  })
  arch(f,2.47,section)
  for(const s of [-1,1])for(let i=1;i<section.length;i++){
   const [x,z]=section[i-1],[X,Z]=section[i]
   const a=[s*x,h+r-x,z],b=[s*X,h+r-X,Z]
   Q('wall',stone,a,b,[s*X,2.47,Z],[s*x,2.47,z])
   Q('wall',stone,a,b,[s*.95,b[1],Z],[s*.95,a[1],z])
  }
 }
 // Separate lining between masonry and the moving door.
 arch(f,2.47,[[.909,4.168],[.909,4.212,0x694022],[.952,4.212,0x694022]])
 arch(f,2.47,[[.95,4.309],[.95,4.39,stone],[1.18,4.39,stone],[1.18,4.3,stone]],0,-.075,.075,4)
 for(const s of [-1,1]){
  const post=(x,y,w,h,z)=>B('wall',stone,s*x,y,(4.23+z)/2,w,h,z-4.23)
  post(2.98,.34,2.44,.73,4.36)
  post(2.98,.715,2.48,.14,4.42)
  post(2.98,.812,2.5,.054,4.47)
  post(1.16,.302,.4,.544,4.39)
  // Continuous bullnose and paired small beads. Close each exposed end.
  const rolls=[[.14,.018,.092],[.192,.02,.112],[.285,.071,.135],
   [.389,.026,.082],[.47,.024,.092],[.539,.033,.052]]
  for(const [y,h,depth] of rolls){
   const bead=(i,x)=>{
    const a=PI*(i/12-.5)
    return [s*x,y+h*sin(a),4.378+depth*cos(a)]
   }
   for(let j=0;j<12;j++){
    Q('wall',stone,bead(j,.953),bead(j,1.367),bead(j+1,1.367),bead(j+1,.953))
    for(const x of [.953,1.367]){
     const u=bead(j,x),v=bead(j+1,x)
     Q('wall',stone,u,v,[v[0],v[1],4.37],[u[0],u[1],4.37])
    }
   }
  }
  post(1.11,2.526,.354,.065,4.43)
  for(let j=0;j<6;j++)post(.936+j*.069,2.582,.042,.047,4.50)
  post(1.11,2.634,.41,.058,4.53)
  // Raking cornices with separate projecting lip, fascia and returns.
  const rake=[[0,4.24],[0,4.46],[.037,4.50],[.059,4.46],[.086,4.52],
   [.109,4.48],[.175,4.48],[.197,4.56],[.245,4.56],[.245,4.24]]
  const point=(i,t)=>{
   const [h,z]=rake[i]
   return [s*(t?.525+h*.1:1.27+h*1.322),3.853+t*.787+h+(1-t)*.195*(1-h/.245),z]
  }
  for(let i=1;i<rake.length;i++){
   const face=(...p)=>Q('wall',stone,...(s>0?p.reverse():p))
   face(point(i-1,0),point(i-1,1),point(i,1),point(i,0))
   for(const t of [0,1]){
    const a=point(i-1,t),b=point(i,t)
    if(a[1]!==b[1])face(a,b,[b[0],b[1],4.23],[a[0],a[1],4.23])
   }
  }
  post(.302,4.143,.208,.21,4.41)
  post(.17,4.157,.063,.225,4.447)
  volute(Q,s)
 }
 // Horizontal shelf, projecting square block, three diminishing steps,
 // neck, cornice and turned stone under the cross. LM-MARG-08, top centre.
 const course=(lo,hi,w,z)=>B('wall',stone,0,(lo+hi)/2,(4.23+z)/2,w,hi-lo,z-4.23)
 for(const row of [
  [3.813,3.847,2.62,4.36],[3.847,3.886,2.7,4.41],[3.886,3.936,2.78,4.43],
  [3.936,3.987,2.84,4.5],[3.987,4.045,2.98,4.58],[4.045,4.275,.276,4.39],
  [4.275,4.424,.31,4.518],[4.424,4.46,.284,4.507],[4.46,4.496,.256,4.49],
  [4.496,4.541,.222,4.467],[4.541,4.694,.193,4.423],[4.694,4.722,.206,4.458],
  [4.722,4.752,.225,4.474],[4.752,4.774,.195,4.452]
 ])course(...row)
 const baluster=[[4.774,.083],[4.806,.091],[4.84,.095],[4.862,.093],
  [4.882,.08],[4.888,.064],[4.93,.064],[4.941,.082],[4.97,.091],
  [4.997,.087],[5.018,.072],[5.035,.037],[5.049,.022]]
 for(let i=1;i<baluster.length;i++){
  const [y,r]=baluster[i-1],[top,R]=baluster[i]
  P.round('wall',stone,0,4.417,y,r,R,top-y,32)
 }
 B('plain',lead,0,5.162,4.415,.04,.294,.05)
 B('plain',lead,0,5.191,4.415,.153,.037,.05)
 // The narrow sill and its front lip sit on the continuous facing.
 B('wall',stone,0,.058,4.286,1.94,.056,.332)
 B('wall',stone,0,.101,4.265,1.94,.03,.23)
 B('plain',lead,0,.05,4.46,1.94,.018,.035)
}

// Mirrored movable leaves. The folded angle is estimated.
export function parishDoorLeaf([u,v,h,a],side){
 const group=new Group(),brush=painter({},group,[],'St Margaret outer leaf')
 brush.frame(u,v,a,h)
 const hinge=.973*side
 const local=brush.turned(hinge,4.135,0)
 const B=(m,c,x,y,z,w,H,d)=>local.B(m,c,side*x-hinge,y,z-4.135,w,H,d)
 const Q=(m,c,...points)=>{
  if(side<0)points.reverse()
  local.Q(m,c,...points.map(([x,y,z])=>[side*x-hinge,y,z-4.135]))
 }
 const wood=0x694022
 const rail=(x,X,y,Y,z=4.17,d=.071)=>B('plain',wood,(x+X)/2,(y+Y)/2,z-d/2,X-x,Y-y,d)
 rail(0,.17,.116,2.51)
 rail(.83,.973,.116,2.51)
 rail(.17,.83,.116,.328)
 rail(.17,.83,1.116,1.33)
 rail(.17,.83,2.092,2.329)
 rail(.009,.056,.12,3.266,4.196,.028)
 for(let i=0;i<6;i++)rail(.17+i*.11,.278+i*.11,.32,1.12,4.13)
 for(const y of [.328,1.116,1.33,2.092,2.329])rail(.153,.846,y-.017,y+.017,4.187,.04)
 for(const x of [.17,.83])for(const [y,Y] of [[.328,1.116],[1.33,2.092],[2.329,x<.5?3.099:2.51]])
  rail(x-.017,x+.017,y,Y,4.187,.04)
 // The right leaf has two glazed lights. Preserve the panes as
 // surfaces in neutral clay and leave the open half unobstructed.
 const pane=(l,r,b,t)=>Q('glass',lead,[l,b,4.124],[r,b,4.124],[r,t,4.124],[l,t,4.124])
 pane(.17,.83,1.33,2.092)
 pane(.17,.83,2.329,2.51)
 // The upper light has a flatter head than the outer perimeter.
 for(let i=0;i<32;i++){
  const at=(j,r,z)=>{
   const start=(r===.813||r===.847)?Math.asin(.153/r):0
   const t=start+(half-start)*j/32
   return [r*sin(t),2.51+(.59+(r-.813)*1.96)*cos(t),z]
  }
  const a=at(i,.813,4.124),b=at(i+1,.813,4.124)
  Q('glass',lead,a,b,[b[0],2.51,b[2]],[a[0],2.51,a[2]])
  for(const [[r,z],[R,Z]] of [[[.83,4.1],[.83,4.17]],[[.83,4.17],[.973,4.17]],
   [[.973,4.17],[.973,4.1]],[[.973,4.1],[.83,4.1]],[[.813,4.17],[.813,4.187]],[[.813,4.187],[.847,4.187]],[[.847,4.187],[.847,4.17]]])
   Q('plain',wood,at(i,r,z),at(i+1,r,z),at(i+1,R,Z),at(i,R,Z))
 }
 rail(0,.17,2.51,3.131)
 brush.finish()
 return group
}

// The red porch in LM-MARG-06 and -31 is low enough to leave the upper
// lights visible. MP-167 separates its eaves from the two polygonal bays.
// Coordinates are in the tower frame. The hidden roof returns are estimates.
function parishBays(P,hips){
 const clay=0x9f5541
 function bay(ring,centre,h,rise,c,window,oratory=false){
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length]
   const dx=X-x,dz=Z-z,w=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
   const {B,Q,f}=P.turned((X+x)/2,(Z+z)/2,a)
   const edge=t=>f(w*t,h,0)
   const top=t=>[centre[0]+(dx*t)*.002,h+rise,centre[1]+(dz*t)*.002]
   // Ridge returns into the nave roof. Keep the eastern hip apex fixed.
   const ridge=oratory?[4.12,12.65,centre[1]]:null
   const tip=t=>ridge&&((i===0&&t<0)||(i===4&&t>0)||i===5)?ridge:top(t)
   if(ridge&&i===0){
    // The lower apron turns diagonally up into the side of the nave
    // gutter in LM-MARG-06. Hidden returns are construction estimates.
    const foot=[5.82,h,z],bend=[6.64,10.91,z-1.25]
    const seam=[6.88,10.68,z-1.04],lip=[6.58,10.69,z-1.19]
    const tri=(a,b,d)=>P.face('metal',c,a,b,d,d,.84)
    tri(foot,edge(.5),seam)
    tri(edge(.5),tip(.5),seam)
    tri(seam,tip(.5),bend)
    tri(bend,tip(.5),ridge)
    tri(foot,seam,lip)
    tri(lip,seam,bend)
    tri(foot,lip,bend)
    tri(foot,bend,ridge)
   }else P.face('metal',c,edge(-.5),edge(.5),tip(.5),tip(-.5),.84)
   B('metal',lead,0,h-.065,-.069,w+.05,.13,.16)
   if(i===ring.length-1)continue
   const y=h-.1
   if(oratory&&window.includes(i)){
    // Split the masonry so that the jambs and soffit reveal real depth.
    const b=3.61,t=7.04,r=.258,d=-.195
    for(const side of [-1,1]){
     const width=w/2+.098-r
     B('wall',ivory,side*(r+width/2),(y-.5)/2,-.426,width,y+.5,.462)
    }
    B('wall',ivory,0,(b-.5)/2,-.426,2*r,b+.5,.462)
    B('wall',ivory,0,(y+t+r)/2,-.426,2*r,y-t-r,.462)
    const arc=j=>[r*Math.sin(j*PI/20),t+r*Math.cos(j*PI/20),d]
    for(let j=-10;j<10;j++){
     const a=arc(j),e=arc(j+1)
     Q('wall',ivory,a,e,[e[0],t+r,d],[a[0],t+r,d])
    }
    arch({Q},t,[[.001,-.56],[.163,-.56,shade,'plain'],[.163,-.44,stone],[r,d,ivory]])
    for(const side of [-1,1]){
     const a=side*r,e=side*.163
     Q('wall',ivory,[a,b,d],[e,b,-.44],[e,t,-.44],[a,t,d])
    }
    B('plain',shade,0,(b+t)/2,-.58,.326,t-b,.04)
    B('metal',lead,0,5.452,-.509,.355,.066,.118)
    B('metal',lead,0,b,-.313,.645,.068,.63)
    if(i<=2){
     const {B,Q}=P.turned(X,Z,i===1?1.23:1.62)
     B('wall',lime,0,3.36,.16,.62,8.12,1.06)
     B('wall',stone,0,3.77,.16,.72,.145,1.16)
     B('wall',stone,0,.13,.17,.74,1.35,1.17)
     Q('metal',lead,[-.37,7.42,.78],[.37,7.42,.78],[.37,8.16,-.23],[-.37,8.16,-.23])
     for(const u of [-.31,.31])Q('wall',ivory,[u,7.41,.69],[u,7.41,-.23],[u,8.14,-.23],[u,7.48,.69])
    }else{
     const x=w/2-.29
     B('wall',lime,x,3.66,-.024,.58,7.9,.74)
     B('wall',stone,x,b+.12,.07,.67,.108,.77)
     Q('metal',lead,[x-.34,7.61,.4],[x+.34,7.61,.4],[x+.34,8.09,-.25],[x-.34,8.09,-.25])
     for(const side of [-1,1]){
      const u=x+side*.29
      Q('wall',ivory,[u,7.6,.346],[u,7.6,-.2],[u,8.04,-.2],[u,7.64,.346])
     }
    }
   }else B('wall',ivory,0,(y-.5)/2,-.426,w+.196,y+.5,.462)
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
    for(let j=1;j<Math.ceil(w/.68);j++){
     const u=j/Math.ceil(w/.68)-.5
     const point=s=>[centre[0]+s*dx*.04,h+rise+.013,centre[1]+s*dz*.04]
     const e=s=>f(s*w,h+.013,0)
     P.face('metal',0x6e3a2c,e(u-.003),e(u+.003),point(u+.003),point(u-.003))
    }
    if(i===2)for(const at of [-1.83,0,1.83])opening(at,1.25,2.456,.213)
   }else if(!oratory&&window.includes(i)){
    opening(0,2.867,h-1.91,.388)
    B('wall',lime,.5*w-.262,3.644,.027,.52,7.73,.717)
    Q('metal',0x8a9593,[.5*w-.58,7.51,.452],[.5*w+.052,7.51,.452],[.5*w+.052,7.907,-.211],[.5*w-.58,7.907,-.211])
   }
  }
 }
 if(!hips)bay([[6.177,-6.784],[10.801,-6.784],[12.292,-8.532],[12.292,-15.88],[6.191,-15.88]],[7.31,-10.873],3.672,1.708,clay,[])
 // Exploratory south oratory, inferred from M01 and LM-MARG-07.
 if(hips){
  const [x,z]=hips[0]
  // First corner has a separate projecting pier facing the annex.
  const {B,Q}=P.turned(x-.11,z,.27)
  B('wall',lime,0,3.59,.15,.61,8.28,.89)
  B('metal',lead,0,7.74,.57,.7,.09,.15)
  Q('metal',lead,[-.35,7.78,.645],[.35,7.78,.645],[.35,8.41,-.2],[-.35,8.41,-.2])
  for(const u of [-.305,.305])Q('wall',ivory,[u,7.73,.59],[u,7.73,-.2],[u,8.39,-.2],[u,7.79,.59])
 }
 if(hips)bay([[6.423,hips[0][1]],...hips,[11.38,-21.53],[10.26,-23.29],[6.421,-23.7]],[8.34,-19.94],9.44,3.39,copper,[1,2,3,4],true)
 else bay([[6.423,-14.821],[9.884,-14.821],[11.946,-16.394],[11.946,-19.517],[10.46,-21.419],[6.421,-21.7]],[8.77,-18.124],9.22,2.139,copper,[1,2,3])
 bay([[4.766,-21.556],[7.12,-21.709],[8.96,-23.244],[8.96,-26.131],[6.171,-28.134],[4.784,-28.134]],[5.955,-24.837],8.944,2.365,copper,[2,3])
 bay([[-6.421,-22.44],[-8.616,-22.224],[-10.192,-20.993],[-10.192,-18.124],[-8.698,-16.58],[-6.412,-16.58]],[-7.813,-19.471],9.016,1.873,copper,[1,2,3])
 if(!hips)bay([[-6.411,-16.782],[-9.318,-16.782],[-9.318,-7.86],[-6.408,-7.86]],[-6.387,-11.961],7.312,2.283,copper,[])
}


// Façades beside the tower, visible in M02, M03 and LM-ANNE-38.
// Infer the obscured rear pitches, retaining the surveyed nave footprint.
function shoulders(P){
 for(const side of [-1,1]){
  const {B,Q}=P.turned(0,0,side*half)
  const edge=(z,h,x)=>[z*side,h,x]
  Q('facade',ivory,edge(4.253,0,7.19),edge(8.29,0,7.19),edge(8.29,8.671,7.19),edge(4.253,10.536,7.19))
  Q('wall',ivory,edge(4.253,0,4.25),edge(4.253,0,7.19),edge(4.253,10.536,7.19),edge(4.253,10.536,4.25))
  Q('metal',copper,edge(4.232,10.55,4.19),edge(4.232,10.55,7.39),edge(8.54,8.652,7.39),edge(8.54,8.652,4.19))
  Q('metal',lead,edge(4.232,10.55,7.39),edge(8.54,8.652,7.39),edge(8.54,8.516,7.39),edge(4.232,10.429,7.39))
  const z=7.32*side
  B('wall',ivory,z,3.636,7.469,.966,7.295,.884)
  for(const [y,width] of [[4.6,8.026],[7.23,7.92]]){
   B('wall',stone,z,y,width-.498,1.027,.144,1.016)
   Q('metal',0xb6c2c8,[z-.557,y,width],[z+.557,y,width],[z+.557,y+.511,7.126],[z-.557,y+.511,7.126])
  }
  P.rect(7.12*side,3.9,-6.228,.346,8.66,4.01)
  if(side>0){
   P.block('plain',0x232527,5.794,7.798,-4.217,.464,.646,.087)
   P.block('metal',lead,5.794,7.461,-4.183,.555,.034,.172)
  }
 }
}
function tower(P,study){
 const B=P.block,D=P.round
 const [lower,upper]=study?.supports??[6.38,12.59]
 parishBays(P,study?.hips)
 if(!study)shoulders(P)
 // M01 and M03 constrain the pitch. Keep the plan fixed to the
 // surveyed perimeter, including the short hip at the tower.
 const raise=study?.roof?.eave??0
 const rise=6.01+(study?.roof?.ridge??0)-raise
 const end=study?.roof?.end
 if(end!=null){
  // Keep the perimeter and tower hip fixed. The eastern ridge breaks
  // beside the turret in the long view, well before the chancel end.
  const corners=(w,h,near,far)=>[[-w,h,near],[w,h,near],[w,h,far],[-w,h,far]]
  const eave=corners(7.07,9.72+raise,-3.455,-24.005)
  const fascia=corners(7.07,9.56+raise,-3.455,-24.005)
  const peak=corners(.015,9.72+raise+rise,-5.39,end)
  for(const p of peak.slice(2))p[0]+=study.roof.axis??0
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   P.face('metal',0x647274,eave[i],eave[j],peak[j],peak[i],.86)
   P.face('oak',0x554434,fascia[i],fascia[j],eave[j],eave[i])
  }
  P.face('metal',0x647274,...peak)
  P.face('plain',0x403528,...fascia.reverse())
 }else P.roof('metal',0x647274,0,9.72+raise,-13.73,14.14,20.55,rise,.03,16.68)
 // M03 shows plaster rising right up to the flashing on this side.
 // Continue the side pitch across the corner of the hip, within the
 // original eave. On the opposite side M02 still shows the short hip.
 const outer=-7.07,inner=-4.206,z=-3.455
 const pitch=x=>9.72+raise+(x-outer)*rise/7.055
 const edge=x=>[x,pitch(x),z]
 // The face of the gable passes the horizontal fascia below the hip.
 // The vertical drip edge of the flashing overlaps the lime by 9 mm.
 const wall=(x,t)=>[x,t?pitch(x)-.095:-.29,z+.006]
 const lip=(x,dy=0)=>[x,pitch(x)+dy,z+.015]
 const back=[inner,pitch(inner),z-(inner-outer)*1.935/7.055]
 P.face('metal',0x647274,edge(outer),edge(inner),back,back)
 P.face('metal',lead,lip(outer,-.132),lip(inner,-.132),lip(inner),lip(outer))
 P.face('facade',ivory,wall(-6.926,0),wall(inner,0),wall(inner,1),wall(-6.926,1))
 P.face('wall',ivory,[-6.926,-.29,-4.275],wall(-6.926,0),wall(-6.926,1),[-6.926,9.74+(end==null?0:raise),-4.275])
 for(const s of [-1,1]){
  B('wall',ivory,s*6.541,9.494+raise,-13.861,.249,.217,19.27)
  B('wall',stone,s*6.657,9.56+raise,-13.861,.18,.108,19.27)
  B('metal',lead,s*6.995,9.651+raise,-13.73,.142,.165,20.55)
 }
 B('wall',0xfdf7e9,0,10.806,0,8.462,.028,8.462)
 B('plain',shade,0,18.42,0,7.29,15.18,7.29)
 for(let j=0;j<4;j++){
  const a=j*half,{B,Q}=P.turned(0,0,a)
  towerFace(P,a,study)
  // The pale quoins alternate at each return, above the lower plain stage.
  for(const s of [-1,1])for(let n=0;n<31;n++){
   const w=(n+j)%2?.45:.75
   B('wall',n%3?0xece4cf:0xefe6d4,s*(4.26-w/2),11.072+n*.485,4.238,w,.483,.034)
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
  const z=1.895
  B('plain',shade,0,32.64,z,.464,1.229,.038)
  for(let i=0;i<9;i++)B('plain',lead,0,32.137+.122*i,z+.029,.445,.064,.058)
  for(const s of [-1,1]){
   Q('metal',0xc5cccd,[.26*s,32,z+.044],[.26*s,32,1.74],[.26*s,33.26,1.42],[.26*s,33.26,z+.044])
   Q('metal',0x797d7d,[.344*s,33.238,z+.128],[.344*s,33.238,1.34],[0,33.559,1.34],[0,33.559,z+.128])
   segment({Q},lead,.344*s,33.238,0,33.559,z+.133,.089)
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
  for(const [lo,hi,d] of [[-.49,lower,1.356],[lower,upper,1.038]]){
   B('wall',0xe8dfcd,0,(lo+hi)/2,d-1.29,1.34,hi-lo,2.58)
   for(let h=Math.max(0,lo)+.68;h<hi;h+=.627)B('wall',0xb9ac97,0,h,d,1.33,.009,.012)
   B('wall',stone,0,hi-.07,d-.091,1.46,.133,.33)
   const rise=hi>10?1.79:.419,back=hi>10?-1.329:.658
   B('metal',0xbfc6ce,0,hi-.021,d+.151,1.52,.066,.037)
   Q('metal',0xdce3e9,[-.76,hi,d+.161],[.76,hi,d+.161],[.76,hi+rise,back],[-.76,hi+rise,back])
   for(const t of [-1,1]){
    // Fold the edge down along the rake, then return it over the stone.
    const p=(x,y,z)=>[t*x,hi+y,z]
    Q('metal',0x888f90,p(.76,0,d+.161),p(.76,-.065,d+.161),p(.76,rise-.065,back),p(.76,rise,back))
    Q('metal',lead,p(.76,-.065,d+.161),p(.684,-.055,d+.151),p(.684,rise-.055,back),p(.76,rise-.065,back))
    Q('wall',lime,p(.664,-.01,d+.133),p(.664,-.01,back),p(.664,rise,back),p(.664,.008,d+.133))
   }
  }
  B('wall',0xd9c9ab,0,.417,.52,1.443,.908,1.52)
 }
 if(study)westPortal(P)
 else portal(P)
 P.roof('metal',0xadb9bc,0,28.227,0,8.741,8.741,1.233,4.001,4.001)
 D('metal',0xd3d8dc,0,0,28.72,3.028,.092,10.78,8,PI/8)
 // In M02 and M03 both crossbars clear the ball by a visible gap.
 if(study){
  D('plain',iron,0,0,39.5,.071,.046,2.9,10)
  for(let k=0;k<10;k++){
   const r=i=>.391*Math.max(.04,sin(i*PI/10))
   D('metal',0x8c8272,0,0,39.668+k*.081,r(k),r(k+1),.081,16)
  }
  for(const [y,width] of [[41.11,1.43],[41.841,1.235]]){
   B('plain',iron,0,y,0,width,.108,.094)
   for(const s of [-1,1])B('plain',iron,s*width*.46,y,0,.071,.214,.096)
  }
 }else finial(P,39.5,1.47,true)
 // LM-MARG-31 and M01. The belfry on the nave ridge has a dark open
 // drum under a flared, weathered roof and a separate finial.
 const [tx,tz]=study?[-.76,-16.69]:[0,-17.5]
 const lift=1.56+(study?.roof?.turret??0)
 B('metal',0x333b39,tx,14.805+lift/2,tz,1.866,3.31+lift,1.866)
 B('metal',0x566259,tx,(study?14.286:14.643)+lift,tz,2.013,.094,2.013)
 for(let i=0;i<4;i++){
  const {B,Q}=P.turned(tx,tz,i*half)
  if(study){
   const base=14.49+lift,t=15.52+lift
   arch({Q},t,[[.001,.94],[.273,.94,iron,'plain'],[.32,.99,copper],[.354,.95,lead]],.27)
   for(const side of [-1,1])B('metal',copper,side*.31,(t+base)/2,.966,.07,t-base,.068)
   for(let k=0;k<17;k++){
    const y=base+k*.078
    const r=.27*Math.sqrt(Math.max(0,1-(Math.max(y-t,0)/.322)**2))
    Q('metal',lead,[-r,y,1],[r,y,1],[r,y+.074,.945],[-r,y+.074,.945])
   }
   B('metal',lead,0,base,.969,.79,.07,.11)
   continue
  }
  B('plain',iron,0,15.38+lift,.937,.472,1.42,.048)
  for(const s of [-1,1])B('metal',copper,.271*s,15.411+lift,.967,.067,1.52,.083)
  B('metal',lead,0,15.492+lift,.972,.531,.055,.067)
 }
 if(study)ridgeCap(P,tx,tz,lift)
 else{
  const roof=[[16.28,1.107,1.61,.194],[16.474,1.61,1.109,1.023],[17.497,1.109,.076,4.036]]
  for(const [y,r,R,h] of roof){
   D('metal',0x59776a,tx,tz,y+lift,r,R,h,8,PI/8)
   for(let j=0;j<8;j++){
    const {Q}=P.turned(tx,tz,j*quarter)
    for(const u of [0,sin(PI/8)]){
     const edge=(r,y,s)=>[u*r+s*.016,y+lift,r*cos(PI/8)+.018]
     Q('metal',0x405653,edge(r,y,-1),edge(r,y,1),edge(R,y+h,1),edge(R,y+h,-1))
    }
   }
  }
  D('plain',iron,tx,tz,21.533+lift,.039,.032,1.21,8)
  D('metal',0x827867,tx,tz,21.686+lift,.067,.209,.178)
  D('metal',0x827867,tx,tz,21.864+lift,.209,.069,.178)
  B('plain',iron,tx,22.472+lift,tz,.482,.05,.04)
  B('plain',iron,tx,22.653+lift,tz,.332,.035,.039)
 }
 // Weatherings along the nave supports return into the body of the wall.
 for(const s of [-1,1])for(const z of [-8.43,-13.59,-18.75,-23.91]){
  if(study&&z>-15)continue
  const {Q,B}=P.turned(6.55*s,z,s*half)
  B('wall',stone,0,4.6,.434,1.121,.117,.904)
  Q('metal',0x858987,[-.59,6.909,.936],[.59,6.909,.936],[.59,7.614,-.06],[-.59,7.614,-.06])
  for(const t of [-1,1])Q('wall',ivory,[.498*t,6.796,.823],[.498*t,6.796,-.02],[.498*t,7.566,-.02],[.498*t,6.96,.823])
 }
}

// Study of LM-MARG-06 and 07. Square soffit, rolled lip, two pitches,
// separate neck and rounded orb. Keep the old centre and orb elevation.
function ridgeCap(P,x,z,lift){
 const profile=[[16.434,.925],[16.5,1.145],[16.54,1.145],[16.94,.919],[17.34,.77],[21.19,.057]]
 for(let i=1;i<profile.length;i++){
  const [b,r]=profile[i-1],[t,R]=profile[i]
  P.round('metal',copper,x,z,b+lift,r*sqrt(2),R*sqrt(2),t-b,4,quarter)
  if(i<3)continue
  for(let j=0;j<4;j++){
   const {Q}=P.turned(x,z,j*half)
   const p=(w,h,d)=>[w-.02+d,h+lift,w+.008]
   Q('metal',lead,p(r,b,0),p(r,b,.028),p(R,t,.028),p(R,t,0))
  }
 }
 P.round('metal',lead,x,z,21.18+lift,.064,.055,.58,12)
 const y=21.864+lift
 for(let i=0;i<10;i++){
  const r=j=>.223*Math.max(.04,sin(j*PI/10))
  P.round('metal',lead,x,z,y-.20+i*.04,r(i),r(i+1),.04,20)
 }
 P.round('metal',lead,x,z,y-.012,.23,.23,.024,20)
 const f=P.turned(x,z,0)
 f.B('plain',iron,0,y+.55,0,.033,.82,.036)
 const line=(a,b,c,d)=>segment(f,iron,a,y+b,c,y+d,.019,.016)
 for(const [h,w] of [[.638,.266],[.816,.204]]){
  f.B('plain',iron,0,y+h,0,w*2,.024,.033)
  for(const side of [-1,1])for(const up of [-1,1]){
   line(side*(w-.09),h,side*w,h+.04*up)
   line(side*w,h+.04*up,side*(w+.045),h)
  }
 }
 for(const s of [-1,1]){
  line(0,.903,.048*s,.952)
  line(.048*s,.952,0,1.015)
  line(s*.03,.57,s*.18,.341)
  line(0,.32,s*.09,.37)
  line(s*.09,.37,s*.066,.439)
 }
}

function finial(P,y,h,double=false){
 const d=double?.311:.127
 P.round('plain',iron,0,0,y,double?.044:.026,.015,h,8)
 for(let k=0;k<6;k++){
  const r=i=>d*Math.max(.05,sin(i*PI/6))
  P.round('metal',double?0x8c8272:lead,0,0,y+h*(double?.246:.461)+k*d*.212,r(k),r(k+1),d*.212,16)
 }
 P.block('plain',iron,0,y+h*.856,0,double?.698:.497,double?.052:.028,.04)
 if(!double){
  const f=P.turned(0,0,0)
  for(const s of [-1,1])segment(f,iron,-.111,y+h*.856-.114*s,.111,y+h*.856+.114*s,.01,.014)
 }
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
   else for(const s of [-1,1]){
    // Both halves face the same way so the bake sees daylight at both jambs.
    const inner=(h,r)=>[s*.733,h,r*cos(PI/8)]
    const a=edge(r,y,s),b=inner(y,r),c1=inner(Y,R),d=edge(R,Y,s)
    if(s<0)Q(m,c,a,b,c1,d)
    else Q(m,c,b,a,d,c1)
   }
  }
  if(folds)for(let j=0;j<8;j++){
   const {Q}=P.turned(0,0,j*quarter)
   for(let k=0;k<folds;k++){
    const u=(2*k/folds-1)*sin(PI/8)
    // Both feet meet the sheet. The crest stays continuous across
    // the changes of pitch instead of hovering beyond each facet.
    const p=(r,y,t,lift=0)=>[r*u+t,y+lift,r*cos(PI/8)]
    for(const s of [-1,1])Q('plain',s>0?0x515957:0x77807a,
     p(r,y,s*.012),p(R,Y,s*.012),p(R,Y,0,.026),p(r,y,0,.026))
   }
  }
 }
}

// LM-ANNE-05. The keys taper into the intrados. The one between the
// two openings has a pecked face, with no identifiable inscription.
function keyBlock({Q},bottom,top,w,d,tooled=false){
 const p=(x,t,z)=>[x*w*(.69+.31*t),bottom+t*(top-bottom),z]
 for(const s of [-1,1]){
  Q('wall',ochre,p(s,0,3.541),p(s,0,d),p(s,1,d),p(s,1,3.541))
  const t=(s+1)/2
  Q('wall',ochre,p(-1,t,3.541),p(1,t,3.541),p(1,t,d),p(-1,t,d))
 }
 if(!tooled)Q('wall',ochre,p(-1,0,d),p(1,0,d),p(1,1,d),p(-1,1,d))
 else{
  const face=(i,j)=>p(i/4-1,j/10,d+.003*sin(i*11.4+j*3.41)+.004*cos(j*7.9-i*2.2))
  for(let i=0;i<8;i++)for(let j=0;j<10;j++)
   Q('plain',ochre,face(i,j),face(i+1,j),face(i+1,j+1),face(i,j+1),.92)
 }
}

function fanlight(P,a,y,r){
 const f=P.turned(0,0,a),{B,Q}=f
 arch(f,y,[[.0001,3.499],[r,3.499,0x191817,'plain']])
 arch(f,y,[[.0001,3.526],[r,3.526,0x27231e,'glass']])
 arch(f,y,[[r,3.524],[r+.017,3.608,0x907254],[r+.066,3.654,ochre],
  [r+.123,3.633,0xe4bb83],[r+.156,3.666,ochre],[r+.179,3.644,ochre],[r+.184,3.471,ochre]])
 for(const t of [-quarter,0,quarter])segment(f,0x4d3a32,0,y,r*sin(t),y+r*cos(t),3.558,.037)
 keyBlock(f,y+r-.004,y+r+.194,a?.101:.123,3.673)
 P.sill(3.5*sin(a),y-.144,3.5*cos(a),2*r+.367,a)
 B('wall',ochre,0,y-.074,3.548,2*r+.367,.142,.144)
 B('wall',0xc69c67,0,y-.014,3.569,2*r+.403,.038,.183)
 B('wall',0xe4bb83,0,y+.008,3.58,2*r+.411,.016,.201)
}

function east(P){
 const f=P.turned(0,0,PI),{B}=f
 // Stop the slab below the string course. LM-159 has four fittings and
 // a circular relief. The inscription is not readable in this view.
 // LM-ANNE-10 shows one grey surface across the shallow horizontal
 // break. The rim is carved into this plane, behind the two upper rings.
 B('stone',0x96948d,0,.852,3.508,1.073,1.732,.112)
 B('wall',0x999891,0,.48,3.576,1.043,.957,.078)
 B('wall',0xa09e97,0,1.319,3.573,1.043,.718,.075)
 for(const s of [-1,1]){
  B('wall',lime,s*.667,1.235,3.548,.286,1.669,.195)
  B('wall',0xc79660,s*.667,.142,3.553,.293,.535,.174)
  B('wall',stone,s*.842,1.658,3.556,.064,.496,.156)
  B('stone',0x978e80,s*.667,2.034,3.59,.302,.142,.218)
  B('wall',0x989589,s*.512,1.31,3.611,.036,.699,.034)
  for(const h of [.215,1.285]){
   const x=s*.334,metal=0x50372a
   B('plain',0x362d27,x,h+.086,3.638,.035,.057,.07)
   B('metal',metal,x,h+.087,3.668,.031,.042,.035)
   // The ring stands proud of the staple at the bottom.
   for(let j=0;j<6;j++)P.strip('metal',metal,18,(i,k)=>{
    const a=i*PI/9,b=(j+k)*PI/3,r=.067+.01*cos(b)
    return [-x-r*sin(a),h+r*cos(a),-3.666-.01*sin(b)-.009*(1-cos(a))]
   })
  }
 }
 const rim=[[.233,3.612],[.247,3.618],[.258,3.631],[.277,3.641],[.292,3.638],[.307,3.625],[.319,3.606]]
 for(let k=1;k<rim.length;k++)P.strip('wall',0xa5a299,40,(i,edge)=>{
  const t=i*PI/20,[r,z]=rim[k-1+edge],w=.003*cos(7*t)+.002*sin(13*t)
  return [-(r+w)*sin(t),1.303+(r+w)*cos(t),-z-w]
 })
 B('wall',0x87877c,0,1.638,3.618,1.023,.028,.041)
 B('wall',lime,0,1.818,3.55,1.57,.251,.186)
 B('wall',stone,0,2.002,3.55,1.617,.15,.211)
 B('wall',0x8a8071,0,2.112,3.603,1.913,.095,.264)
 B('wall',0xcbbda6,0,2.183,3.634,1.992,.05,.261)
 B('wall',stone,0,2.317,3.571,.193,.282,.211)
 B('wall',0x9b9182,0,2.483,3.599,.268,.064,.245)
 for(const s of [-1,1]){
  B('wall',0x928d82,s*.633,2.297,3.553,.302,.27,.153)
  arch(f,1.74,[[.809,3.494],[.809,3.654,0x867d6f],[.849,3.686,stone],[.924,3.68,0x998d78],[.965,3.743,lime],[.976,3.503,stone]],0,.193*s,.693*s,16)
 }
}
function chapel(P){
 const D=P.round
 // LM-ANNE-38 and M01 put the warm pigment on the mouldings. The
 // August 2012 sequence constrains their shape under the earlier paint.
 courses(P,[[-.62,3.864],[.409,3.864,0xc79660],[.46,3.814,ochre],
  [.478,3.807,ochre]],0,true)
 courses(P,[[4.159,3.773],[4.185,3.877,ochre],[4.225,3.887,ochre],[4.26,3.939,ochre],
  [4.299,3.948,ochre],[4.32,3.879,ochre],[4.354,3.912,ochre],[4.369,3.825,ochre],
  [4.707,3.825,ivory],[4.74,3.889,ochre],[4.791,3.892,ochre],[4.815,3.965,ochre],
  [4.872,3.966,ochre],[4.911,4.014,ochre],[4.96,4.019,ochre],[5.11,4.13,ochre],
  [5.154,4.192,ochre],[5.22,4.199,ochre],[5.267,4.253,lead,'metal'],[5.30,4.256,lead,'metal']])
 // LM-ANNE-38. A thin lip, concave neck and abacus wrap each corner.
 // The frieze dies into the continuous cornice without a second capital.
 const profile=[[-.1,.37,3.926],[.416,.37,3.926],[.46,.338,3.892],
  [3.908,.338,3.892],[3.939,.375,3.918],[3.962,.375,3.918],[3.982,.344,3.903],
  [4.06,.356,3.911],[4.108,.384,3.935],[4.163,.43,3.966],[4.196,.432,3.967],
  [4.234,.399,3.946],[4.278,.451,3.99],[4.306,.46,4.004],[4.331,.383,3.941],
  [4.359,.459,3.989],[4.39,.459,3.989],[4.414,.346,3.91],[4.736,.346,3.91],
  [4.808,.397,3.975],[4.834,.397,3.975],[4.866,.338,3.94],[5.016,.338,3.94]]
 for(let i=0;i<8;i++){
  const {Q}=P.turned(0,0,i*quarter+PI/8)
  const at=([y,w,d],s,z)=>[s*w/2,y,z?d:3.57]
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j]
   for(const [u,v] of [[[-1,0],[-1,1]],[[-1,1],[1,1]],[[1,1],[1,0]]])
    Q('wall',ochre,at(a,...u),at(a,...v),at(b,...v),at(b,...u))
  }
 }
 // Clear the west doorway, including the plinth. The upper opening is
 // separated from the door arch by its own projecting sill.
 const door=surround(P,0,2.017,.034,.548,[[.548,3.264],[.561,3.536,0xb49371],
  [.582,3.596,ochre],[.673,3.604,ochre],[.686,3.584,ochre],[.686,3.471,ochre]],0,false)
 for(const s of [-1,1]){
  // Recess the pale fields into the frame and leave the portal clear.
  const corner=(i,upper)=>{
   const a=(s>0?i:14-i)*half/14
   return [s*.687*sin(a),upper?2.74:2.017+.685*cos(a),3.568]
  }
  for(let i=0;i<14;i++)door.Q('wall',ivory,corner(i,0),corner(i+1,0),corner(i+1,1),corner(i,1))
  P.block('wall',ochre,.752*s,1.387,3.536,.14,2.737,.131)
 }
 P.block('wall',ochre,0,2.709,3.541,1.39,.113,.139)
 keyBlock(door,2.566,2.769,.11,3.633,true)
 fanlight(P,0,2.886,.554)
 for(const a of [-half,half])fanlight(P,a,2.701,.486)
 east(P)
 courses(P,[[5.3,4.259],[6.018,3.106,0x768078,'metal'],[6.929,1.884,0x717d78,'metal'],
  [7.256,1.267,copper,'metal'],[7.344,.878,copper,'metal']],3)
 // LM-158, LM-159 and LM-ANNE-08 show one full light square on.
 // M01 sees two on the diagonal. Leave the intervening sectors solid.
 D('wall',ivory,0,0,7.318,.701,.701,.195,32,PI/8)
 D('wall',ivory,0,0,8.33,.701,.701,.275,32,PI/8)
 courses(P,[[7.31,.905],[7.382,.836,lead,'metal'],[7.421,.864,ochre],[7.439,.793,ochre]])
 for(let j=0;j<4;j++){
  const a=j*half
  // Leave a slot through the drum and set the glass behind its reveal.
  const cut=Math.asin(.155/.701)
  P.strip('wall',ivory,10,(i,top)=>{
   const t=a+cut+(half-2*cut)*i/10
   return [.701*sin(t),top?8.336:7.502,.701*cos(t)]
  })
  const f=surround(P,a,8.18,7.49,.153,[[.153,.596],[.17,.692,0x946c4d],[.213,.701,ochre],
   [.225,.719,ochre],[.25,.703,ochre],[.263,.713,0xe4bd83],[.281,.616,ochre]])
  f.B('glass',0x625556,0,7.838,.609,.301,.684,.014)
  arch(f,8.18,[[.0001,.615],[.152,.615,0x625556,'glass']])
  f.B('wall',ochre,0,7.469,.677,.556,.095,.091)
  f.B('plain',0x503a2a,0,7.819,.628,.302,.025,.026)
  f.B('plain',0x503a2a,0,7.905,.628,.019,.858,.024)
  for(const side of [-1,1]){
   const t=a+side*.564
   P.block('wall',ivory,.69*sin(t),8.021,.69*cos(t),.048,1.234,.052,t)
   f.B('wall',ochre,side*.221,8.157,.694,.13,.052,.057)
  }
 }
 // The lantern mouldings turn continuously above the faceted roof.
 const rings=[[8.563,.704],[8.612,.757],[8.682,.749],[8.71,.792],[8.748,.81],[8.791,.744],
  [8.828,.837],[8.883,.841],[8.914,.878],[9.02,.919],[9.066,.966]]
 for(let i=1;i<rings.length;i++){
  const [y,r]=rings[i-1],[Y,R]=rings[i]
  D(i===10?'metal':'wall',i===10?lead:ivory,0,0,y,r,R,Y-y,32)
 }
 courses(P,[[9.066,.986],[9.265,.837,copper,'metal'],[9.593,.472,copper,'metal'],
  [9.71,.224,copper,'metal'],[9.754,.077,copper,'metal'],[9.98,.048,lead,'metal']],2)
 finial(P,9.934,1.224)
}

export function parishFinish(maps,parent,index,[u,v,h,a],solids,coat,reconstruction){
 const detail=new Group(),isChapel=index===3
 const P=painter(maps,detail,solids,isChapel?'St Anne trim':'St Margaret trim')
 P.trace(isChapel?'51103425':'51103422')
 P.frame(u,v,a,h)
 P.coat(coat)
 if(isChapel)chapel(P)
 else {tower(P,reconstruction);parishInterior(P,reconstruction)}
 P.finish()
 detail.children.forEach(pigment)
 if(!isChapel)finishFurnishings(detail)
 parent.add(detail)
}
