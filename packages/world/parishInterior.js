// LM-153–155. Tower frame, in metres, +Z toward the street. The furnishing
// state follows the August 2011 photographs. See the 2026 parish inventory.
import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,SRGBColorSpace} from 'three'
const {PI,sin,cos,sqrt,abs}=Math
const shell=0xfff8ed, warm=0xf4dfc1, walnut=0x502d1c, dark=0x28181a, oak=0xb46a32
const brass=0xb47823, gilt=0xf4c976, bronze=0x663d1a, cream=0xfff9e8
const pair=[-1,1]

// Surface of revolution with a specified sequence of rings, used for turned
// columns, bobèches, candle stems and the hanging lamp beneath the gallery.
function turn(P,m,c,x,y,z,profile,n=10){
 for(let j=1;j<profile.length;j++){
  const [h,r]=profile[j-1],[H,R]=profile[j]
  P.round(m,c,x,z,y+h,r,R,H-h,n)
 }
}
function archBand(P,m,c,x,y,z,r,h,w,d=0,n=20){
 const at=(i,t,b)=>[x+(r+t)*cos(PI*i/n),y+(h+t)*sin(PI*i/n),z+b]
 for(let i=0;i<n;i++){
  P.face(m,c,at(i,0,0),at(i+1,0,0),at(i+1,w,0),at(i,w,0))
  if(d)P.face(m,c,at(i,0,0),at(i+1,0,0),at(i+1,0,d),at(i,0,d),.8)
 }
}
function portal(P,z,w,y,h,top,depth){
 const edge=(j,t)=>[w*cos(PI*j/40),y+h*sin(PI*j/40),z+t]
 P.strip('wall',shell,40,(j,s)=>{
  const q=edge(j,0)
  return s?[q[0],top,z]:q
 })
 P.strip('wall',shell,40,(j,s)=>edge(depth>0?40-j:j,s*depth))
}
function figure(P,x,y,z,h,robe,cloak,facing=1){
 // Low relief with an offset mantle and head. Colours and folds approximate
 // the visible masses. No attempt to identify or reproduce painted faces.
 const ring=(i,k)=>{
  const [b,w,u]=[[0,.156,0],[.07,.143,0],[.46,.085,.01],[.69,.134,-.02],[.78,.088,0],[.82,.046,0]][k]
  const t=i*PI/8,r=h*w*(1+.125*cos(t*7))
  return [x+u*h+r*sin(t),y+h*b,z+r*cos(t)*.62]
 }
 for(let j=0;j<5;j++)for(let i=0;i<16;i++)
  P.face('plain',i>1&&i<7?cloak:robe,ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1),.73)
 turn(P,'plain',0xd5a177,x,y,z,[[.79*h,.029*h],[.84*h,.06*h],[.912*h,.07*h],[.95*h,.04*h]])
 turn(P,'plain',cloak,x,y,z,[[.914*h,.075*h],[.96*h,.057*h],[h,.003]])
 for(const side of pair){
  turn(P,'plain',cloak,x+side*.065*h,y,z-.012*h*facing,[[.734*h,.014*h],[.862*h,.034*h],[.939*h,.014*h]],8)
 }
 turn(P,'plain',0xc88a64,x,y,z+facing*.064*h,[[.861*h,.012*h],[.868*h,.014*h],[.897*h,.003*h]],8)
 // Carved sleeves, raised hands and folds break up the robe in raking light.
 for(const s of pair){
  const at=(t,r,k)=>[x+s*h*(.124-t*.078)+h*r*cos(k*PI/5),y+h*(.722-.126*sin(t*PI*.74)),z+facing*h*(.116*t+r*sin(k*PI/5))]
  for(let j=0;j<5;j++)for(let k=0;k<10;k++){
   const row=(i,a)=>at(i/5,.038+.011*sin(i*1.4),a)
   P.face('plain',s>0?cloak:robe,row(j,k),row(j,k+1),row(j+1,k+1),row(j+1,k))
  }
  turn(P,'plain',0xd5a177,x+s*.039*h,y,z+facing*.13*h,[[.601*h,.018*h],[.638*h,.024*h],[.681*h,.009*h]],8)
  for(let j=0;j<3;j++){
   const edge=(u,t)=>[x+s*h*(.014+.031*j+u+t*(.019+j*.01)),y+h*(.481-.43*t),z+facing*h*(.058+.055*t-.011*j+u)]
   P.face('plain',j===2?cloak:robe,edge(0,0),edge(.012,0),edge(.012,1),edge(0,1),.48)
  }
 }
}

