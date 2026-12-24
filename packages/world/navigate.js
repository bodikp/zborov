import {path,rooms,localPt,segment,road} from './passage.js'
import {H,clamp} from './land.js'
import {passable,obstructions} from './joinery.js'
import {layout,height} from './fabric.js'
import {raised} from './fortress.js'
export const spline=path.map(([x,z,y])=>[x,y+1.62,z])
const {hypot,cos,sin,abs}=Math
const dist=[0];for(let i=1;i<spline.length;i++)dist.push(dist[i-1]+Math.hypot(...spline[i].map((v,j)=>v-spline[i-1][j])))
export const length=dist.at(-1)
export function sample(m){
 let i=0;while(i<dist.length-2&&m>dist[i+1])i++
 let f=(m-dist[i])/(dist[i+1]-dist[i])
 return spline[i].map((v,j)=>v+(spline[i+1][j]-v)*f)
}
export function nearest(p){
 let best=1e4,result=0
 for(let i=0;i<length;i+=1.2){
  let [x,y,z]=sample(i),d=hypot(p.x-x,p.y-y,p.z-z)
  if(d<best){result=i;best=d}
 }
 return best<3?result:0
}
export function roomAt(p){
 for(let [name,r]of Object.entries(rooms)){
  let [a,b]=localPt(r,p.x,p.z)
  if(abs(a)<r[4]*.5+.39&&abs(b)<r[5]*.5+.39&&p.y>r[2]-.14&&p.y<r[2]+r[6]+.25)return name
 }
 return ''
}
export function footing(x,z,y,bare=false){
 let h=H(x,z)
 for(let [name,r]of Object.entries(rooms)){
  const [u,v]=localPt(r,x,z)
  if(abs(u)<r[4]/2+.31&&abs(v)<r[5]/2+.46&&abs(y-r[2])<.75)h=r[2]
 }
 if(x> -11&&x<10&&z> -17&&z<4&&Math.abs(y-5.8)<.58)h=5.8
 if(x> -1.1&&x<2.1&&z> -15&&z<4&&Math.abs(y-1.63)<.58)h=1.63
 const route=road(x,z)
 if(route[0]<1.3&&route[3]>=3&&route[3]<18)h=route[1]
 for(let {a,b,w,move}of passable){
  const [d,r,t]=segment(x,z,a,b)
  if(d>w-.17||t===0&&d>.27||t===1&&d>.27)continue
  if(move&&raised.value>.045)return -500
  if(abs(y-r)<.67)h=r
 }
 for(let o of obstructions){
  if(o.y>h+1.67||o.y2<h+.34||bare&&o.tag==='object')continue
  let dx=x-o.x,dz=z-o.z
  if(abs(dx*cos(o.a)-dz*sin(o.a))<o.w*.5+.12&&abs(dz*cos(o.a)+dx*sin(o.a))<o.d*.5+.12)return -500
 }
 for(let i=0;i<layout.length;i++){
  if(i>=46&&i<=49)continue
  let b=layout[i]
  for(let j=1;j<b.points.length;j++){
   const [d,u,t]=segment(x,z,[...b.points[j-1],0],[...b.points[j],0])
   if(d>b.depth/2+.12)continue
   let l=b.s[j-1]+(b.s[j]-b.s[j-1])*t,p=b.at(l)
   if(height(i,p,l/b.len)<h+.3)continue
   if(!b.holes.some(o=>l>=o.lo+.12&&l<=o.hi-.12&&o.base+p.y0<h+.43&&o.base+p.y0+o.height-o.r>h+1.45))return -500
  }
 }
 return h
}
