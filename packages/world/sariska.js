// Plan in the common survey frame. Number 249 is the building number, 9 the street number.
import data from '../../places/sk/localities/zborov/geo/saris.json' with {type:'json'}
const {PI,cos,sin,hypot,ceil,min,max}=Math
const chalk=0xf0eade,bronze=0x49382f,iron=0x342e29
const walls={c:0xe7decb,o:0xe7bd87,p:0xe4bca8,w:0xf2edde,t:0xcec4b6}
const tones={light:0xc8c8c0,rust:0x9e6754,red:0xb86343,grey:0x747574,brown:0x61534a,cream:0xc9be9d,dark:0x354552}
const notes={
 4:'Ochre stucco, flower boxes, high wooden fence and weathered red sheet roof.',
 6:'A peach garage and cream entry under dark tile. The road runs close to the wall.',
 7:'An older white gable and a narrow loft opening behind a fruit tree.',
 8:'The gate and fruit trees hide most of this house. Its form is approximate.',
 9:'Two storeys over a brick basement. Four white windows face the green fence. An outside stair leads to the recessed side entry. The roof steps down toward the garden.',
 10:'Long balcony, pale stone, open front stairs and a paved garden. The back is inferred.',
 11:'Pink fascia, full balcony with dark rails and a garage on the left.',
 13:'Pale metal roof, projecting bay with high windows, tiled base.',
 15:'A low cottage with a rusty hipped roof, a vent and two front windows.',
 16:'Flat parapet, tall windows and a stone base beside No. 17.',
 17:'Cream gable, flowers and side entrance. The back and annex are inferred.',
 20:'Ochre gable above a narrow wrought iron balcony.',
 22:'Low gable above a garage, small terrace and steps beside the entrance.',
 23:'Building 263 is mapped by village number alone. The street number is inferred from its position.',
 24:'Clipped gable and orange trim. Part of the panorama is obscured.',
 26:'Brown windows, red sheet roof, garden and side drive.',
 31:'Raised basement, pale render and small balcony. Partly screened by the fence.',
 32:'Clipped gable, red brick base and upper balcony beside No. 31.',
 33:'Likely site of No. 273/33. The newer dark roof is visible on the aerial. The mapped outline lacks a number.',
 34:'White parapet and two balconies above a low garage. The back wing is inferred.'
}
export const saris=data.blocks.map(q=>[...q,notes[q[0]]||'Mapped position with aerial roof estimate. Wall finish, openings and fence are inferred.'])
export const sarisById=new Map(saris.map(q=>[q[1],q]))
// Ground-level edges sampled on the 2025 ortho. Keep stations beyond the
// local bend unchanged so the other houses and bridges retain their anchors.
const measured=[[250.29,-247.5],[251.55,-255.5],[251.82,-260],[251.61,-264],[249.15,-273.5],[247.38,-280],[245.96,-286.5],[243.71,-294.5]]
export const lane=[...data.lines.slice(0,7),...measured,...data.lines.slice(9)]
export const bend=lane.slice(6,8+measured.length)
const original=data.lines.slice(6,10)
const length=a=>a.slice(1).reduce((s,p,i)=>s+hypot(p[0]-a[i][0],p[1]-a[i][1]),0)
const excess=length(bend)-length(original)
const stations=[0]
for(let i=1;i<lane.length;i++)stations.push(stations.at(-1)+hypot(...lane[i].map((u,j)=>u-lane[i-1][j])))
export function byRiver(d,l=0){
 d+=excess*min(1,max(0,(d-stations[6])/length(original)))
 let i=1
 while(i<lane.length-1&&stations[i]<d)i++
 const [x,z]=lane[i-1],len=stations[i]-stations[i-1],u=(lane[i][0]-x)/len,v=(lane[i][1]-z)/len
 return [x+u*(d-stations[i-1])-v*l,z+v*(d-stations[i-1])+u*l]
}
function windowAt(B,x,y,z,w=1.56,h=1.47,c=chalk,div=2){
 B('plain',0x5d5348,x,y,z+.019,w+.16,h+.13,.058)
 B('plain',c,x,y,z+.064,w+.022,h+.026,.088)
 for(let j=0;j<div;j++){
   const u=x-w/2+w*(j+.5)/div
   B('glass',0x46525a,u,y,z+.116,w/div-.086,h-.099,.014)
   B('plain',0x939690,u,y+h*.362,z+.126,w/div-.092,h*.14,.008)
 }
 B('plain',c,x,y-h/2-.071,z+.11,w+.218,.075,.24)
}
function rail(B,x,y,z,w,c=iron){
 for(let h of [.12,.91])B('metal',c,x,y+h,z,w,.057,.062)
 const k=ceil(w/.171)
 for(let j=0;j<=k;j++)B('plain',c,x+w*(j/k-.5),y+.49,z,j%8?.026:.06,.86,.037)
}
function cottage249(P,base){
 const B=P.block,side=4.615,front=5.85,wall=0xe6ddc8
 B('wall',wall,0,(base+8.23)/2,0,9.23,8.23-base,11.7,0,true,.84)
 B('wall',0x926852,0,(1.53+base)/2,0,9.285,1.53-base,11.755)
 for(let j=0;j<19;j++){
  let y=.02+j*.083
  B('plain',0xb29374,0,y,front+.034,9.21,.012,.012)
  for(let i=0;i<31;i++)B('plain',0xb39680,(i-15)*.286+(j%2)*.143,y+.042,front+.034,.009,.072,.01)
 }
 for(let i=0;i<3;i++){
  let z=(1-i)*3.9,y=9.02-i*.375
  B('wall',wall,0,(y+8.22)/2,z,9.23,y-8.22,3.9)
  B('metal',0xb5b4a8,0,y+.05,z,9.4,.1,3.956)
  B('plain',0x756f61,0,y-.016,z,9.29,.043,3.918)
  for(let k=0;k<14;k++)B('metal',0xaaaaa4,(k-6.5)*.65,y+.115,z,.032,.03,3.9)
 }
 for(let s of [-1,1]){
  for(let y of [3.43,6.42])windowAt(B,s*2.13,y,front,1.52,1.39)
  windowAt(B,s*2.13,1.03,front,1.12,.61,bronze,1)
  B('metal',0x989589,s*1.27,9.04,.69,.46,.92,.43)
 }
 const left=P.turned(-side,0,-PI/2).B
 left('glass',0x485252,1.4,5.5,.062,1.05,2.59,.054)
 for(let i=-2;i<=2;i++)left('plain',0x8e9188,1.4+i*.21,5.5,.1,.023,2.59,.026)
 for(let j=0;j<=12;j++)left('plain',0x8e9188,1.4,4.24+.21*j,.1,1.05,.02,.026)
 windowAt(left,-1.66,3.31,0,.54,.76,bronze,1)
 const right=P.turned(side,0,PI/2).B
 for(let y of [3.42,6.4])windowAt(right,3.18,y,0,1.51,1.42)
 B('wall',wall,5.73,2.21,1.37,2.34,4.59,3.27,0,true)
 B('stone',0x97735a,5.73,.69,1.36,2.38,1.64,3.33)
 windowAt(B,6.39,3.09,3.02,.66,1.47)
 B('oak',0x9c643e,5.29,2.76,3.08,1.09,2.31,.12)
 B('glass',0x4e5b59,5.29,3.16,3.15,.37,.52,.036)
 B('metal',bronze,5.64,2.65,3.18,.12,.04,.06)
 for(let j=0;j<10;j++){
  let h=1.64*(j+1)/10
  B('paving',0xcab69a,5.43,h/2-.05,5.984-j*.295,1.52,h+.1,.301,0,true)
 }
 B('metal',0xb8a491,5.41,4.06,3.96,1.85,.1,2.26)
 for(let s of [-1,1])B('metal',0x784431,5.41+s*.86,2.06,4.93,.067,4.11,.067)
 B('plain',0xdfd2be,5.75,4.56,1.4,2.59,.19,3.56)
 rail(B,5.78,4.67,3.1,2.28,0x824735)
 rail(P.turned(6.92,1.4,PI/2).B,0,4.67,0,3.42,0x824735)
 for(let z of [-.26,3.02])B('oak',0x82472e,6.91,5.85,z,.145,2.5,.135)
 for(let j=0;j<10;j++)B('oak',0x855038,5.89,7.06,j*.42-.49,2.56,.1,.135)
 B('metal',0x87523e,5.95,7.19,1.43,2.72,.14,4.39)
 B('plain',chalk,4.24,3.64,5.91,.215,.37,.071)
 B('metal',0x684336,4.24,3.66,5.963,.2,.03,.016)
 P.round('plain',0x225283,1.43,6.67,.013,.32,.34,.89)
 B('plain',0x7f654b,0,.1,6.43,5.31,.23,.72)
 for(let i=0;i<28;i++){
  let x=-2.47+i*.18,h=.24+.14*cos(i*6.04)
  P.round('leaf',i%2?0x688335:0x59622d,x,6.37,.16,.096,.15,h,6)
  if(i%2)B('plain',i%3?0xe7b04c:0xaa4132,x,.17+h,6.36,.07,.06,.078)
 }
}
// Carry the existing survey annotations across to the fitted facade.
export function sarisFinish([n,,,,w,,,e,h,col,tone]){
 return {wallTone:walls[col],tone:tones[tone],parts:{
   levels:e>=5.1&&(h<.5||[13,22,34].includes(n))?2:1,
   bays:w>11?3:2,planters:[4,17].includes(n),garage:[6,11,22,34].includes(n),
   frame:[17,20,22,26].includes(n)?'oak':'white',
   balcony:[10,11,20,22,30,31,32,34].includes(n)?1:0,
   projection:null,twin:false,entry:n===13?'right':'middle'
 }}
}
export function sarHouse(P,q,base,variant,trimLayer=P,skin){
 const [n,,x,z,w,d,a,e,h,col,tone]=q,B=P.block
 P.frame(x,z,a)
 if(n===9)return cottage249(P,base)
 const y=d/2,c=variant?.wall??walls[col],r=tones[tone],flat=h<.5,end=d>=w||[7,20,22,24,30,31,32].includes(n),hip=[5,13,15,18,23,25,33,35,37].includes(n)
 const pl=variant?.band??([10,13,22,26,30,31,32,34].includes(n)?1.42:flat?.95:.53)
 if(skin)P.skin(skin.surface)
 B('wall',c,0,(e+base)/2,0,w,e-base,d,0,true,.73)
 B([10,16,22,34].includes(n)?'stone':'wall',variant?.plinth??(n===13||n===32?0x954e37:0x98795c),0,(pl+base)/2,0,w+.06,pl-base,d+.06)
 if(flat)B('metal',r,0,e+.063,0,w+.18,.135,d+.18)
 else{
  const tile=['brown','red'].includes(tone)
  // A full gable already has a plaster end wall. The roof primitive's
  // nearly vertical closure would mask its windows and balcony door.
  const clipped=n===24||n===32
  if(skin&&!hip&&!clipped)P.skin((name,tint,A,B,C,D,shade)=>{
    const cap=name===(tile?'ceramic':'metal')&&hypot(C[0]-D[0],C[2]-D[2])<.04
    return cap||skin.surface(name,tint,A,B,C,D,shade)
  })
  P.roof(tile?'ceramic':'metal',r,0,e,0,w+.73,d+.67,h,end?.028:w*(hip?.63:1)+.45,end?d*(hip?.54:n===24||n===32?.8:1)+.38:.028)
  if(skin)P.skin(skin.surface)
  if(!hip){
   const width=end?w:d,W=end?d:w,H=e+h-(n===24||n===32?.5:0)
   for(let sign of [-1,1]){
    const {Q}=P.turned(0,0,(end?0:PI/2)+(sign===1?0:PI))
    Q('wall',c,[-width/2,e-.03,W/2],[width/2,e-.03,W/2],[.018,H,W/2],[-.018,H,W/2])
   }
  }
  B('wall',0xa77555,-w*.19,e+h-.16,0,.51,1.99,.57)
  B('metal',0x5b524a,-w*.19,e+h+.86,0,.62,.13,.66)
 }
 // Keep the measured shell and its receiver slots. The shared
 // elevations supply openings, steps and downpipes for the live world.
 if(skin)P.skin(()=>true)
 const two=flat||n===13||n===22,balcony=[10,11,20,22,30,31,32,34].includes(n)
 const count=w>11?3:2,trim=[17,20,22,26].includes(n)?bronze:chalk
 // The survey ring includes this two-storey bay. Keep its solid, cap
 // and loft opening above the shared ground and first-floor facade.
 if(n===13){
   if(skin)P.skin(skin.surface)
   B('wall',0xbbafa0,0,3.86,y+.47,3.71,7.38,1.11,0,true)
   P.roof('metal',r,0,7.52,y-.61,4.15,3.92,.89,.01,3.91)
   if(skin)P.skin(null)
   windowAt(B,0,6.29,y+1.03,1.48,1.54)
   if(skin)P.skin(()=>true)
 }
 if(variant){
  variant.tiles(P,{w,d,e,h})
  trimLayer.frame(x,z,a)
  variant.dress(trimLayer.turned(0,y,0),{e,l:w,base,terrain:[P.xyz(-w/2,0,y),P.xyz(w/2,0,y)].map(([x,,z])=>variant.offset(x,z))})
 }
 else for(let i=0;i<count;i++){
  const u=(i-(count-1)/2)*min(3.28,w/count),Z=n===13&&i===1?y+1.03:y
  if(i===0&&[6,11,22,34].includes(n)){
   B('plain',n===11?0xe3dccd:0x573e35,u,1.215,Z+.065,2.84,2.48,.16)
   for(let j=1;j<13;j++)B('plain',n===11?0xbdb8ae:0x453632,u,j*.189,Z+.156,2.83,.017,.018)
  }else{
   windowAt(B,u,min(e-1.06,pl+1.32),Z,n===10?1.96:1.49,1.4,trim)
   if(pl>1)windowAt(B,u,.76,Z,1.32,.63,trim)
  }
  if(two&&n!==13)windowAt(B,u,e-1.87,Z,n===11||n===10?2.8:1.49,1.58,trim,3)
  if([4,17].includes(n)){
    B('wall',0x94412a,u,1.03,Z+.33,1.32,.2,.28)
    for(let k=-3;k<4;k++)B('leaf',k%2?0xad3643:0xcf4e58,u+k*.18,1.23,Z+.31,.21,.23,.18)
  }
 }
 const loft=skin&&balcony&&!two&&end&&!hip
 if(loft)skin.loftDoor(e-.14,y)
 if(skin&&!loft)P.skin(null)
 if(!flat&&end&&!hip&&n!==22)windowAt(B,0,e+.73,y,n===7?.62:1.26,1.25,trim)
 if(n===24)B('plain',0xb4552d,0,e-.18,y+.098,w,.156,.16)
 if(loft)P.skin(null)
 if(skin&&two)P.skin(()=>true)
 if(balcony){
   const len=[10,11].includes(n)?w-.46:w*.55,u=[22,34].includes(n)?-w*.2:0
   for(let h1 of n===34?[2.31,5.07]:[n===22?2.47:flat?e-2.82:e-.24]){
    B('wall',chalk,u,h1,y+.58,len,.19,1.23)
    rail(B,u,h1+.1,y+1.144,len)
    for(let s of [-1,1])rail(P.turned(u+s*len/2,y+.575,PI/2).B,0,h1+.1,0,1.15)
   }
 }
 if(skin)P.skin(()=>true)
 if(n===10||n===22){
  B('oak',bronze,0,2.28,y+.09,1.44,2.33,.145)
  B('stone',0xcbba9a,0,1.12,y+.74,1.48,.16,1.43)
  for(let i=0;i<7;i++)B('stone',0xcbb294,.87+i*.27,1.08-.15*i,y+.74,.28,.145,1.4)
 }
 for(let s of [-1,1]){
  const side=P.turned(s*w/2,0,s*PI/2).B
  const num=max(2,Math.floor(d/4))
  for(let i=0;i<num;i++)windowAt(side,d*((i+.5)/num-.5),pl+1.27,0,1.16,1.3)
  B('metal',0x695446,s*(w*.5+.07),e/2,y-.27,.085,e,.085)
 }
 if(skin)P.skin(null)
}
export function sarGardens(P,strip,fence,tree,renew=false){
 // Šarišská has a narrow unmarked carriageway edged with grass. Each
 // garden terminates at the verge. Allow for the bends between frontages.
 for(const [lo,hi,side,finish,gate,l] of [
  [39,56,3.6,'wire',49,3],[59,78,3.12,'wood',67,2],[103,124,3.73,'sand',113,3],[125,143,3.46,'wood',134,3],
  [161,187,4.31,'wire',181,2],[188,207,4.6,'iron',198,2],[208,231,4.38,'green',212.4,1.5],
  [232,249,3.38,'sand',241,3.4],[249,267,3.57,'iron',259,3],[267,285,3.47,'wire',272,2.4],
  [309,326,4.52,'wire',319,2],[327,347,4.39,'green',330,1.8],[350,374,3.11,'iron',365,1.8],[374,395,3.38,'iron',378,1.58],
  [396,414,3.65,'green',408,2],[414,436,4.37,'wood',421,2],[438,459,4.25,'wire',447,1.52],[459,483,4.56,'iron',475,1.72],
  [513,539,4.36,'iron',521,2.5],[544,561,3.53,'wire',548,2.6],[570,598,3.77,'wire',587,2.91],[599,622,4.9,'wood',615,3.06],
  [624,642,4.37,'green',631,2.4],[643,656,4.59,'iron',648,2],[657,673,4.79,'iron',661,1.82],[677,694,4.88,'sand',686,3.1],[695,718,4.29,'green',710,2.85],
  [58,79,-3.54,'iron',70,1.6],[80,100,-3.78,'wood',93,2.1]
 ]){
  const draw=()=>{
  const sideAt=s=>byRiver(s,side)
  for(let [a,b] of [[lo,gate],[gate+l,hi]])for(let i=a;i<b;i+=3)fence(sideAt(i),sideAt(min(i+3,b)),finish,finish==='wood'?1.53:1.13)
  if(lo!==208)fence(sideAt(gate),sideAt(gate+l),finish,1.19,true)
  const sign=Math.sign(side)
  strip(byRiver(gate+l/2,sign*2.14),byRiver(gate+l/2,side+sign*2.6),l*.88,'paving',0xc1b396)
  }
  // No. 249 has its own measured entrance. The remaining plots now
  // use the assembled door locations for both fencing and paving.
  if(renew&&lo!==208)P.reserve(draw)
  else draw()
 }
 // The entrance is around the south corner, reached by a narrow route beside the house.
 strip(byRiver(213.15,5.71),[261.5,-274.3],1.02,'paving',0xd0c5af)
 fence(byRiver(208,4.38),[268.1,-269.97],'wire',1.03)
 fence(byRiver(231,4.38),[262.5,-291.95],'wire',1.06)
 for(let [x,z,h] of [[254,-286,5.91],[258,-288,6.33],[272,-274,6.95],[265,-270,4.3],[255,-259,6.24],[258,-255,8.3],[259,-233,4.72],[248,-245,7.3],[122,-416,3.04],[151,-388,6.6],[100,-443,5.6],[84,-451,4.3],[277,-287,8.4],[283,-289,9.98]])tree(x,z,h,Math.floor(z+1000))
 for(let i=126;i<762;i+=6.3){
  if(i>182&&i<231||i>475&&i<512)continue
  let [x,z]=byRiver(i,-6.28-2*cos(i))
  tree(x,z,5.66+2.3*sin(i*2),Math.floor(i))
 }
 // Utility wires track the road edge, away from pedestrian clearance.
 let prev
 for(let i=16;i<756;i+=38.5){
   const [u,v]=byRiver(i,-3.05)
   P.frame(u,v)
   P.round('wall',0x837f77,0,0,-.18,.125,.091,7.92,8)
   P.block('metal',iron,0,7.25,0,1.29,.083,.076)
   if(prev){
    const a=prev,b=P.xyz(0,7.28,0)
    for(let j=0;j<9;j++)for(let offset of [-.48,.48]){
     const pt=(t,h)=>[a[0]+(b[0]-a[0])*t+offset,a[1]+(b[1]-a[1])*t-.67*sin(PI*t)+h,a[2]+(b[2]-a[2])*t]
     P.quad('plain',0x383937,pt(j/9,0),pt((j+1)/9,0),pt((j+1)/9,.017),pt(j/9,.017))
    }
   }
   prev=P.xyz(0,7.28,0)
 }
}
