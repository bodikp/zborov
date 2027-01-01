// The rooms reuse the exterior coordinate frames and the same collision lists.
// Origins are (easting, southing, height, rotation), in local survey units.
import {grid,at} from './atlas.js'
const {cos,sin,abs,PI,min,max,sqrt}=Math
const half=PI/2
export const places=[[27,162,-148.22,-1.365],[1.15,.85,-147.17,1.65],[84.8,-330,-146.07,-1.35],[75.61,-315.94,-146.58,.21]]
const frames=places.map(a=>a.slice())
frames[0][0]+=5.23*sin(places[0][3]);frames[0][1]+=5.23*cos(places[0][3])
frames[0][3]-=half;frames[3][3]-=half
export function roomPoint(i,x,z){
 const [u,v,,a]=frames[i]
 return [u+x*cos(a)+z*sin(a),v-x*sin(a)+z*cos(a)]
}
const local=(i,u,v)=>{
 const [x,z,,a]=frames[i],dx=u-x,dz=v-z
 return [dx*cos(a)-dz*sin(a),dz*cos(a)+dx*sin(a)]
}
export const visits=[
 ['Manor entrance',0,[0,8.32,1.98],[0,-3,2.3],62,'Entrance hall · reconstructed'],
 ['Makovica exhibition',0,[-3,2.8,6.47],[-10,-1.6,6.19],62,'Museum layout · approximate'],
 ['St Sophia’s hall',1,[0,6.69,1.76],[0,-10.53,3.85],70,'Restored hall · reconstructed'],
 ['St Sophia’s arcades',1,[1.8,-9.27,1.76],[-1.72,5.51,3.8],66,'View to the door'],
 ['St Margaret’s nave',2,[0,-4.84,1.76],[0,-22,3.26],58,'Based on 2011 photographs'],
 ['St Margaret’s altar',2,[0,-17.94,1.76],[0,-26.5,3.34],62,'Sanctuary · interpreted'],
 ['St Anne’s Chapel',3,[0,2.19,1.78],[0,-2.39,2.23],57,'Altar study · 2012 photograph']
]
export const insideNames=visits.map(([name,i,p,q,f,note])=>[name,[...roomPoint(i,p[0],p[1]),p[2]],[...roomPoint(i,q[0],q[1]),q[2]],f,0,note])
export function insideVisit(index,aspect){
 let [,i,p,q,f]=visits[index]
 const pt=([x,z,y])=>{let [u,v]=at(...roomPoint(i,x,z));return [u,frames[i][2]+y,v]}
 return [pt(p),pt(q),aspect<1?min(91,f+21):f]
}
// Match stair nosings and floor split. The outside steps are 12 cm high.
export function roomFloor(u,v,Y){
 if(abs(u-24)<18&&abs(v-162)<18){
  const [x,z]=local(0,u,v),h=Y-frames[0][2]
  if(abs(x)<1.34&&z>8.76&&z<11.73)return frames[0][2]+(z<11.1?.36:z<11.42?.24:.12)
  if(x>=-14.23&&x<=3.77&&abs(z)<=9.02){
   if(z<=-1&&z>=-7.23&&abs(x)<2.45){
    if(z<=-5.42)return frames[0][2]+2.61
    return frames[0][2]+(x>=0?.36+2.25*(-1-z)/4.42:4.86-2.25*(-1-z)/4.42)
   }
   return frames[0][2]+(h>3.38?4.86:.36)
  }
 }
 if(abs(u)<18&&abs(v)<17){
  const [x,z]=local(1,u,v)
  if(abs(x)<7.93&&z>=-13.42&&z<=7.64||abs(x)<3.06&&z>7.6&&z<12.86)return frames[1][2]+(z< -9?.225:.105)
 }
 if(abs(u-94)<27&&abs(v+330)<19){
  const [x,z]=local(2,u,v)
  if(abs(x)<1.34&&z>=4.32&&z<=4.81)return frames[2][2]-.023
  if(abs(x)<4.26&&abs(z)<4.32||abs(x)<6.57&&z<=-3.98&&z>=-23.51||abs(x)<5.1&&z<-23.48&&z>=-29.27)return frames[2][2]+(z<-21.5?.44:z<-20.9?.28:.12)
  const [p,q]=local(3,u,v)
  if(max(abs(p),abs(q),abs(p+q)*.707,abs(p-q)*.707)<3.53)return frames[3][2]+.16
 }
}
// One small pool of indirect light per room, selected with a smooth falloff.
export function roomGlow(p,lamp,fill){
 const [u,v]=grid(p.x,p.z)
 for(const [i,x,z,h,w,r]of [[0,-1,3.3,3.76,6,5.3],[0,-7,1,8.16,7,7],[1,0,-2.4,5.55,8,12],[2,0,-18,6.7,7,15],[3,0,-.4,3.75,3.9,4.7]]){
  const [a,b]=local(i,u,v),dy=p.y-frames[i][2]
  const f=max(0,min(1,(1-max(abs(x-a)/w,abs(b-z)/r))*3,(h-dy+1)*.81,(dy-h+(i===0?3.93:7))*.85))
  if(f<=0)continue
  const [X,Z]=at(...roomPoint(i,x,z)),g=f*f*(3-2*f)
  lamp.position.set(X,frames[i][2]+h,Z)
  lamp.color.set(i===1?0xffedd8:0xffd490)
  lamp.intensity=g*[17,39,35,9][i]
  fill.intensity+=g*1.34
  break
 }
}
// The isolated Lab can spend more geometry on the rounded upholstered backs.
// Retain the original collision rows and vertex layout for the village bake.
function seat(P,x,z,brass){
 const {B,Q}=P.turned(x,z,0)
 const cloth=0x73161b
 B('plain',cloth,0,.548,0,.44,.094,.45)
 const rim=(j,inset)=>{
  const t=j*PI/10
  return [-(.225-inset)*cos(t),1.034+(.116-inset)*sin(t),.248]
 }
 for(let j=0;j<10;j++){
  const a=rim(j,.014),b=rim(j+1,.014)
  Q('plain',cloth,[a[0],.67,.206],[b[0],.67,.206],b,a)
  Q('metal',brass,a,b,rim(j+1,0),rim(j,0))
 }
 for(const s of [-1,1]){
  B('metal',brass,s*.218,.79,.224,.017,.502,.044)
  for(const t of [-1,1]){
   const u=s*.185,v=t*.166
   Q('metal',brass,[u-.012,.53,v],[u+.012,.53,v],[u+.012,.105,v+t*.071],[u-.012,.105,v+t*.071])
   Q('metal',brass,[u,.53,v-.012],[u,.53,v+.012],[u,.105,v+t*.071+.012],[u,.105,v+t*.071-.012])
  }
 }
}
// St Margaret, LM-153. A broad plaster splay meets the narrower light
// behind each side of the retable. Build one opening right through the
// sanctuary wall. The exterior return is a provisional continuation.
function eastEnd(P,{z,throat,head,r,centres},white){
 const bottom=-.5,top=9.42,back=-29.265
 for(const [i,x] of centres.entries()){
  const s=i?1:-1
  // Ring from the left sill, over the head, back to the right sill.
  const arch=(cx,d,w,foot,spring,rise)=>[
   [cx-w,foot,d],
   ...Array.from({length:21},(_,j)=>{
    const a=PI*(j/20-.5)
    return [cx+w*sin(a),spring+rise*cos(a),d]
   }),
   [cx+w,foot,d]
  ]
  const mouth=arch(i?1.94:-1.74,z,i?.65:.55,3.76,6.21,.995)
  const opening=arch(x,throat,r,4.12,head-.313,.313)
  const outer=arch(x,back,r+.055,4.055,head-.313,.377)
  for(const [a,b] of [[mouth,opening],[opening,outer]]){
   for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length
    P.face('wall',white,a[j],b[j],b[k],a[k])
   }
  }
  // The same pane belongs to both sides. Like the other panes it is
  // omitted from the unglazed diagnostic model.
  const [l,h]=opening,right=opening.at(-1)
  P.face('glass',0xddefff,l,right,opening.at(-2),h)
  for(let j=1;j<opening.length-2;j++){
   const a=opening[j],b=opening[j+1]
   P.face('glass',0xddefff,[a[0],h[1],throat],[b[0],h[1],throat],b,a)
  }
  for(const [ring,w] of [[mouth,3.24],[outer,4.99]]){
   const inner=ring===mouth,d=ring[0][2]
   const face=(...pts)=>P.face('wall',white,...(inner?pts:pts.reverse()))
   const rect=(a,b,low,high)=>face([a,low,d],[b,low,d],[b,high,d],[a,high,d])
   const [left,foot]=ring[0],right=ring.at(-1)[0]
   rect(i?0:-w,left,bottom,top)
   rect(right,i?w:0,bottom,top)
   rect(left,right,bottom,foot)
   for(let j=1;j<ring.length-2;j++){
    const a=ring[j],b=ring[j+1]
    face(a,b,[b[0],top,d],[a[0],top,d])
   }
  }
  const a=[s*3.24,bottom,z],b=[s*4.525,bottom,z+1.27]
  P.face('wall',white,a,b,[b[0],top,b[2]],[a[0],top,z])
  P.rect(s*2.42,1.55,(z+back)/2,4.84,3.92,z-back)
 }
}

