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
function archBand(P,m,c,x,y,z,r,h,w,d=0,n=20,side=0){
 const at=(i,t,b)=>[x+(r+t)*cos(PI*i/n),y+(h+t)*sin(PI*i/n),z+b]
 for(let i=side<0?n/2:0;i<(side>0?n/2:n);i++){
  P.face(m,c,at(i,0,0),at(i+1,0,0),at(i+1,w,0),at(i,w,0))
  if(d)P.face(m,c,at(i,0,0),at(i+1,0,0),at(i+1,0,d),at(i,0,d),.8)
 }
}
function portal(P,z,w,y,h,top,depth,rear=w,n=40){
 const edge=(j,t)=>[(t?rear:w)*cos(PI*j/n),y+h*sin(PI*j/n),z+t]
 P.strip('wall',shell,n,(j,s)=>{
  const q=edge(j,0)
  return s?[q[0],top,z]:q
 })
 P.strip('wall',shell,n,(j,s)=>edge(depth>0?n-j:j,s*depth))
}
// A local carving frame. Width, height and projection are relative to the
// statue's height. Positive local x is the viewer's right on both walls.
function carving(P,x,y,z,h,facing){
 const at=(u,v,d)=>[x+facing*h*u,y+h*v,z+facing*h*d]
 function skin(c,n,rows,point,m='plain'){
  for(let j=0;j<rows;j++)P.strip(m,c,n,(i,s)=>at(...point(i/n,j+s)))
 }
 function bead(c,u,v,d,w,b,r,n=10){
  P.sweep('plain',c,6,n,(i,j)=>{
   const a=(i/6-.5)*3.06,t=-j*2*PI/n
   return at(u+w*cos(a)*sin(t),v+b*sin(a),d+r*cos(a)*cos(t))
  })
 }
 // The centreline may lean forward. Lay each ring normal to the path.
 function limb(c,path,n=10){
  P.sweep('plain',c,path.length-1,n,(j,i)=>{
   const s=-i/n
   const [u,v,d,r]=path[j],a=path[Math.max(0,j-1)],b=path[Math.min(j+1,path.length-1)]
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
   const l=Math.hypot(dx,dy),len=Math.hypot(l,dz)
   const q=r*cos(2*PI*s)/l,k=r*sin(2*PI*s)/len
   return at(u-dy*q-dx*dz*k/l,v+dx*q-dy*dz*k/l,d+l*k)
  })
 }
 function cloth(c,rows,folds,open=0,n=36){
  // Interpolate the changing section, including the slope of the hem.
  // Draw the folds toward the supporting arm or the turn of the hip.
  const last=rows.length-1,steps=n>20?3:2
  const rings=Array.from({length:last*steps+1},(_,k)=>{
   const j=Math.min(last-1,Math.floor(k/steps)),t=k/steps-j
   return Array.from({length:7},(_,i)=>{
    const value=q=>rows[Math.min(last,Math.max(0,q))][i]??0
    const a=value(j-1),b=value(j),c=value(j+1),d=value(j+2)
    return b+t*.5*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
   })
  })
  P.sweep('plain',c,rings.length-1,n,(j,i)=>{
   const s=1-i/n
   const [v,w,d,u,forward,slope,twist]=rings[j]
   const t=open+(2*PI-2*open)*s,a=t+twist+.067*sin(v*8+t)
   const relief=1+folds*(.67*cos(a*7)+.41*sin(a*11)+.17*cos(a*4+14*v))
   return at(u+w*relief*sin(t),v+slope*sin(t),forward+d*relief*cos(t))
  },!open)
 }
 return {skin,bead,limb,cloth}
}

// LM-MARG-30 shows the child resting on the arm, a banded blue sphere,
// a green tunic and a diagonal brown mantle. LM-155 gives both silhouettes.
function vestibuleCarving(P,x,carrier){
 const {skin,bead,limb,cloth}=carving(P,x,carrier?1.85:1.947,.967,carrier?1.062:.876,-1)
 const flesh=carrier?0xbd8b67:0xe0b190,hair=0x302223,brown=0x763e30,olive=0x848051
 const veil=0xeadaba,blue=0x4488a4
 function head(u,v,d,r,c,tilt,beard=false){
  const feature=(col,a,b,e,w,t,k)=>bead(col,u+r*(a+b*tilt),v+r*b,d+r*e,w*r,t*r,k*r)
  // Tilt the face with the features and narrow the chin.
  skin(c,16,10,(s,j)=>{
   const a=(j/10-.5)*3.08,b=1.14*sin(a),w=.875*cos(a)*(.96+.131*b)
   return [u+r*(w*sin(2*PI*s)+b*tilt),v+r*b,d+r*(.91*cos(a)*cos(2*PI*s)-.074*b)]
  })
  feature(hair,-.03,.43,-.29,1.04,.97,.93)
  feature(c,-.06,-.11,.89,.129,.26,.18)
  feature(0x84453b,-.07,-.45,.842,.239,.057,.044)
  for(const s of pair){
   feature(hair,s*.34,.145,.84,.224,.052,.066)
   feature(0x573931,s*.34,.016,.842,.119,.052,.062)
   if(carrier)for(let i=0;i<4;i++)
    feature(hair,s*(.74+.102*sin(i)),.84-.339*i,.036,.262,.404,.417)
   if(beard)feature(hair,s*.493,-.691,.488,.269,.442,.311)
  }
  if(beard)feature(hair,-.088,-.988,.584,.571,.441,.452)
 }
 const robe=carrier?0x433039:0x8cafbc
 cloth(robe,[[0,.164,.103],[.047,.16,.099,0,0,0,.03],[.24,.118,.083,.004,0,0,-.05],
  [.496,.067,.054,-.007,0,0,.075],[.716,.098,.059],[.803,.067,.043],[.859,.043,.048]],.195)
 for(const s of pair)bead(flesh,s*.078,.015,.084,.028,.015,.037)
 if(carrier){
  // The hem falls to the ground on the viewer's right.
  const hem=(s,j)=>{
   const t=(s-.5)*2.88,f=j/12
   const crease=.012*sin(13*t+10*f)+.007*cos(7*t+6*f)
   return [(.158+crease)*sin(t)-.022*f,.166-.124*sin(t)+(.279+.103*sin(t))*f,
    (.14-.024*f+crease)*cos(t)]
  }
  skin(brown,44,12,hem)
  for(const band of [0,.39])skin(brass,44,1,(s,j)=>{
   const [u,v,d]=hem(s,band+j*.102)
   return [u,v,d+.001]
  },'gilt')
  cloth(olive,[[.391,.161,.151,0,0,-.021],[.463,.149,.141,0,0,-.013,.036],
   [.554,.106,.101,0,0,.049,.164],[.611,.116,.103,0,0,.09,.24],
   [.745,.128,.074],[.818,.068,.059,-.034]],.106)
  cloth(brown,[[.071,.17,.13,0,0,-.049],[.539,.162,.134,0,0,.066,.105],
   [.763,.152,.11],[.829,.063,.053,-.023]],.098,.89)
  limb(brown,[[.073,.766,0,.066],[.127,.691,.031,.057],[.13,.616,.076,.05],[.094,.657,.134,.046]])
  limb(flesh,[[.092,.645,.128,.021],[.076,.68,.151,.027],[.061,.712,.152,.013]])
  limb(brown,[[-.081,.754,.015,.063],[-.146,.667,.044,.052],[-.144,.557,.089,.05],[-.09,.536,.126,.046]])
  limb(brown,[[-.145,.568,.084,.052],[-.177,.549,.142,.043],[-.189,.579,.185,.035]])
  bead(flesh,-.188,.599,.196,.023,.039,.027)
  for(let i=0;i<4;i++){
   // Fingertips wrap the outer edge of the child's garment. The
   // opposite hand emerges from a cuff and gathers the mantle.
   bead(flesh,-.186+.004*i,.621-i*.011,.212,.019,.006,.012)
   bead(flesh,.074+i*.004,.711-i*.011,.169,.021,.006,.011)
  }
  bead(flesh,.052,.698,.153,.009,.021,.011)
  limb(0x876254,[[.117,.63,.106,.043],[.113,.648,.128,.046],[.097,.661,.137,.036]])
  head(-.037,.903,.072,.069,flesh,-.37,true)
  const linen=0xe9d6b8
  cloth(linen,[[.493,.04,.036,-.145,.155],[.576,.057,.047,-.146,.167],
   [.641,.066,.06,-.13,.159],[.732,.058,.052,-.139,.146],[.795,.029,.026,-.146,.145]],.136,0,16)
  limb(linen,[[-.106,.635,.185,.04],[-.139,.612,.213,.036],[-.138,.568,.222,.025]])
  bead(flesh,-.14,.559,.222,.02,.021,.029)
  head(-.134,.809,.144,.049,0xe3b993,.085)
  bead(0x72868e,-.104,.712,.223,.037,.037,.037,16)
  for(const a of [0,PI/2])skin(brass,12,1,(s,j)=>{
   const t=PI*(s-.5),u=.038*sin(t),v=.008*(j-.5)
   return [-.104+u*cos(a)-v*sin(a),.712+u*sin(a)+v*cos(a),.223+.038*cos(t)]
  },'gilt')
  limb(linen,[[-.175,.747,.142,.027],[-.178,.727,.193,.023],[-.129,.753,.213,.022]])
  bead(flesh,-.119,.757,.216,.02,.014,.016)
 }else{
  head(.011,.897,.029,.059,flesh,.16)
  cloth(veil,[[.244,.15,.107,0,0,.049],[.508,.119,.083,.013,0,0,.142],
   [.76,.131,.093],[.892,.079,.084,.01],[.954,.063,.072,.016,.011],[.988,.032,.041,.017,.012],[1,.004,.003,.018]],.117,.584)
  for(const s of pair){
   limb(blue,[[s*.038,.677,.081,.021],[s*.065,.526,.072,.03],[s*.117,.343,.067,.022],[s*.146,.302,.058,.009]])
   limb(veil,[[s*.079,.763,0,.054],[s*.123,.671,.052,.041],[s*.073,.685,.102,.051],[s*.033,.736,.113,.03]])
   limb(flesh,[[s*.033,.72,.115,.018],[s*.013,.766,.111,.016],[s*.006,.819,.099,.005]])
  }
 }
}

