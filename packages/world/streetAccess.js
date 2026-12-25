// The old strips are receivers in the baked village lighting atlas. Keep
// them intact in the survey and replace them only in the 2026 draw list.
import * as T from 'three'
import {at} from './atlas.js'
import {H} from './land.js'
import {station,curbHeight} from './roads.js'
import {flights,houses} from './duklianska.js'

export const accessZone=101
// Gate jamb positions on the road guide, shared with the fence builder.
export const gates={
  drive29:[187,191,-5.46],walk29:[194,195.4,-5.46],
  drive28:[228,232,-6.45],walk28:[236,238,-6.45],garden27:[261,265,-6.53]
}
// Entrance, far station, depth and finished width. Two plots use wheel tracks.
export const drives=[[507,507,30,3.24],[531,531,31,3.56],[543,543,35,2.2],[564,565,33,2.65],[576,576,36,4],[598,598,29,3.82],[609,609,31,2.72],[631,631,29,3.66],[643,643,30,3.71],[665,666,24,3.32]]
export const upperGate=s=>[s-1.55,s+1.55,7.93]
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const across=(s,d,w)=>[station(s-w/2,d),station(s+w/2,d)]
const mid=([lo,hi])=>(lo+hi)/2
function threshold([lo,hi,d],width,offset=0){
 const a=station(lo,d),b=station(hi,d)
 return [-.5,.5].map(k=>mix(a,b,.5+(offset+k*width)/length(a,b)))
}
function houseFrame(n){
 const [,,x,z,w,d,a]=houses.find(q=>q[0]===n)
 const f=flights[n],c=Math.cos(a),s=Math.sin(a)
 const toe=f.start+(f.count-1)*f.going+f.length/2
 const point=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
 return {point,toe,f,w,d}
}
// Plan sections are ordered in pairs, one point on each side. Adjacent
// segments share their entire edge even at a turn or change of width.
export function accessPlan(){
 const runs=[]
 function add(gate,sections,options={}){
   runs.push({s:mid(gate),gate,sections,material:'paving',color:0xb4afa4,...options})
 }
 function entry(gate,w){
   const s=mid(gate)
   return [across(s,-3.52,w),threshold(gate,w)]
 }
 const {drive28,walk28,drive29,walk29,garden27}=gates
 const drive=entry(drive28,3.54),walk=entry(walk28,1.26)
 // The side connection occupies one bay of both runs. No intersecting
 // strips, diagonal cuts under masonry, or separate grass sliver at a join.
 for(const depth of [7.6,8.85]){
   drive.push(across(mid(drive28),-depth,3.54))
   walk.push(across(mid(walk28),-depth,1.26))
 }
 drive.push(across(mid(drive28),-10.04,3.54))
 add(drive28,drive)
 add(drive28,[[drive[3][1],drive[2][1]],[walk[3][0],walk[2][0]]],{link:true})
 {
   const {point,toe,f}=houseFrame(28)
   const step=x=>[point(x,f.z+f.width/2),point(x,f.z-f.width/2)]
   // The lowest tread is almost flush with the rising garden.
   walk.push(step(toe+1.5),step(toe))
   add(walk28,walk,{stairs:28})
 }
 {
   const {point,toe,d,f}=houseFrame(29)
   const step=z=>[point(f.x-f.width/2,z),point(f.x+f.width/2,z)]
   const s=mid(walk29)
   add(walk29,[...entry(walk29,1),across(s,-6.32,1),step(d/2+toe+1.38),step(d/2+toe)],{stairs:29})
   add(drive29,[...entry(drive29,3.54),across(mid(drive29),-6.12,3.54)],{color:0xc7ad95})
 }
 {
   const {point,toe,w,f}=houseFrame(27)
   // The first tread here is below grade. Meet the next visible riser.
   const end=w/2+toe-f.going,s=mid(garden27)
   add(garden27,[...entry(garden27,3.54),across(s,-7.1,3.54)],{color:0xb7ad98})
   add(garden27,[across(s,-7.1,.94),[[367.62,-18.26],[368.46,-18.68]],
     [[360.73,-28.96],[361.67,-29.2]],[[360.56,-31.27],[361.5,-30.91]],
     [point(9.68,1.84),point(10.57,2.55)],[point(end,1.32),point(end+1.36,1.32)],
     [point(end,0),point(end+1.36,0)]],{color:0xc7c2af,stairs:27,link:true})
 }
 for(const [s,t,d,w] of drives){
   const gate=upperGate(s),tracks=s===543||s===564
   for(const offset of tracks?[-.78,.78]:[0]){
     const throat=tracks?.55:Math.min(w,2.84)
     add(gate,[across(s+offset,5.17,throat),threshold(gate,throat,offset),
       across(s+offset,9.3,throat),across(t+offset,d,tracks?.55:w)],
       tracks?{material:'plain',color:0xa3967f,offset}:{})
   }
 }
 return runs
}

// Match actual sidewalk vertices and their linear interpolation, including
// the lowered curb. Other sections sample the terrain at sub-metre intervals.
function sidewalk(s){
 const j=Math.floor(s)
 const sample=i=>{
   const [x,z]=at(...station(i,5.17))
   return [x,H(x,z)+curbHeight(i),z]
 }
 return mix(sample(j),sample(j+1),s-j)
}
export function accessRecords(accept){
 const groups=new Map()
 for(const {s,sections,material,color,gate,link,stairs,offset=0} of accessPlan()){
   if(!accept(100,s))continue
   if(!groups.has(material))groups.set(material,{positions:[],colors:[],quads:[]})
   const {positions,colors,quads}=groups.get(material)
   const rgb=new T.Color(color).toArray()
   const width=length(...sections[0]),acrossSteps=Math.ceil(width/.76)
   const positive=gate[2]>0
   const foot=stairs===28?houses.find(q=>q[0]===28):null
   const level=foot&&H(...at(foot[2],foot[3]))+flights[28].rise
   const fractions=Array.from({length:acrossSteps+1},(_,i)=>i/acrossSteps)
   const start=s+offset-width/2
   if(positive){
     for(let i=Math.ceil(start);i<start+width;i++){
       const u=(i-start)/width
       if(fractions.every(v=>Math.abs(u-v)>.01))fractions.push(u)
     }
     fractions.sort((a,b)=>a-b)
   }
   let previous
   for(let k=1;k<sections.length;k++){
     const a=sections[k-1],b=sections[k]
     const steps=Math.ceil(Math.max(length(a[0],b[0]),length(a[1],b[1]))/.76)
     for(let j=previous?1:0;j<=steps;j++){
       const row=fractions.map(t=>{
         if(positive&&!previous)return sidewalk(start+t*width)
         const [x,z]=at(...mix(mix(...a,t),mix(...b,t),j/steps))
         let y=H(x,z)+.036
         if(!previous&&!link)y-=.016
         if(foot&&k===sections.length-1)y+=(level-y)*j/steps
         return [x,y,z]
       })
       if(previous)for(let i=1;i<row.length;i++){
         const verts=[previous[i-1],previous[i],row[i],row[i-1]]
         if(positive)verts.reverse()
         quads.push(positions.length/3)
         for(const v of verts){positions.push(...v);colors.push(...rgb)}
       }
       previous=row
     }
   }
 }
 return Array.from(groups,([key,{positions,colors,quads}])=>{
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   return {key,geometry,quads}
 })
}
