import {roomFloor} from './insideVillage.js'
import {pavingHeight} from './roads.js'
import {at,angle,grid} from './atlas.js'
import {H} from './land.js'
// Crossings use a continuous deck shared by the visitor and the timber mesh.
export const bridges=[]
export function villageStep(x,z,n,Y=-999){
 if(n===2026&&z< -1250){const r=roomFloor(...grid(x,z),Y);if(r!==undefined)return r}
 for(const p of bridges){
   if(p.year!==n)continue
   let a=x-p.x,b=z-p.z,d=a*p.cos-b*p.sin,u=a*p.sin+b*p.cos
   if(Math.abs(d)<=p.len/2&&Math.abs(u)<p.w/2)return p.y+p.rise*d
 }
 if(n===2026&&z< -1360){let h=pavingHeight(...grid(x,z));if(h)return H(x,z)+h}
}
export function span(u,v,c,d,w,year){
 let [x,z]=at(u,v),[X,Z]=at(c,d),a=Math.atan2(z-Z,X-x),len=Math.hypot(x-X,z-Z),lo=H(x,z)+.084,hi=H(X,Z)+.084
 let obj={x:(x+X)/2,z:(z+Z)/2,cos:Math.cos(a),sin:Math.sin(a),a,len,y:(lo+hi)/2,rise:(hi-lo)/len,w,year}
 bridges.push(obj);return obj
}