// Smaller retable carvings use fewer rings at the nave's viewing distance.
function figure(P,x,y,z,h,robe,cloak,pose=0){
 const {cloth,bead,limb}=carving(P,x,y,z,h,1)
 const lean=.036*sin(x*3.3+y*1.89)+pose*.032
 const liftArm=cos(x*4.1-y)+pose*.56
 cloth(robe,[[0,.177,.081],[.112,.146,.087,0,0,0,.07],[.43,.095,.054,lean,0,0,.226],
  [.677,.133,.083],[.769,.126,.067],[.832,.042,.041]],.205,0,16)
 cloth(cloak,[[.071,.182,.116,0,0,lean*2],[.377,.136,.107,lean,0,.077,.09],
  [.694,.141,.098],[.787,.118,.083],[.823,.041,.053]],.102,.871,16)
 bead(0xb8835c,lean,.895,.024,.065,.096,.068)
 bead(0x965931,lean,.887,.086,.011,.019,.016)
 for(const s of pair)bead(0x5e3927,lean+s*.026,.912,.084,.016,.005,.006)
 bead(0x473128,lean,.918,-.013,.083,.101,.082)
 for(const s of pair){
  const lift=s*liftArm*.094,reach=.054+.044*sin(y*4+x*s)+.062*Math.max(0,s*pose)
  limb(s<0?robe:cloak,[[s*.101,.734,0,.054],[s*.144,.559+lift,.062,.046],[s*reach,.628+lift,.116,.031]])
  bead(0xc99465,s*reach,.642+lift,.13,.028,.046,.024)
  limb(0x4c2e26,[[lean,.952,.035,.033],[lean+s*.062,.91,0,.025],[lean+s*.065,.812,.011,.021]])
 }
}
// Sweep a round bar along a cubic centreline in a radial plane. Sampling
// the tangent on either side keeps the section normal through tight curls.
function arm(P,t,path,r,twist=false){
 const n=twist?10:5,last=path.length-1
 const curve=(j,v)=>{
  const a=path[Math.max(0,j-1)],b=path[j],c=path[j+1],d=path[Math.min(last,j+2)]
  return b.map((u,k)=>u+.5*v*((c[k]-a[k])+v*(2*a[k]-5*u+4*c[k]-d[k]+v*(3*(u-c[k])+d[k]-a[k]))))
 }
 const points=Array.from({length:last*n},(_,i)=>curve(Math.floor(i/n),i%n/n))
 points.push(path[last])
 const sides=twist?16:10
 // The bindings turn with the rod. Two ridges in each collar catch
 // light across the twisted flutes, including on the sloping returns.
 P.sweep('gilt',twist?0xa47535:0x885323,points.length-1,sides,(i,j)=>{
  const [u,v]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
  const phi=j*2*PI/sides
  let radius=r
  if(twist){
   const gap=abs(i-Math.max(2,2*Math.round(i/(2*n)))*n)
   radius*=gap<3?[1.41,1.81,1.12][gap]*(1+.094*cos(7*phi)):1+.135*sin(3*phi+.67*i)
  }
  const delta=radius*cos(phi)/Math.hypot(b[1]-a[1],b[0]-a[0])
  const R=u+(a[1]-b[1])*delta,S=radius*sin(phi)
  return [R*cos(t)-S*sin(t),v+(b[0]-a[0])*delta,R*sin(t)+S*cos(t)]
 })
}

// LM-154. Estimate the slight differences in sweep, reach and level
// of the twelve exposed cups around one circular fitting. These are
// image-based estimates in radians and local units, in rim mark order.
const cupOffsets=[
 [-.0264,.0336,.0107],[-.0235,.0234,-.0091],[.0699,-.0205,.013],[-.0435,-.0109,.013],
 [-.0522,-.0391,.0193],[-.0031,.0367,-.0374],[-.0192,-.0095,-.0233],[.0449,-.0299,.0221],
 [.0414,-.0018,.0135],[.0126,-.0051,-.0089],[.0336,.0078,-.0224],[-.0075,.0081,.01]
]
export function cupPosition(i,high=false){
 const [da,dr,dy]=high?[0,0,0]:cupOffsets[i]
 return [(i+(high?0:.5))*2*PI/(high?6:12)+da,(high?.4868:.8002)+dr,(high?3.9357:3.6813)+dy]
}

// The socket and lower drum are slightly off the plumb line in LM-154.
// Tilt the entire casting around the suspension eye, leaving the rod vertical.
export function lampPoint([x,y,z],ratio){
 const angle=.0196,eye=4.596
 if(y>5||(y>=eye&&abs(x)<.046&&abs(z)<.046))return [x,y,z*ratio]
 return [x*cos(angle)+(y-eye)*sin(angle),eye+(y-eye)*cos(angle)-x*sin(angle),z*ratio]
}

// Correct the different horizontal painter scales once for the circular
// metalwork, including beads, bulbs and the sections of the scrolls.
function lampBrush(P,ratio){
 const shape=point=>lampPoint(point,ratio)
 const sweep=(m,c,n,k,f)=>P.sweep(m,c,n,k,(i,j)=>shape(f(i,j)))
 const round=(m,c,x,z,y,r,R,h,n=12)=>{
  const v=i=>2*PI*i/n
  const p=(i,t)=>shape([x+(t?R:r)*sin(v(i)),y+h*t,z+(t?R:r)*cos(v(i))])
  for(let i=0;i<n;i++)P.face(m,c,p(i,0),p(i+1,0),p(i+1,1),p(i,1))
 }
 return {sweep,round}
}

function lampStem(P){
 // Bell at the ceiling, a fine stem and the suspension eye.
 turn(P,'gilt',bronze,0,0,0,[[5.514,.008],[5.522,.035],[5.549,.053],
  [5.584,.061],[5.606,.057],[5.625,.034],[5.64,.005]],28)
 P.round('gilt',bronze,0,0,4.655,.007,.007,.882,12)
 P.sweep('gilt',bronze,24,8,(j,i)=>{
  const t=j*PI/12,q=i*PI/4,r=.021+.006*cos(q)
  return [.006*sin(q),4.637+r*sin(t),r*cos(t)]
 })
 P.sweep('gilt',bronze,32,8,(j,i)=>{
  const t=j*PI/16,q=i*PI/4,r=.032+.006*cos(q)
  return [r*cos(t),4.592+r*sin(t),.006*sin(q)]
 })
 turn(P,'gilt',bronze,0,0,0,[[3.274,.003],[3.282,.022],[3.308,.037],[3.338,.044],
  [3.414,.037],[3.576,.026],[3.617,.067],[3.635,.088],[3.649,.096],
  [3.784,.09],[3.821,.066],[3.862,.05],[3.995,.05],[4.218,.048],[4.289,.044],
  [4.31,.065],[4.352,.071],[4.455,.083],[4.487,.089],[4.518,.056],[4.55,.014],[4.567,.008]],28)
 for(const [y,r] of [[3.303,.04],[3.635,.098],[3.774,.099],[3.881,.053],[3.994,.053],[4.201,.053],[4.309,.082],[4.486,.089]]){
  turn(P,'gilt',gilt,0,y,0,[[0,r*.9],[.008,r],[.016,r],[.022,r*.86]],28)
 }
 for(const [y,h,r] of [[3.653,.12,.091],[4.315,.175,.063]]){
  P.sweep('gilt',gilt,18,96,(j,i)=>{
   const a=i*PI/48,f=j/18
   const rad=r+f*(r<.08?.025:0)+.012*sin(PI*f)*cos(16*a+.9*sin(f*PI))
   return [rad*cos(a),y+h*f,rad*sin(a)]
  })
 }
}
// Elements cast on a radial arm. Each local frame has a tangential
// coordinate, a height and an outward relief, in that order.
function ornament(P,t,r,y,angle=t){
 const point=(u,v,d)=>[r*cos(t)+d*cos(angle)-u*sin(angle),y+v,r*sin(t)+d*sin(angle)+u*cos(angle)]
 function oval(u,v,d,w,h,depth,angle=0){
  P.sweep('gilt',gilt,6,10,(i,j)=>{
   const a=(i/6-.5)*3.11,b=j*PI/5
   const X=w*cos(a)*cos(b),Y=h*sin(a)
   return point(u+X*cos(angle)-Y*sin(angle),v+Y*cos(angle)+X*sin(angle),d+depth*cos(a)*sin(b))
  })
 }
 return {point,oval}
}

function flower(P,t,r,y,radius){
 const {oval}=ornament(P,t,r,y,t+PI/2)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  oval(radius*.61*cos(a),radius*.61*sin(a),0,.43*radius,.25*radius,.013,a)
 }
 oval(0,0,.01,radius*.36,radius*.36,.014)
}

// Measured from the intervening spans, separate from the rim centres.
// Twelve arms are cast on a shared profile with slight changes in sag.
const bend=[.006,.023,.018,.017,.01,-.009,-.04,-.013,-.047,-.042,-.022,-.044]
function outerArm(i,reach,level){
 const sag=bend[i]
 return [[.056,3.656],[.109,3.539],[.199,3.432],[.315,3.378],[.482,3.336],
  [.612,3.343],[.719,3.377],[.778,3.406],[.809,3.453]].map(([r,h])=>{
  const f=r/.81
  return [reach*f,h+(level-3.68)*f+sag*sin(PI*f)]
 })
}

