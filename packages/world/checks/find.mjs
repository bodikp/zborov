// Explore from each entry on a grid, using the same capsule as the live app.
// Retain an executable witness that can be replayed in either direction.
import {level} from './ground.mjs'
import {path,rooms} from '../passage.js'
import {player,support} from '../walker.js'
import {roomViews} from '../fortress.js'
import fs from 'node:fs'
const f=player(level),plans={}
const joins={guard:[2,3],passage:[16,17],cellar:[9,8],bakery:[10,11],kitchen:[10,9],vinegar:[25,24],hall:[39,38],chamber:[33,34]}
for(const [name,[x,_,z],target,fov,key]of roomViews){
 if(!joins[key]||process.argv[4]&&key!==process.argv[4])continue
 const dest=joins[key].map(i=>path[i])
 f.place(x,rooms[key][2],z)
 const [u,h,v]=f.pos.toArray()
 const pitch=Number(process.argv[2]||.15)
 function canWalk(p,a,b,y){
   for(const [x0,y0,z0,x1,y1,z1] of [[p.x,p.y,p.z,a,y,b],[a,y,b,p.x,p.y,p.z]]){
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.028)
    let h=y0
    for(let k=1;k<=n;k++){
     const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n
     const next=support(x,z,h,1680)
     if(next===null||Math.abs(next-h)>.30||f.clearance(x,next,z,true))return false
     h=next
    }
    if(Math.abs(y1-h)>.06)return false
   }
   return true
 }
 const queue=[{x:u,z:v,y:h,i:0,j:0}],seen=new Set([0])
 let best=1e4,closest=null,chain=[]
 for(let t=0;t<queue.length&&t<88000;t++){
  const p=queue[t]
  let found=false
  for(const [a,b,c]of dest){
   const d=Math.hypot(a-p.x,b-p.z,c-p.y)
   if(d<best){best=d;closest=p}
   if(d<.14&&canWalk(p,a,b,c)){
    chain=[[a,b,c]]
    for(let cur=p;cur;cur=cur.prev)chain.push([cur.x,cur.z,cur.y])
    found=true;break
   }
  }
  if(found)break
  for(let [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const i=p.i+dx,j=p.j+dz,code=i*2000+j
   if(seen.has(code))continue
   const a=u+i*pitch,b=v+j*pitch
   if(Math.hypot(a-u,b-v)>32)continue
   const y=support(a,b,p.y,1680)
   if(y===null||Math.abs(y-p.y)>.32)continue
   if(f.clearance(a,y,b,true)){seen.add(code);continue}
   if(!canWalk(p,a,b,y))continue
   seen.add(code)
   queue.push({x:a,z:b,y,i,j,prev:p})
  }
 }
 console.log(key,queue.length,best.toFixed(2),[closest.x,closest.z,closest.y].map(x=>x.toFixed(2)).join(','),chain.length)
 plans[key]=chain
 fs.writeFileSync(process.argv[3]||'/tmp/mako.json',JSON.stringify(plans))
}
