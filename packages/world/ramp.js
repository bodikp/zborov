// One cross section per bend, shared by the pavers, treads, railings,
// fastenings and player. The station order is east, south, floor.
import {path} from './passage.js'
export const pier=[-.914,-36.97,-10.51]
const route=[...path.slice(17,24),pier]
export const bends=new Map()
const direction=route.slice(1).map(([x,z],i)=>{
 const dx=x-route[i][0],dz=z-route[i][1],l=Math.hypot(dx,dz)
 return [dx/l,dz/l,l]
})
const joint=route.map((a,i)=>{
 const [x,z]=direction[i-1]||direction[0],[u,v]=direction[i]||direction.at(-1)
 const k=1+x*u+z*v
 return [(z+v)/k,-(x+u)/k]
})
for(const [i,[dx,dz,l]]of direction.entries()){
 const a=route[i],b=route[i+1],h=b[2]-a[2],m=joint[i],n=joint[i+1]
 const left=m[0]*dx+m[1]*dz,right=n[0]*dx+n[1]*dz
 function at(u,d,offset=0){
   const t=d/l
   return [a[0]+dx*d+u*(m[0]+t*(n[0]-m[0])),a[2]+h*t+offset,a[1]+dz*d+u*(m[1]+t*(n[1]-m[1]))]
 }
 function project(x,z){
   x-=a[0];z-=a[1]
   const u=x*dz-z*dx,t=(x*dx+z*dz-u*left)/(l+u*(right-left))
   if(t< -1e-7||t>1.0000001)return null
   return [Math.abs(u),a[2]+t*h,t]
 }
 bends.set(a,{a,b,l,at,project,index:i+17})
}