function lampHead(P,t,r,y){
 const {point,oval}=ornament(P,t,r,y)
 const profile=[
  [-.282,.016,0],[-.254,.02,0],[-.204,.023,.002],[-.162,.03,.005],
  [-.145,.046,.006],[-.14,.051,.003],[-.132,.046,.002],[-.124,.033,0],
  [-.12,.029,0],[-.101,.028,0],[-.093,.029,0],
 ]
 P.sweep('gilt',gilt,profile.length-1,32,(j,i)=>{
  const [h,width,depth]=profile[j],a=i*PI/16
  const R=width+depth*cos(8*a)
  return point(R*cos(a),h,R*sin(a))
 })
 // A human head separate from the leaf collar. The side profiles,
 // forehead, narrow nose and two ridges of hair are visible in LM-154.
 oval(0,-.079,0,.034,.045,.033)
 oval(0,-.087,.014,.025,.027,.023)
 oval(0,-.103,.021,.016,.012,.012)
 oval(0,-.081,.034,.006,.013,.009)
 oval(0,-.095,.035,.011,.003,.004)
 for(const s of pair){
  oval(s*.014,-.068,.029,.013,.004,.006,-s*.14)
  oval(s*.013,-.075,.031,.007,.003,.004)
  oval(s*.031,-.073,.001,.006,.012,.008)
  oval(s*.016,-.054,.021,.023,.011,.012,-s*.47)
  oval(s*.026,-.073,-.013,.011,.031,.018,s*.22)
  oval(s*.042,-.16,0,.012,.025,.012,-s*.46)
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4
  oval(.042*cos(a),-.149,.042*sin(a),.011,.011,.01)
 }
}

function lampCup(P,t,r,y,i,high){
 const x=r*cos(t),z=r*sin(t)
 // The outer candles sit on heads. Inner dishes curl straight into
 // the arms, with a shorter foot and smaller bulbs.
 if(!high)lampHead(P,t,r,y)
 const scale=high?.835:1
 const profile=[[-.058,.01],[-.055,.025],[-.048,.026],[-.043,.033],[-.036,.03],
  [-.024,.052],[-.017,.066],[-.009,.071],[-.003,.075],[.01,.074],[.015,.061],
  [.018,.046],[.034,.037],[.042,.042],[.059,.049],[.077,.04],[.086,.022]]
 turn(P,'gilt',gilt,x,y,z,profile.map(([v,w])=>[v*scale,w*scale]),24)
 // Slightly different inclinations, especially the two outer diagonals.
 // The offsets describe the tips in the casting frame, before its tilt.
 const [dx,dz]=high?[[0,.06],[0,0],[0,0],[-.012,.049],[.036,.033],[-.01,.036]][i]:[
  [-.021,.013],[-.015,.007],[0,0],[0,0],[-.004,0],[-.034,0],
  [-.012,0],[.073,-.012],[-.004,.01],[-.002,-.006],[-.043,.004],[.019,-.018],
 ][i]
 const height=high?.405:.462,base=y+.082*scale
 function stem(m,colour,rows){
  P.sweep(m,colour,rows.length-1,14,(j,k)=>{
   const [h,w]=rows[j],s=(h-.082*scale)/(height-.082*scale),a=k*PI/7
   return [x+dx*s+w*cos(a),base+s*(y+height-base),z+dz*s+w*sin(a)]
  })
 }
 const neck=height-.094,bulb=high?.84:1
 stem('plain',cream,[[.082*scale,.021*bulb],[neck,.019*bulb]])
 stem('glass',cream,[[neck-.004,.017*bulb],[neck+.01,.026*bulb],
  [neck+.034,.029*bulb],[neck+.062,.021*bulb],[height-.008,.009*bulb],[height,.002]])
}

function chandelier(P,study){
 if(study)P=lampBrush(P,study.local[0]/study.local[1])
 const D=P.round
 if(study)lampStem(P)
 else{
  D('gilt',bronze,0,0,4.04,.007,.007,1.46,10)
  // LM-154. Close the suspension rose around the stem into the vault.
  turn(P,'gilt',bronze,0,0,0,[[5.37,.006],[5.377,.03],[5.394,.048],[5.421,.058],
   [5.456,.054],[5.48,.049],[5.501,.018]],20)
  turn(P,'gilt',0x93632a,0,0,0,[[3.045,.002],[3.065,.025],[3.114,.034],[3.202,.03],
   [3.347,.052],[3.363,.095],[3.378,.091],[3.398,.082],[3.504,.09],[3.548,.056],
   [3.693,.042],[3.854,.05],[3.917,.071],[3.941,.049],[4.006,.092],[4.024,.089],[4.073,.013]],20)
  for(const [y,r] of [[3.112,.035],[3.363,.094],[3.492,.097],[3.898,.069],[4.012,.091],[5.44,.057]])
   turn(P,'gilt',gilt,0,y,0,[[0,r*.9],[.009,r],[.016,r],[.026,r*.85]],20)
  // Scallops on the casting below the scrolls, inside the turned rims.
  P.sweep('gilt',0x9e6c2e,10,48,(i,j)=>{
   const f=i/10,t=j*PI/24
   const r=.083+.008*f+.009*sin(PI*f)*cos(12*t+.6*sin(f*PI))
   return [r*cos(t),3.389+.109*f,r*sin(t)]
  })
 }
 // LM-154 supports two ranks and two scales of scroll. Counts remain provisional.
 for(const high of [false,true]){
  const count=high?6:12,R=high?.483:.81,y=high?3.73:3.51
  const path=high?[[.054,3.552],[.14,3.626],[.218,3.675],[.304,3.668],[.398,3.617],[.461,3.619],[R,3.648],[R,y]]:
   [[.056,3.384],[.111,3.334],[.203,3.273],[.308,3.245],[.457,3.217],[.594,3.209],[.708,3.225],[.783,3.266],[R,3.356],[R,y]]
  for(let i=0;i<count;i++){
   const [t,reach,level]=study?cupPosition(i,high):[(i+.5)*2*PI/count,R,y]
   const x=reach*cos(t),z=reach*sin(t)
   if(study){
    const rod=high?
     [[.053,3.791],[.15,3.854],[.247,3.846],[.334,3.796],[.416,3.785],
      [reach-.012,level-.115],[reach,level-.045]]:
     outerArm(i,reach,level)
    arm(P,t,rod,high?.01:.015,!high)
    // Binding bands and the curling ornament under each outer arm.
    if(!high){
     arm(P,t,[[.025,3.68],[.081,3.563],[.141,3.481],[.207,3.475],
      [.235,3.513],[.205,3.543],[.175,3.518]],.013)
    }else{
     arm(P,t,[[.069,4.307],[.145,4.427],[.202,4.46],[.253,4.418],[.269,4.331],
      [.224,4.235],[.162,4.205],[.117,4.263],[.158,4.304],[.193,4.285]],.012)
     arm(P,t,[[.068,3.793],[.154,3.89],[.252,3.913],[.326,3.846],[.317,3.768],
      [.231,3.745],[.199,3.793],[.235,3.832],[.265,3.798],[.248,3.784]],.012)
     arm(P,t,[[.054,3.817],[.13,4.03],[.225,4.22],[.26,4.424]],.011,true)
     flower(P,t,.253,3.809,.048)
     flower(P,t,.177,4.269,.042)
     turn(P,'gilt',gilt,.26*cos(t),4.397,.26*sin(t),[[0,.014],[.038,.036],[.064,.007]],12)
    }
    lampCup(P,t,reach,level,i,high)
    continue
   }
   arm(P,t,path,high?.01:.014,!high)
   if(high){
    arm(P,t,[[.061,3.989],[.137,4.031],[.197,4.036],[.224,3.997],[.202,3.925],[.136,3.898],
     [.086,3.942],[.126,3.985],[.159,3.963],[.149,3.94]],.009)
    arm(P,t,[[.08,3.488],[.14,3.548],[.244,3.561],[.31,3.519],[.306,3.455],[.25,3.432],
     [.207,3.478],[.236,3.516],[.266,3.494],[.256,3.478]],.011)
    arm(P,t,[[.061,3.543],[.148,3.686],[.193,3.817],[.224,3.995]],.008)
   }
   turn(P,'gilt',0xa76e25,x,level,z,[[-.156,.012],[-.144,.026],[-.132,.023],[-.088,.018],[-.072,.032],
    [-.061,.034],[-.053,.023],[-.036,.03],[-.022,.058],[-.006,.071],[.016,.068],[.026,.045],
    [.046,.028],[.062,.033],[.067,.041],[.094,.043],[.102,.03]],20)
   turn(P,'gilt',0xc49142,x,level,z,[[-.008,.07],[.001,.074],[.008,.073],[.012,.066]],20)
   D('plain',cream,x,z,level+.102,.022,.02,.274,12)
   turn(P,'glass',0xa49274,x,level,z,[[.376,.014],[.387,.024],[.407,.027],[.438,.019],[.463,.002]],10)
  }
 }
}