// A bent round bar in a radial plane. The points are (radius, elevation).
function arm(P,t,path,r){
 const edge=(i,j)=>{
  const [u,v]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)]
  const n=r*cos(j*PI/3)/Math.hypot(b[1]-a[1],b[0]-a[0])
  const R=u+(a[1]-b[1])*n,S=r*sin(j*PI/3)
  return [R*cos(t)-S*sin(t),v+(b[0]-a[0])*n,R*sin(t)+S*cos(t)]
 }
 for(let i=0;i<path.length-1;i++)for(let j=0;j<6;j++)
  P.face('gilt',brass,edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1))
}
function chandelier(P){
 const D=P.round
 D('gilt',bronze,0,0,4.04,.009,.009,1.46,8)
 turn(P,'gilt',brass,0,0,0,[[3.085,.005],[3.15,.043],[3.26,.024],[3.31,.093],[3.35,.069],[3.39,.137],[3.49,.148],[3.51,.103],[3.73,.06],[3.91,.114],[3.95,.056],[4.018,.107],[4.06,.018]],16)
 for(const [y,r] of [[3.37,.12],[3.5,.146],[3.88,.111],[4.03,.09],[5.44,.057]])
  turn(P,'gilt',gilt,0,y,0,[[0,r*.9],[.016,r],[.033,r*.9]],16)
 for(const high of [false,true]){
  const count=high?6:12,R=high?.48:.81,y=high?3.71:3.51
  const path=high?[[.072,3.67],[.15,3.53],[.24,3.49],[.3,3.5],[.36,3.56],[.4,3.58],[.47,3.6],[.48,3.69]]:
   [[.09,3.48],[.19,3.42],[.25,3.34],[.35,3.28],[.48,3.23],[.61,3.22],[.71,3.24],[.77,3.29],[.8,3.39],[.81,3.51]]
  for(let i=0;i<count;i++){
   const t=(i+.5)*2*PI/count,x=R*cos(t),z=R*sin(t)
   arm(P,t,path,high?.014:.018)
   if(high){
    arm(P,t,[[.08,3.99],[.16,4.04],[.218,4.029],[.257,3.98],[.23,3.81],[.19,3.72],[.146,3.76],[.15,3.81],[.18,3.825]],.012)
   }else{
    for(const j of [3,6,8]){
     const [r,h]=path[j]
     D('gilt',gilt,r*cos(t),r*sin(t),h-.024,.032,.023,.05,7)
    }
   }
   turn(P,'gilt',brass,x,y,z,[[-.09,.013],[-.058,.044],[-.027,.029],[0,.084],[.026,.074],[.04,.049],[.083,.051],[.095,.032]],16)
   turn(P,'gilt',gilt,x,y,z,[[.001,.085],[.012,.088],[.021,.084]],16)
   turn(P,'gilt',bronze,x,y,z,[[-.125,.009],[-.09,.031],[-.067,.022]],12)
   D('plain',cream,x,z,y+.095,.03,.029,.29,10)
   turn(P,'plain',0xe5dcc6,x,y,z,[[.385,.013],[.42,.032],[.455,.02],[.48,.002]],8)
  }
 }
}

