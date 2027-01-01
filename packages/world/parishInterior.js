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
function portal(P,z,w,y,h,top,depth){
 const edge=(j,t)=>[w*cos(PI*j/40),y+h*sin(PI*j/40),z+t]
 P.strip('wall',shell,40,(j,s)=>{
  const q=edge(j,0)
  return s?[q[0],top,z]:q
 })
 P.strip('wall',shell,40,(j,s)=>edge(depth>0?40-j:j,s*depth))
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
function figure(P,x,y,z,h,robe,cloak){
 const {cloth,bead,limb}=carving(P,x,y,z,h,1)
 const lean=.036*sin(x*3.3+y*1.89)
 const liftArm=cos(x*4.1-y)
 cloth(robe,[[0,.177,.081],[.112,.146,.087,0,0,0,.07],[.43,.095,.054,lean,0,0,.226],
  [.677,.133,.083],[.769,.126,.067],[.832,.042,.041]],.205,0,16)
 cloth(cloak,[[.071,.182,.116,0,0,lean*2],[.377,.136,.107,lean,0,.077,.09],
  [.694,.141,.098],[.787,.118,.083],[.823,.041,.053]],.102,.871,16)
 bead(0xb8835c,lean,.895,.024,.065,.096,.068)
 bead(0x965931,lean,.887,.086,.011,.019,.016)
 for(const s of pair)bead(0x5e3927,lean+s*.026,.912,.084,.016,.005,.006)
 bead(0x473128,lean,.918,-.013,.083,.101,.082)
 for(const s of pair){
  const lift=s*liftArm*.094,reach=.054+.044*sin(y*4+x*s)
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

function chandelier(P){
 const D=P.round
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
 // LM-154 supports two ranks and two scales of scroll. Counts remain provisional.
 for(const high of [false,true]){
  const count=high?6:12,R=high?.483:.81,y=high?3.73:3.51
  const path=high?[[.054,3.552],[.14,3.626],[.218,3.675],[.304,3.668],[.398,3.617],[.461,3.619],[R,3.648],[R,y]]:
   [[.056,3.384],[.111,3.334],[.203,3.273],[.308,3.245],[.457,3.217],[.594,3.209],[.708,3.225],[.783,3.266],[R,3.356],[R,y]]
  for(let i=0;i<count;i++){
   const t=(i+.5)*2*PI/count,x=R*cos(t),z=R*sin(t)
   arm(P,t,path,high?.01:.014,!high)
   if(high){
    arm(P,t,[[.061,3.989],[.137,4.031],[.197,4.036],[.224,3.997],[.202,3.925],[.136,3.898],
     [.086,3.942],[.126,3.985],[.159,3.963],[.149,3.94]],.009)
    arm(P,t,[[.08,3.488],[.14,3.548],[.244,3.561],[.31,3.519],[.306,3.455],[.25,3.432],
     [.207,3.478],[.236,3.516],[.266,3.494],[.256,3.478]],.011)
    arm(P,t,[[.061,3.543],[.148,3.686],[.193,3.817],[.224,3.995]],.008)
   }
   turn(P,'gilt',0xa76e25,x,y,z,[[-.156,.012],[-.144,.026],[-.132,.023],[-.088,.018],[-.072,.032],
    [-.061,.034],[-.053,.023],[-.036,.03],[-.022,.058],[-.006,.071],[.016,.068],[.026,.045],
    [.046,.028],[.062,.033],[.067,.041],[.094,.043],[.102,.03]],20)
   turn(P,'gilt',0xc49142,x,y,z,[[-.008,.07],[.001,.074],[.008,.073],[.012,.066]],20)
   D('plain',cream,x,z,y+.102,.022,.02,.274,12)
   turn(P,'glass',0xa49274,x,y,z,[[.376,.014],[.387,.024],[.407,.027],[.438,.019],[.463,.002]],10)
  }
 }
}

function crucifix(P,x,y,z,h,facing,span=1){
 const {bead,limb,cloth}=carving(P,x,y,z,h,facing)
 const body=0xb87e54
 for(const s of pair){
  limb(body,[[s*.067,.745,0,.042],[s*.179*span,.788,.015,.029],[s*.291*span,.836,.014,.024],[s*.424*span,.908,-.014,.018]])
  bead(body,s*.428*span,.913,-.016,.026,.033,.019)
  limb(body,[[s*.051,.473,.012,.049],[s*.037,.303,.071,.04],[s*.026,.188,.048,.033],[s*.015,.047,.01,.018]])
  bead(body,s*.014,.036,.044,.025,.027,.043)
 }
 cloth(body,[[.395,.084,.051],[.557,.074,.049],[.705,.127,.068],[.76,.106,.051],[.794,.033,.03]],.043)
 cloth(0xe4ceaa,[[.356,.09,.073,0,.023,.063],[.468,.105,.077,0,.018,.017,.171],[.532,.092,.073,0,.018,-.023]],.162)
 bead(0x4a2817,-.046,.865,.053,.076,.104,.064)
 bead(body,-.046,.852,.083,.061,.081,.059)
 bead(0x502d1b,-.059,.812,.121,.044,.044,.04)
}
// Separate comparison leaves. They never obstruct the entrance in walk mode.
export function glazedDoor(P,leaf=0){
 const B=P.block,wood=0xb36b36
 const sides=leaf?[leaf]:pair
 if(leaf){
  // LM-155 has two independently hinged, glazed leaves. The secondary
  // curved rail springs above the horizontal transom on each side.
  B('glass',0x242324,leaf*.435,1.25,2.9,.87,1.96,.009)
  archBand(P,'glass',0x242324,0,2.23,2.9,.001,.03,.867,0,48,leaf)
  for(const [r,h,w] of [[.423,.531,.044],[.759,.789,.111]]){
   archBand(P,'oak',wood,0,2.23,2.806,r,h,w,.091,48,leaf)
   archBand(P,'oak',wood,0,2.23,2.794,r,h,.012,.014,48,leaf)
  }
 }else{
  P.face('glass',0x242324,[-.87,.26,2.92],[.87,.26,2.92],[.87,2.23,2.92],[-.87,2.23,2.92])
  archBand(P,'glass',0x100b0c,0,2.23,2.92,.001,.001,.86)
  for(const r of [.464,.79])archBand(P,'oak',wood,0,2.23,2.86,r,r,r>.5?.085:.032,.05)
 }
 for(const s of sides){
  for(const x of [.045,.466,.82]){
   const h=x<.1?3.10:x<.6?2.23:2.24
   B('oak',wood,x*s,(h+.26)/2,2.851,x===.466?.046:.094,h-.26,.091)
  }
  B('oak',wood,.431*s,.393,2.85,.85,.244,.103)
  B('oak',wood,.431*s,2.23,2.85,.85,.059,.077)
  B('oak',0xbf7c45,.413*s,1.33,2.823,.684,.147,.109)
  P.strip('oak',0xbf7c45,12,(i,back)=>{
   const t=PI*(i/12-.5)
   return [s*(.755+.073*cos(t)),1.33+.073*sin(t),back?2.878:2.768]
  })
  for(let i=0;i<12;i++){
   const p=j=>[s*(.755+.073*cos(PI*(j/12-.5))),1.33+.073*sin(PI*(j/12-.5)),2.768]
   P.face('oak',0xbf7c45,p(i),p(i+1),[s*.755,1.33,2.768],[s*.755,1.33,2.768])
  }
  for(const x of [.13,.75])B('gilt',brass,x*s,1.33,2.761,.019,.019,.013)
 }
 // LM-155 has a broad meeting stile and a single latch to the
 // viewer's right. The small ferrule returns into the timber.
 if(!leaf)B('oak',wood,0,1.675,2.787,.293,2.802,.061)
 else B('oak',wood,leaf*.081,1.689,2.787,.155,2.855,.061)
 for(const s of sides){
  B('oak',0x8b4b24,s*.143,1.652,2.754,.018,2.719,.018)
  for(const x of [.415,.516,.757]){
   for(const [lo,hi] of [[.5,1.259],[1.4,2.202]])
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
function vestibule(P,study){
 const shelfWidth=study?.shelfWidth??.397
 const B=P.block
 // Opening viewed from inside, looking along +Z. Leave a full clear aisle.
 const {halfWidth,spring,crown,front}=study?.entrance??{halfWidth:1.24,spring:2.17,crown:3.52,front:1.08}
 portal(P,front,halfWidth,spring,crown-spring,5.51,1.6)
 for(const s of pair){
  if(study){
   // Return into the passage from either spring without a coplanar seam.
   B('wall',shell,s*(3.24+halfWidth)/2,2.57,1.88,3.24-halfWidth,5.14,1.6,0,true)
  }else B('wall',shell,s*2.24,2.57,1.88,2,5.14,1.6,0,true)
  B('wall',warm,s*1.07,1.115,2.81,.34,2.23,.26,0,true)
  B('wall',shell,s*1.17,2.86,2.93,.257,1.32,.31)
  // Narrow kneelers either side of the entry, clear of the threshold.
  for(const side of pair)B('oak',oak,s*1.68+side*.325,.576,.67,.053,.882,.06)
  for(const h of [.691,1.011])B('oak',oak,s*1.68,h,.67,.684,.053,h>.8?.151:.063)
  B('plain',0x87111d,s*1.68,.209,.416,.714,.146,.511)
  B('oak',walnut,s*1.68,.133,.423,.738,.083,.576)
  const x=s<0?1.548:-1.637
  B('oak',oak,x,1.78,1.003,shelfWidth,.066,.211)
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
  B('oak',walnut,s*(halfWidth-.02),.204,1.89,.064,.157,1.6)
 }
 portal(P,2.663,1.161,2.23,1.179,4.013,.308)
 for(const [r,c] of [[.874,bronze],[.933,0xb49771],[1.022,0x998462],[1.10,0xb39a76]])
  archBand(P,'wall',c,0,2.23,2.721-r*.066,r,r+.071,.094,.121)
 if(study){
  // The floor in front, pale stone rise and darker sill are distinct.
  B('marble',0x9e806a,0,.163,2.88,2.12,.114,.54)
  B('stone',0xb29b81,0,.205,2.632,1.83,.031,.044)
  B('oak',walnut,0,.24,2.926,1.784,.04,.433)
 }else B('marble',0x9e806a,0,.19,2.87,2.12,.14,.5)
 B('plain',0x382725,-.366,.129,2.23,.975,.012,.44)
 turn(P,'plain',0x352625,-1.114,1.21,1.92,[[0,.046],[.045,.116],[.108,.157],[.134,.156]])
 B('plain',dark,-.1,3.85,.992,.124,1.111,.12)
 B('plain',dark,-.1,4.139,1.02,.704,.085,.12)
 crucifix(P,-.1,3.352,.893,.861,-1)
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
   figure(P,x,lo+.04,z+.331,hi-lo-.11,paint,x?brass:0x3c5952)
  }
  niche(0,span-.174)
  if(large)for(const s of pair){
   const x=s*(span+w/2)*.5,r=(w/2-span)*.5-.144
   if(base<3){
    niche(x,r,base+.187,base+.91)
    niche(x,r,base+1.261,top-.216)
    turn(P,'gilt',brass,x,base+.945,z+.35,[[0,.063],[.101,.137],[.207,.068]],10)
   }else niche(x,r)
  }
  for(const s of pair){
   // Openwork at the sides breaks the hard outline. LM-153 gives the
   // alternating curls and extent, not a catalogue of individual motifs.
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
// LM-153 native detail. The rear edge of the pulpit is hidden.
// The projected left end and sloped desk are observable, its depth is inferred.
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
  // Solid reading desk with an inset foot, projecting lip and inclined top.
  // Only the profile facing the aisle is constrained by LM-153.
  const outline=[[.13,-.32],[1.1,-.32],[1.35,-.57],[1.48,-.49],[1.75,-.82],
   [1.81,-.82],[2.24,-.51],[2.34,-.51]]
  const point=(i,d,rear=false)=>[u+(rear ? .48:outline[i][1]),outline[i][0],v+d]
  for(let i=1;i<outline.length;i++){
   const a=point(i-1,-.48),b=point(i-1,.48),c=point(i,.48),d=point(i,-.48)
   const A=point(i-1,-.48,true),B=point(i-1,.48,true),C=point(i,.48,true),D=point(i,-.48,true)
   P.face('wood',walnut,a,b,c,d)
   P.face('wood',walnut,A,D,C,B)
   P.face('wood',oak,a,d,D,A)
   P.face('wood',oak,b,B,C,c)
   if(i===1)P.face('wood',walnut,a,A,B,b)
   if(i===outline.length-1)P.face('wood',walnut,d,c,C,D)
  }
  B('wood',walnut,u,2.345,v,1.08,.084,1.03)
  B('wood',walnut,u-.79,1.79,v,.115,.076,1.03)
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

function chancel(P,study){
 const B=P.block
 for(const s of pair){
  // High lights are visible between the shoulders of the retable. Return
  // the plaster into the arch, leaving room for the upper tier in front.
  const light=study?.lancets
  const x=light?light.axis+s*light.spacing:s*1.641,z=light?.z??-26.85
  B('wall',shell,s*3.07,4.55,z-.14,2.426,8.55,.31)
  B('wall',shell,x,2.351,z-.12,.717,4.21,.297)
  if(light){
   const {r,rise,head}=light,base=head-rise,foot=4.45
   // Span the full reveal with one continuous window backing.
   B('lumen',0xe4f2ff,x,(head+foot)/2,z-.14,2*r+.02,head-foot+.02,.041)
   archBand(P,'wall',shell,x,base,z+.057,r,rise,.224,-.27)
   for(const j of pair)B('wall',shell,x+(r+.112)*j,(base+foot)/2,z+.035,.224,base-foot,.348)
  }else{
    B('lumen',0xddefff,x,5.543,z-.16,.587,2.186,.041)
    archBand(P,'lumen',0xe4f2ff,x,6.63,z-.135,.001,.001,.293)
    archBand(P,'wall',shell,x,6.63,z+.057,.293,.293,.241,-.27)
    for(const j of pair)B('wall',shell,x+.394*j,5.162,z+.035,.196,2.94,.348)
  }
  B('wall',shell,x,4.461,z+.087,1.103,.152,.568)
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
  const spring=light?s*1.247:x-s*.394,reach=z+.294
  B('wall',0xc4ae8c,spring,6.323,z+.219,.207,.251,.255)
  turn(P,'wall',0xb79c7c,spring,6.245,reach,[[0,.066],[.086,.094],[.15,.116],[.205,.109]],16)
  for(const direction of pair){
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
 }
 const [cx,cy,cz]=study?.beam??[4.25,4.06,-20.05]
 B('oak',0x401f18,cx,study?2.835:3.179,cz,.124,study?2.81:3.33,.143)
 B('oak',0x51261b,cx,cy,cz,study?.clearance?1.41:1.395,.125,.122)
 if(study)B('plain',brass,cx,cy+.208,cz+.083,.37,.124,.042)
 crucifix(P,cx,study?2.02:2.569,cz+.105,study?2.07:1.619,1,study ? .655 : 1)
 turn(P,'gilt',gilt,3.56,1.81,-19.972,[[0,.012],[.09,.196],[.24,.226],[.51,.096],[.67,.018]])
 const [fx,fy,fz]=study?.frame??[-4.41,3.09,-20.06]
 for(const [x,y,w,h,z] of [[fx,fy,1.12,1.612,fz],[-2.48,4.13,.647,.991,-24.38]]){
  B('oak',walnut,x,y,z,w,h,.112)
  B('plain',0x78554b,x,y,z+.078,w-.096,h-.09,.06)
  for(const s of pair){
   B('gilt',brass,x+s*(w/2-.046),y,z+.137,.064,h,.03)
   B('gilt',gilt,x,y+s*(h/2-.046),z+.137,w,.06,.043)
  }
  figure(P,x,y-h*.314,z+.116,h*.623,0x466764,0xb28549)
 }
 if(study?.fittings)sanctuaryFittings(P,study.gallery,study.clearance)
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
  for(let i=0;i<11;i++){
   // LM-153. A short bank on the right ends before the cross aisle.
   // Preserve the exposed tile between it and the taller boarded bank.
   const near=i<3, right=s>0
   if(study&&right&&i===3)continue
   const z=!study?-6.33-i*1.14:near?-5.89-i*1.015:right?-10.76-(i-4)*1.14:-8.97-(i-3)*1.14
   const shift=study&&right?(near?.38:.23):0
   const centre=s*(2.73-shift)
   B('oak',0x59270f,centre,.859,z,2.915,.478,.075,0,true)
   for(let k=0;k<9;k++)B('oak',0x7a3f1e,s*(1.432+.322*k-shift),.843,z+.041,.306,.411,.029)
   if(!i||study&&i===(right?4:3)){
    B('oak',0x532009,centre,.381,z,2.915,.518,.082,0,true)
    if(study)for(let k=0;k<9;k++)B('oak',walnut,s*(1.432+.322*k-shift),.381,z+.044,.306,.474,.025)
   }
   B('wood',0xb67331,centre,.612,z-.306,2.904,.091,.624)
   B('plain',0xa91416,centre,.684,z-.289,2.852,.057,.506)
   B('wood',0xa15c29,centre,1.128,z,3.044,.082,.215)
   B('oak',0xe09a54,centre,1.102,z+.104,3.057,.026,.027)
   for(const u of [1.247,4.211]){
    const x=(u-shift)*s
    B('oak',0x61260f,x,.664,z-.008,.109,.904,.143)
    B('oak',0x6e2e11,x,.385,z-.531,.094,.421,.091)
    B('oak',0x813918,x,.215,z-.244,.137,.162,.723)
    B('oak',0x813918,x,.931,z-.238,.127,.117,.628)
    B('oak',0xc47b37,x,.989,z-.248,.14,.035,.655)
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
   const x=s*(study.clearance&&s>0?4.45:study.fittings&&s<0?3.97:4.13)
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
 portal(P,-5.389,study ? 1.6 : 1.721,2.352,study ? .814 : .871,6.648,-.361)
 B('wall',shell,0,6.929,-5.544,5.97,.619,.688)
 turn(P,'plain',0xc49060,study ? -.048 : -.232,study ? 2.997 : 3.036,-4.197,[[0,.006],[.004,.198],[.021,.232],[.146,.232],[.159,.251],[.171,.246],[.2,.248],[.217,.318],[.247,.333],[.287,.331],[.314,.247],[.482,.242]],32)
 // Shallow groin under the gallery, with a rendered lip on the aisle side.
 P.strip('wall',warm,40,(j,t)=>[-1.921*cos(j*PI/40),2.64+.878*sin(PI*j/40),t?-3.949:-5.396])
 archBand(P,'wall',shell,0,2.64,-3.949,1.921,.878,.052)
}