function crucifix(P,x,y,z,h,facing,span=1,detail=false){
 const {bead,limb,cloth}=carving(P,x,y,z,h,facing)
 const body=detail?0x946141:0xb87e54
 for(const s of pair){
  if(detail){
   limb(body,[[s*.073,.727,.018,.044],[s*.172*span,.773,.017,.038],
    [s*.268*span,.829,.012,.023],[s*.323*span,.86,.01,.025],[s*.424*span,.908,-.014,.014]],16)
  }else limb(body,[[s*.067,.745,0,.042],[s*.179*span,.788,.015,.029],[s*.291*span,.836,.014,.024],[s*.424*span,.908,-.014,.018]])
  bead(body,s*.428*span,.913,-.016,.026,.033,.019)
  limb(body,[[s*.051,.473,.012,.049],[s*.037,.303,.071,.04],[s*.026,.188,.048,.033],[s*.015,.047,.01,.018]])
  bead(body,s*.014,.036,.044,.025,.027,.043)
 }
 if(detail){
  cloth(body,[[.408,.079,.043],[.524,.067,.044,-.007,.012],[.579,.063,.043,-.01,.015],
   [.642,.094,.052,-.009,.012],[.679,.109,.055,-.005,.011],[.719,.113,.06],
   [.744,.095,.05],[.763,.064,.044],[.798,.034,.029,-.02,.023]],.038)
 }else cloth(body,[[.395,.084,.051],[.557,.074,.049],[.705,.127,.068],[.76,.106,.051],[.794,.033,.03]],.043)
 cloth(0xe4ceaa,[[.356,.09,.073,0,.023,.063],[.468,.105,.077,0,.018,.017,.171],[.532,.092,.073,0,.018,-.023]],.162)
 bead(0x4a2817,-.046,.865,.053,.076,.104,.064)
 bead(body,-.046,.852,.083,.061,.081,.059)
 bead(0x502d1b,-.059,.812,.121,.044,.044,.04)
 if(detail){
  bead(body,-.054,.852,.141,.011,.021,.012)
  for(const s of pair){
   const d=.027*s
   bead(0x3d271c,-.052+d,.863,.136,.013,.004,.004)
   limb(0x44251b,[[-.05+d,.931,.11,.018],[-.046+d*2,.909,.109,.02],
    [-.041+d*2.3,.842,.084,.013],[-.034+d*2.6,.782,.095,.003]])
   limb(0x965734,[[s*.084,.743,.035,.011],[s*.11,.708,.04,.008],[s*.086,.629,.037,.002]])
   bead(body,s*.044,.711,.049,.062,.037,.023)
   limb(0xf2e3c9,[[s*.085,.506,.064,.014],[s*.033,.473,.096,.013],
    [-s*.02,.454,.103,.01],[-s*.089,.42,.079,.004]])
  }
  cloth(0xf5e6ca,[[.291,.033,.021,.086,.059],[.42,.045,.024,.086,.051],
   [.476,.032,.021,.093,.051]],.32)
 }
}
// The spring and rail are also observed controls on the inner leaves.
export const innerDoor={spring:2.196,rail:1.305,foot:.26}
// Separate comparison leaves. They never obstruct the entrance in walk mode.
export function glazedDoor(P,leaf=0){
 const B=P.block,wood=0xb36b36
 const sides=leaf?[leaf]:pair
 const spring=leaf?innerDoor.spring:2.23,rail=leaf?innerDoor.rail:1.33
 if(leaf){
  // LM-155 has two independently hinged, glazed leaves. The secondary
  // curved rail springs above the horizontal transom on each side.
  B('glass',0x242324,leaf*.435,(innerDoor.foot+spring)/2,2.9,.87,spring-innerDoor.foot,.009)
  archBand(P,'glass',0x242324,0,spring,2.9,.001,.065,.867,0,48,leaf)
  for(const [r,h,w] of [[.423,.56,.044],[.759,.823,.111]]){
   archBand(P,'oak',wood,0,spring,2.806,r,h,w,.091,48,leaf)
   archBand(P,'oak',wood,0,spring,2.794,r,h,.012,.014,48,leaf)
  }
 }else{
  P.face('glass',0x242324,[-.87,.26,2.92],[.87,.26,2.92],[.87,2.23,2.92],[-.87,2.23,2.92])
  archBand(P,'glass',0x100b0c,0,2.23,2.92,.001,.001,.86)
  for(const r of [.464,.79])archBand(P,'oak',wood,0,2.23,2.86,r,r,r>.5?.085:.032,.05)
 }
 for(const s of sides){
  for(const x of [.045,.466,.82]){
   const h=x<.1?3.10:x<.6?spring:2.24
   B('oak',wood,x*s,(h+.26)/2,2.851,x===.466?.046:.094,h-.26,.091)
  }
  B('oak',wood,.431*s,.393,2.85,.85,.244,.103)
  B('oak',wood,.431*s,spring,2.85,.85,.059,.077)
  // Push rails stand proud of the broad meeting stiles and have square
  // inner ends, rounded outer ends and two fixings on the inner face.
  const front=leaf?2.711:2.768
  B('oak',0xbf7c45,.413*s,rail,leaf?front+.055:2.823,.684,.147,.109)
  P.strip('oak',0xbf7c45,12,(i,back)=>{
   const t=PI*(i/12-.5)
   return [s*(.755+.073*cos(t)),rail+.073*sin(t),back?2.878:front]
  })
  for(let i=0;i<12;i++){
   const p=j=>[s*(.755+.073*cos(PI*(j/12-.5))),rail+.073*sin(PI*(j/12-.5)),front]
   P.face('oak',0xbf7c45,p(i),p(i+1),[s*.755,rail,front],[s*.755,rail,front])
  }
  if(leaf){
   for(const [x,y] of [[.109,-.025],[.109,.025],[.77,0]])
    B('gilt',brass,x*s,rail+y,front-.004,.013,.013,.01)
  }else for(const x of [.13,.75])B('gilt',brass,x*s,1.33,2.761,.019,.019,.013)
 }
 // LM-155 has a broad meeting stile and a single latch to the
 // viewer's right. The small ferrule returns into the timber.
 if(!leaf)B('oak',wood,0,1.675,2.787,.293,2.802,.061)
 else B('oak',wood,leaf*.081,1.689,2.787,.155,2.855,.061)
 for(const s of sides){
  B('oak',0x8b4b24,s*.143,1.652,2.754,.018,2.719,.018)
  for(const x of [.415,.516,.757]){
   for(const [lo,hi] of (leaf?[[.5,rail-.071],[rail+.07,spring-.026]]:[[.5,1.259],[1.4,2.202]]))
    B('oak',0xd08a4a,s*x,(lo+hi)/2,2.806,.013,hi-lo,.023)
  }
 }
 if(leaf>0)return
 B('oak',walnut,0,1.653,2.755,.007,2.727,.012)
 turn(P,'gilt',brass,-.071,1.454,2.746,[[0,.006],[.022,.021],[.061,.011],[.118,.026],
  [.156,.021],[.174,.013],[.203,.019],[.224,.004]],14)
 B('gilt',bronze,-.071,1.589,2.711,.038,.041,.095)
 turn(P,'gilt',gilt,-.071,1.55,2.658,[[0,.009],[.041,.034],[.078,.009]],14)
 B('gilt',brass,-.119,1.589,2.658,.103,.019,.021)
}
// LM-155. The capital spreads towards the impost and the shaft ends
// above the square foot, with a narrower moulded neck between them.
function doorJamb(P,s){
 const profiles=[
  [.116,.304,.34],[.456,.304,.34],[.492,.276,.308],[.524,.276,.312],
  // The right return has a flatter lower course, without the bulbous
  // intermediate collar on the left.
  ...(s<0?[[.562,.221,.272],[.735,.218,.273]]:
   [[.553,.228,.276],[.612,.214,.269],[.677,.205,.254],[.735,.246,.312]]),
  [.771,.237,.302],[.788,.209,.27],[.936,.209,.27],[.957,.239,.30],
  [.98,.223,.276],[2.128,.223,.276],[2.153,.24,.293],[2.165,.271,.323],
  [2.185,.247,.303],[2.201,.275,.313],[2.277,.306,.328],[2.294,.337,.356],
  [2.35,.337,.356]
 ]
 for(let i=1;i<profiles.length;i++){
  const corner=(row,j)=>{
   const [y,w,d]=row
   return [s+(j%4<2?1:-1)*w/2,y,2.943-(j%4===0||j%4===3?d:0)]
  }
  for(let j=0;j<4;j++)P.face('wall',warm,corner(profiles[i-1],j),corner(profiles[i-1],j+1),
   corner(profiles[i],j+1),corner(profiles[i],j))
 }
 // Flutes stop at the neck. The arc model retains the visible loop
 // motif but its eroded individual carvings are uncertain.
 for(let i=0;i<5;i++)P.strip('wall',warm,12,(j,k)=>{
  const a=j*PI/12
  return [s+(.043*(i-2)+.021*cos(a)),k?2.131:.976,2.666-.028*sin(a)]
 })
}
function arcRelief(P){
 for(let i=0;i<32;i++){
  const t=(i+.5)*PI/32
  P.sweep('wall',warm,26,7,(j,k)=>{
   const a=2*PI*j/26,b=2*PI*k/7
   const r=1.048+(.031+.005*cos(b))*cos(a),u=t+(.049+.005*cos(b))*sin(a)
   return [r*cos(u),2.23+(r+.026)*sin(u),2.641+.006*sin(b)]
  })
 }
}

// Two crossing plaster surfaces, from the lamp rose to the west return.
// LM-154 constrains both groins. The lower edge also enters the top two
// corners of LM-155. Heights and offsets are estimates in the painter frame.
export const vaultSegments=64
export function westVault(side,t,study){
 const x=side*t*(1.981-.0035*side),arc=sqrt(Math.max(0,1-t*t)),bow=t*(1-t)
 const ridge=2.9+2.72*arc-bow*(.969-.571*t+1.165*t*t-.133*side)
 const lower=2.9+1.952*arc+bow*(-.015+.318*t+side*(-.077+.588*t))
 return [[study.vaultX(x,ridge),ridge,t*(.557+.095*(1-t))],[study.vaultX(x,lower),lower,1.08]]
}

function entranceVault(P,study){
 for(const side of pair){
  // Sample more densely at the spring. Keep the groin shared by both webs.
  const count=vaultSegments
  const edge=(i,j)=>{
   const angle=(side>0?i:count-i)*PI/(2*count)
   const [a,b]=westVault(side,sin(angle),study)
   return j===0?[a[0],a[1],-3.96]:j===1?a:b
  }
  P.strip('wall',shell,count,(i,t)=>edge(i,t))
  // A single long diagonal across this twisted web leaves visible
  // triangular facets between the ridge and the lower arch.
  P.sweep('wall',shell,count,20,(i,j)=>{
   const a=edge(i,1),b=edge(i,2),f=j/20
   return a.map((v,k)=>v+(b[k]-v)*f)
  },false)
  // Close the run from the side spring to the return below it.
  const [[x,y]]=westVault(side,1,study)
  P.face('wall',shell,[x,y,-3.96],[x,0,-3.96],[x,0,1.08],[x,y,1.08])
 }
}

