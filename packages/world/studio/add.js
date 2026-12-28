import {sophia,edgePoint,sophiaReturn} from '../precincts.js'
// Small-scale fabric, in metres. Objects that share a footprint stay on that
// footprint, the collision mesh is still generated from the structural frame.
export function extras(p,id,x,z,a,w,d,e,rise,cross,hip,tone,seed,priority){
 const B=p.block,iron=0x595753
 if(rise>.25){
   if(cross) B('metal',tone,0,e+rise+.012,0,.175,.135,d+.1)
   else B('metal',tone,0,e+rise+.012,0,w*hip+.14,.135,.175)
 }
 if(!priority)return
 for(let s of [-1,1]){
  const {B}=p.turned(0,d*.5*s,s>0?0:Math.PI)
  B('oak',0x594636,0,e-.20,.4,w+.88,.14,.08)
  for(let i=0;i<Math.ceil(w/1.36);i++){
   let u=(i+.5)*w/Math.ceil(w/1.36)-w/2
   B('oak',0x614c39,u,e-.275,.19,.081,.107,.49)
  }
  if(s<0)B('metal',iron,0,e-.23,.47,w+.74,.133,.146)
 }
 if(rise>.3){
  for(let j of [-1,1]) {
    let x=-w*.19+j*.143,y=e+rise*1.01+.94
    p.round('metal',0x934b33,x,0,y,.102,.093,.27,8)
    B('metal',0x534b41,x,y+.27,0,.22,.049,.23)
  }
 }
}
// Fine foliage is clustered around the bases of trees rather than distributed
// across outdoor walking routes. Skirts are sloped and irregular in plan.
export function understory(P,trees,at,H,hash){
 P.world(0,0,0,0)
 let i=0
 for(let [x,z,h,reserved] of trees){
  let k=i++;if(x< -160||x>680||z< -670||z>330)continue
  const draw=()=>{
   let [X,Z]=at(x,z),Y=H(X,Z)
   if(h>4)P.round('oak',0x594536,X,Z,Y-.29,h*.013,h*.009,h*.326,7)
   let span=h>4?.54:.34
   for(let j=0;j<9;j++){
    let p=6.28*hash(k*31+j,21),u=Math.cos(p),v=Math.sin(p),f=span*hash(j,k)
    let xx=X+f*u,zz=Z+f*v,y=H(xx,zz)-.03,t=.115+.245*hash(k,j),w=.031+.11*hash(k+13,j)
    P.quad('leaf',j%2?0x607937:0x7c8c43,[xx-w*v,y,zz+w*u],[xx+w*v,y,zz-w*u],[xx+t*.6*u+.008*v,y+t,zz+t*.6*v-.008*u],[xx+t*.6*u-.008*v,y+t,zz+t*.6*v+.008*u],.37)
   }
  }
  if(reserved)P.reserve(draw)
  else draw()
 }
}
// Keep the small real outbuilding on the north edge of the precinct. The
// approach is south of that building, between a hedge and the tall trees.
export function sophiaYard(p){
 const green=0x2c493c,{half,yaw}=sophia
 const frame=t=>p.frame(...edgePoint(sophia,t),yaw+Math.PI)
 for(let [a,b] of [[-7.95,-half],[half,6.65]]){
   let n=Math.ceil((b-a)/1.88),w=(b-a)/n
   for(let i=0;i<=n;i++){
    const z=a+i*w;frame(z)
    p.block('stone',0xada28a,0,.58,0,.22,1.46,.24)
    p.block('stone',0xd0c8ac,0,1.32,0,.31,.09,.31)
    if(i===n)continue
    frame(z+w/2)
    p.block('stone',0xb6af9e,0,.014,0,w,.38,.24,0,true)
    for(let y of [.3,1.15])p.block('metal',green,0,y,0,w,.048,.068)
    for(let j=0;j<11;j++)p.block('metal',green,w*((j+.5)/11-.5),.74,0,.018,1.04,.03)
   }
 }
 for(let s of [-1,1]){
   // Two inset metal leaves held open for the walk. Their swept opening
   // stays clear of the middle of the paved approach.
   const [x,z]=edgePoint(sophia,s*half)
   p.frame(x-.954,z-s*.36,-s*.362)
   for(let y of [.17,1.37])p.block('metal',green,0,y,0,2.054,.066,.058)
   for(let j=-8;j<=8;j++)p.block('metal',green,j*.126,.77,0,j===-8||j===8?.058:.025,1.21,.042)
   const {Q}=p.turned(0,0,0)
   Q('metal',green,[-1,.18,.046],[-1,.27,.046],[1,1.36,.046],[1,1.27,.046])
 }
 // Brick footings, leaf screen and notice boards visible in the 2024 view.
 for(const z of [half,half+1.56,half+3.12,-half]){
  frame(z)
  for(let i=0;i<10;i++)p.block('wall',i%2?0x99543a:0xac6748,0,.057+i*.089,0,.309,.085,.33)
  p.block('stone',0xb2ad98,0,.966,0,.332,.124,.35)
 }
 frame(half+1.56)
 p.block('plain',0x305548,0,.844,.068,2.75,1.1,.05)
 p.block('metal',0x465d71,0,1.49,.063,2.8,.15,.057)
 frame(half+3.97)
 p.block('metal',green,0,.723,0,.052,1.51,.055)
 p.block('plain',0xe9e8dc,0,1.346,.035,.79,.48,.045)
 for(let j=0;j<3;j++)p.block('metal',0x7f837f,0,1.45-.073*j,.061,.64-.09*j,.018,.01)
 for(let i=0;i<24;i++){
   p.frame(42+.69*Math.cos(i*3.12),-9.21+i*.116,0)
   p.round('leaf',i%3===0?0x4d6532:0x385327,0,0,-.06,.81,.57,1.13+.16*Math.cos(i*32),8)
   for(let k=0;k<66;k++){
     const a=k*2.4+i*.78,c=Math.cos(a),s=Math.sin(a),h=.26+(k*13713%67)/64
     let y=Math.min(h,1.14+.16*Math.cos(i*32)),r=.91-.23*y,x=r*c,z=r*s
     p.quad('leaf',[0x38542f,0x638439,0x415f28,0x304831][k%4],[x-.082*s,y-.107,z+.082*c],[x+.082*s,y-.107,z-.082*c],[x+.14*c+.048*s,y+.075,z+.14*s-.048*c],[x+.14*c-.048*s,y+.075,z+.14*s+.048*c])
   }
 }
 // Continue along the visible northern garden boundary. Both runs start
 // at a post. Keep the open pedestrian leaves and paving free of rails.
 const posts=sophiaReturn
 for(let i=1;i<posts.length;i++){
   let [u,v]=posts[i-1],[U,V]=posts[i],a=Math.atan2(v-V,U-u)
   let l=Math.hypot(U-u,V-v),n=Math.ceil(l/2.58)
   for(let j=0;j<n;j++){
     let t=(j+.5)/n
     p.frame(u+(U-u)*t,v+(V-v)*t,a)
     p.block('wall',0x955543,0,.085,0,l/n,.51,.22,0,true)
     p.block('stone',0xafa58f,0,.371,0,l/n,.082,.266)
     p.block('metal',green,l/(2*n),.853,0,.071,1.06,.073)
     for(let h of [.43,1.28])p.block('metal',green,0,h,0,l/n,.047,.053)
     for(let r=0;r<14;r++)p.block('metal',green,l/n*((r+.5)/14-.5),.87,0,.019,.9,.022)
   }
 }
}

