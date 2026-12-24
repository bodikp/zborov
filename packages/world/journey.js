import {path} from './passage.js'
import {player} from './walker.js'
import {links} from './circulation.js'
import recorded from './checks/branches.json' with {type:'json'}
export const branches={...recorded,...links}
export const routes={main:path,...branches}
const distance=(a,b)=>Math.hypot(...a.map((v,j)=>v-b[j]))
const anchor=k=>path.findIndex(p=>distance(p,branches[k][0])<.0001)
const vector=p=>[p.x,p.z,p.y]
// Attach a free walker to the network only if a second capsule can walk the connection.
function join(world,from){
 const options=[]
 for(const [key,route] of Object.entries(routes)){
  for(let j=1;j<route.length;j++){
   const a=route[j-1],b=route[j],v=b.map((x,i)=>x-a[i])
   const t=Math.min(1,Math.max(0,v.reduce((u,x,i)=>u+x*(from[i]-a[i]),0)/(v.reduce((u,x)=>u+x*x,0)||1)))
   const p=a.map((x,i)=>x+v[i]*t)
   options.push({key,p,j,d:distance(p,from)})
  }
 }
 const probe=player(world)
 for(const o of options.sort((a,b)=>a.d-b.d).slice(0,16)){
  if(o.d>5)break
  const [x,z,y]=from
  if(!probe.place(x,y,z,0))break
  if(o.d<.025)return o
  probe.move(o.p[0]-x,o.p[1]-z)
  const q=vector(probe.pos)
  if(Math.hypot(q[0]-o.p[0],q[1]-o.p[1])<.045&&Math.abs(q[2]-o.p[2])<.255)return o
 }
}
export function planTrip(world,body,dest){
 const from=vector(body.pos),start=join(world,from)
 if(!start)return null
 const {key,j,p}=start
 let route=[from,p]
 if(dest===key&&dest!=='main')route.push(...branches[key].slice(j))
 else{
   if(key!=='main')route.push(...branches[key].slice(0,j).reverse())
   const first=key==='main'?j:anchor(key)
   const end=dest==='main'?first:dest==='gate'?0:anchor(dest)
   if(end<0)return null
   if(first<=end)route.push(...path.slice(first,end+1))
   else route.push(...path.slice(end,first).reverse())
   if(branches[dest])route.push(...branches[dest].slice(1))
 }
 return route.filter((p,i)=>!i||distance(p,route[i-1])>.0005)
}
export function guide(course,body){
 let i=1
 const initial=vector(body.pos)
 let face=initial,travelled=0
 const current=()=>vector(body.pos)
 function ahead(amount){
  let a=current()
  for(let j=i;j<course.length;j++){
   const b=course[j],d=distance(a,b)
   if(d>amount)return a.map((v,k)=>v+(b[k]-v)*amount/d)
   amount-=d;a=b
  }
  return course.at(-1)
 }
 function advance(metres){
  while(i<course.length&&metres>1e-7){
   const [x,z,y]=course[i],dx=x-body.pos.x,dz=z-body.pos.z,l=Math.hypot(dx,dz)
   if(l<.001){if(Math.abs(y-body.pos.y)>.44)return 'blocked';i++;continue}
   const step=Math.min(metres,l,.042)
   const before=current()
   if(!body.move(dx*step/l,dz*step/l))return 'blocked'
   const after=current()
   if(Math.hypot(x-after[0],z-after[1])>l-step*.07)return 'blocked'
   face=before;travelled+=distance(after,before);metres-=step
  }
  return i>=course.length?'arrived':'moving'
 }
 return {advance,ahead,get metres(){return travelled},get index(){return i}}
}
