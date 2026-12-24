// Garden edges are inferred from street observations. Use the same positions
// in the live scene and the offline renderer, leaving grass nonblocking.
import {station} from '../roads.js'
import {byRiver} from '../sariska.js'
import {hash} from '../land.js'
export function plantPlots(P,tree,surface){
 const B=P.block
 function frame(at,s,d){
  let [x,z]=at(s,d),[u,v]=at(s+.1,d)
  P.frame(x,z,Math.atan2(z-v,u-x))
 }
 // Rendered masonry courses, coping and the utility boxes by the green rail.
 for(let [lo,hi] of [[242,261]]){
  const n=Math.ceil((hi-lo)/.42)
  for(let j=0;j<n;j++){
    let t=lo+(hi-lo)*(j+.5)/n
    frame(station,t,-6.53)
    let w=(hi-lo)/n
    B('stone',[0xaaa598,0x867e6d,0xbdb7ab,0xa19785][j%4],0,.17,.14,w-.009,.361,.036)
    B('plain',0x827a69,0,.381,0,w+.001,.071,.329)
   }
 }
 for(let [s,d,w,h] of [[259.5,-6.55,.66,.54],[260.57,-6.57,.47,1.13],[226.8,4.42,.5,.82]]){
  frame(s>240?station:byRiver,s,d)
  let y=h<.8?.82:h*.5
  B('metal',0xbdbbad,0,y,0,w,h,.33)
  B('metal',0x818276,0,y+h/2,0,w+.04,.052,.382)
  for(let k of [-1,1]){
    B('plain',0xd2cfc0,w*.24*k,y,.176,w*.457,h*.88,.023)
    B('plain',0x534f47,w*.13*k,y,.195,.022,.061,.02)
  }
 }
 // Cables run above the gardens. The local service pole stands behind the verge.
 frame(station,260.8,-6.46)
 B('oak',0x6a5541,0,3.84,0,.18,7.9,.18)
 for(let j of [-1,1])B('plain',0x64665c,j*.23,6.97,0,.51,.069,.09)
 function cable(a,b,ha,hb,k){
  const pt=(t,h)=>surface(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),ha*(1-t)+hb*t-t*(1-t)*1.34+k*.23+h)
  for(let j=0;j<13;j++)P.quad('plain',0x302e26,pt(j/13,0),pt((j+1)/13,0),pt((j+1)/13,.024),pt(j/13,.024))
 }
 for(let k=0;k<2;k++){
  cable(station(260.8,-6.46),[354,-30],6.88,4.25,k)
  cable(station(242,-4.76),station(260.8,-6.46),6.89,6.88,k)
  cable(byRiver(202,4),byRiver(240,4),6.94,6.5,k)
 }
 for(let [x,z,h] of [[360,-16,3.9],[358.8,-18.8,4.2],[356.1,-22.5,5.65],[361,-15.7,4.2],[363.1,-15.3,5.4],[364.5,-17.1,4.4],[366,-17.8,3.35],[357.4,-24.2,4.5],[355.4,-18.25,3.11],[350.6,-21,5.23],[349.3,-15.9,4.6],[256,-285,7.86],[254.8,-283.8,5.73],[257,-284.8,4.4],[261,-270.6,7.1],[263,-268.3,8.6],[258.1,-271,4.38],[258.1,-285.5,5.4],[258.3,-274.3,2.1],[256.7,-284.9,3.1]]){
  tree(x,z,h,Math.floor(x*17.8))
 }
 for(let i=0;i<28;i++){
  tree(...station(243+i*.59,-8.48-hash(i,32)),1.02+hash(i,53)*1.24,i)
  if(i<20)tree(...byRiver(217+i*.58,6.95+hash(i,8)),.55+.62*hash(i,71),i+2)
 }
 // Garden lamps and planting at the manor and the public hall.
 for(let [u,v,h] of [[12.2,155.3,5.9],[19,12.4,6.2]]){
  P.frame(u,v,0)
  P.round('metal',0x6c7671,0,0,-.178,.086,.048,h+.18,9)
  B('metal',0x546461,-.31,h,0,.76,.091,.124)
  B('plain',0xe9e4c0,-.55,h-.065,0,.48,.088,.211)
 }
 for(let [u,v,h] of [[9.6,11,5.41],[4.4,12.4,5.93],[9.2,13.2,3.76],[14.8,176,7.6],[36.1,142.6,9.3]])tree(u,v,h,3)
 for(let [site,lo,hi,d,w,n] of [[station,243,261,-5.18,1,370],[station,243,260,-10.14,2.6,390],[byRiver,214,228,3.81,1.05,437],[byRiver,215,227,6.22,1.41,465]]){
  for(let j=0;j<n;j++){
   const t=lo+(hi-lo)*hash(j,n),s=d+w*(2*hash(j,31)-1)
   const [x,z]=site(t,s)
   for(let b=0;b<4;b++){
    let a=hash(j,5)*6.28+b*1.6,u=Math.sin(a),v=Math.cos(a),h=.055+hash(j+21,b+4)*.104
    let p=(i,k)=>surface(x+h*.58*k*u-i*v,z+h*.58*k*v+i*u,-.022+h*k)
    P.quad('leaf',[0x7b922d,0x667433,0x909d49,0xa5a461,0x586a29][(j+b)%5],p(-.012,0),p(.012,0),p(.002,1),p(-.002,1),.73)
   }
  }
 }
}