// Separate comparison leaves. They never obstruct the entrance in walk mode.
export function glazedDoor(P){
 const B=P.block,wood=0xb36b36
 B('glass',0x100b0c,0,1.245,2.93,1.74,1.97,.045)
 archBand(P,'glass',0x100b0c,0,2.23,2.92,.001,.001,.86)
 for(const r of [.464,.79])archBand(P,'oak',wood,0,2.23,2.86,r,r,r>.5?.085:.032,.05)
 for(const s of pair){
  for(const x of [.045,.466,.82]){
   const h=x<.1?3.10:x<.6?2.23:2.24
   B('oak',wood,x*s,(h+.26)/2,2.851,x===.466?.046:.094,h-.26,.091)
  }
  B('oak',wood,.431*s,.393,2.85,.85,.244,.103)
  B('oak',wood,.431*s,2.23,2.85,.85,.059,.077)
  B('oak',0xbf7c45,.44*s,1.33,2.823,.756,.147,.109)
  B('gilt',gilt,.083*s,1.75,2.778,.032,.175,.071)
  for(const x of [.13,.75])B('gilt',brass,x*s,1.33,2.761,.019,.019,.013)
 }
 B('oak',wood,0,2.67,2.851,.238,.85,.092)
}
function vestibule(P){
 const B=P.block
 // Opening viewed from inside, looking along +Z. Leave a full clear aisle.
 portal(P,1.08,1.24,2.17,1.35,5.51,1.6)
 for(const s of pair){
  B('wall',shell,s*2.24,2.57,1.88,2,5.14,1.6,0,true)
  B('wall',warm,s*1.07,1.115,2.81,.34,2.23,.26,0,true)
  B('wall',shell,s*1.17,2.86,2.93,.257,1.32,.31)
  // Narrow kneelers either side of the entry, clear of the threshold.
  for(const side of pair)B('oak',oak,s*1.68+side*.325,.576,.67,.053,.882,.06)
  for(const h of [.691,1.011])B('oak',oak,s*1.68,h,.67,.684,.053,h>.8?.151:.063)
  B('plain',0x87111d,s*1.68,.209,.416,.714,.146,.511)
  B('oak',walnut,s*1.68,.133,.423,.738,.083,.576)
  const x=-s*1.628
  B('oak',oak,x,1.78,1.003,.397,.066,.211)
  B('plain',walnut,x,1.831,.976,.321,.045,.152)
  figure(P,x,1.85,.948,s===1?1.064:1.159,s===1?0x548ba9:0x754031,s===1?cream:0x435636,-1)
  if(s<0)figure(P,x+.116,2.39,.839,.483,0xe5d5ba,0x473524,-1)
  for(const h of [.25,.43,2.17,2.252,2.323])
   B('wall',0xb39670,1.032*s,h,2.756,.353,.058,.317)
  for(let i=0;i<5;i++)B('wall',0x927959,(.947+.039*i)*s,1.3,2.674,.023,1.55,.043)
  B('oak',walnut,1.22*s,.204,1.89,.064,.157,1.6)
 }
 portal(P,2.663,1.161,2.23,1.179,4.013,.308)
 for(const [r,c] of [[.874,bronze],[.933,0xb49771],[1.022,0x998462],[1.10,0xb39a76]])
  archBand(P,'wall',c,0,2.23,2.721-r*.066,r,r+.071,.094,.121)
 B('marble',0x9e806a,0,.19,2.87,2.12,.14,.5)
 B('plain',0x382725,-.366,.129,2.23,.975,.012,.44)
 turn(P,'plain',0x352625,-1.114,1.21,1.92,[[0,.046],[.045,.116],[.108,.157],[.134,.156]])
 B('plain',dark,-.1,3.85,1.02,.124,1.111,.12)
 B('plain',dark,-.1,4.139,1.02,.704,.085,.12)
 // Pointed plaster surfaces in the tower passage.
 for(const s of pair)P.strip('wall',shell,32,(i,t)=>{
  const q=(s>0?i:32-i)/32
  return [s*3.25*q,2.95+2.55*sqrt(1-q),t?1.08:-3.96]
 })
 chandelier(P)
}

