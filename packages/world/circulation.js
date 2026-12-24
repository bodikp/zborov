// One definition for the physical joinery, support heights, plans and verification.
// All coordinates are [east, south, floor]. Do not use these as survey constraints.
import {path,rooms,worldPt} from './passage.js'
const H=rooms.watch[2],T=rooms.treasury[2]
export const landings=[],flights=[]
export const slab=(key,x0,x1,z0,z1,y)=>landings.push({key,x0,x1,z0,z1,y})
const stair=(key,a,b,w,n)=>flights.push({key,a,b,w,n})
const foot=3.16
const tower=[path[30],[.52,3.67,1.63],[.71,5.43,1.81],[.71,6.52,1.81],[.71,8.94,foot],[.71,9.39,foot],[4.35,9.23,foot],[6.97,10.77,foot],[6.97,12.36,foot]]
slab('porch',-.04,1.46,3.64,6.52,1.81)
stair('south stair',tower[3],tower[4],1.42,7)
slab('south range',-.04,1.46,8.94,9.88,foot)
slab('tower entrance',1.46,4.5,8.60,9.84,foot)
slab('tower sill',4.5,5.55,9.06,10.28,foot)
slab('tower entry',5.55,6.48,9.62,10.99,foot)
slab('tower passage',6.48,7.43,10.01,12.9,foot)
const low=9.34,high=11.84,east=9.215,west=8.005
for(let j=0;j<=5;j++){
 const y=foot+(H-foot)*j/5
 const north=j%2,near=north?8.72:12.36,z=north?low:high,x=north?west:east
 slab('tower '+j,7.43,9.82,north?8.12:high,north?low:12.9,y)
 if(j===5){tower.push([7.98,near,y],[7.98,9.87,y]);break}
 const a=[x,z,y],b=[x,north?high:low,foot+(H-foot)*(j+1)/5]
 stair('tower flight '+(j+1),a,b,1.17,13)
 tower.push([x,near,y],a,b,[x,north?12.33:8.72,b[2]])
}
const door=worldPt(rooms.treasury,-2.542,3.7),lo=6.51,hi=7.21
const treasury=[path[33],[-1.77,-9.93,5.8],[-2.82,-9.85,5.8],[-6.58,-7.2,5.8],[-6.65,-4.22,5.8],[-6.65,-2.58,5.8],[-7.37,-2.58,5.8],[-9.66,-2.86,hi],[-10.28,-3.13,hi],[-11.88,-3.08,hi],[-13.76,-3,hi],[-13.76,-2.36,hi],[-13.76,-.9,lo],[-13.76,.65,lo],[-17.88,.65,lo],[-18.51,1.10,lo],[-23.77,2.14,T],[-24.90,2.23,T],door,worldPt(rooms.treasury,-2.542,2.14),worldPt(rooms.treasury,-.13,1.91),worldPt(rooms.treasury,.477,1.552)]
stair('west stair',treasury[6],treasury[7],1.01,8)
slab('upper sill',-14.42,-9.66,-3.68,-2.36,hi)
stair('gallery step',treasury[11],treasury[12],1.26,4)
slab('bridge turn',-14.42,-13.10,-.9,1.28,lo)
slab('west bridge',-18.51,-14.42,.08,1.24,lo)
stair('store stair',treasury[15],treasury[16],1.06,21)
slab('store landing',-25.57,-23.76,1.07,2.87,T)
export const links={watch:tower,treasury}

export function watchOpening(x,z){
 return x>8.55&&x<10.7&&z>low&&z<12.2
}
export function floorUnder(x,z,y){
 if(x< -26||x>10.31||z< -4||z>13.55||y<1.2||y>15.5)return null
 // Ramps describe the smooth foot travel between tread noses. Select by elevation too.
 for(const {a,b,w} of flights){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
  const u=((x-a[0])*dx+(z-a[1])*dz)/l
  if(u<-.035||u>l+.035||Math.abs((x-a[0])*dz-(z-a[1])*dx)>l*(w/2-.07))continue
  const h=a[2]+(b[2]-a[2])*Math.min(1,Math.max(0,u/l))
  if(Math.abs(h-y)<.36)return h
 }
 for(const r of landings)if(Math.abs(r.y-y)<.34&&x>=r.x0-.035&&x<=r.x1+.035&&z>=r.z0-.035&&z<=r.z1+.035)return r.y
 return null
}