// A hipped roof generated with an almost full-length ridge still forms a
// curtain in front of the attic. For photographed gables use two independent
// roof planes, closed soffits and two walls recessed behind the bargeboards.
export function streetGable(p,id,f,e,h,m,roof,wall){
 const {g,l,t}=f,{Q,B}=p.turned(0,0,t),a=l/2+.43,z=g/2+.43
 const red=id==='50952069'
 const paint=red?0xb74133:wall
 for(const k of [-1,1]){
  const v=k*g/2
  Q('wall',paint,[-l/2,e-.055,v],[l/2,e-.055,v],[.006,e+h-.13,v],[-.006,e+h-.13,v])
  B('plain',red?0xf7e9d3:0xc5baa1,0,e-.06,v,l+.01,.111,.067)
  Q(m,roof,[k*a,e,-z],[k*a,e,z],[0,e+h,z],[0,e+h,-z],.9)
  Q('oak',0x584432,[0,e+h-.15,-z],[0,e+h-.15,z],[k*a,e-.15,z],[k*a,e-.15,-z])
  B('oak',0x4c392c,k*(a-.004),e-.079,0,.09,.169,z*2)
  B('metal',0x645e54,k*(a+.02),e-.108,0,.122,.094,z*2+.045)
  for(const side of [-1,1]){
   const b=side*z
   Q('oak',0x412d27,[k*a,e-.17,b],[0,e+h-.17,b],[0,e+h,b],[k*a,e,b])
   Q('metal',0x898176,[k*a,e-.048,b+side*.012],[0,e+h-.048,b+side*.012],[0,e+h+.03,b+side*.012],[k*a,e+.03,b+side*.012])
  }
 }
 // The loft has a pair of light window frames just under the ridge.
 for(let i of red?[-1,1]:[0]){
  const x=i*l*.105,y=e+h*.36,w=red?Math.min(.99,l*.139):.85,H=Math.min(.99,.36*h)
  B('oak',0xf3efde,x,y,g/2+.052,w,H,.11)
  B('glass',0x28333b,x,y,g/2+.115,w-.12,H-.125,.023)
  B('plain',0xd5d4cf,x,y,g/2+.14,.043,H,.027)
  B('metal',0xe1d5bd,x,y-H/2,g/2+.124,w+.08,.058,.20)
 }
}