// Dark carved and gilt retable. The three tiers are proportioned from LM-153.
// Shallow niches indicate the panel layout without inventing painted subjects.
function retable(P){
 const B=P.block,z=-26.22
 B('oak',walnut,0,1.22,z,2.35,1.56,.59,0,true)
 const cornice=(y,w)=>{
  for(const [dy,d,c,m] of [[-.086,.62,walnut,'oak'],[0,.73,brass,'gilt'],[.045,.79,dark,'oak'],[.108,.84,gilt,'gilt']])
   B(m,c,0,y+dy,z+.158,w+d*.32,dy===-.086?.135:.044,d)
  for(let j=-Math.floor(w*3);j<=w*3;j++)
   B('gilt',brass,j/6,y-.07,z+.487,.048,.075,.061)
 }
 for(const [base,top,w,span] of [[2.12,4.42,3.28,.74],[4.56,6.29,2.69,.54],[6.4,7.83,1.18,.421]]){
  const h=top-base,large=w>1.2
  B('oak',walnut,0,base+h/2,z,w,h,.435)
  cornice(base,w)
  const posts=[-span,span]
  if(large)posts.push(-w/2,w/2)
  for(const x of posts){
   turn(P,'gilt',bronze,x,base,z+.37,[[.096,.117],[.25,.081],[h-.28,.073],[h-.14,.116]],10)
   for(const y of [.18,.27,h-.31,h-.21]){
    B('gilt',brass,x,base+y,z+.37,.223,.05,.237)
   }
   for(let j=-2;j<=2;j++){
    const a=.57*j
    P.round('gilt',gilt,x+.075*sin(a),z+.37+.075*cos(a),base+.28,.012,.009,h-.592,6)
   }
  }
  const niche=(x,r)=>{
   const spring=top-r-.26
   B('plain',dark,x,(base+top)/2,z+.24,2*r+.034,h-.4,.056)
   for(const d of [0,.044]){
    archBand(P,'gilt',d?brass:gilt,x,spring,z+.353-d,r+d,r+d,.034,-.06,12)
    for(const side of pair)B('gilt',d?brass:gilt,x+(r+d+.017)*side,(spring+base+.24)/2,z+.33-d,.031,spring-base-.24,.04)
   }
   figure(P,x,base+.264,z+.325,h-.554,large?(x?0xa17743:0x963e2b):0x704834,x?brass:0x3c5952)
  }
  niche(0,span-.174)
  if(large)for(const s of pair)niche(s*(span+w/2)*.5,(w/2-span)*.5-.144)
  for(const s of pair){
   for(let j=0;j<13;j++){
    const t=j/13,x=s*(w*.5+.103+sin(t*PI)*.253)
    const y=base+.18+(h-.241)*t
    turn(P,'gilt',j%3?brass:gilt,x,y,z+.24,[[0,.022],[.067,.087+.044*sin(j*3)],[.152,.021]],8)
    if(!(j%3))turn(P,'gilt',bronze,x+s*.103,y,z+.268,[[0,.021],[.098,.076],[.225,.018]],7)
    B('oak',walnut,x-s*.119,y,z+.147,.281,.13,.153)
   }
  }
 }
 cornice(7.83,1.15)
 B('gilt',gilt,0,8.043,z+.26,.029,.201,.031)
 B('gilt',gilt,0,8.071,z+.26,.153,.027,.032)
 // Table on the separate raised step with a light textile and front ornament.
 B('wall',warm,0,.958,-23.57,1.73,1.036,.64,0,true)
 B('oak',walnut,0,.969,-23.238,1.279,.815,.045)
 B('wall',cream,0,1.425,-23.53,2.04,.19,.76)
 for(const s of pair){
  for(let i=0;i<7;i++){
   const a=i*.096+.029
   const x=sin(a)*.75*s
   P.face('gilt',i%2?gilt:brass,[0,.592,-23.206],[.01*s,.576,-23.206],[x+s*.024,.581+cos(a)*.714,-23.206],[x,.605+cos(a)*.714,-23.206])
  }
  for(let j=0;j<2;j++){
   const x=s*(.718+.11*j)
   P.round('gilt',brass,x,-23.456,1.52,.037,.019,.196)
   P.round('plain',cream,x,-23.456,1.715,.02,.019,.23)
  }
 }
 B('wall',0xeee1c4,-2.39,1.05,-23.18,.66,1.22,.38)
 B('oak',oak,-2.39,1.707,-23.18,.75,.094,.408)
}
function chancel(P){
 const B=P.block
 for(const s of pair){
  // High lights are visible between the shoulders of the retable. Return
  // the plaster into the arch, leaving room for the upper tier in front.
  const x=s*1.641,z=-26.85
  B('wall',shell,s*3.07,4.55,z-.14,2.426,8.55,.31)
  B('wall',shell,x,2.351,z-.12,.717,4.21,.297)
  B('lumen',0xddefff,x,5.543,z-.16,.587,2.186,.041)
  archBand(P,'lumen',0xe4f2ff,x,6.63,z-.135,.001,.001,.293)
  archBand(P,'wall',shell,x,6.63,z+.057,.293,.293,.241,-.27)
  for(const j of pair)B('wall',shell,x+.394*j,5.162,z+.035,.196,2.94,.348)
  B('wall',shell,x,4.461,z+.087,1.103,.152,.568)
  // Ribs follow the sanctuary ceiling rather than the freestanding oratory.
  for(const z0 of [-26.73,-23.55]){
   const Q=(j,offset)=>{
    const t=j*PI/40
    return [s*(1.81+1.65*cos(t)),6.62+2.351*cos(t),z0+offset+2.37*cos(t)]
   }
   for(let j=0;j<20;j++){
    const low=k=>{const [x,y,z]=Q(k,0);return [x,y-.124,z]}
    P.face('wall',0xb59673,low(j),low(j+1),Q(j+1,0),Q(j,0))
    P.face('wall',0xdac9a8,Q(j,0),Q(j+1,0),Q(j+1,.173),Q(j,.173))
   }
  }
  B('oak',walnut,s*2.952,.982,-26.363,2.56,1.091,.324)
  B('oak',oak,s*2.952,1.568,-26.363,2.751,.113,.46)
  for(let i=0;i<7;i++)B('oak',0x925837,s*(1.81+i*.363),.956,-26.19,.042,.97,.044)
 }
 B('oak',0x401f18,4.25,3.179,-20.05,.124,3.33,.143)
 B('oak',0x51261b,4.25,4.06,-20.05,1.395,.125,.122)
 figure(P,4.25,2.927,-19.922,1.103,0xbb8554,0x673817)
 for(const side of pair){
  const x=4.25
  P.face('plain',0xb6855d,[x,3.68,-19.891],[x,3.766,-19.891],[x+.62*side,4.053,-19.908],[x+.62*side,3.994,-19.908])
 }
 turn(P,'gilt',gilt,3.56,1.81,-19.972,[[0,.012],[.09,.196],[.24,.226],[.51,.096],[.67,.018]])
 for(const [x,y,w,h,z] of [[-4.41,3.09,1.12,1.612,-20.06],[-2.48,4.13,.647,.991,-24.38]]){
  B('oak',walnut,x,y,z,w,h,.112)
  B('plain',0x78554b,x,y,z+.078,w-.096,h-.09,.06)
  for(const s of pair){
   B('gilt',brass,x+s*(w/2-.046),y,z+.137,.064,h,.03)
   B('gilt',gilt,x,y+s*(h/2-.046),z+.137,w,.06,.043)
  }
  figure(P,x,y-h*.314,z+.116,h*.623,0x466764,0xb28549)
 }
 retable(P)
}