function vestibule(P,study){
 const B=P.block
 // Opening viewed from inside, looking along +Z. Leave a full clear aisle.
 const {halfWidth,spring,crown,front}=study?.entrance??{halfWidth:1.24,spring:2.17,crown:3.52,front:1.08}
 // The opening narrows behind the front arch to meet the stone jambs.
 const rear=study?1.153:halfWidth
 portal(P,front,halfWidth,spring,crown-spring,study?5.14:5.51,1.6,rear,study?.pigments?128:40)
 for(const s of pair){
  if(study){
   // Return into the passage from either spring without a coplanar seam.
   const l=halfWidth*s,r=3.24*s,back=front+1.6
   // Terminate the reveal at the spring. A full-height internal face
   // here casts a false vertical joint up the flat plaster.
   P.face('wall',shell,[l,0,front],[r,0,front],[r,5.14,front],[l,5.14,front])
   P.face('wall',shell,[rear*s,0,back],[r,0,back],[r,5.14,back],[rear*s,5.14,back])
   P.face('wall',shell,[l,0,front],[l,spring,front],[rear*s,spring,back],[rear*s,0,back])
  }else B('wall',shell,s*2.24,2.57,1.88,2,5.14,1.6,0,true)
  if(study){
   B('wall',warm,s*1.19,1.115,2.826,.166,2.23,.254)
   B('wall',shell,s*1.22,2.86,2.93,.133,1.32,.31)
   doorJamb(P,s)
  }else{
   B('wall',warm,s*1.07,1.115,2.81,.34,2.23,.26,0,true)
   B('wall',shell,s*1.17,2.86,2.93,.257,1.32,.31)
  }
  // Narrow kneelers either side of the entry, clear of the threshold.
  if(study){
   const cx=s>0?1.491:-1.574,top=s>0?.991:1.021
   for(const t of pair){
    B('oak',oak,cx+.255*t,(top+.116)/2,.897,.05,top-.116,.073)
    B('oak',oak,cx+.255*t,top-.042,.891,.066,.096,.131)
   }
   B('oak',oak,cx,top,.89,.572,.047,.17)
   B('oak',oak,cx,top-.267,.896,.518,.041,.042)
  }else{
   for(const side of pair)B('oak',oak,s*1.68+side*.325,.576,.67,.053,.882,.06)
   for(const h of [.691,1.011])B('oak',oak,s*1.68,h,.67,.684,.053,h>.8?.151:.063)
  }
  B('plain',0x87111d,s*1.68,.209,.416,.714,.146,.511)
  B('oak',walnut,s*1.68,.133,.423,.738,.083,.576)
  if(study)study.sculpture(P,study,s<0,carving)
  else{
   const x=s<0?1.548:-1.637
   B('oak',oak,x,1.78,1.003,.397,.066,.211)
   B('plain',walnut,x,1.831,.976,.321,.045,.152)
   if(s>0)turn(P,'oak',walnut,x,1.836,.969,[[0,.161],[.041,.128],[.083,.147],[.116,.131]],12)
   vestibuleCarving(P,x,s<0)
   for(const h of [.25,.43,2.17,2.252,2.323])
    B('wall',0xb39670,1.032*s,h,2.756,.353,.058,.317)
   // Rounded flutes lose more of the light finish beneath the capital
   // and near the foot. Keep the weathering on the stone, off the plaster.
   for(let i=0;i<6;i++){
    const x=(.928+.042*i)*s
    const profile=[[.448,.79],[.613,.59],[.851,.83],[1.542,.9],[1.824+.061*sin(i*7+s),.69],[2.11,.38],[2.154,.57]]
    for(let j=1;j<profile.length;j++){
     const [y,v]=profile[j-1],[h,w]=profile[j]
     for(let k=0;k<6;k++){
      const point=(u,t)=>[x+.021*cos(PI*u/6),t,2.651+.016*sin(PI*u/6)]
      const a=.84+.13*cos(PI*k/3)
      P.face('wall',0xb59673,point(k,y),point(k+1,y),point(k+1,h),point(k,h),[v*a,v*a,w*a,w*a])
     }
    }
   }
   B('wall',0x977c62,1.032*s,.332,2.751,.324,.376,.266)
   B('wall',0xb79c7b,1.032*s,.524,2.751,.319,.033,.281)
  }
  if(study){
   const tilt=Math.atan((halfWidth-rear)/1.6)
   B('oak',walnut,s*((halfWidth+rear)/2-.014),.204,front+.8,.045,.157,1.6/cos(tilt),-s*tilt)
  }else B('oak',walnut,s*(halfWidth-.02),.204,1.89,.064,.157,1.6)
 }
 portal(P,2.663,1.161,2.23,1.179,4.013,.308)
 if(study)arcRelief(P)
 for(const [r,c] of [[.874,bronze],[.933,0xb49771],[1.022,0x998462],[1.10,0xb39a76]])
  archBand(P,'wall',c,0,2.23,2.721-r*.066,r,r+(study&&r>=1?.029:.071),study&&r===1.10?.061:.094,.121)
 if(study){
  // The floor in front, pale stone rise and darker sill are distinct.
  B('marble',0x9e806a,0,.163,2.88,1.707,.114,.54)
  B('stone',0xb29b81,0,.137,2.485,1.644,.055,.257)
  B('stone',0xb29b81,0,.205,2.632,1.708,.031,.044)
  B('oak',walnut,0,.24,2.926,1.784,.04,.433)
 }else B('marble',0x9e806a,0,.19,2.87,2.12,.14,.5)
 B('plain',0x382725,study?-.391:-.366,.129,study?2.076:2.23,study?.926:.975,.012,study?.547:.44)
 turn(P,'plain',0x352625,-1.114,study?1.155:1.21,1.92,[[0,.046],[.045,.116],[.108,.157],[.134,.156]])
 if(study){
  B('plain',dark,-.113,3.879,.992,.124,1.322,.12)
  B('plain',dark,-.113,4.28,1.02,.683,.093,.12)
  crucifix(P,-.113,3.512,.893,.857,-1)
  entranceVault(P,study)
 }else{
  B('plain',dark,-.1,3.85,.992,.124,1.111,.12)
  B('plain',dark,-.1,4.139,1.02,.704,.085,.12)
  crucifix(P,-.1,3.352,.893,.861,-1)
  // Pointed plaster surfaces in the tower passage.
  for(const s of pair)P.strip('wall',shell,32,(i,t)=>{
   const q=(s>0?i:32-i)/32
   return [s*3.25*q,2.95+2.55*sqrt(1-q),t?1.08:-3.96]
  })
 }
 chandelier(P,study)
}