export function buildLinks(layer,beam){
 const oak=0xc5976b,heart=0x845838,iron=0x493e35
 const wood=(a,b,w,h,tint=oak)=>beam(layer,a,b,w,h,'oak',tint)
 for(const {x0,x1,z0,z1,y,key} of landings){
  const n=Math.ceil((z1-z0)/.233),d=(z1-z0)/n
  for(let i=0;i<n;i++){
   const z=z0+d*(i+.5)
   wood([x0,y-.044,z],[x1,y-.044,z],d-.002,.088,i%3?oak:0xcca778)
  }
  const m=Math.max(1,Math.ceil((x1-x0)/1.35))
  for(let j=0;j<=m;j++){
   const x=x0+.087+(x1-x0-.174)*j/m
   wood([x,y-.18,z0],[x,y-.18,z1],.135,.191,heart)
  }
 }
 function banister(a,b,steps,cap=.91){
  const m=Math.max(1,Math.ceil(steps/3)),at=(u,k)=>a.map((p,j)=>p+(b[j]-p)*u+(j===1?k:0))
  for(let i=0;i<=m;i++){
   const u=i/m
   wood(at(u,-.11),at(u,cap+.097),.081,.081,heart)
   beam(layer,at(u,cap+.018),at(u,cap+.061),.092,.092,'iron',iron)
  }
  for(const h of [.44,cap])wood(at(0,h),at(1,h),h===cap?.094:.057,h===cap?.102:.061)
 }
 for(const {a,b,w,n,key} of flights){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,dh=(b[2]-a[2])/n
  const pt=(t,h,k)=>[a[0]+dx*t-dz*k,h,a[1]+dz*t+dx*k]
  for(let j=0;j<n;j++){
   const h=a[2]+(j+.5)*dh,t=(j+.5)*l/n
   wood(pt(t,h-.038,-w/2),pt(t,h-.038,w/2),l/n+.024,.076,j%4?oak:0xb2885c)
   for(let s of [-1,1]){
    const k=(w*.5-.128)*s
    beam(layer,pt(t,h-.006,k),pt(t,h+.001,k),.026,.027,'iron',iron)
   }
  }
  for(let s of [-1,1]){
   const k=(w*.5-.066)*s
   wood(pt(0,a[2]-.158,k),pt(l,b[2]-.158,k),.126,.26,heart)
   banister(pt(.085,a[2]+dh*.39,k),pt(l-.085,b[2]-dh*.39,k),n)
  }
 }
 // Guard the outside edges of the gallery, the return landings and the trimmed opening.
 for(let j=0;j<=5;j++){
  const z=j%2?8.19:12.82,y=foot+(H-foot)*j/5
  banister([7.55,y,z],[9.73,y,z],7)
 }
 for(const x of [7.52,9.79])for(const z of [8.28,12.8]){
  wood([x,x<8&&z>10?5.2:1.04,z],[x,H-.09,z],.146,.146,heart)
 }
 for(const [x,z,a,b,y]of [[-.001,9.89,3.21,9.89,foot],[6.55,10.97,6.55,12.78,foot],
  [-13.14,-3.56,-13.14,-.21,hi],[-14.32,-3.59,-14.32,-2.41,hi],
  [-14.7,1.18,-13.18,1.18,lo],[-17.61,.135,-14.44,.135,lo],
  [-25.51,2.81,-23.9,2.81,T]]){
   if(x===-13.14)continue
   banister([x,y,z],[a,y,b],6)
 }
 // The upright frames descend to the lower structure, leaving the clear width of the landings.
 for(let [x,z,base,top]of [[-13.37,-3.45,-5.45,hi],[-14.26,-2.46,-7.5,hi],[-14.33,1.12,-6.8,lo],
  [-17.98,.24,-8.72,lo],[-25.38,2.69,-9.4,T],[-24.02,2.64,-9.4,T],[.12,9.64,1,foot],[2.15,9.68,1,foot],[6.58,10.98,1.34,foot]]){
  wood([x,base,z],[x,top-.058,z],.181,.181,heart)
  wood([x,top-1.25,z],[x+.43,top-.21,z],.106,.131,heart)
 }
}
