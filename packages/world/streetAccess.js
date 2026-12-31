// The old strips are receivers in the baked village lighting atlas. Keep
// them intact in the survey and replace them only in the 2026 draw list.
import * as T from 'three'
import {at,grid} from './atlas.js'
import {H,pavedHeight,surveySurface} from './land.js'
import {pavingLayout} from '../../assets/materials/paving-layout.js'
import {station,curbHeight} from './roads.js'
import {pavingEdges} from '../../assets/ground/settlement.js'
import {nearest} from './streetRoute.js'
import {properties,apron,lotPoint} from './duklianska2026.js'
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

function houseFrameFor([,,x,z,w,d,a]){
 const c=Math.cos(a),s=Math.sin(a)
 return {point:(u,v)=>[x+u*c+v*s,z-u*s+v*c],w,d}
}
function houseFrame(n){
 const {point,w,d}=houseFrameFor(houses.find(q=>q[0]===n))
 const f=flights[n]
 const toe=f.start+(f.count-1)*f.going+f.length/2
 return {point,toe,f,w,d}
}
// Plan sections are ordered in pairs, one point on each side. Adjacent
// segments share their entire edge even at a turn or change of width.
export function accessPlan(residential=false){
 if(residential)return currentAccess()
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
// The same sections drive paving, clearance through boundaries and planting.
// Section order follows increasing station at the pavement. Miter each bend
// so the outside and inside paving edges meet without overlapping strips.
const centre=row=>mix(...row,.5)
function ribbon(points,sign,width){
 const normals=points.slice(1).map(([x,z],i)=>{
   const [u,v]=points[i],k=sign/length(points[i],points[i+1])
   return [(z-v)*k,(u-x)*k]
 })
 return points.map(([x,z],i)=>{
   const [a,b]=normals[i-1]??normals[0],[c,d]=normals[i]??normals.at(-1)
   const f=width/2/(1+a*c+b*d)
   return [-f,f].map(k=>[x+k*(a+c),z+k*(b+d)])
 })
}
function currentAccess(){
 const runs=[],driveways=new Map()
 function add(gate,width,sections,stairs){
   const s=mid(gate),start=gate[2]>0?5.17:-3.52
   const run={s,gate,stairs,material:'paving',color:0xb4afa4,
     sections:[across(s,start,width),threshold(gate,width),...sections]}
   runs.push(run)
   return run
 }
 for(const [s,t,d,w] of drives){
   // The two narrow return yards leave less space behind the gate.
   const width=Math.min(2.72,w,s===643?2.36:2.72)
   const axis=s===543?542.5:s===564?564.6:s===665?665.7:s
   const gate=upperGate(s)
   const near=across(axis,11.1,width),far=across(axis,12.14,width)
   const run=add(gate,2.72,[near,far,across(axis,Math.min(25,d-1),width),across(t,d,Math.min(width,w))])
   driveways.set(s,{run,near,far})
 }
 // Wide driveway mouths and soil tracks are excluded from fences too.
 for(const [s,t,d,width] of [[481,480,26,3.12],[446,445,-25,2.39],[518,517,-32,3.1],
   [649,650,-38,3.2],[181,181,26,3.3]]){
   const sign=Math.sign(d)
   add([s-width/2,s+width/2,sign*6.75],width,[across(t,d,width)])
 }
 // The adjacent garage (way 51103365) opens onto the road. Keep
 // the bridge parapet uninterrupted where a former track crossed it.
 add([145.34,148.82,-5],3.34,[across(147.08,-6.48,3.34)])
 const parking=[across(mid(gates.drive28),-7.52,3.4),across(mid(gates.drive28),-8.66,3.4)]
 add(gates.drive28,3.4,[...parking,across(mid(gates.drive28),-11.6,3.4)])
 add(gates.drive29,3.4,[across(189,-9.6,3.4)])
 for(const p of properties.values()){
   if(!p.house){
     const [u,v]=p.entry,{s}=nearest(u,v)
     const end=[-1.45,1.45].map(k=>[u-k*Math.cos(p.a),v+k*Math.sin(p.a)])
     runs.push({gate:[s-1.45,s+1.45,13.74],link:true,s,stairs:p.number,
       material:'paving',color:0xb4afa4,sections:[across(s,13.68,2.9),end]})
     continue
   }
   const toe=apron(p)
   if(!toe)continue
   const n=p.number,[u,v]=grid(...toe),{s,side}=nearest(u,v),sign=Math.sign(side)
   if(p.layout?.side){
     const {sign:hand,gate,aroundCorner}=p.layout.side
     const corner=lotPoint(p,hand*(p.w/2+1.65),p.d/2+1.2)
     const setback=sign>0?6.58:-4.35
     const stops=[station(gate,setback)]
     if(aroundCorner)stops.push(corner)
     const offset=Math.max(1.45,p.layout.side.steps*.31+.57+1.12)
     stops.push(lotPoint(p,hand*(p.w/2+offset),p.layout.side.v),[u,v])
     add([gate-.76,gate+.76,setback],1.04,ribbon(stops,sign,1.04).slice(1),n)
     continue
   }
   const normal=[Math.sin(p.a),Math.cos(p.a)]
   const landing=d=>[u+normal[0]*d,v+normal[1]*d]
   const end=[-.52,.52].map(k=>[u-sign*k*normal[1],v+sign*k*normal[0]])
   const drive=p.pair&&side>12&&drives.find(([t])=>Math.abs(t-s)<6)
   if(drive){
     const {run,near,far}=driveways.get(drive[0])
     const join=s>drive[0]?[far[1],near[1]]:[near[0],far[0]]
     const path=ribbon([centre(join),station(s,11.62),[u,v]],1,1.04)
     runs.push({...run,link:true,stairs:n,sections:[join,path[1],end]})
     continue
   }
   if(n===36){
     add([494.25,497.75,9.47],3.15,[across(496,15,3.15),across(494,19,1.5),end],n)
     continue
   }
   const gate=({27:gates.garden27,28:gates.walk28,29:gates.walk29})[n]
   if(n===28){
     const walk=[across(mid(gate),-7.52,1.04),across(mid(gate),-8.66,1.04)]
     const turn=ribbon([centre(walk[1]),landing(1.7),[u,v]],sign,1.04)
     add(gate,1.04,[...walk,turn[1],end],n)
     runs.push({gate,s:mid(gate),material:'paving',color:0xb4afa4,link:true,
       sections:[[parking[1][1],parking[0][1]],[walk[1][0],walk[0][0]]]})
     continue
   }
   // Rear approaches follow the unobstructed side of the front lots.
   const start=({3:161,33:131})[n]??s
   const depth=Math.min((Math.abs(side)+(sign>0?5.17:3.52))/2,sign>0?6.25:4.35)
   const edge=gate??[start-.72,start+.72,sign*depth]
   const first=station(mid(edge),edge[2])
   const via=({3:[station(161,20)],33:[station(131,-19)],27:[station(263,-12),station(258,-24)],
     29:[station(194.7,-9)]})[n]??[]
   if(Math.abs(side)-Math.abs(edge[2])>3.3)via.push(landing(1.45))
   const turns=ribbon([first,...via,[u,v]],sign,1.04).slice(1,-1)
   add(edge,1.04,[...turns,end],n)
 }
 return runs
}
// Keep wear and contact on the same paving as the registered gates.
export const accessEdges=()=>currentAccess().flatMap(({sections})=>pavingEdges(sections))
function sidewalk(s){
 const j=Math.floor(s)
 const sample=i=>{
   const [x,z]=at(...station(i,5.17))
   return [x,H(x,z)+curbHeight(i),z]
 }
 return mix(sample(j),sample(j+1),s-j)
}
export function accessRecords(accept,residential=true){
 const groups=new Map()
 const layouts=new Map(),edges={positions:[],colors:[],quads:[]}
 function bed(a,b){
   const foot=([x,,z])=>[x,surveySurface(x,z)-.06,z]
   edges.quads.push(edges.positions.length/3)
   edges.positions.push(...a,...b,...foot(b),...foot(a))
   for(const gain of [.82,.82,.42,.42])edges.colors.push(.44*gain,.4*gain,.33*gain)
 }
 for(const {s,sections,material,color,gate,link,stairs,offset=0} of accessPlan(residential)){
   if(!accept(100,s))continue
   if(!groups.has(material))groups.set(material,{positions:[],colors:[],quads:[],parts:new Map()})
   const {positions,colors,quads,parts}=groups.get(material)
   // Keep the same bond through turns and the garden connector. Adjacent
   // paths share their course datum when the gate plans share a station.
   const anchor=gate===gates.walk28?gates.drive28:gate
   if(!layouts.has(anchor)){
     const ends=threshold(anchor,1).map(q=>{const [x,z]=at(...q);return [x,0,z]})
     layouts.set(anchor,{metric:pavingLayout(...ends)})
   }
   const rgb=new T.Color(color).toArray()
   const width=length(...sections[0]),acrossSteps=Math.ceil(width/.76)
   const positive=gate[2]>0
   const foot=!residential&&stairs===28?houses.find(q=>q[0]===stairs):null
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
         if(positive&&!previous&&!link)return sidewalk(start+t*width)
         const [x,z]=at(...mix(mix(...a,t),mix(...b,t),j/steps))
         let y=(residential?pavedHeight(x,z):H(x,z))+.036
         // Ease the last section out against the rendered road, as for
         // the network approaches. Keep the opposite raised walk intact.
         if(residential&&!link&&!positive&&k===1){
           const road=surveySurface(x,z)+.009
           y=road+(y-road)*j/steps
         }else if(!previous&&!link)y-=.016
         if(foot&&k===sections.length-1)y+=(Math.max(level,y)-y)*j/steps
         return [x,y,z]
       })
       if(residential){
         if(previous){
           bed(previous[0],row[0]);bed(row.at(-1),previous.at(-1))
         }
         if(!link&&(!previous||k===sections.length-1&&j===steps))
           for(let i=1;i<row.length;i++)bed(row[i-1],row[i])
       }
       if(previous)for(let i=1;i<row.length;i++){
         const verts=[previous[i-1],previous[i],row[i],row[i-1]]
         if(positive)verts.reverse()
         if(residential)parts.set(positions.length/3,layouts.get(anchor))
         quads.push(positions.length/3)
         for(const v of verts){positions.push(...v);colors.push(...rgb)}
       }
       previous=row
     }
   }
 }
 if(edges.quads.length)groups.set('stone',edges)
 return Array.from(groups,([key,{positions,colors,quads,parts}])=>{
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   return {key,geometry,quads,parts,bedding:key==='stone'}
 })
}