// Dark carved and gilt retable. The three tiers are proportioned from LM-153.
// Shallow niches indicate the panel layout without inventing painted subjects.
function retable(P,study){
 const B=P.block,z=-26.22
 B('oak',walnut,0,1.22,z,2.35,1.56,.59,0,true)
 const cornice=(y,w)=>{
  for(const [dy,d,c,m] of [[-.086,.62,walnut,'oak'],[0,.73,brass,'gilt'],[.045,.79,dark,'oak'],[.108,.84,gilt,'gilt']])
   B(m,c,0,y+dy,z+.158,w+d*.32,dy===-.086?.135:.044,d)
  for(let j=-Math.floor(w*3);j<=w*3;j++)
   B('gilt',brass,j/6,y-.07,z+.487,.048,.075,.061)
 }
 for(const [base,top,w,span] of [[2.12,4.42,3.28,.74],[4.56,6.29,study?3.35:2.69,study ? .694 : .54],[6.4,7.83,1.18,.421]]){
  const large=w>1.2
  // The central panel continues above the shoulder niches. At nave
  // distance the tier must step down on both sides of the centre.
  const step=study&&base===4.56,shoulder=step?5.68:top
  const middle=step?1.46:w
  B('oak',walnut,0,(base+top)/2,z,middle,top-base,.435)
  if(step)for(const side of pair){
   const x=side*(middle+w)/4
   B('oak',walnut,x,(base+shoulder)/2,z,(w-middle)/2,shoulder-base,.435)
   for(const [dy,d] of [[-.065,.6],[0,.71],[.051,.64]]){
    B('gilt',brass,x,shoulder+dy,z+.132,.916,.064,d)
   }
   turn(P,'gilt',brass,x,shoulder+.063,z+.192,[[0,.12],[.114,.066],[.192,.097],[.247,.035]],12)
  }
  cornice(base,w)
  const posts=[-span,span]
  if(large)posts.push(-w/2,w/2)
  for(const x of posts){
   const h=(abs(x)>span?shoulder:top)-base
   turn(P,'gilt',bronze,x,base,z+.37,[[.096,.117],[.25,.081],[h-.28,.073],[h-.14,.116]],10)
   for(const y of [.18,.27,h-.31,h-.21]){
    B('gilt',brass,x,base+y,z+.37,.223,.05,.237)
   }
   for(let j=-2;j<=2;j++){
    const a=.57*j
    P.round('gilt',gilt,x+.075*sin(a),z+.37+.075*cos(a),base+.28,.012,.009,h-.592,6)
   }
  }
  // LM-153. The lower side panels have two separate arched fields.
  // The individual subjects and painted scenes remain unresolved.
  const niche=(x,r,lo=base+.196,hi=top-.181)=>{
   const spring=hi-r
   B('plain',x?0x47211b:dark,x,(lo+hi)/2,z+.24,2*r+.034,hi-lo,.056)
   for(const d of [0,.044]){
    archBand(P,'gilt',d?brass:gilt,x,spring,z+.353-d,r+d,r+d,.034,-.06,16)
    for(const side of pair)B('gilt',d?brass:gilt,x+(r+d+.017)*side,(spring+lo)/2,z+.33-d,.031,spring-lo,.04)
   }
   B('gilt',brass,x,lo,z+.333,r*2+.132,.063,.093)
   const paint=x?(lo>3?0x905030:0x99643f):large?0x963e2b:0x704834
   if(study?.pigments){
    // The distinct garments in the niches are legible from the aisle.
    // Palette and poses are suggestions, not identified iconography.
    const [robe,mantle,pose]=x
     ? (x>0?[0x5a4140,lo>3?0xb78456:0x708279,.74]:[0x5b6874,lo>3?0x955d39:0x88523c,-.8])
     : (lo>3?[0x426056,0x9c6b42,-1]:[0x893726,0x354963,1])
    figure(P,x,lo+.04,z+.331,hi-lo-.11,robe,mantle,pose)
   }else figure(P,x,lo+.04,z+.331,hi-lo-.11,paint,x?brass:0x3c5952)
  }
  if(study&&!large){
   // The small upper picture is separately visible above both niches in LM-153.
   B(study.pigments?'votivePainting':'plain',study.pigments?0xffffff:dark,0,7.001,z+.245,.518,.698,.059)
   for(const s of pair){
    B('gilt',brass,.274*s,7.001,z+.327,.068,.814,.135)
    B('gilt',brass,0,7.001+.381*s,z+.327,.58,.062,.135)
   }
   archBand(P,'gilt',brass,0,7.397,z+.388,.306,.17,.072,-.136)
  }else niche(0,span-.174)
  if(large)for(const s of pair){
   const x=s*(span+w/2)*.5,r=(w/2-span)*.5-.144
   if(base<3){
    niche(x,r,base+.187,base+.91)
    niche(x,r,base+1.261,top-.216)
    turn(P,'gilt',brass,x,base+.945,z+.35,[[0,.063],[.101,.137],[.207,.068]],10)
   }else niche(x,r,base+.196,shoulder-.181)
  }
  for(const s of pair){
   // Openwork at the sides breaks the hard outline. LM-153 gives the
   // alternating curls and extent, not a catalogue of individual motifs.
   const h=shoulder-base
   const side=t=>s*(w*.5+.096+sin(t*PI)*(large?.333:.162))
   for(let j=0;j<6;j++){
    const t=(j+.5)/6,x=side(t),y=base+.121+(h-.193)*t,r=(h-.18)/12
    // A turned edge on a deep wooden ground, visible even when the
    // curl runs horizontally. A flat strip vanished against the lights.
    for(const ground of [true,false]){
     const m=ground?'oak':'gilt',c=ground?walnut:j%2?brass:0xbe903d
     P.sweep(m,c,18,8,(i,k)=>{
      const f=i/18,a=f*PI*2.27-PI*.5,b=k*PI/4
      const relief=r*(ground?.39:.25)*(.82+.26*cos(a*2))
      const radius=r*(1.06-.82*f)+relief*cos(b)
      return [x+s*cos(a)*radius,y+sin(a)*radius,z+(ground?.216:.278)+sin(b)*(ground?.076:.039)]
     })
    }
    B('oak',walnut,(x+s*w*.5)/2,y,z+.168,abs(x)-w*.5+.069,r*1.89,.122)
    for(const dir of pair)P.sweep('gilt',dir>0?0xb68934:bronze,8,8,(i,k)=>{
     const a=k*PI/3,f=i/8,radius=.006+r*.277*sin(PI*f)
     return [x+s*(.059+r*(.61*sin(f*2.32)+.22*sin(j))),y+dir*r*(f-.13)+radius*cos(a),z+.238+radius*sin(a)]
    })
   }
  }
 }
 if(study){
  // Shallow lobed crest and a descending apron, read in outline only.
  for(const s of pair){
   turn(P,'oak',walnut,s*.318,7.766,z+.152,[[0,.236],[.216,.128],[.26,.048]],12)
   B('oak',walnut,s*.657,1.891,z+.31,.31,.366,.24)
   B('gilt',brass,s*.657,1.703,z+.31,.339,.068,.262)
  }
  archBand(P,'gilt',brass,0,7.842,z+.314,.385,.229,.065,-.191)
  archBand(P,'gilt',brass,0,1.788,z+.397,.32,.128,.079,-.192)
  B('oak',walnut,0,1.89,z+.259,1.175,.226,.201)
 }else cornice(7.83,1.15)
 B('gilt',gilt,0,8.043,z+.26,.029,.201,.031)
 B('gilt',gilt,0,8.071,z+.26,.153,.027,.032)
 // Table on the separate raised step with a light textile and front ornament.
 if(study){
  // The central opening reaches up to the underside of the slab. The
  // curved support on the left sweeps down to a foot near the axis.
  const edge=(i,d,outer=false)=>{
   const t=i/16
   return [outer?-.853:-.083-.508*sin(PI*t/2),.44+.92*t,-23.55+d]
  }
  for(let i=0;i<16;i++){
   const face=(d,b)=>P.face('wall',warm,edge(i,d,b),edge(i+1,d,b),
    edge(i+1,-d,b),edge(i,-d,b))
   face(.283,false)
   face(-.283,true)
   for(const d of [-.283,.283]){
    P.face('wall',warm,edge(i,d,true),edge(i,d),edge(i+1,d),edge(i+1,d,true))
   }
  }
  // A narrow pair at the right edge and an open centre below the
  // slab. The reverse of the table is obscured from the entrance.
  for(const x of [.612,.804])for(const z of [-23.324,-23.776])
   B('wall',warm,x,.897,z,.084,.914,.114)
  B('wall',warm,0,.478,-23.55,1.705,.076,.578)
  B('wall',warm,0,1.323,-23.55,1.705,.081,.578)
 }else{
  B('wall',warm,0,.958,-23.57,1.73,1.036,.64,0,true)
  B('oak',walnut,0,.969,-23.238,1.279,.815,.045)
 }
 B('wall',cream,0,1.425,-23.53,2.04,.19,.76)
 if(study?.pigments){
  // LM-153, the linen edge and two arrangements on the centre line.
  // Stems, petals, embroidery and individual colours are inferred.
  P.strip('plain',0xfff9f0,128,(i,t)=>[(i-64)*.016,1.522-t*(.232+.017*cos(i*PI/2)),
   -23.134+.008*sin(i*PI/2)])
  for(let i=-14;i<=14;i++)for(const s of pair){
   const x=i*.069
   P.face('plain',0xe0bd84,[x,1.473,-23.122],[x+s*.021,1.425,-23.122],
    [x,1.376,-23.122],[x+s*.01,1.425,-23.122])
  }
  tableFlowers(P,.44,-22.956,.92,0xfac53f)
  tableFlowers(P,1.52,-23.538,.6,cream)
 }
 for(const s of pair){
  if(!study)for(let i=0;i<7;i++){
   const a=i*.096+.029
   const x=sin(a)*.75*s
   P.face('gilt',i%2?gilt:brass,[0,.592,-23.206],[.01*s,.576,-23.206],[x+s*.024,.581+cos(a)*.714,-23.206],[x,.605+cos(a)*.714,-23.206])
  }
  if(!study||s>0)for(let j=0;j<2;j++){
   const x=s*(.718+.11*j)
   P.round('gilt',brass,x,-23.456,1.52,.037,.019,.196)
   P.round('plain',cream,x,-23.456,1.715,.02,.019,.23)
  }
 }
 if(study){
  for(const side of pair)B('wall',warm,-2.39+side*.238,.811,-23.18,.184,.742,.38)
  amboArch(P)
  // Two open levels between the ambo and table. The far posts and
  // actual depth are hidden behind the left pews in LM-153.
  for(const y of [.892,1.467])B('oak',walnut,-1.47,y,-23.94,.617,.058,.451)
  for(const x of [-1.747,-1.193])for(const z of [-23.74,-24.14])
   B('oak',oak,x,.959,z,.046,1.038,.047)
 }else B('wall',0xeee1c4,-2.39,1.05,-23.18,.66,1.22,.38)
 B('oak',oak,-2.39,1.707,-23.18,.75,.094,.408)
}
function amboArch(P){
 const at=(i,z)=>[-2.39+.146*cos(i*PI/16),1.16+.257*sin(i*PI/16),z]
 for(const d of [-23.37,-22.99])P.strip('wall',warm,16,(i,t)=>{
  const a=at(i,d)
  return t?[a[0],1.66,d]:a
 })
 P.strip('wall',warm,16,(i,t)=>at(i,t?-23.37:-22.99))
 for(const s of pair)P.block('wall',warm,-2.39+.238*s,1.41,-23.18,.184,.5,.38)
 P.block('wall',warm,-2.39,1.65,-23.18,.66,.03,.38)
}
// LM-153. The projecting woodwork at image right overlaps the nearest
// pews. Its position on the gallery return and its depth are inferred.
function sanctuaryFittings(P,gallery,clearance){
 const B=P.block
 const x=2.755,z=-20.13
 turn(P,'gilt',bronze,x,2.986,z,[[0,.013],[.04,.048],[.083,.031],[.123,.094],[.165,.069],[.233,.15],[.297,.169],[.318,.126],[.357,.041],[.404,.018]],16)
 turn(P,'gilt',brass,x,4.018,z,[[0,.076],[.025,.061],[.081,.014],[.109,.011]],12)
 for(let i=0;i<3;i++){
  const a=i*2*PI/3
  P.sweep('gilt',bronze,8,6,(j,k)=>{
   const t=j/8,r=.15*(1-t)+.006*cos(k*PI/3)
   return [x+r*cos(a),3.284+t*.75,z+r*sin(a)+.006*sin(k*PI/3)]
  })
 }
 B('gilt',bronze,2.983,4.162,z,.083,.135,.125)
 P.sweep('gilt',bronze,20,6,(j,k)=>{
  const t=j/20,a=k*PI/3
  return [x+.231*t,4.114+.06*t+.04*sin(PI*t)+.01*cos(a),z+.01*sin(a)]
 })
 // Faceted front and overhanging sloped reading surface.
 const u=clearance?5.18:gallery?4.88:4.96,v=-18.68
 if(clearance){
  // A stepped reading surface fixed to the right pier. Preserve the
  // clear central route and the overhang in front of the pew ends.
  // LM-153. In the survey frame the tower transition moves the front
  // edge forward. Use the stepped silhouette at the rear of the desk.
  const profile=[[1.038,1.323],[1.038,1.485],[1.234,1.485],[1.059,1.686],
   [1.122,1.761],[1.056,1.821],[1.146,1.914],[1.146,1.946]]
  const pt=(i,back,outer=false)=>[outer?1.53:profile[i][0],profile[i][1],back?-5.34:-5.13]
  for(let i=1;i<profile.length;i++){
   const a=pt(i-1,0),b=pt(i-1,1),c=pt(i,1),d=pt(i,0)
   const A=pt(i-1,0,true),B=pt(i-1,1,true),C=pt(i,1,true),D=pt(i,0,true)
   P.face('wood',walnut,a,b,c,d)
   P.face('wood',walnut,A,D,C,B)
   if(a[1]!==d[1]){
    P.face('wood',oak,a,d,D,A)
    P.face('wood',oak,b,B,C,c)
   }
   if(i===1)P.face('wood',walnut,a,A,B,b)
   if(i===profile.length-1)P.face('wood',walnut,d,c,C,D)
  }
  // The small tabletop to the left is partly visible at the frame edge.
  B('oak',oak,-1.924,.981,-5.003,.689,.071,.537)
  for(const x of [-2.18,-1.646])for(const z of [-4.815,-5.191])
   B('oak',walnut,x,.535,z,.064,.846,.064)
  return
 }
 P.round('wood',walnut,u,v,.13,.47,.39,.91,8,PI/8)
 const profile=[[1.04,.39],[1.31,.754],[1.38,.79],[1.41,.714],[1.74,.67],[1.79,.78],[1.87,.79],[1.93,.66],[2.31,.4]]
 for(let i=1;i<profile.length;i++){
  const [h,r]=profile[i-1],[H,R]=profile[i]
  P.round('wood',walnut,u,v,h,r,R,H-h,8,PI/8)
 }
 if(gallery){
  // The sloping book rest cantilevers above the faceted woodwork.
  const pt=(i,j,t)=>[u-.86+.81*i,1.84+.48*i+t,v-.55+1.06*j]
  for(const t of [0,.054])P.face('wood',oak,pt(0,0,t),pt(1,0,t),pt(1,1,t),pt(0,1,t))
  for(const i of [0,1]){
   P.face('wood',walnut,pt(i,0,0),pt(i,1,0),pt(i,1,.054),pt(i,0,.054))
   P.face('wood',walnut,pt(0,i,0),pt(1,i,0),pt(1,i,.054),pt(0,i,.054))
  }
  B('wood',walnut,u-.805,1.919,v,.072,.128,1.11)
  B('wood',walnut,u,.87,v,1.09,1.52,.92)
 }else B('wood',oak,u,2.332,v,.87,.071,.86)
 B('wood',walnut,u,2.015,v+.24,.7,.62,.51)
}

