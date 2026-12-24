// Continuous signed distances in metres. Labels and bookmarks don't enter
// this calculation. The light sources stay attached to the building.
import {rooms,localPt} from './passage.js'
const {abs,min,max,hypot}=Math
function falloff(d,inner,outer){
 const t=max(0,min(1,(outer-d)/(outer-inner)))
 return t*t*(3-2*t)
}
export const sources=Object.entries(rooms).map(([key,r])=>{
 const oven=key==='kitchen'||key==='bakery',hall=key==='hall'
 // Keep the volumes disjoint, so one shadow texture can serve all rooms.
 return {key,r,reach:oven?1.42:hall||key==='chamber'?2.94:3.6,
  power:oven?8:hall?17:10,spot:oven?15:hall?27:11,
  color:oven?0xffa961:0xffdaab,tint:oven?0xffaf68:hall?0xffefdc:0xffdbab,
  origin:oven?[-1.31,1.54,-1.5]:hall?[-2.49,3.32,-1.12]:[.86,2.82,-.94],
  aim:oven?[.97,.05,.29]:[0,.05,.06]}
})
// Vestibules, the upper circuit and the two enclosed stair towers. Each
// tuple bounds a volume at eye level in x, z and elevation, in that order.
const passages=[
 [-5.6,8,-17.6,-14.1,6.3,9.2],[-2.3,.5,-14.3,-8.8,5.8,8.5],
 [-9.6,-2.2,-14.4,-2.5,6,8.6],[-2.3,2,-14.5,5,2.45,4.55],
 [-.8,10.4,5.3,13.8,2.7,16.8],[-26.5,-7.5,-4.1,3.65,3.4,9.36],
 [-2,1.6,-34.2,-29,-8.95,-6.5],[-4.3,-2,-32,-30,-8.8,-6.65],
 [-40.6,-36.4,-34,-27.6,-20.7,-18.1]
]
export function lightAt(p,year=1680,inspection=false){
 let source=null,gain=0,guide=0
 if(year===1680&&!inspection){
   for(const s of sources){
     const {r,reach}=s
     if(abs(p.x-r[0])>13||abs(p.z-r[1])>13)continue
     const [u,v]=localPt(r,p.x,p.z)
     const du=abs(u)-r[4]/2,dv=abs(v)-r[5]/2
     const edge=hypot(max(du,0),max(dv,0))+min(0,max(du,dv))
     const vertical=max(r[2]-p.y,p.y-r[2]-r[6])
     const weight=falloff(edge,-.28,reach)*falloff(vertical,-.36,1.52)
     if(weight>gain){source=s;gain=weight}
   }
   for(const [x,X,z,Z,y,Y] of passages){
     const d=max(x-p.x,p.x-X,z-p.z,p.z-Z,(y-p.y)*1.45,(p.y-Y)*1.45)
     guide=max(guide,falloff(d,-.1,2.92))
   }
   // The long open stair has two different storeys above and below it.
   const t=max(0,min(1,(-p.z-3.71)/5.77))
   guide=max(guide,falloff(hypot(p.x+1.36,p.z+3.71+t*5.77,p.y-3.24-t*4.18),.85,3.14))
 }
 const interior=1-(1-gain)*(1-guide*.87)
 return {source,gain,guide,exposure:1.06+.39*interior,
   ambient:1+.24*guide*(1-gain)-.085*gain,
   // Bounded, short-range fill extends along the shaded circulation.
   fill:guide*(1-.84*gain)*1.95+.28*gain}
}