export function shell(P,i,study=false,isolated=false,sanctuary=null){
 const [u,v,h,a]=frames[i]
 P.frame(u,v,a,h)
 const {block:B,face:F,round:D,turned:rot}=P
 const white=0xfdf7e9,gold=0xc18b38,brass=0xd0ad69,ink=0x292324,oak=0x754128,iron=0x484644,warm=0xf4d29a
 // Only the outward side faces rain. The reverse often belongs to a hall.
 function solid(x,z,w,d,lo,hi,c=white,m='wall',sides=[]){
  const shade=i<2?.68:m==='wall'?1:.96
  B(m,c,x,(lo+hi)/2,z,w,hi-lo,d,0,true,shade,sides)
 }
 function exterior(side,x,z,w,d,lo,hi,c){solid(x,z,w,d,lo,hi,c,'wall',[side])}
 function crosswall(x,z,w,d,y,Y,opening,col=white,sides=[]){
  for(let s of [-1,1])solid(x+s*(w+opening)/4,z,(w-opening)/2,d,-.8,y,col,'wall',sides)
  solid(x,z,w,d,y,Y,col,'wall',sides)
 }
 function gate(z,w,H,d=.38,col=oak){
  for(let s of [-1,1]){
   solid(s*(w/2+.072),z,.144,d,-.04,H,col,'oak')
   if(i===2&&sanctuary)continue
   if(study&&i===0)continue // open leaves folded behind the vestibule
   B('oak',col,s*(w/2-.05),H*.48,z-.53,w*.47,H*.96,.069,s*half,true)
   for(let y of [.79,H*.64])B('metal',brass,s*(w/2-.098),y,z-.53,.065,.072,.87)
  }
  solid(0,z,w+.29,d,H,H+.15,col,'oak')
 }
 // Arch spandrel, intrados and raised trim, with actual depth.
 function arch(x,z,y,w,r,top,d,c=white,trim=white,t=0,point=false){
  const {Q}=rot(x,z,t)
  const p=(k,v,extra=0)=>{
   const a=(k/24-.5)*PI,f=sin(a),h=point?Math.sqrt(max(0,1.44-(abs(f)+.2)**2))/1.183:cos(a)
   return [(w/2+extra)*f,y+(r+extra)*h,v]
  }
  for(let j=0;j<24;j++){
   for(let s of [-1,1]){
    let a=p(j,d*s*.5),b=p(j+1,d*s*.5)
    Q('wall',c,a,b,[b[0],top,b[2]],[a[0],top,a[2]])
    let v=s*(d/2+.017)
    Q('wall',trim,p(j,v),p(j+1,v),p(j+1,v,.13),p(j,v,.13))
   }
   Q('wall',c,p(j,-d/2),p(j+1,-d/2),p(j+1,d/2),p(j,d/2),.84)
  }
  P.rect(x,(top+y+r)/2,z,w,top-y-r,d,t)
 }
 function lightWindow(x,z,y,w,H,t,N=2){
  const {B}=rot(x,z,t)
  B('plain',iron,0,y,0,w+.34,H+.35,.13)
  B('lumen',0xe8eff1,0,y,.08,w,H,.09)
  for(let j=0;j<=N;j++)B('oak',ink,w*(j/N-.5),y,.14,.058,H,.063)
  for(let h of [-.5,0,.24,.5])B('oak',iron,0,y+H*h,.14,w,.051,.062)
  B('wall',white,0,y-H/2-.12,.07,w+.42,.23,.56)
 }
 function frame(x,y,z,w,H,a,col,inner){
  const {B}=rot(x,z,a)
  B('plain',col,0,y,0,w,H,.095)
  B('plain',inner,0,y,.054,w-.19,H-.19,.047)
  for(let s of [-1,1]){
   B('metal',brass,0,y+s*(H/2-.051),.061,w,.034,.041)
   B('metal',brass,s*(w/2-.051),y,.061,.031,H,.041)
  }
 }
 function lustre(x,z,y,Y,R=1){
  D('metal',brass,x,z,y,.025,.025,Y-y,7)
  D('metal',gold,x,z,y-.15,.13,.24,.39)
  for(let k=0;k<8;k++){
   const t=k*PI/4
   B('metal',brass,x+.37*R*sin(t),y,z+.37*R*cos(t),.04,.05,.74*R,t)
   let X=x+.72*R*sin(t),Z=z+.72*R*cos(t)
   D('metal',gold,X,Z,y,.042,.115,.22,8)
   D('lumen',warm,X,Z,y+.22,.059,.024,.19,8)
   D('lumen',0xe8c887,X,Z,y-.21,.005,.053,.21,6)
  }
 }
 function vaulted(z,Z,w,lo,r,parts){
  const v=(j,k,off=0)=>[w*sin((j/24-.5)*PI),lo+(r+off)*cos((j/24-.5)*PI),k]
  if(sanctuary&&i===2){
   // The survey correction changes across each bay. Use one set of
   // transverse sections for the web, arch soffit and both returns so
   // that the arch cannot sink into a long chord of the vault.
   const steps=[]
   for(let k=0;k<=parts;k++){
    const d=z+(Z-z)*k/parts,end=min(d+.17,Z)
    if(k)steps.push([d,0])
    if(end>d)steps.push([d,-.094],[end,-.094],[end,0])
   }
   for(let j=0;j<24;j++)for(let k=1;k<steps.length;k++){
    const a=steps[k-1],b=steps[k]
    F('wall',a[1]||b[1]?0xe7decd:white,v(j,...a),v(j+1,...a),v(j+1,...b),v(j,...b),.91)
   }
   return
  }
  for(let j=0;j<24;j++){
   F('wall',white,v(j,z),v(j+1,z),v(j+1,Z),v(j,Z),.91)
   for(let k=0;k<=parts;k++){
    let d=z+(Z-z)*k/parts
    F('wall',0xe7decd,v(j,d,-.094),v(j+1,d,-.094),v(j+1,d+.17,-.094),v(j,d+.17,-.094))
   }
  }
 }
 function figure(x,y,z,h,m){
  D('plain',m,x,z,y,h*.191,h*.09,h*.6,9)
  D('plain',m,x,z,y+.59*h,h*.096,h*.172,h*.2,8)
  D('plain',0xcc9d69,x,z,y+.79*h,h*.08,h*.12,h*.138,8)
  D('plain',brown,x,z,y+.925*h,h*.119,.045,h*.079,8)
 }
 const brown=0x58371d
 function altar(z,H,w,chapel){
  const Y=h=>h*H,stone=chapel?0xb7a992:0x583525
  const start=chapel?.16:.44
  solid(0,z,w,.58,start,Y(.74),stone,'oak')
  for(let l of [.24,.31,.67,.74,.95]){
   const W=l>.8?w*.67:w*1.08
   B('wall',stone,0,Y(l),z+.029,W,.161,.81)
   B('metal',brass,0,Y(l)+.085,z+.08,W+.06,.041,.79)
  }
  frame(0,Y(.502),z+.3,w*.457,Y(.365),0,gold,0x382526)
  figure(-.06,Y(.343),z+.41,Y(.28),0x654137)
  figure(.13,Y(.38),z+.45,Y(.16),0xac8052)
  for(let s of [-1,1]){
   frame(s*w*.39,Y(.488),z+.35,w*.197,Y(.318),0,stone,chapel?0x3a5666:0x422319)
   figure(s*w*.39,Y(.346),z+.48,Y(.251),gold)
   for(let k of [.25,.487]){
    let u=s*w*k
    D('wall',chapel?0xe4d9c8:gold,u,z+.41,Y(.32),w*.038,w*.029,Y(.331),10)
    for(let j=-2;j<=2;j++){let a=j*.52;D("metal",brass,u+w*.032*Math.sin(a),z+.41+w*.032*Math.cos(a),Y(.337),w*.003,w*.002,Y(.296),6)}
    for(let l of [.31,.326,.64,.66])B('metal',brass,u,Y(l),z+.42,w*.106,H*.023,.32)
   }
  }
  B('oak',stone,0,Y(.839),z,w*.62,Y(.25),.48)
  frame(0,Y(.836),z+.236,w*.273,H*.194,0,brass,0x372620)
  for(let j of [-1,1])figure(j*w*.228,Y(.754),z+.42,H*.145,gold)
  B('metal',gold,0,H,z,.066,.42,.068);B('metal',gold,0,H+.076,z,.24,.05,.066)
  solid(0,z+.87,w*.61,.75,start,start+.86,white)
  B('wall',white,0,start+.92,z+.87,w*.72,.14,1.12)
  B('metal',brass,0,start+1.21,z+.78,.42,.51,.42)
  for(let k of [-.31,-.213,.213,.31]){
   D('metal',gold,k*w,z+.96,start+.99,.067,.035,.33)
   D('lumen',white,k*w,z+.96,start+1.32,.033,.031,.26)
  }
 }
 if(i===1){
  for(let s of [-1,1]){
   exterior(s>0?1:3,7.56*s,-2.88,.68,21.04,-.72,11.32)
   exterior(s>0?1:3,2.81*s,9.91,.49,5.58,-.72,11.32)
   solid(s*5.25,7.36,5.28,.56,-.72,11.32)
   for(let j=0;j<4;j++){
    let z=5.85-j*4.83
    solid(s*3.86,z,.91,.97,.02,4.13)
    for(let [y,W]of [[.33,1.14],[2.91,1.07],[3.9,1.08],[4.02,1.27],[8.13,1.19]])
     B('marble',0x68615c,s*3.86,y,z,W,y===.33?.41:.16,W)
    solid(s*3.86,z,.76,.85,4.11,10.97)
    if(j===3)continue
    const v=z-2.415
    arch(s*3.86,v,4.03,3.9,1.46,6.42,.78,white,0xe6dfce,half)
    arch(s*3.86,v,7.88,4.08,1.75,10.91,.68,white,white,half)
    B('wall',0xeee4d6,s*3.86,6.69,v,.7,.85,4.17)
    for(let h of [5.92,7.14])B('marble',0x70685d,s*3.86,h,v,.87,.11,4.24)
    for(let k of [-1,1])B('wall',0xc8beb2,s*3.491,6.65,v+k*.83,.067,.52,1.26)
    B('lumen',warm,s*3.27,4.15,z,.21,.17,.21)
    lightWindow(7.18*s,v,8.29,1.18,2.37,-s*half)
    for(let k=0;k<3;k++)frame(7.14*s,2.05,v-1.24+k*1.24,1.03,.72,-s*half,iron,k===2?0x665858:0x756041)
   }
   B('gallery',0xc1b7aa,5.6*s,5.83,-1.25,3.34,.22,16.32)
   lightWindow(s*2.09,-12.98,7.46,1.49,2.91,0)
   B('wall',white,s*6.41,5.03,-10,2.14,10,4.79)
   solid(6.22*s,-10.6,2.33,4.38,.08,8.6)
   frame(5*s,1.71,-10.76,1.9,3.21,-s*half,0x908780,s===1?0xd5c5ac:0x372414)
  }
  exterior(2,0,-13.16,15.8,.48,-.75,11.32);crosswall(0,12.4,6.11,.59,3.26,11.32,2.03,white,[0])
  gate(12.69,2.02,3.05)
  B('pavers',0xcd9669,0,.014,-2.9,15.6,.18,21.1)
  B('pavers',0xca9368,0,.014,10.09,5.88,.18,5.44)
  B('pavers',0xd5a573,0,.146,-11.09,11.31,.16,4.21)
  vaulted(-12.9,7.45,3.7,8.72,2.36,4)
  for(let z of [-8.64,5.85])arch(0,z,7.65,7.12,2.85,11.26,.5)
  frame(0,5.94,-12.88,1.97,3.65,0,0xaa8a73,0xefe1cf)
  for(let s of [-1,1])for(let j=0;j<10;j++){
   let z=4.95-j*1.18
   P.rect(s*2.01,.53,z,2.43,.9,.53)
   for(let k=0;k<5;k++){
    let x=s*(.98+k*.518)
    if(study){seat(P,x,z,brass);continue}
    B('plain',0x872222,x,.58,z,.454,.115,.46)
    B('plain',brass,x,.883,z+.203,.479,.618,.063)
    B('plain',0x79171c,x,.887,z+.221,.44,.563,.065)
    for(let a of [-1,1])for(let b of [-1,1])B('metal',brass,x+.191*a,.32,z+b*.17,.028,.463,.028)
   }
  }
 }else if(i===2){
  // New fittings live in a separate batch. Preserve the exact receiver
  // order of the visitor village without drawing the old furnishings.
  const retired=draw=>{if(!isolated)P.reserve(draw)}
  // Tower passage, nave and the two oblique sides of the sanctuary.
  for(let s of [-1,1]){
   solid(3.74*s,0,1.02,8.5,-.96,10.82,white,'wall',[0,s>0?1:3])
   exterior(s>0?1:3,6.22*s,-13.73,.66,19.5,-.6,9.72+(sanctuary?.roof?.eave??0))
   exterior(s>0?1:3,4.84*s,-25,.65,8.55,-.5,9.41)
   solid(5.4*s,-23.13,2.12,.71,-.3,9.5)
   for(let z of [-6.21,-11.37,-16.53,-21.69]){
    lightWindow(s*5.86,z,5.45,1.46,4.83,-s*half)
    B('wall',white,s*5.79,3.12,z-1.83,.45,6.05,.58)
   }
   if(sanctuary){
    const inner=sanctuary.radius-.015
    solid((6+inner)*.5*s,-20.5,6-inner,.78,0,9.5)
   }else solid(4.5*s,-20.53,3.01,.74,0,9.5)
   for(let k=0;k<11;k++){
    const z=-6.33-k*1.14
    retired(()=>{
     solid(2.73*s,z,2.97,.093,.1,1.13,oak,'oak')
     B('wood',0xb57538,2.73*s,.62,z-.34,3.06,.112,.64)
     B('wood',0xc48542,2.73*s,1.14,z,3.16,.097,.21)
     for(let j of [-1,1])solid(s*2.73+j*1.48,z-.23,.102,.69,.1,1.03,0x955223,'oak')
    })
   }
   for(let j=0;j<6;j++)frame(5.88*s,2.4,-7.51-j*2.24,1.39,1.82,-s*half,brass,j%2?0x976645:0x675344)
   retired(()=>{
   B('marble',brass,.91*s,.143,-12.4,.069,.027,16.34)
   for(let j=0;j<45;j++)B('plain',0xd69c54,.814*s,.144,-4.45-j*.36,.06,.027,.082)
   })
   retired(()=>lightWindow(2.86*s,-28.84,5,1.09,4.86,0))
   if(!sanctuary?.lancets)B('wall',white,3.43*s,4.44,-27.26,4.11,9.3,.41,-s*.777,true)
  }
  retired(()=>B('wall',white,0,(10.82+26.003)/2,0,8.5,26.003-10.82,8.5,0,true,1,[0,1,2,3]))
  P.rect(0,(10.82+26.003)/2,0,8.5,26.003-10.82,8.5)
  if(sanctuary){
   // LM-MARG-08. A continuous stone step runs under both plinths.
   // The paving beyond the mat and hidden ends of the step are estimates.
   B('stone',0xb5a282,0,-.018,4.292,8.48,.096,.31)
   B('stone',0xb5a282,0,-.11,5.31,8.48,.088,1.85)
   // Behind the lowest recessed lancet retain the full passage clearance.
   for(const s of [-1,1])solid(s*(8.5+2.07)/4,3.94,(8.5-2.07)/2,.62,-.8,3.59,white,'wall',[0])
   retired(()=>solid(0,3.94,8.5,.62,3.59,10.82,white,'wall',[0]))
   P.rect(0,7.205,3.94,8.5,7.23,.62)
   gate(3.91,2.06,3.52)
   arch(0,3.95,2.51,2.07,1.08,3.59,.60,white,0xceb997)
  }else{
   B('stone',0xb5a282,0,-.128,4.55,2.68,.21,.52)
   // Behind the lowest recessed lancet retain the full passage clearance.
   for(const s of [-1,1])solid(s*(8.5+2.07)/4,3.94,(8.5-2.07)/2,.62,-.8,3.58,white,'wall',[0])
   retired(()=>solid(0,3.94,8.5,.62,3.58,10.82,white,'wall',[0]))
   P.rect(0,7.2,3.94,8.5,7.24,.62)
   gate(3.91,2.06,3.52)
   arch(0,3.97,2.51,2.07,1.08,4.09,.66,white,0xceb997)
  }
  crosswall(0,-4.14,13.1,.58,5.77,9.74,6.33)
  arch(0,-4.1,3.82,6.29,1.97,6.03,.63)
  if(sanctuary?.lancets)eastEnd(P,sanctuary.lancets,white)
  else exterior(2,0,-28.96,9.98,.61,-.5,9.42)
  B('marble',0xbc885f,0,.02,-12.3,12.07,.2,22.11)
  if(sanctuary)B('marble',0xbb9475,0,.018,1.4525,7.63,.196,5.395)
  else B('marble',0xbb9475,0,.02,.2,7.63,.2,8.21)
  B('marble',0xd9b07f,0,.2,-21.25,10.07,.16,.71)
  B('marble',0xc59b6b,0,.2,-25.22,9.89,.48,7.53)
  retired(()=>B('marble',0x951925,0,.126,-12.4,1.82,.018,16.38))
  arch(0,-20.5,sanctuary?.spring??4.26,sanctuary?2*sanctuary.radius:6.11,sanctuary?.rise??3.65,9.72,.78,white,0xe5dcca,0,true)
  vaulted(-20.6,-4.34,5.99,6.18,3.39,4)
  vaulted(-28.92,-20.48,4.55,6.32,2.91,3)
  retired(()=>{
  for(let z of [-9.5,-15])lustre(0,z,5.82,9.69,1.4)
  altar(-26.22,7.78,4.53,false)
  B('wood',brown,4.25,3.31,-20.05,.19,3.62,.16)
  B('wood',brown,4.25,4.06,-20.05,2.05,.182,.15)
  frame(-4.41,3.09,-20.06,1.67,2.53,0,gold,0x7a553a)
  })
 }else if(i===3){
  for(let j=0;j<8;j++){
   let t=j*PI/4,s=sin(t),c=cos(t)
   if(j===0){
    crosswall(0,3.27,2.91,.46,2.694,5.33,1.24,0xf1e6c9,[0])
    arch(0,3.28,2.07,1.24,.62,3.067,.47,0xf1e6c9,white)
    gate(3.23,1.23,2.68)
   }else{
    P.block('wall',0xf1e6c9,3.27*s,2.32,3.27*c,2.94,6.05,.46,t,false,1,[0])
    P.rect(3.27*s,2.32,3.27*c,2.94,6.05,.46,t)
   }
   if(j%2===0&&j!==0&&j!==4)lightWindow(3.03*s,3.03*c,3.23,1.02,1.26,t+PI)
   if(j===3||j===5)frame(2.99*s,2.41,2.99*c,1.29,1.67,t+PI,brass,0x594038)
   for(let y of [4.16,4.31,4.47])B('wall',white,0,y,-.27,2.74,.11,.18)
  }
  for(let i=0;i<8;i++){
   const t=i*PI/16
   D('wall',white,0,0,4.53+1.47*sin(t),3.24*cos(t),3.24*cos(t+PI/16),1.47*(sin(t+PI/16)-sin(t)),8,PI/8)
  }
  for(let j=0;j<8;j++){
   let v=a=>[3.55*sin(a),.16,3.55*cos(a)],a=(j+.5)*PI/4
   F('marble',0xcabda3,v(a),v(a+PI/4),[0,.16,0],[0,.16,0])
  }
  altar(-2.42,4.31,2.92,true)
 }else manor(P,{solid,exterior,gate,arch,lustre,lightWindow,frame,crosswall},study)
 P.frame(places[i][0],places[i][1],places[i][3],places[i][2])
}
function manor(P,{solid,exterior,gate,arch,lustre,lightWindow,frame,crosswall},study){
 const {block:B,face:F,round:D}=P
 const white=0xf1dcc6,mid=0x805739,dark=0x3b3029
 for(let x of [-13.96,3.5])exterior(x>0?1:3,x,0,.54,18,-.9,9.45,white)
 exterior(2,-5.23,-8.73,18,.54,-.9,9.45,white)
 exterior(0,-7.57,8.72,13.27,.56,-.9,9.45,white)
 exterior(0,2.31,8.72,2.93,.56,-.9,9.45,white)
 exterior(0,0,8.72,2.02,.56,3.86,9.45,white)
 for(let s of [-1,1])exterior(s>0?1:3,s*1.36,9.91,.59,1.99,-.4,4.11,white)
 crosswall(0,10.67,3.36,.35,3.36,4.19,1.92,white,[0])
 gate(10.83,1.91,3.18, .36,0x65251d)
 if(!study)B('metal',0x544538,0,3.72,11.26,2.34,.131,1.29)
 B('marble',0xc0ad8f,-5.23,.184,0,17.82,.35,17.8)
 B('stone',0xb2a591,0,.184,9.87,2.34,.35,2.18)
 solid(-3.68,0,.46,17,.03,4.66)
 solid(0,2.11,.8,.88,0,4.56)
 for(let j of [-1,1]){
  arch(j*1.88,2.11,3.14,3.11,.53,4.62,.79)
  lustre(j*1.83,4.75,3.15,4.64,.87)
  for(let k=0;k<3;k++){
   frame(j<0?-3.37:3.16,2.47,3.73+k*1.69,1.48,1.06,-j*half,mid,k===1?0x866e59:0x564a3b)
   frame(j<0?-3.37:3.16,1.47,3.73+k*1.69,.79,.56,-j*half,0xd8cdb7,0xeadebe)
  }
 }
 frame(0,2.54,2.62,.69,.54,0,dark,0x5d5044)
 // Timber floor with a shared stairwell cut for the two flights.
 for(let [x,z,w,d]of [[-5.23,3.95,17.83,9.9],[-5.23,-8.01,17.83,1.57],[-8.26,-4.115,11.62,6.23],[3.07,-4.115,1.24,6.23]]){
  B('wood',0xb08761,x,4.695,z,w,.33,d)
  // Stop the overhead slab collider just short of the stair nosing.
  const trim=z===3.95?.34:0
  P.rect(x,4.695,z+trim/2,w,.33,d-trim)
  B('wall',0xfff8e8,x,4.499,z,w,.056,d)
 }
 for(let k=0;k<14;k++){
   let z=-1-(k+.5)*4.42/14
   for(let s of [-1,1]){
    let h=.36+2.25*(s===1?(k+1)/14:2-k/14)
    const span=study?1.64:2.39,center=study?.87:1.24
    B('wood',0x966541,s*center,h-.11,z,span,.22,.325)
    B('oak',0x5c3f25,s*center,h-.027,z+.099*s,span+.04,.076,.178)
    for(let x of [s*.12,s*(span-.01)]){
     B('wall',0xe1d5b7,x,h+.464,z,.063,.927,.076)
     B('oak',mid,x,h+.94,z,.106,.104,.336)
    }
   }
 }
 B('wood',mid,0,2.5,-6.32,4.92,.22,1.82)
 if(study){
  // S23 shows a door visible immediately to the right of the first flight.
  // Its depth is an estimate, independent of the walkable interior.
  B('wall',white,2.47,2.44,-1.36,1.64,4.3,.26)
  B('oak',dark,2.47,1.57,-1.18,1.27,2.45,.14)
  B('oak',mid,2.47,1.56,-1.098,1.06,2.34,.065)
  for(let k=0;k<4;k++){
   B('oak',dark,2.47,.69+k*.57,-1.05,.9,.45,.041)
   B('wood',mid,2.47,.69+k*.57,-1.02,.84,.38,.047)
  }
  B('metal',0xd0ad69,2.88,1.48,-.94,.15,.041,.087)
 }
 for(let s of [-1,1])P.rect(2.49*s,3.13,-4.1,.126,5.93,6.24)
 for(let [x,z,w,d]of [[0,-3.13,.135,4.35],[1.23,-1,2.39,.083],[0,-7.2,4.97,.11]]){
  const y=x>0?5.32:z<-7?4.24:3
  P.rect(x,y,z,w,x>0?1:5.44,d)
  B('oak',mid,x,5.85,z,w,.13,d)
  for(let j=0;j<15;j++)B('wall',white,x+(w>.2?w*(j/14-.5):0),5.34,z+(d>.2?d*(j/14-.5):0),.066,.97,.064)
 }
 for(let k=0;k<3;k++)lightWindow(-10.68+5.43*k,-8.42,6.93,1.35,1.98,0)
 for(let z of [-4.62,1,6.39])lightWindow(-13.64,z,6.86,1.49,2.18,half)
 for(let z of [-5.26,1.87])lightWindow(3.14,z,7.07,1.41,2.06,-half)
 for(let x of [-11.3,-6.7,-2.98])lightWindow(x,8.35,6.8,1.49,2.3,PI)
 for(let k=0;k<4;k++){
   let x=-11.39+4.01*(k%2),z=k<2?-3.66:2.66
   solid(x,z,2.57,1.81,4.86,5.44,0x272321,'plain')
   B('wood',0xbf9a64,x,5.53,z,2.48,.19,1.73)
   for(let a of [-1,1])for(let b of [-1,1])B('metal',dark,x+a*1.21,6,z+b*.81,.052,.94,.052)
   B('plain',0x292727,x,6.49,z,2.54,.12,1.73)
   for(let j=0;j<3;j++){
    D('wall',j===0?0x885d3a:0xc09558,x-.76+j*.79,z,5.61,.18,.289,.32,13)
    D('wall',0xc2a77a,x-.76+j*.79,z,5.93,.29,.13,.166,13)
   }
 }
 for(let j=0;j<3;j++){
  lustre(-9.35+j*4.1,-.51,7.91,9.21,.83)
  B('plain',dark,-10.33+3.91*j,8.91,0,.068,.071,15.1)
  for(let k=-3;k<=3;k++)B('lumen',white,-10.33+3.91*j,8.78,k*2.24,.101,.189,.101)
 }
 for(let s of [-1,1])for(let x of [-11.8,-7.8,-3.7])frame(x,6.71,s*8.26,1.28,1.65,s===1?PI:0,dark,0x927251)
}