// LM-153. Each springing has a central branch and a pair spreading
// out above the splay. Fit the far ends into the curved chancel vault.
// The reach in depth and the concealed surfaces are estimates.
function chancelFan(P,s,z){
 const foot=1.194,base=6.43
 const ends=[[0,.95],[2.32,3.02],[3.32,.82]]
 const profile=(u,i)=>{
  const [x,d]=ends[i],a=PI*u/2,t=.24*u+.76*(1-cos(a))
  const top=6.32+2.91*sqrt(1-(x/4.55)**2)+.057
  return [s*(foot+(x-foot)*t),base+(top-base)*sin(a),z+.132+d*t]
 }
 // Close the triangular webs against the end wall and between branches.
 const skin=(i,j,u,v)=>{
  const p=profile(u,i),q=profile(u,j<0?i:j)
  if(j<0)q[2]=z-.015
  const point=p.map((x,k)=>x+(q[k]-x)*v)
  point[1]+=.062+.12*sin(PI*v)*sin(PI*u)
  return point
 }
 for(const [i,j] of [[0,-1],[0,1],[1,2],[2,-1]]){
  for(let v=0;v<8;v++)P.strip('wall',shell,24,(u,b)=>skin(i,j,1-u/24,(v+b)/8))
 }
 for(const i of [0,1,2])P.sweep('wall',warm,24,12,(u,b)=>{
  const [x,y,d]=profile(u/24,i)
  const [X,Y,Z]=profile((u+.01)/24,i)
  const dx=X-x,dy=Y-y,dz=Z-d,L=Math.hypot(dx,dz),len=Math.hypot(L,dy)
  const a=b*PI/6,r=.077+.014*cos(3*a)
  const along=r*dy*cos(a)/len,cross=r*sin(a)
  return [x+(dx*along+dz*cross)/L,y-L*r*cos(a)/len,d+(dz*along-dx*cross)/L]
 })
}

