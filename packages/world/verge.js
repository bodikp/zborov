import {accessZone,drives,upperGate} from './streetAccess.js'
import {at} from './atlas.js'
import {station} from './roads.js'
import {hash} from './land.js'
const {sin,cos,PI}=Math
// Station is distance from the bridge in plan metres, increasing uphill.
// All foliage and infill are interpretations within the mapped gardens.
export function verge(P,strip,fence,tree,surface,obstructs){
 const B=P.block,F=P.face
 const grey=0xb8b1a3,steel=0x3c4245,brown=0x633e28
 function frame(s,d){let [x,z]=station(s,d),[a,b]=station(s+1,d);P.frame(x,z,Math.atan2(z-b,a-x))}
 function path(s,d,t,v,w,m='paving',c=grey,h=.042){
  const a=station(s,d),b=station(t,v)
  if(w>=2&&Math.abs(v-d)>w)P.part({kind:'drive',a:at(...a),b:at(...b)})
  strip(a,b,w,m,c,h)
  if(w>=2&&Math.abs(v-d)>w)P.part(null)
 }
 function box(s,d,w,h,l,m,c,y=h/2){frame(s,d);B(m,c,0,y,0,w,h,l)}
 const green=(s,d,h,i=0)=>tree(...station(s,d),h,Math.abs(Math.round(i)))
 // Fine branching and conical foliage below the level of roof crowns.
 function bush(s,d,H,W,color,seed,taper=false){
  const draw=()=>shrub(s,d,H,W,color,seed,taper)
  if(obstructs?.(station(s,d),W*.44))P.reserve(draw)
  else draw()
 }
 function shrub(s,d,H,W,color,seed,taper){
  frame(s,d)
  // Use the existing evergreen up to its supported crown height.
  if(obstructs||H<=7)P.part({kind:'plant',s,d,height:Math.min(H,7),width:W,form:taper?'screen':'hedge'})
  B('oak',0x60432c,0,H*.32,0,.085*H,H*.73,.071*H)
  const levels=taper?6:3
  for(let i=0;i<levels;i++){
   const a=i/levels,y=a*H*.87+.1*H
   const point=(k,top)=>{
    const t=(k%9)*2*PI/9+seed+a*1.5,f=hash(k%9+seed,i+4),r=(.81+.31*f)*W*.5
    const rad=taper?r*(1-a)*(top?.17:1):r*(top?[.88,.89,.19][i]:[.58,1,.91][i])
    return [rad*sin(t),y+H*((top?(taper?.24:.31):0)+.079*(f-.6)),rad*cos(t)]
   }
   for(let j=0;j<9;j++)F('leaf',color,point(j,0),point(j+1,0),point(j+1,1),point(j,1),[.32,.39,.81+.29*hash(seed,j),.92])
  }
  P.part(null)
 }
 function hedge(s,t,d,h,color=0x5d7934){
  for(let j=0;j<t-s;j+=.74)bush(j+s,d,h*(.92+.16*hash(j,s)),1.49,color,j+s)
 }
 function bed(s,t,d,width){
  P.part({kind:'bedSoil'})
  path(s,d,t,d,width,'plain',0x594532,.048)
  P.part({kind:'bed',s,t,d,width})
  for(let j=0;j<(t-s)*width*1.65;j++){
   let h=hash(s,j),v=hash(t,j)
   frame(s+h*(t-s),d+width*(v-.5))
   for(let k=0;k<4;k++){
    let a=k*.87,r=.21+.14*hash(j,k),x=r*cos(a),z=r*sin(a)
    F('plain',k%3?0x6a8537:0x9e9f48,[-x,.071,-z],[x,.086,z],[x*.49,.24,z*.45],[-x*.58,.27,-z*.55])
   }
   const c=[0xead2c6,0xbc416a,0xf5d18a,0x923954][j%4]
   for(let k=0;k<3;k++) {
    let x=(k-1)*.091,z=.095*sin(j+k),y=.217+.117*hash(j,k)
    F('plain',c,[x-.072,y,z-.04],[x+.056,y,z-.055],[x+.062,y+.044,z+.052],[x-.047,y+.084,z+.062])
   }
  }
  P.part(null)
 }
 function panel(s,t,d,col,design,height=1.45){
  let N=Math.ceil((t-s)/2.91),w=(t-s)/N
  for(let i=0;i<N;i++){
   const u=s+w*i
   const draw=()=>{
   frame(u+w/2,d)
   P.rect(0,.68,0,w,1.46,.17)
   B('wall',col,0,.13,0,w+.006,.59,.31)
   B('plain',grey,0,.43,0,w,.064,.37)
   B('stone',col,-w/2,.65,0,.33,height+.31,.37)
   B('plain',grey,-w/2,height+.026,0,.39,.116,.43)
   P.part({kind:'infill',center:P.xyz(0,0,0),right:P.xyz(1,0,0),width:w,height,color:steel,j:i,cnt:N,design})
   for(let j of [.5,height-.18])B('metal',steel,0,j,0,w,.047,.05)
   if(design===0){
    for(let k=0;k<6;k++)B('metal',steel,0,.566+k*.133,0,w-.32,.106,.061)
   }else if(design===1){
    // Looping flower silhouettes at No. 36, repeated on the ornamental gate.
    for(let j=0;j<11;j++){
     const p=(a,r,side)=>[r*w*.43*cos(a)+side*.052*sin(a),.89+r*.459*sin(a)+side*.058*cos(a),-.028]
     let a=j*2*PI/11
     F('plain',0x473e30,p(a,.11,-1),p(a,.11,1),p(a+.26,1,1),p(a+.26,1,-1))
     F('plain',0x473e30,p(a+.26,1,-1),p(a+.26,1,1),p(a+.57,.12,1),p(a+.57,.12,-1))
    }
   }else {
    for(let j=0;j<=8;j++){
     let f=(j/8-.5)*w*.86
     F('plain',steel,[-.014,.47,0],[.014,.47,0],[f+.019,1.25-.13*f*f,0],[f-.019,1.25-.13*f*f,0])
    }
   }
   P.part(null)
   }
   if(obstructs?.(station(u+w/2,d),w/2+.12))P.reserve(draw)
   else draw()
  }
 }
 const rail=(s,t,d,m,h=1.22,g=false)=>fence(station(s,d),station(t,d),m,h,g)
 // Dom smútku, grass-block lay-by, flight of stairs and graveyard boundary
 path(354.6,7.09,407.3,7.09,3.82,'gridStone',0xb6ae97)
 path(356,11.48,404,11.48,4.52,'paving')
 path(358,16.41,358,13,3.2);path(383,13,383,42,2.8)
 for(let s=356;s<405;s+=3){
  if(s===380)continue
  // Keep the end pier supporting the previous bay at the opening.
  const panel=draw=>obstructs&&s===368?P.reserve(draw):draw()
  frame(s,9.47)
  panel(()=>B('wall',grey,0,.145,0,3.01,.49,.28,0,true))
  B('stone',grey,-1.5,.48,0,.37,1.14,.41)
  B('plain',grey,-1.5,1.09,0,.44,.09,.46)
  for(let y of [.55,.87])panel(()=>B('oak',0x493e37,0,y,0,2.79,.241,.102,0,true))
 }
 rail(407,477,9.44,'wire',1.22)
 for(let s=329;s<346;s+=2.3)for(let sign of [-1,1]){
  frame(s,sign===1?5.49:-4.34)
  B('metal',0x335d70,-1.15,.43,0,.096,1.21,.096)
  for(let y of [.31,.62,.98])B('metal',0x344f64,0,y,0,2.31,.058,.055)
 }
 for(let s of [322,334,355,401,420,449,458,480,507,534,561,589,601,628,652,670,707]){
  for(let i=0;i<4;i++){
   frame(s+.064*i,3.39)
   B('plain',0x443e32,0,.031,0,.037,.015,.242)
  }
 }
 // Drives and walks cross the grass strip with lowered kerbs.
 P.zone(accessZone)
 path(481,5.18,481,24,4.42)
 path(496,5.18,495,22,3.28)
 for(const [s,end,depth,w] of drives){
  if(s===543||s===564){
   for(let k of [-1,1])path(s+k*.78,5.18,end+k*.77,depth,.55,'plain',0xa3967f)
  }else path(s,5.18,end,depth,w)
 }
 P.zone(100)
 // Preserve the baked strips for the original comparison. In the
 // residential edition access is resolved from the actual gate and porch.
 P.part({kind:'legacyWalk'})
 for(let [s,u,d]of [[509.58,511.1,14.9],[530,528.4,14.95],[550,550,16.2],[557.5,558,15.91],[581,582,15.2],[592,592,15.5],[647,646.5,14.39],[661,662,14.28]])path(s,5.17,u,d,1.15)
 P.part(null)
 panel(484,505.25,9.47,0xcdaa79,1);panel(509,522.4,8.14,0xb99367,2);panel(645,658,8.36,0xa29f92,0)
 bed(484,503,7.26,3.7);bed(507,515,10.14,1.47);bed(644,650,11.1,2)
 for(let a of [[522.4,529,8.14,'wood'],[532.9,542,7.6,'wire'],[545,563,7.9,'wire'],[566,574,7.9,'wire'],[578,596,7.78,'wire'],[600,607,7.56,'iron'],[611,629,8.11,'wire'],[633,641,8.36,'wire'],[658,663,8.24,'iron'],[667,676,8.18,'wire'],[445,458,-7.66,'wire'],[505,513,-7.76,'wire'],[523,535,-7.7,'wire']])rail(...a)
 for(let s of [505,519.86,537,553.42,570,587.21,603,620.35,637,654.32,672]){
  fence(station(s,8.55),station(s,14.02),'wire',.98)
  fence(station(s,27.89),station(s,42),'wire',1.13)
 }
 for(const [s] of drives)rail(...upperGate(s),s===643?'iron':'wire',1.33,true)
 for(let s of [510,519,547,553,596,617,621,641,657,453,507.4]){
  let d=s===453||s===507.4?-7.8:7.9
  const draw=()=>{box(s,d,.11,1.1,.09,'plain',steel);box(s,d,.42,.38,.19,'metal',s%2?0xe2ddd0:0x655e51,1.15)}
  if(obstructs?.(station(s,d),.37))P.reserve(draw)
  else draw()
 }
 P.zone(accessZone)
 path(446,-3.58,445,-25,2.39,'plain',0xa78f68)
 path(515.8,-3.52,516.8,-32,3.3)
 path(326.8,-3.4,329,-19.38,3.12)
 path(649,-3.4,650,-38,3.2,'plain',0xa49675)
 P.zone(100)
 for(let s of [89,110,137,171,188,211,245,263,279,295,318,347,379,402,430,453,468,485,520,532,556,583,596,618,650,667]){
   let d=s<342?-5.65:s>480?7.2:-6.6
   for(let j=0;j<4;j++)green(s+j*1.3,d+Math.sign(d)*(7.7+hash(s,j)*4.8),3.6+hash(j,s)*3.41,j)
 }
 for(let s of [344,349,352,388,397,408,417,445,450,465,470,475,479,542,546,557,562,602,626,638,679,684,688])
   for(let j=0;j<3;j++)green(s+j*1.51,12+hash(j,s)*5.91,7+hash(s,j)*5,j)
 for(let s of [340,346,357,364,427,449,456,463,504,512])green(s,-12,6.7,2)
 for(let [a,b,d,h]of [[241,250,-8,1.08],[315,323,-6.45,1.43],[330,335,-6.83,1.36],[522,532,-6.67,1.29],[610,616,9.2,1.9],[662,664,10,1.44]])hedge(a,b,d,h)
 for(let [s,d,h]of [[451,-9,2],[456,-12,6.62],[455,-8,4.7],[511,11,2.61],[513,11,2.4],[526,11,3.56],[548,11,8.46],[553,10.53,9.11],[561,11.44,9.17],[580,9.43,5.68],[582,10,6.7],[584,11,4.98],[624,9,5.34],[626,9,5.18],[628,9,5.56],[641,9,3.2],[256,-12,2.84],[266,-14,2.54]])bush(s,d,h,h>4?2.78:1.64,0x38552e,s,true)
 // Nettles, clover and grass at the join between pasture, verge and kerb.
 for(let i=0;i<2650;i++){
  const s=102+hash(i,7)*568.8,d=i%4?-3.61-1.46*hash(3,i):5.24+1.21*hash(7,i)
  if([138,160,180,188,195,230,237,263,289,314,327,354,366,381,398,446,482,508,516,531,543,564,576,598,609,631,643,665].some(j=>Math.abs(s-j)<2.5)||s>348&&s<407&&d>0)continue
  const draw=()=>{
  frame(s,d)
  for(let j=0;j<3;j++){
   const x=hash(j,i)*.25,y=.06+hash(i,j)*.16
   F('plain',j===0?0x79863d:0x53672c,[x-.036,-.026,j*.051],[x+.041,-.026,j*.051],[x+.124*j-.09,y,j*.078],[x+.124*j-.091,y,j*.078],.46)
  }
  }
  if(obstructs?.(station(s,d),.28))P.reserve(draw)
  else draw()
 }
}