// Intersect one fence centre line (or a planting point) with the convex
// paving cells in survey metres. Offsetting the half-planes also clears
// post caps and the solid stone footings either side of an opening.
let cells
function occupied(){
 if(cells)return cells
 const paths=currentAccess().flatMap(({sections})=>sections.slice(1).map((row,i)=>
   [...sections[i],...row.slice().reverse()]))
 for(const p of properties.values()){
   if(!p.house)continue
   const box=(x,z,w,d)=>paths.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
     lotPoint(p,x+i*w/2,z+j*d/2)))
   box(0,0,p.w,p.d)
   if(p.return)box(-(p.w+p.return.width)/2,(p.d-p.return.depth)/2,p.return.width,p.return.depth)
   const toe=apron(p)
   if(!toe)continue
   const [x,z]=grid(...toe)
   const u=(x-p.x)*Math.cos(p.a)-(z-p.z)*Math.sin(p.a)
   const v=(x-p.x)*Math.sin(p.a)+(z-p.z)*Math.cos(p.a)
   if(p.layout?.side){
     const wall=p.layout.side.sign*p.w/2
     box((wall+u)/2,v,Math.abs(wall-u),1.3)
   }else box(u,(p.d/2+v)/2,1.3,v-p.d/2)
 }
 cells=paths.map(loop=>{
   const xs=loop.map(p=>p[0]),zs=loop.map(p=>p[1])
   const sign=Math.sign(loop.reduce((area,[x,z],i)=>area+x*zs[(i+1)%4]-z*xs[(i+1)%4],0))
   const edges=loop.map(([x,z],i)=>{
     const [u,v]=loop[(i+1)%4],m=sign/Math.hypot(u-x,v-z)
     return [x,z,(z-v)*m,(u-x)*m]
   })
   return {left:Math.min(...xs),right:Math.max(...xs),low:Math.min(...zs),high:Math.max(...zs),edges}
 })
 return cells
}
function cuts([x,z],[u,v],radius){
 const intervals=[]
 const left=Math.min(x,u)-radius,right=Math.max(x,u)+radius,low=Math.min(z,v)-radius,high=Math.max(z,v)+radius
 for(const c of occupied()){
   if(c.left>right||c.right<left||c.low>high||c.high<low)continue
   let a=0,b=1
   for(const [i,j,n,m] of c.edges){
     const start=(x-i)*n+(z-j)*m+radius,delta=(u-x)*n+(v-z)*m
     if(Math.abs(delta)<1e-9){if(start<0){b=-1;break}}
     else if(delta>0)a=Math.max(a,-start/delta)
     else b=Math.min(b,-start/delta)
     if(a>=b)break
   }
   if(a<b)intervals.push([a,b])
 }
 return intervals
}
export const obstructs=(point,radius)=>cuts(point,point,radius).length>0
export function clearSpans(a,b,radius=.25){
 const gaps=cuts(a,b,radius).sort((x,y)=>x[0]-y[0])
 if(!gaps.length)return null
 const spans=[]
 let t=0
 for(const [i,j] of [...gaps,[1,1]]){
   if((i-t)*length(a,b)>1.6)spans.push([mix(a,b,t),mix(a,b,i)])
   t=Math.max(t,j)
 }
 return spans
}