function tableFlowers(P,y,z,h,colour){
 const {limb,bead}=carving(P,0,y,z,h,1)
 turn(P,'plain',0x6f724a,0,y,z,[[0,.08*h],[h*.11,.085*h],[h*.17,.059*h],[h*.21,.071*h]],16)
 for(let i=0;i<25;i++){
  const a=i*2.4,r=.45*sqrt((i+.5)/25),x=r*cos(a),d=r*.41*sin(a)
  const top=.92-.94*r+.08*cos(5*a),green=i%2?0x677938:0x374a25
  limb(green,[[0,.16,0,.007],[x*.47,.39,d*.38,.006],[x,top,d,.003]],6)
  limb(green,[[x*.47,.39,d*.38,.007],[x*.95,.441,d*.62,.034],[x*1.23,.524,d,.002]],6)
  if(i%4===1)continue
  bead(0xc27a18,x,top,d,.034,.032,.03,6)
  for(let j=0;j<5;j++){
   const t=a+j*PI*.4
   bead(i%3?colour:0xf6e3a9,x+.039*cos(t),top+.038*sin(t),d-.012,.027,.029,.025,6)
  }
 }
}
function chancel(P,study){
 const B=P.block
 for(const s of pair){
  // High lights are visible between the shoulders of the retable. Return
  // the plaster into the arch, leaving room for the upper tier in front.
  const light=study?.lancets
  const x=s*1.641,z=light?.z??-26.85
  if(!light){
    B('wall',shell,s*3.07,4.55,z-.14,2.426,8.55,.31)
    B('wall',shell,x,2.351,z-.12,.717,4.21,.297)
    B('lumen',0xddefff,x,5.543,z-.16,.587,2.186,.041)
    archBand(P,'lumen',0xe4f2ff,x,6.63,z-.135,.001,.001,.293)
    archBand(P,'wall',shell,x,6.63,z+.057,.293,.293,.241,-.27)
    for(const j of pair)B('wall',shell,x+.394*j,5.162,z+.035,.196,2.94,.348)
    B('wall',shell,x,4.461,z+.087,1.103,.152,.568)
  }
  if(light&&s>0){
   // Return against the chancel wall behind the desk. Depth is provisional.
   B('wall',shell,5.51,2.11,-19.76,.74,3.96,.79)
   for(const [y,w] of [[4.01,.79],[4.1,.86],[4.19,.91],[4.3,.98]])
    B('wall',warm,5.51,y,-19.76,w,.113,.87)
   B('wall',shell,5.51,5.69,-19.76,.74,2.78,.79)
  }
  // Diagonal sanctuary ribs spring from either side of the retable.
  // Rounded ribs with a projecting centre bead. The concealed reach
  // behind the altar and the springing depth are approximate.
  // Spring from the inner reveal. The abacus overlaps both the
  // return and the turned foot, clear of the bright window opening.
  const spring=light?s*1.194:x-s*.394,reach=z+(light?.132:.294)
  B('wall',0xc4ae8c,spring,6.323,z+(light?.098:.219),.207,.251,.255)
  turn(P,'wall',0xb79c7c,spring,6.245,reach,[[0,.066],[.086,.094],[.15,.116],[.205,.109]],16)
  if(light)chancelFan(P,s,z)
  else for(const direction of pair){
   P.sweep('wall',0xac9070,20,12,(i,j)=>{
    const a=i*PI/40,t=j*PI/6,r=.072+.016*cos(3*t)
    const span=direction<0?1.247:2.02
    const offset=span-(span+r*cos(t))*cos(a)
    return [spring+s*direction*offset,6.43+(2.59+r*cos(t))*sin(a),reach+2.21*(1-cos(a))+r*sin(t)]
   })
  }
  B('oak',walnut,s*2.952,.982,-26.363,2.56,1.091,.324)
  B('oak',oak,s*2.952,1.568,-26.363,2.751,.113,.46)
  for(let i=0;i<7;i++)B('oak',0x925837,s*(1.81+i*.363),.956,-26.19,.042,.97,.044)
  if(light){
   // LM-153 shows furniture against both paneled backs. Seat depth,
   // concealed ends and supports are provisional.
   for(const u of [1.885,2.61,3.58]){
    B('oak',walnut,s*u,1.078,-26.103,.106,1.276,.271)
    B('oak',oak,s*u,1.704,-26.097,.149,.076,.296)
   }
   B('oak',oak,s*3.112,1.003,-25.88,2.146,.088,.645)
   B('oak',walnut,s*3.112,.876,-25.673,2.091,.168,.09)
   for(const u of [2.142,3.112,4.082])B('oak',walnut,s*u,.703,-25.891,.092,.528,.528)
  }
 }
 const [cx,cy,cz]=study?.beam??[4.25,4.06,-20.05]
 B('oak',0x401f18,cx,study?2.835:3.179,cz,.124,study?2.81:3.33,.143)
 B('oak',0x51261b,cx,cy,cz,study?.clearance?1.41:1.395,.125,.122)
 if(study)B('plain',brass,cx,cy+.208,cz+.083,.37,.124,.042)
 crucifix(P,cx,study?2.02:2.569,cz+.105,study?2.07:1.619,1,study ? .655 : 1,study?.pigments)
 turn(P,'gilt',gilt,3.56,1.81,-19.972,[[0,.012],[.09,.196],[.24,.226],[.51,.096],[.67,.018]])
 const [fx,fy,fz]=study?.frame??[-4.41,3.09,-20.06]
 for(const [x,y,w,h,z] of [[fx,fy,1.12,1.612,fz],study?.lancets?[-2.742,4.39,.714,1.073,study.lancets.z+.056]:[-2.48,4.13,.647,.991,-24.38]]){
  B('oak',walnut,x,y,z,w,h,.112)
  B(study?.pigments?'votivePainting':'plain',study?.pigments?0xffffff:0x78554b,x,y,z+.078,w-.096,h-.09,.06)
  for(const s of pair){
   B('gilt',brass,x+s*(w/2-.046),y,z+.137,.064,h,.03)
   B('gilt',gilt,x,y+s*(h/2-.046),z+.137,w,.06,.043)
  }
  if(!study)figure(P,x,y-h*.314,z+.116,h*.623,0x466764,0xb28549)
 }
 if(study?.fittings)sanctuaryFittings(P,study.gallery,study.clearance)
 retable(P,study)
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
   m.metalness=.87;m.roughness=.213
  }else if(o.name.endsWith(' · runner')){
   m.map=brocade()
   m.roughness=.98
   const uv=o.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)/1.02)
  }
 }
}
export function parishInterior(P,study){
 // LM-153, LM-154, LM-155. Independent of the detached octagonal chapel.
 vestibule(P,study)
 chancel(P,study)
 const B=P.block
 P.face('runner',0xffffff,[-.51,.14,-3.34],[.51,.14,-3.34],[.51,.14,-20.59],[-.51,.14,-20.59])
 for(const s of pair){
  for(let i=0;i<(study&&s<0?14:11);i++){
   // LM-153. A short bank on the right ends before the cross aisle.
   // Preserve the exposed tile between it and the taller boarded bank.
   // Fourteen backs on the left, ten across the aisle in two banks.
   const right=s>0,near=i<(right?3:6)
   if(study&&right&&i===3)continue
   const z=!study?-6.33-i*1.14:right?
    (near?-5.89-i*1.015:-10.76-(i-4)*1.14):
    (near?-5.99-i*.858:-11.35-(i-6)*.936)
   const shift=study&&right?(near?.428:.23):0
   // The pier at z=-13 occupies part of the outer ends on both sides.
   // Shorten only the affected pews, leaving their aisle ends in line.
   const cut=study&&z> -13.62&&z-.7< -12.53?(right ? .26 : .92):0
   const centre=s*(2.73-shift-cut/2)
   B('oak',0x59270f,centre,.859,z,2.915-cut,.478,.075,0,true)
   const panels=9-Math.round(cut/.322),pitch=cut?(9*.322-cut)/panels:.322
   for(let k=0;k<panels;k++)B('oak',0x7a3f1e,s*((cut?1.271+pitch*(k+.5):1.432+.322*k)-shift),.843,z+.041,cut?pitch-.016:.306,.411,.029)
   if(!i||study&&i===(right?4:6)){
    B('oak',0x532009,centre,.381,z,2.915,.518,.082,0,true)
    if(study)for(let k=0;k<9;k++)B('oak',walnut,s*(1.432+.322*k-shift),.381,z+.044,.306,.474,.025)
   }
   B('wood',0xb67331,centre,.612,z-.306,2.904-cut,.091,.624)
   B('plain',0xa91416,centre,.684,z-.289,2.852-cut,.057,.506)
   // The ends of the front pews show open space below narrow arm
   // rails, with heavier coping only on the taller bank dividers.
   const openEnd=study&&near
   if(study?.pigments){
    // Slightly bowed coping follows the width of each bank. The worn crown
    // and both rounded edges reflect differently as the visitor walks by.
    const d=openEnd?.069:.108,h=openEnd?.03:.041
    const c=[0x8e4821,0x82451e,0x935728,0x985727,0x904824][(i+(right?2:0))%5]
    B('wood',c,centre,1.111,z,3.044-cut,.051,2*d)
    const pt=(k,t)=>[centre+(t-.5)*(3.044-cut),1.135+h*cos(PI*(k/10-.5)),z+d*sin(PI*(k/10-.5))]
    P.strip('wood',c,10,pt)
    for(const t of [0,1])for(let k=0;k<10;k++)
     P.face('wood',c,pt(k,t),pt(k+1,t),pt(t?10:0,t),pt(t?10:0,t))
   }else B('wood',0xa15c29,centre,1.128,z,3.044-cut,openEnd?.06:.082,openEnd?.137:.215)
   B('oak',study?.pigments?0xa66336:0xe09a54,centre,1.102,z+(openEnd?.066:.104),3.057-cut,.026,.027)
   for(const u of [1.247,4.211-cut]){
    const x=(u-shift)*s
    B('oak',0x61260f,x,.664,z-.008,.109,.904,.143)
    B('oak',0x6e2e11,x,.385,z-.531,.094,.421,.091)
    B('oak',0x813918,x,.215,z-.244,.137,.162,.723)
    B('oak',0x813918,x,.931,z-.238,openEnd?.102:.127,openEnd?.074:.117,.628)
    B('oak',0xc47b37,x,openEnd?.978:.989,z-.248,openEnd?.113:.14,.035,.655)
    // Rounded nosing and shaped inset on the aisle end, clear of the aisle.
    P.strip('oak',0xb46a2f,10,(i,end)=>{
     const t=PI*i/10
     return [x+(end?.07:-.07),.932+.071*cos(t),z+.076+.067*sin(t)]
    })
    for(const side of pair)P.strip('oak',0x924518,12,(i,end)=>{
     const t=i/12
     return [x+.059*side,.866-.537*t,z-.13-.289*t*t-(end?.088:0)]
    })
    const p=(t,k)=>[x+.059*t,.867-.538*k,z-.14-.277*k*k]
    for(let j=0;j<6;j++)P.face('oak',0x944520,p(-1,j/6),p(1,j/6),p(1,(j+1)/6),p(-1,(j+1)/6))
    P.rect(x,.632,z-.224,.134,1.02,.685)
   }
  }
  if(study){
   // Gallery returns and the stepped capital on the first nave pier.
   const x=s*(study.clearance&&s>0?4.45:study.fittings&&s<0?4.082:4.13)
   B('wall',shell,x,1.83,-13,1.1,3.41,.94)
   for(const [y,w] of [[3.41,1.17],[3.49,1.26],[3.57,1.32],[3.77,1.17],[3.94,1.39],[4.02,1.47],[4.10,1.56]])
    B('wall',warm,x,y,-13,w,y===3.77?.342:.084,1.12)
   B('wall',shell,x,5.2,-13,1.05,2.2,.89)
   const jamb=study.gallery?(s>0?1.795:2.01):(study.fittings&&s>0?1.658:1.813)
   B('wall',shell,s*jamb,1.259,-5.42,.666,2.418,.591)
   for(const [y,w] of [[2.27,.77],[2.354,.846],[2.44,.88],[2.53,.99]])
    B('wall',warm,s*jamb,y,-5.42,w,.089,.772)
  }
  B('wall',shell,s*2.151,1.658,-5.42,.877,3.22,.581,0,true)
  for(const [y,w] of [[2.48,1.256],[2.57,1.342],[2.94,1.319],[3.04,1.425]])
   B('wall',warm,s*2.151,y,-5.42,w*.828,.084,.784)
 }
 if(study?.gallery){
  // LM-153 constrains the soffit, arch and capitals. Complete the return
  // to the west passage with a plain deck. Its reverse is unphotographed.
  portal(P,-5.389,1.6,2.352,.868,3.58,-.361)
  for(const s of pair){
   B('wall',shell,s*2.408,2.91,-5.57,1.616,1.35,.364)
   B('wall',shell,s*2.56,1.841,-4.75,1.296,3.482,1.322)
   B('wall',shell,s*2.82,1.35,-5.555,.78,2.507,.39)
  }
  B('wall',shell,0,3.656,-4.9,6.435,.212,1.85)
  B('wall',warm,0,3.575,-5.795,6.523,.096,.149)
  B('wall',shell,0,4.257,-5.661,6.405,1.01,.236)
  B('oak',oak,0,4.788,-5.661,6.476,.088,.315)
  for(const side of pair)B('wall',shell,side*3.081,4.24,-4.834,.24,1.05,1.443)
 }else{
  portal(P,-5.389,study ? 1.6 : 1.721,2.352,study ? .814 : .871,6.648,-.361)
  B('wall',shell,0,6.929,-5.544,5.97,.619,.688)
 }
 if(study?.pigments){
  // LM-153. Separate the turned gallery fitting, its two rolled lips
  // and the domed diffuser. Exact construction above the lip is unseen.
  const casing=0xc4b49b,x=-.048,y=2.997,z=-4.197
  turn(P,'lampCase',casing,x,y,z,[[.132,.23],[.143,.242],[.16,.25],[.182,.249],
   [.19,.243],[.203,.245],[.212,.301],[.222,.325],[.236,.332],[.261,.333],
   [.276,.323],[.284,.291],[.315,.247],[.482,.242]],96)
  turn(P,'lampCase',0x705546,x,y,z,[[.161,.251],[.167,.251],[.173,.251]],96)
  turn(P,'opal',0xe3d1b7,x,y,z,[[0,0],[.002,.064],[.007,.122],[.015,.174],
   [.026,.209],[.039,.225],[.06,.232],[.115,.232],[.137,.229]],96)
  turn(P,'lampCase',0x76654b,x,y,z,[[.038,.226],[.044,.231],[.049,.23]],96)
 }else turn(P,'plain',0xc49060,study ? -.048 : -.232,study ? 2.997 : 3.036,-4.197,[[0,.006],[.004,.198],[.021,.232],[.146,.232],[.159,.251],[.171,.246],[.2,.248],[.217,.318],[.247,.333],[.287,.331],[.314,.247],[.482,.242]],32)
 // Shallow groin under the gallery, with a rendered lip on the aisle side.
 const lip=study?.pigments?128:40
 P.strip('wall',warm,lip,(j,t)=>[-1.921*cos(j*PI/lip),2.64+.878*sin(PI*j/lip),t?-3.949:-5.396])
 archBand(P,'wall',shell,0,2.64,-3.949,1.921,.878,.052)
}
