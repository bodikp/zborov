import assert from 'node:assert/strict'
import {sources,lightAt} from '../lightzones.js'
import {path,worldPt} from '../passage.js'
import {readFileSync} from 'node:fs'
const branches=JSON.parse(readFileSync('checks/branches.json'))
const {abs,max,hypot,ceil,sin,cos,PI}=Math
let total=0,peak=[0,0,0,0],separations=0
// A separating axis remains after both boxes expand by their respective
// falloff distances. Thus a single lamp and shadow can be pooled safely.
for(const [i,{r,reach,key}] of sources.entries()){
 for(const {r:s,reach:dist,key:k} of sources.slice(0,i)){
   const separated=[r[3],s[3]].some(a=>[a,a+PI/2].some(t=>{
     const half=b=>.5*(b[4]*abs(cos(t-b[3]))+b[5]*abs(sin(t-b[3])))
     return abs((r[0]-s[0])*cos(t)-(r[1]-s[1])*sin(t))>half(r)+half(s)+reach+dist
   }))
   assert.ok(separated,key+' / '+k)
   separations++
 }
}
function sweep(a,b){
 const count=ceil(hypot(...a.map((v,i)=>b[i]-v))/.01)
 let previous
 for(let i=0;i<=count;i++){
   const [x,z,y]=a.map((v,k)=>v+(b[k]-v)*i/(count||1))
   const l=lightAt({x,y,z})
   const now=[l.gain,l.fill,l.ambient,l.exposure]
   if(previous){
    if(l.source&&previous.source)assert.equal(l.source.key,previous.source.key)
    for(let j=0;j<4;j++)peak[j]=max(peak[j],abs(now[j]-previous.v[j]))
   }
   previous={source:l.source,v:now};total++
 }
}
for(const route of [path,...Object.values(branches)])for(let i=1;i<route.length;i++){
 const eye=([x,z,y])=>[x,z,y+1.62]
 sweep(eye(route[i-1]),eye(route[i]))
}
for(const {r,key}of sources){
 const [x,z,h,,w,d,y]=r
 const p={x,z,y:h+1.62}
 assert.equal(lightAt(p).source.key,key)
 assert.equal(lightAt(p).gain,1)
 for(const l of [lightAt(p,1955),lightAt(p,2026),lightAt(p,1680,true)])assert.ok(!l.source&&!l.fill&&l.exposure===1.06)
 for(let t of [-.45,0,.45]){
   sweep(worldPt(r,-w/2-4,t*d,1.62),worldPt(r,w/2+4,t*d,1.62))
   sweep(worldPt(r,t*w,-d/2-4,1.62),worldPt(r,t*w,d/2+4,1.62))
   sweep(worldPt(r,t*w,t*d,-3),worldPt(r,t*w,t*d,y+3))
 }
}
for(let [x,y,z]of [[5.17,7.42,-15.89],[4.81,7.42,-15.27],[-1.36,7.42,-10.1],[9.2,9.45,10],[-16,8,.65]]){
 const l=lightAt({x,y,z})
 assert.ok(l.fill>.25&&l.exposure>1.36)
}
console.log('Lighting samples, disjoint pairs, peak per cm (gain, fill, ambient, exposure)',total,separations,peak)
assert.ok(peak.every((x,i)=>x<[.011,.022,.005,.004][i]))

