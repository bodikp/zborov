import {burialGrounds} from './geo/gardens.js'
import {plantPlots} from "./studio/plots.js"
import {sarGardens} from './sariska.js'
import {accessZone,gates,clearSpans,obstructs} from './streetAccess.js'
import {onCourt} from './propertyNetwork.js'
import {verge} from './verge.js'
import {station,curbHeight as curb} from './roads.js'
import {at} from './atlas.js'
import {H,hash} from './land.js'
import {painter} from './villageCraft.js'
import {sealedWalk} from '../../assets/ground/settlement.js'
const {ceil,max,sin,cos,hypot,atan2,PI}=Math
function surface(u,v,y=0){let [x,z]=at(u,v);return [x,H(x,z)+y,z]}
export function detailStreet(maps,group,fences,tree){
 const P=painter(maps,group,fences,'Duklianska'),B=P.block
 const fitted=!maps.study&&!maps.atlasReference
 const revised=painter(maps,group,fences,'Duklianska')
 revised.zone(100)
 let residential=fitted,renewal=false
 P.zone(100)
 const grey=0xb4afa4,iron=0x443c36,green=0x476453
 function strip(a,b,w,m='paving',c=grey,h=.033){
  let dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz),nx=-dz/len,nz=dx/len
  let n=ceil(len/.92),k=ceil(w/.8)
  const pt=(j,q)=>surface(a[0]+dx*j/n+nx*w*(q/k-.5),a[1]+dz*j/n+nz*w*(q/k-.5),h)
  for(let j=0;j<n;j++)for(let q=0;q<k;q++)P.quad(m,c,pt(j,q+1),pt(j+1,q+1),pt(j+1,q),pt(j,q),.985)
 }
 // Sloping pavers. The verge stays green in front of the orchard.
 const walk=(s,d,h)=>surface(...station(s,d),h)
 // PX-df813eef shows a continuous pale pavement, with a separate kerb.
 // Leave the survey receiver order and the two levels of the walk intact.
 const footway={kind:'footway',finish:sealedWalk.material}
 for(let s=7;s<678;s++){
   let a=curb(s),b=curb(s+1)
   for(let [l,r,m,c]of [[3.54,3.7,'plain',0xb5afa7],[3.7,4.48,'paving',0xbcb3a5],[4.48,5.17,'paving',0xb7ae9e]]){
    if(fitted&&m==='paving')P.part(footway)
    P.quad(m,fitted&&m==='paving'?sealedWalk.color:c,walk(s,l,a),walk(s,r,a),walk(s+1,r,b),walk(s+1,l,b),.993)
    if(fitted&&m==='paving')P.part(null)
   }
   for(let d of [3.54,5.17])P.quad('plain',0x928979,walk(s,d,-.09),walk(s+1,d,-.09),walk(s+1,d,b),walk(s,d,a),.6)
   if(s%22===2)strip(station(s,3.44),station(s+.49,3.44),.19,'plain',0x514f49,.028)
 }
 // Boundaries are split at gates and kept off the sidewalk.
 function fence(a,b,type='iron',height=1.31,gate=false){
  const spans=residential&&!gate&&clearSpans(a,b)
  if(!spans)return buildSpan(P,a,b,type,height,gate)
  P.reserve(()=>buildSpan(P,a,b,type,height,gate))
  for(const [u,v] of spans)buildSpan(revised,u,v,type,height,false)
 }
 function buildSpan(P,a,b,type,height,gate){
  const B=P.block
  const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz),cnt=ceil(l/2.55)
  const stone=['ochre','green','sand'].includes(type)
  const wire=type==='wire',wood=type==='wood'
  const color=type==='green'?green:wire?0x364735:wood?0x614133:iron
  const plinth=stone&&!gate?.38:0
  for(let j=0;j<cnt;j++){
   let k=(j+.5)/cnt,x=a[0]+dx*k,z=a[1]+dz*k,L=l/cnt
   P.frame(x,z,atan2(-dz,dx))
   P.part({kind:gate?'gate':'fence',center:P.xyz(0,0,0),right:P.xyz(1,0,0),height,width:L,j,cnt,color,wood,wire})
   if(!gate){
     const body=P.rect(0,height/2,0,L,height,.104)
     if(body&&renewal)body.propertyBoundary=true
   }
   if(plinth)B(type==='ochre'?'wall':'stone',type==='ochre'?0xbe8962:0xab9880,0,.077,0,L+.006,.6,.268)
   if(stone&&type!=='green'&&!gate){
    B(type==='ochre'?'wall':'stone',type==='ochre'?0xbd906d:0xc5a47d,-L/2,height*.5,0,.32,height+.18,.34)
    B('plain',0xbfb39e,-L/2,height+.121,0,.42,.095,.41)
   }else B('plain',color,-L/2,height*.48,0,.078,height*1.05,.094)
   for(let y of [plinth+.104,height-.074])B('plain',color,0,y,0,L+.02,wire?.017:.042,.045)
   let N=ceil(L/(wire?.28:wood?.13:.153))
   for(let i=0;i<N;i++){
    let u=L*((i+.5)/N-.5),h=height-plinth+(wood?.074*sin(u*3):type==='sand'?.092*cos(u*2.5):0)
    if(wood)B('oak',color,u,h*.5+plinth,0,.107,h,.058)
    else{
     const w=wire?.007:.011
     P.face('plain',color,[u-w,plinth,0],[u+w,plinth,0],[u+w,plinth+h,0],[u-w,plinth+h,0])
    }
   }
   if(gate)B('metal',color,0,.196,0,L,.29,.051)
   P.part(null)
  }
 }
 const bounds=(lo,hi,lateral,type,h,gate)=>fence(station(lo,lateral),station(hi,lateral),type,h,gate)
 for(const args of [[106,130,-5.4,'wood',1.59],[130,139,-5.4,'wood',1.49],[145,166,-6.22,'wire',1.09],[166,180,-5.34,'wood',1.12],[180,187,-5.46,'ochre',1.23],[...gates.drive29,'iron',1.27,true],[191,194,-5.46,'ochre',1.24],[...gates.walk29,'iron',1.28,true],[195.4,199.7,-5.46,'ochre',1.25],[219,228,-6.45,'sand',1.29],[...gates.drive28,'iron',1.24,true],[232,236,-6.45,'sand',1.29],[...gates.walk28,'iron',1.22,true],[238,242,-6.45,'sand',1.29],[242,261,-6.53,'green',1.37],[...gates.garden27,'green',1.33,true],[265,282,-6.85,'wire',1.2],[282,296,-6.9,'wire',1.19],[145,164,6.63,'wire',1.18],[165,181,6.62,'wire',1.24],[183,208,6.59,'wire',1.25],[265,272,6.35,'iron',1.28],[272,295,6.29,'iron',1.08]])bounds(...args)
 fence(station(271,6.35),station(271,15),'iron',1.28)
 fence(station(271,15),station(293,15),'wire',1.16)
 // Garden walls and pedestrian access
 fence(station(242,-6.53),[352,-12.1],'wire',1.16)
 fence([332,-10.5],[306,-8.7],'wire',1.18)
 fence([332,-10.5],[331.8,-35],'wire',1.22)
 fence([331.8,-35],[342,-34.1],'wire',1.18)
 fence([342,-34.1],[342,-43.7],'wire',1.18)
 fence([342,-43.7],[365.4,-47.41],'wire',1.16)
 fence([330,5.9],[342.85,5.3],'wire',1.25)
 // Field boundaries, small garden beds and two light garden shelters traced in plan.
 fence([330,5.9],[274,8.4],'wire',1.1)
 fence([315,12.8],[283,15.6],'wire',1.1)
 fence([291,57],[267,53],'wire',1.18)
 fence([365.4,-47.41],[370.17,-48.61],'wire',1.13)

 for(const [u,v,w,d,a] of [[318.2,-26,4.1,15.5,.07],[417,-12,4.3,6.3,.38]]){
   P.frame(u,v,a)
   B('oak',0xb69065,0,1.055,0,w,2.79,d,0,true)
   P.roof('metal',u===417?0x8e644a:0xa29a94,0,2.43,0,w+.42,d+.42,.64,.03,d+.32)
 }
 for(let i=0;i<7;i++){
   strip([326.8+i*1.76,-33.4],[327.4+i*1.76,-28.8],1.43,'wall',i%3?0x645034:0x879340,.047)
   for(let j=0;j<3;j++)strip([326.3+i*1.76+j*.48,-33.14],[326.9+i*1.76+j*.48,-28.91],.23,'plain',j===2?0x718338:0x485920,.118)
 }
 fence([352,-12.1],[332,-10.5],'wire',1.15)
 fence(station(265,-6.85),[365.65,-42],'wire',1.21)
 fence([359.66,-40.15],[365.65,-42],'wire',1.12)
 // Render replacements use the same gates. Keep these receiver quads in
 // their original order for the village light charts and G8 comparison.
 P.zone(accessZone)
 strip(station(263,-3.43),station(263,-6.91),3.84,'paving',0xb7ad98)
 // A single light strip is visible in the 2025 image. Follow the bend at
 // the eave, then reach the foot of the east steps, not the roof centre.
 const path=[station(263,-6.65),[368.04,-18.47],[361.2,-29.08],[361.03,-31.09],[362.61,-33.06],[362.83,-35.18]]
 for(let i=1;i<path.length;i++)strip(path[i-1],path[i],i===path.length-1?1.36:.94,'paving',0xc7c2af,.044+.003*i)
 strip(station(237,-3.48),[346.3,2.18],1.2)
 strip(station(230,-3.45),[347.2,4.29],3.53)
 strip(station(188,-3.47),station(188,-5.66),4.46,'paving',0xc7ad95)
 strip(station(194.6,-5.6),[321.47,24.26],1.06)
 strip(station(181,5.09),[324,51],4.3)
 P.zone(100)
 P.part({kind:'legacyWalk'})
 strip(station(314,-3.48),[415,-63],1.12)
 P.part(null)
 // Poles and wire bundles follow the change of grade.
 const poles=[79,118,142,177,209,242,267,299,332,365,402,438,475,512,548,584,620,656,692,728].map((s,i)=>{
   // Keep the pole and its overhead wire together when clearing a gate.
   if(fitted)for(const d of [0,1,-1,2,-2,3,-3]){
     if(!obstructs(station(s+d,-4.76),.36)){s+=d;break}
   }
   let p=station(s,-4.76),h=7.35+.6*hash(i,7)
   P.frame(...p,0);B('wall',0x978e81,0,h/2-.1,0,.205,h+.2,.226,0,true)
   B('metal',iron,0,h-.59,0,.95,.09,.094)
   B('metal',0xa29983,0,2.24,0,.36,.43,.3)
   return [p,h]
 })
 for(let i=1;i<poles.length;i++){
   let [a,h]=poles[i-1],[b,Ht]=poles[i]
   for(let j of [-1,0,1]){
    const cable=(f,g)=>{
     let p=surface(...a,h-.56),q=surface(...b,Ht-.56)
     return p.map((v,k)=>v+(q[k]-v)*f+(k===1?g-2.1*f*(1-f)-.24*j:.22*j))
    }
    for(let t=0;t<12;t++)P.quad('plain',0x413b37,cable(t/12,0),cable((t+1)/12,0),cable((t+1)/12,.023),cable(t/12,.023))
   }
 }
 P.zone(0)
 residential=false
 // Cemetery along road 77. Stone surfaces use the 15 cm aerial grid.
 const belt=[[388.49,121.05],[396.24,107.79],[407.67,90.66],[411.91,78.4],[410.39,61.27],[416.99,39.66],[434.75,-8.98],[444.34,-20.22],[447.45,-30.23],[449.96,-50.22],[451.11,-50.3],[455.13,-52.72],[487,-67.8]]
 for(let i=1;i<belt.length;i++)if(i!==11){
   const segment=()=>fence(belt[i-1],belt[i],'wire',1.21)
   // The final survey segment duplicates the forecourt barrier and
   // isolates the paved entrance from the pavement.
   if(fitted&&i===belt.length-1)P.reserve(segment)
   else segment()
 }
 burialGrounds(P,fence,tree)
 P.zone(100)
 // Direction boards at the bend.
 for(let s of [291,310]){
  P.frame(...station(s,-5.48),-.83)
  B('plain',grey,0,.69,0,.051,1.48,.063)
  B('plain',0xf2ed51,0,1.37,0,.66,.49,.043)
  for(let j of [-1,1])P.face('plain',0xb9291e,[-.26,1.37+j*.24,.027],[.042,1.37+j*.24,.027],[.27,1.37,.027],[-.01,1.37,.027])
 }
 residential=fitted
 verge(P,strip,fence,tree,surface,fitted?(p,r)=>onCourt(p,r)||obstructs(p,r):null)
 // Turn the short garden fronts along the two side boundaries.
 // These additions have no receiver slots in the original daylight bake.
 if(fitted)for(const [s,d,corner,end] of [[513,-7.76,515.6,-28.2],[535,-7.7,535,-29]]){
   const turn=station(corner,d)
   if(s!==corner)buildSpan(revised,station(s,d),turn,'wire',1.22,false)
   const rear=station(corner,end)
   for(const [a,b] of clearSpans(turn,rear)??[[turn,rear]])buildSpan(revised,a,b,'wire',1.22,false)
 }
 residential=false
 P.zone(0)
 renewal=true
 sarGardens(P,strip,fence,tree,fitted)
 renewal=false
 plantPlots(P,tree,surface)
 P.finish()
 const first=group.children.length
 revised.finish()
 for(const mesh of group.children.slice(first))mesh.userData.dynamicBoundary=true
 for(let [i,[x,z,h]] of [[353,-17,2.65],[361,-18,2.1],[368,-28,6.45],[351,-24.5,2.15],[354,-44,7],[341,-21,2.74],[334,-14,6.2],[359,-58,6.7],[377,-36,4.94],[380,-48,8.45],[386,-35,4.8],[411,-52,4.18],[321,-1,7.36],[295,43,5.9],[268,69,5.34],[291,79,5.1],[310,58,3.3],[284,33,7.5],[332,73,7.87],[423,9,7],[412,35,9.38],[446,-21,8.4]].entries())tree(x,z,h,i)
 // The line of crowns visible along the garden edge stops before the path.
 for(let [j,[u,v,h]] of [[350.3,-15.34,3.14],[354.3,-14.41,3.55],[358.6,-14.96,4.35],[361.72,-15.26,4.54],[364.02,-16.74,5.39],[365.04,-18.33,5.13]].entries())tree(u,v,h,j+1)
 for(let i=0;i<53;i++)tree(252+hash(i,83)*136,-69-hash(i,68)*21,6+6*hash(i,99),i)
 for(let [x,z,X,Z,n,H] of [[321,-15,334,-13,9,8],[331,-42,361,-47,9,6],[320,-22,320,-14,4,7],[246,14,302,9,12,5],[318,67,372,54,14,7],[411,79,434,-32,35,11],[440,-34,449,-49,10,9],[451,-29,473,-50,11,10],[376,-28,383,-32,6,4],[380,-62,404,-66,6,5]]){
  for(let i=0;i<n;i++)tree(x+(X-x)*i/n+2*hash(i,x),z+(Z-z)*i/n+3*hash(i,z),H*(.7+.56*hash(x+z,i)),i)
 }
 for(let [x,z] of [[348,-21],[342,-25],[356,-22],[360,-23],[363.26,-21],[350,-19],[361.22,-25.6]])tree(x,z,1.5+hash(x,z)*.67,Math.round(x))
 for(let i=0;i<22;i++)tree(423+hash(9,i)*11-i*.66,8+i*3.1,6+5.7*hash(i,8),i)
 for(let i=0;i<32;i++)tree(443+hash(i,6)*20,-44+i*1.15,5+hash(44,i)*6,i)
 for(let i=0;i<32;i++)tree(398+hash(i,94)*16,-3+i*1.8,5+6*hash(11,i),i)
 for(let j of [-1,1])for(let i=0;i<6;i++)tree(...station((j<0?242:268)+i*1.56,-7.53),2.4+1.3*hash(i,j),i)
 for(let j=0;j<9;j++)tree(...station(269+j*1.32,-8.2),1.9+.27*hash(j,5),j)
}