// Red wool with a repeating lozenge field and woven borders. Metric repeat
// along the aisle. The texture stays independent from the ceramic floor.
function brocade(){
 const n=256,rgba=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const edge=Math.min(x,n-1-x)
  const tile=t=>Math.abs(t-Math.round(t))
  const q=tile((x-128)/18)+tile(y/16)
  const border=edge<3||abs(edge-24)<2||edge<22&&edge>5&&tile((edge-6)/16)+tile(y/16)<.32
  const c=border?[222,157,92]:edge<26||q<.134||abs(q-.52)<.063?[69,33,43]:[149,38,45]
  const f=.84+.051*sin(x*111+y*17)+.097*cos(y*81-x*7)+.068*cos(q*8)
  rgba.set([...c.map(v=>v*f),255],4*(y*n+x))
 }
 const t=new DataTexture(rgba,n,n)
 t.colorSpace=SRGBColorSpace
 t.magFilter=LinearFilter;t.minFilter=LinearMipmapLinearFilter
 t.generateMipmaps=true;t.wrapT=RepeatWrapping;t.anisotropy=4;t.needsUpdate=true
 return t
}
export function finishFurnishings(group){
 for(const o of group.children){
  const m=o.material
  if(o.name.endsWith(' · gilt')){
   m.metalness=.76;m.roughness=.236
  }else if(o.name.endsWith(' · runner')){
   m.map=brocade()
   m.roughness=.98
   const uv=o.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)/1.02)
  }
 }
}
export function parishInterior(P){
 // LM-153, LM-154, LM-155. Independent of the detached octagonal chapel.
 vestibule(P)
 chancel(P)
 const B=P.block
 P.face('runner',0xffffff,[-.51,.14,-3.34],[.51,.14,-3.34],[.51,.14,-20.59],[-.51,.14,-20.59])
 for(const s of pair){
  for(let i=0;i<11;i++){
   const z=-6.33-i*1.14
   B('oak',0x59270f,s*2.73,.859,z,2.915,.478,.075,0,true)
   for(let k=0;k<9;k++)B('oak',0x7a3f1e,s*(1.432+.322*k),.843,z+.041,.306,.411,.029)
   if(!i)B('oak',0x532009,s*2.73,.381,z,2.915,.518,.082,0,true)
   B('wood',0xb67331,s*2.73,.612,z-.306,2.904,.091,.624)
   B('plain',0xa91416,s*2.73,.684,z-.289,2.852,.057,.506)
   B('wood',0xa15c29,s*2.73,1.128,z,3.044,.082,.215)
   B('oak',0xe09a54,s*2.73,1.102,z+.104,3.057,.026,.027)
   for(const u of [1.247,4.211]){
    const x=u*s
    B('oak',0x61260f,x,.664,z-.008,.109,.904,.143)
    B('oak',0x6e2e11,x,.385,z-.531,.094,.421,.091)
    B('oak',0x813918,x,.215,z-.244,.137,.162,.723)
    B('oak',0x813918,x,.931,z-.238,.127,.117,.628)
    B('oak',0xe49a4f,x,.989,z-.248,.14,.035,.655)
    const p=(t,k)=>[x+.059*t,.867-.538*k,z-.14-.277*k*k]
    for(let j=0;j<6;j++)P.face('oak',0x944520,p(-1,j/6),p(1,j/6),p(1,(j+1)/6),p(-1,(j+1)/6))
    P.rect(x,.632,z-.224,.134,1.02,.685)
   }
  }
  B('wall',shell,s*2.151,1.658,-5.42,.877,3.22,.581,0,true)
  for(const [y,w] of [[2.48,1.256],[2.57,1.342],[2.94,1.319],[3.04,1.425]])
   B('wall',warm,s*2.151,y,-5.42,w*.828,.084,.784)
 }
 portal(P,-5.389,1.721,2.352,.871,6.648,-.361)
 B('wall',shell,0,6.929,-5.544,5.97,.619,.688)
 turn(P,'plain',0xc49060,-.232,3.036,-4.197,[[0,.006],[.004,.198],[.021,.232],[.146,.232],[.159,.251],[.171,.246],[.2,.248],[.217,.318],[.247,.333],[.287,.331],[.314,.247],[.482,.242]],32)
 // Shallow groin under the gallery, with a rendered lip on the aisle side.
 P.strip('wall',warm,40,(j,t)=>[-1.921*cos(j*PI/40),2.64+.878*sin(PI*j/40),t?-3.949:-5.396])
 archBand(P,'wall',shell,0,2.64,-3.949,1.921,.878,.052)
}
