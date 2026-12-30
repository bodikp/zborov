// Survey-frame geometry for the 2026 village. The original four streets
// retain their review order. A frontage never implies parcel ownership.
import {settlementCover} from '../../assets/ground/settlement.js'
import {groundSupport} from './ground-support.js'
import source from '../../places/sk/localities/zborov/geo/source.json' with {type:'json'}
import driveEnds from '../../places/sk/localities/zborov/geo/drives25.json' with {type:'json'}
import crossings from '../../places/sk/localities/zborov/geo/crossings25.json' with {type:'json'}
import courts from '../../places/sk/localities/zborov/geo/forecourts25.json' with {type:'json'}
import runs from '../../places/sk/localities/zborov/geo/pavements25.json' with {type:'json'}
import alignments from '../../places/sk/localities/zborov/geo/roads.json' with {type:'json'}
import beds from '../../places/sk/localities/zborov/geo/yard25.json' with {type:'json'}
import water from '../../places/sk/localities/zborov/geo/water.json' with {type:'json'}
import {at,grid} from './atlas.js'
import {station} from './roads.js'
import {obstructs} from './streetAccess.js'
import {H,pavedHeight,surveySurface,surveyIntrusion,noise} from './land.js'
import {pavingLayout} from '../../assets/materials/paving-layout.js'
import {sample} from '../../assets/architecture/resolve.js'
import {toolsFor} from '../../assets/architecture/batch.js'
import {gardenShrub,gardenMix,kitchenRow,entranceBeds} from '../../assets/vegetation/garden.js'
import {frame as plantFrame} from '../../assets/architecture/components.js'
import {data} from './geo/district.js'
import {spatial} from '../../assets/architecture/sites.js'

export const centreStreets=['Námestie Čsl. Arm.','SNP','Šarišská','Osloboditeľov']
const {min,max,abs,hypot,cos,sin}=Math
const sub=([x,z],[a,b])=>[x-a,z-b]
const add=([x,z],[u,v],s=1)=>[x+s*u,z+s*v]
const dot=([x,z],[u,v])=>x*u+z*v
const perp=([x,z])=>[-z,x]
const mag=v=>hypot(...v)
const unit=v=>v.map(x=>x/(mag(v)||1))
const mix=(a,b,t)=>add(a,sub(b,a),t)
const point=([x,,z])=>grid(x,z)
const project=(p,a,b)=>{
 const d=sub(b,a)
 return add(a,d,max(0,min(1,dot(sub(p,a),d)/(dot(d,d)||1))))
}
const distance=(p,a,b)=>mag(sub(p,project(p,a,b)))
function clearance(a,b,c,d){
 const side=(u,v,p)=>dot(perp(sub(v,u)),sub(p,u))
 if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return 0
 return min(distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b))
}
function segment(a,b,r=0,id){
 return {a,b,r,id,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,w:abs(a[0]-b[0])/2+r,d:abs(a[1]-b[1])/2+r}
}
function intersects(p,q){
 return abs(p.x-q.x)<=p.w+q.w&&abs(p.z-q.z)<=p.d+q.d&&clearance(p.a,p.b,q.a,q.b)<p.r+q.r
}
// The terrain map and the placement checks share metre rows. Intervals
// include their west edge and exclude the east edge.
const hardGround=new Map(courts.map(([z,...edges])=>[z,edges]))
export function onCourt([x,z],r=0){
 for(let j=Math.floor(z-r);j<=Math.floor(z+r);j++){
   const edges=hardGround.get(j)
   if(!edges)continue
   for(let i=0;i<edges.length;i+=2){
     if(edges[i]>x+r)break
     if(edges[i+1]>x-r)return true
   }
 }
 return false
}
function crossesCourt(a,b,r){
 const n=max(1,Math.ceil(mag(sub(b,a))/.4))
 for(let i=0;i<=n;i++)if(onCourt(mix(a,b,i/n),r))return true
 return false
}
// The existing plan stores canopy and ground cover in green and blue.
// Add only red, preserving the other channels and the underlying terrain.
export function paintCourts(g){
 g.save()
 g.globalCompositeOperation='lighter'
 g.fillStyle='#ff0000'
 for(const [z,edges] of hardGround){
   for(let i=0;i<edges.length;i+=2)g.fillRect(edges[i],z,edges[i+1]-edges[i],1)
 }
 g.restore()
}
export function propertyNetwork(layout,batch,fences,recordPaving){
 function includes(id){
   const [,street,number,tag]=source.lots[id]??[]
   return centreStreets.includes(street)||!!number||['house','detached','bungalow'].includes(tag)
 }
 const roads=[],walls=[],paths=[],access=[],borders=[]
 for(const [index,[width,pts,widths]] of layout.r.entries())for(let i=1;i<pts.length;i++){
   const half=(widths?.[i-1]??width)/2
   if(half>=.85)roads.push(segment(pts[i-1],pts[i],half,index))
 }
 for(const id of Object.keys(data)){
   const ring=data[id][0]
   for(let i=0;i<ring.length;i++)walls.push(segment(ring[i],ring[(i+1)%ring.length],.06,id))
 }
 for(let i=1;i<water.length;i++)walls.push(segment(water[i-1],water[i],3.1,'river'))
 // Keep the built sidewalk (including its outer kerb) free along its entire run.
 const walks=[]
 const footways=[]
 for(let i=7;i<678;i++)walks.push(segment(station(i,4.35),station(i+1,4.35),.96))
 const nearby=(p,list,r)=>list.filter(q=>abs(p[0]-q.x)<r+q.w&&abs(p[1]-q.z)<r+q.d)
 const local=new Map()
 function front(p,eligible){
   const {x,z,a,id}=p
   const radius=max(105,hypot(p.w,p.d)+26)
   const lanes=nearby([x,z],roads,radius),edges=nearby([x,z],walls,radius)
   local.set(id,{lanes,edges})
   // Evaluate the actual wall midpoint, including setbacks and re-entrant wings.
   // Prefer the outward face with a clear route to a substantial nearby road.
   let best=Infinity,result,spare
   for(const q of eligible){
     const m=[x+q.mx*cos(a)+q.mz*sin(a),z-q.mx*sin(a)+q.mz*cos(a)]
     const n=[sin(a+q.t),cos(a+q.t)]
     // Reserve a landing even if an intervening building hides the road.
     const landing=segment(add(m,n,.4),add(m,n,3),.72)
     if(edges.some(e=>e.id!==id&&intersects(landing,e)))continue
     spare??=q
     for(const road of lanes){
       const target=project(m,road.a,road.b),dir=sub(target,m)
       const alignment=dot(n,unit(dir))
       if(alignment<.12)continue
       const cost=mag(dir)-road.r+10*(1-alignment)-min(14,q.l)*.35+(road.r<1.6?6:0)-q.score*2
       if(cost>=best)continue
       const approach=segment(add(m,n,.8),target,.56)
       if(edges.some(edge=>intersects(approach,edge)))continue
       best=cost;result=q
     }
   }
   return result??spare??eligible[0]
 }
 const grade=.35,pavingLift=.048
 // Survey corners describe the wall, not the foot of an external stair.
 // Evaluate each feasible run on the approach surface. Prefer the existing
 // floor datum, then the shortest stair with a comfortable rise.
 function threshold(id,publicFront,point,{x,z,width,drive,base,limit,treadEnd,clear}){
   let best
   for(let steps=0;steps<=(drive?0:9);steps++){
     const run=z+treadEnd(steps)
     if(steps&&!clear(x,width+.45,run))continue
     const [u,y,v]=point(x,0,run)
     // The paving may rise above the sample when a bank slopes toward
     // the doorway. Include the same grade envelope over the first metre.
     let ground=pavedHeight(u,v)+pavingLift-y
     for(let i=1;i<=4;i++){
       const [a,,b]=point(x,0,run+i*.25)
       ground=max(ground,pavedHeight(a,b)+pavingLift-y-grade*hypot(a-u,b-v))
     }
     // A continuous forecourt is painted on the actual terrain mesh.
     // Test the full route, since a path can leave a paved patch and
     // still need its own raised strip. Never register a trial route.
     const toe=grid(u,v)
     if(onCourt(toe)){
       const [a,,b]=point(x,0,run+1)
       const normal=unit(sub(grid(a,b),toe))
       const trial={id,publicFront,toe,normal,width,drive}
       link(trial,false)
       if(trial.line&&acrossCourt(trial.line,sections(trial)))ground=surveySurface(u,v)-y
     }
     const low=ground+.085*steps,high=min(ground+.175*steps,limit-2.12)
     if(steps&&high<low)continue
     const sill=steps?max(low,min(high,base)):ground
     if(limit-sill<1.55)continue
     const cost=abs(sill-base)+steps*.008
     if(!best||cost<best.cost)best={cost,sill,ground,steps}
     if(cost<.008*(steps+1))break
   }
   if(!best)return
   // Retain the surveyed stair run and horizontal route. Fit the selected
   // landing to the terrain triangles visible beneath a direct road path.
   const run=z+treadEnd(best.steps)
   const [u,y,v]=point(x,0,run)
   let level=surveySurface(u,v)+pavingLift-y
   if(level>=best.ground-1e-6)return best
   const toe=grid(u,v),[a,,b]=point(x,0,run+1)
   const trial={id,publicFront,toe,normal:unit(sub(grid(a,b),toe)),width,drive}
   link(trial,false)
   if(!trial.line)return best
   const cuts=sections(trial)
   meetWalk(cuts,trial)
   if(trial.sidewalk||acrossCourt(trial.line,cuts))return best
   for(let i=1;i<=4;i++){
     const [x1,,z1]=point(x,0,run+i*.25)
     level=max(level,surveySurface(x1,z1)+pavingLift-y-grade*hypot(x1-u,z1-v))
   }
   // Keep the interior floor where a normal riser can absorb the difference.
   const ground=min(best.ground,level)
   return {...best,ground,sill:min(best.sill,ground+.175*best.steps)}
 }
 function opening(h,o,publicFront){
   const toe=point(o.toe),normal=unit(sub(point(o.out),toe))
   access.push({id:h.id,toe,normal,drive:o.drive,width:o.width,publicFront,steps:o.steps,sill:o.point[1],ground:o.toe[1],door:point(o.point)})
 }
 function link(entry,register=true){
   const {id,toe,normal,drive,width}=entry,{lanes,edges}=local.get(id)
   // Project from the observed driveway opening where possible. The
   // survey point guides both route searches without moving the road.
   const marker=drive&&driveEnds[id]
   const candidates=[]
   for(const lane of lanes){
     const centre=project(marker||toe,lane.a,lane.b),dir=sub(centre,toe),u=unit(dir)
     const length=mag(dir)-lane.r,align=dot(normal,u)
     if(length>96||drive&&lane.r<1.2)continue
     const v=marker?unit(sub(centre,marker)):u
     const end=add(centre,v,-lane.r+.12)
     const miss=marker?mag(sub(end,marker)):0
     candidates.push({lane,centre,end,align,length,miss,cost:miss*4+length+(1-align)*6+(lane.r<1.6?3:0)})
   }
   candidates.sort((a,b)=>a.cost-b.cost)
   // A long straight route can cut across several gardens when the
   // adjacent street is behind a corner. Keep it as an upper bound.
   let direct
   const commit=({line,w,centre,roadWidth})=>{
     Object.assign(entry,{line,w,centre,roadWidth})
     if(register)for(let i=1;i<line.length;i++)paths.push(segment(line[i-1],line[i],w/2,id))
   }
   search:for(const w of drive?[width+.24,width]:[entry.publicFront?1.83:1.24,.96]){
     for(const c of candidates){
       const {end,length,align}=c
       if(align<.4)continue
       const start=add(toe,normal,-.022)
       const line=[start]
       if(length>max(2,w*1.3)&&align<.93)line.push(add(toe,normal,min(1.65,length*.42)))
       line.push(length>.15?end:add(toe,normal,.28))
       const spans=line.slice(1).map((b,i)=>segment(line[i],b,w/2,id))
       if(spans.some(s=>edges.some(e=>e.id!==id&&intersects(s,e))))continue
       if(spans.some(s=>edges.some(e=>e.id===id&&intersects({...s,r:.025},e))))continue
       direct={line,w,centre:c.centre,roadWidth:c.lane.r*2,length:length+4*c.miss}
       if(direct.length<=candidates[0].length+4*candidates[0].miss+10)return commit(direct)
       break search
     }
   }
   // A rear building may be accessible only around a corner. Form a
   // visibility graph of clear corners and nearby lanes in survey metres.
   // No path is preferable to a segment passing through another building.
   const w=drive?width:.98,r=w/2+.08
   const start=add(toe,normal,-.022)
   const clear=(a,b)=>{
     const span=segment(a,b,r)
     return !edges.some(e=>intersects(span,e))
   }
   const lead=[max(1.25,w*.78),w*.65].map(run=>add(toe,normal,run))
     .find(p=>!edges.some(e=>e.id!==id&&intersects(segment(start,p,r),e)))
   if(!lead)return direct&&commit(direct)
   const nodes=[lead]
   const targets=candidates.filter(c=>c.length>1).slice(0,40)
   if(!targets.length)return direct&&commit(direct)
   const radius=min(75,targets[0].length+19)
   for(const {a,b} of edges){
     if(mag(sub(a,start))>radius)continue
     const v=unit(sub(a,b))
     for(const s of [-1,1]){
       const p=add(add(a,v,r*1.55),perp(v),s*r*1.55)
       if(clear(p,p))nodes.push(p)
     }
   }
   const dist=nodes.map(()=>Infinity),prev=[],seen=new Set()
   dist[0]=0
   let best=direct?direct.length-mag(sub(lead,start))-2:Infinity,last,target
   while(true){
     let i=-1,d=best
     for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&dist[j]<d){i=j;d=dist[j]}
     if(i===-1)break
     seen.add(i)
     const a=nodes[i],incoming=i?unit(sub(a,nodes[prev[i]])):normal
     const cost=b=>{
       const delta=sub(b,a),l=mag(delta),cosine=dot(unit(delta),incoming)
       return cosine<(direct ? .15 : -.55)||l<r?Infinity:d+l+1.8*(1-cosine)
     }
     for(const t of targets){
       const v=cost(t.end)+4*t.miss
       if(v<best&&clear(a,t.end)){best=v;last=i;target=t}
     }
     for(let j=1;j<nodes.length;j++){
       if(seen.has(j))continue
       const v=cost(nodes[j])
       if(v<min(best,dist[j])&&clear(a,nodes[j])){dist[j]=v;prev[j]=i}
     }
   }
   if(!target)return direct&&commit(direct)
   const line=[target.end]
   for(let i=last;i!=null;i=prev[i])line.unshift(nodes[i])
   line.unshift(start)
   commit({line,w,centre:target.centre,roadWidth:target.lane.r*2})
 }
 // Keep the complete walking route to the lane. Stop the visible
 // apron inside the raised pavement, before it emerges beyond the kerb.
 function meetWalk(cuts,e){
   const i=cuts.length-1,a=e.line[i-1],end=e.line[i]
   const toward=sub(end,a)
   let best=1
   const candidates=nearby(end,walks,3)
   // Some stairs already finish on the pavement, past its centreline.
   // Suppress the redundant last panel only when both sides are supported.
   if(cuts[i-1].every(p=>candidates.some(q=>distance(p,q.a,q.b)<q.r-.04))){
     cuts.pop()
     e.sidewalk=true
     return
   }
   for(const walk of candidates){
     const n=perp(unit(sub(walk.b,walk.a))),rate=dot(toward,n)
     if(abs(rate)<.001)continue
     const t=dot(sub(walk.a,a),n)/rate
     if(t<=0||t>=best||distance(mix(a,end,t),walk.a,walk.b)>.05)continue
     best=t
   }
   if(best<1){
     cuts[i]=cuts[i].map((p,j)=>mix(cuts[i-1][j],p,best))
     e.sidewalk=true
   }
 }
 // A walkable centreline can still leave the outer corner of an angled
 // driveway on grass. Fit the entire last section to the same round-ended
 // segments used by roadField, allowing a small overlap for filtering.
 function meetRoad(cuts,e){
   const end=e.line.at(-1),mouth=cuts.at(-1)
   const lanes=nearby(end,roads,e.w+1)
   const covered=p=>lanes.some(l=>distance(p,l.a,l.b)<=l.r-.08)
   const fits=pair=>{
     const n=Math.ceil(e.w/.05)
     for(let i=0;i<=n;i++)if(!covered(mix(...pair,i/n)))return false
     return true
   }
   const span=mag(sub(end,e.line.at(-2)))
   const supported=fits(mouth)
   if(supported&&span<e.w+1)return
   // Trim or extend each side parallel to travel. At a dead end the drive may
   // be wider than the lane. Taper only its last few metres in that case.
   const forward=unit(sub(end,e.line.at(-2)))
   const target=mouth.map(p=>{
     if(covered(p)&&span>e.w+1){
       // At a shallow angle one edge can already be across the
       // centreline. Follow it back to the property side of the lane.
       for(let i=1;i<=min(e.w*1.5,span-1)*20;i++){
         if(!covered(add(p,forward,-i*.05)))return add(p,forward,-(i-1)*.05)
       }
       return p
     }
     for(let i=0;i<=e.w*20;i++){
       const q=add(p,forward,i*.05)
       if(covered(q))return q
     }
     return p
   })
   if(supported&&target.every((p,i)=>mag(sub(p,mouth[i]))<.07))return
   const aligned=fits(target)
   if(!aligned&&supported)return
   const radius=e.roadWidth/2-.10
   const fitted=aligned?target:mouth.map(p=>
     add(e.centre,unit(sub(p,e.centre)),min(radius,mag(sub(p,e.centre)))))
   const lead=max(e.w,...fitted.map((p,j)=>dot(sub(mouth[j],p),forward)+.6))
   if(span>lead+.4)cuts.splice(-1,0,mouth.map((p,j)=>mix(p,cuts.at(-2)[j],lead/span)))
   cuts[cuts.length-1]=fitted
 }
 // Earlier (wider) surfaces own the common area at path junctions.
 // Subtract each convex span in plan, interpolating heights on the
 // original triangles so new edges preserve the sampled terrain slope.
 const paved=[]
 const bounds=pts=>{
   const x=pts.map(p=>p[0]),z=pts.map(p=>p[2])
   return [min(...x),min(...z),max(...x),max(...z)]
 }
 const overlaps=([x,z,u,v],[a,b,c,d])=>x<c&&z<d&&u>a&&v>b
 function subtract(poly,mask){
   const pieces=[]
   for(const side of mask.sides){
     const inside=[],outside=[]
     for(let i=0;i<poly.length;i++){
       const a=poly[i],b=poly[(i+1)%poly.length],u=side(a),v=side(b)
       if(u>=0)inside.push(a)
       if(u<=0)outside.push(a)
       if(u*v<0){
         const p=a.map((x,j)=>x+(b[j]-x)*u/(u-v))
         p.tone=a.tone+(b.tone-a.tone)*u/(u-v)
         inside.push(p);outside.push(p)
       }
     }
     if(outside.length>=3)pieces.push(outside)
     if(inside.length<3)break
     poly=inside
   }
   return pieces
 }
 function sections({line,w,normal}){
   return line.map((p,i)=>{
     const prev=i?unit(sub(p,line[i-1])):normal
     const next=i+1<line.length?unit(sub(line[i+1],p)):prev
     const tangent=i?unit(add(prev,next)):prev
     return [-1,1].map(s=>add(p,perp(tangent),s*w/2/max(.75,dot(tangent,prev))))
   })
 }
 function acrossCourt(line,cuts){
   return cuts.length>1&&cuts.slice(1).every((section,i)=>{
     const count=max(1,Math.ceil(mag(sub(line[i+1],line[i]))/.35))
     for(let j=0;j<=count;j++){
       const t=j/count
       if(![.15,.5,.85].every(u=>onCourt(mix(mix(...cuts[i],u),mix(...section,u),t))))return false
     }
     return true
   })
 }
 // Join two converging paths with a short splayed corner. A sliver of
 // lawn only a handspan wide would be trampled at a shared gate. Keep
 // the reservation out of the road and clip against the first walk as
 // usual, so there is only one walking surface through the junction.
 function sharedGate(e,cuts){
   if(e.drive||e.sidewalk||e.line.length!==2)return
   const [start,end]=e.line,forward=unit(sub(end,start))
   for(const {entry:q,finish} of paved){
     if(!q||q.drive||q.sidewalk)continue
     const a=q.line.at(-2),b=q.line.at(-1),along=unit(sub(b,a))
     if(mag(sub(b,end))>(q.w+e.w)*.5-.1||dot(forward,along)<.81)continue
     const right=perp(along),side=Math.sign(dot(sub(start,a),right))
     const gap=p=>side*dot(sub(p,a),right)-q.w/2
     const j=gap(cuts[0][0])<gap(cuts[0][1])?0:1
     for(let i=1;i<cuts.length;i++){
       const first=cuts[i-1],last=cuts[i]
       const u=gap(first[j]),v=gap(last[j])
       if(u<.48||v>-.04)continue
       const section=g=>first.map((p,k)=>mix(p,last[k],(u-g)/(u-v)))
       const from=section(.38),to=section(.32)
       const corner=add(to[j],right,-side*.36)
       const p=project(corner,a,b)
       if(min(mag(sub(p,a)),mag(sub(p,b)))<1||mag(sub(p,corner))>q.w/2||
          min(mag(sub(start,corner)),mag(sub(end,corner)))<1||
          local.get(e.id).edges.some(s=>distance(corner,s.a,s.b)<s.r+.5))continue
       to[j]=corner
       cuts.splice(i,0,from,to)
       paths.push(segment(from[j],corner,.08,e.id))
       if(recordPaving)e.sharedGate=q.id
       return finish
     }
   }
 }
 // Only walkable tops, after clipping and grading. Exclude vertical
 // bedding, painted markings and unrelated uses of the same materials.
 const {top,height:walkingHeight}=groundSupport()
 function pave(e){
   const {line,w,drive,id}=e
   const cuts=sections(e)
   meetWalk(cuts,e)
   // Preserve the full collision route even where a separate strip of
   // paving would run through an already continuous paved forecourt.
   if(acrossCourt(line,cuts)){
     e.forecourt=true
     return
   }
   if(!e.sidewalk){
     meetRoad(cuts,e)
     if(recordPaving)e.apron=cuts.at(-1)
   }
   if(recordPaving)e.paving=cuts
   // A threshold directly on the sidewalk has no intervening course.
   if(cuts.length<2)return
   const gate=sharedGate(e,cuts)
   const regions=cuts.slice(1).map(([right,left],i)=>{
     const ring=[...cuts[i],left,right].map(([u,v])=>at(u,v))
     const sides=ring.map(([x,z],j)=>{
       const [a,b]=ring[(j+1)%4]
       return ([u,,v])=>(b-z)*(u-x)-(a-x)*(v-z)
     })
     return {sides,box:bounds(ring.map(([x,z])=>[x,0,z]))}
   })
   const nearbyPaving=paved.filter(q=>regions.some(r=>overlaps(r.box,q.box)))
   // Two front doors can meet at a single street opening. Carry the
   // first pavement's courses all the way across that fork. Proximity
   // alone (especially across a narrow road) does not imply a join.
   const throat=regions.at(-1),end=cuts.at(-1).map(p=>at(...p))
   const shared=nearbyPaving.find(q=>q.finish&&overlaps(q.box,throat.box)&&
     q.entry.drive===drive&&q.sides.every(f=>end.some(([x,z])=>f([x,0,z])>=0))&&
     throat.sides.every(f=>q.end.some(([x,z])=>f([x,0,z])>=0)))
   const finish=gate??shared?.finish??{
     material:drive?'court':sample(id,'pavers')<.48?'crossing':'paving',
     tint:drive?0xa29a8e:[0xaaa598,0x9f9a91,0xb8afa3,0xa7a49e][Math.floor(4*sample(id,'stone'))],
     metric:pavingLayout(...cuts[0].map(p=>{const [x,z]=at(...p);return [x,0,z]}))
   }
   const {material,tint,metric}=finish
   Object.assign(throat,{finish,entry:e,end})
   paved.push(...regions)
   // Sample across a drive as well as along it. Wide quads bridging the
   // diagonal of a survey cell can otherwise disappear under a ridge.
   const step=.30
   const columns=Math.ceil(w/step)
   const rows=[]
   for(let i=1;i<cuts.length;i++){
     const n=Math.ceil(max(...cuts[i].map((p,j)=>mag(sub(p,cuts[i-1][j]))))/step)
     for(let k=rows.length?1:0;k<=n;k++){
       const [left,right]=cuts[i].map((v,j)=>mix(cuts[i-1][j],v,k/n))
       const row=Array.from({length:columns+1},(_,j)=>{
         const [x,z]=at(...mix(left,right,j/columns))
         const ground=e.sidewalk?pavedHeight(x,z):surveySurface(x,z)
         const p=[x,ground+(e.sidewalk&&i===cuts.length-1&&k===n?.038:pavingLift),z]
         // Worn outer courses darken near soil and road grit. Do not
         // draw a dark stripe through the middle of a shared entrance.
         const edge=(j===0||j===columns)&&!gate
         const lip=!e.sidewalk&&i===cuts.length-1&&k===n
         p.tone=(edge?.73:.96)*(lip?.61:1)
         return p
       })
       rows.push(row)
     }
   }
   // The road is painted on the triangulated survey surface. The sampled
   // height used for a threshold can be higher. Run that extra clearance
   // out before the asphalt, retaining a small separation for depth precision.
   if(!e.sidewalk){
     const separation=.009
     for(let j=0;j<=columns;j++){
       // Keep the landing across the actual stair or garage opening.
       // Its datum may include a bank sampled beyond this first row.
       const start=rows[0][j]
       const beyond=max(0,abs(j/columns-.5)*w-e.width/2)
       start[1]=max(start[1],e.ground-grade*beyond)
       let length=0
       const stations=rows.map((row,i)=>{
         if(i)length+=hypot(row[j][0]-rows[i-1][j][0],row[j][2]-rows[i-1][j][2])
         return length
       })
       const end=rows.at(-1)[j]
       const target=surveySurface(end[0],end[2])+separation
       for(let i=1;i<rows.length;i++){
         const p=rows[i][j],road=surveySurface(p[0],p[2])+separation
         const remaining=length-stations[i]
         const t=length?min(1,remaining/min(length,3)):1
         p[1]=max(road,min(road+(p[1]-road)*t,target+grade*remaining))
       }
     }
   }
   // A terrain crease can cross a strip between two sampled rows.
   // Raise only intersecting triangles before enforcing the grade.
   function clear(p,q,r){
     const lift=surveyIntrusion(p,q,r)
     if(lift>0)for(const v of [p,q,r])v[1]+=lift+.004
   }
   for(let i=1;i<rows.length;i++)for(let j=0;j<columns;j++){
     const a=rows[i-1][j],b=rows[i-1][j+1],c=rows[i][j+1],d=rows[i][j]
     clear(a,b,c);clear(a,c,d)
   }
   // Ease local grade breaks across the survey mesh without pushing any
   // vertex below the ground. Work in both directions along the path.
   function ease(a,b){
     const drop=grade*hypot(a[0]-b[0],a[2]-b[2])
     a[1]=max(a[1],b[1]-drop)
     b[1]=max(b[1],a[1]-drop)
   }
   function level(a,b,c){
     const x=b[0]-a[0],z=b[2]-a[2],u=c[0]-a[0],v=c[2]-a[2]
     const h=b[1]-a[1],k=c[1]-a[1],det=abs(x*v-z*u)
     const dx=h*v-k*z,dz=k*x-h*u
     if(dx*dx+dz*dz<=.56*.56*det*det)return
     const factor=.56*det/hypot(dx,dz),peak=max(a[1],b[1],c[1])
     for(const p of [a,b,c])p[1]=peak+(p[1]-peak)*factor
   }
   for(let pass=0;pass<4;pass++){
     for(let i=0;i<rows.length;i++)for(let j=0;j<=columns;j++){
       if(j)ease(rows[i][j-1],rows[i][j])
       if(i)ease(rows[i-1][j],rows[i][j])
       if(i&&j){
         const a=rows[i-1][j-1],b=rows[i-1][j],c=rows[i][j],d=rows[i][j-1]
         // The cut at a bend can be oblique. Bound the slope in the
         // direction of steepest descent, even between the sampled axes.
         if(pass%2){level(b,c,d);level(b,d,a)}
         else {level(a,b,c);level(a,c,d)}
       }
     }
     rows.reverse()
   }
   if(rows.length<2)return
   // Preserve the same joints and mean tint through every cut and bend.
   function course(...points){
     top(...points)
     batch.quad(material,tint,...points,points.map(p=>p.tone),null,points.map(metric))
   }
   // The terrain mesh can sit well below an eased path on a bank.
   // Close the exposed perimeter, using the same points as the top
   // and sinking the bedding into the rendered ground at each end.
   function bed(a,b){
     if(hypot(a[0]-b[0],a[2]-b[2])<1e-5)return
     const foot=([x,,z])=>[x,surveySurface(x,z)-.08,z]
     const c=foot(b),d=foot(a)
     batch.quad(material,tint,a,b,c,d,[.76,.76,.42,.42])
     recordPaving?.('edge/'+id,a,b,c,d)
   }
   for(let i=1;i<rows.length;i++)for(let j=0;j<columns;j++){
     const a=rows[i-1][j],b=rows[i-1][j+1],c=rows[i][j+1],d=rows[i][j]
     const box=nearbyPaving.length&&bounds([a,b,c,d])
     const masks=box&&nearbyPaving.filter(q=>overlaps(box,q.box))
     if(!masks?.length){
       course(a,b,c,d)
       recordPaving?.(id,a,b,c,d)
       if(i===1)bed(a,b)
       if(j===columns-1)bed(b,c)
       if(i===rows.length-1)bed(c,d)
       if(!j)bed(d,a)
       continue
     }
     let pieces=[[a,b,c],[a,c,d]]
     for(const mask of masks)pieces=pieces.flatMap(poly=>subtract(poly,mask))
     // A cut can expose only a fraction of a side or leave a new
     // edge at the junction. Ignore the internal triangulation.
     const outline=masks.flatMap(mask=>mask.sides)
     const side=(a,b)=>([x,,z])=>(x-a[0])*(b[2]-a[2])-(z-a[2])*(b[0]-a[0])
     if(i===1)outline.push(side(a,b))
     if(j===columns-1)outline.push(side(b,c))
     if(i===rows.length-1)outline.push(side(c,d))
     if(!j)outline.push(side(d,a))
     for(const [p,...rest] of pieces)for(let k=1;k<rest.length;k++){
       const q=rest[k-1],r=rest[k]
       if((q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])<1e-6)continue
       course(p,q,r,r)
       recordPaving?.(id,p,q,r,r)
       for(const [a,b] of [[p,q],[q,r],[r,p]])
         if(outline.some(f=>abs(f(a))<1e-8&&abs(f(b))<1e-8))bed(a,b)
     }
   }
 }
 // Infer short garden boundaries only when the approach leaves room
 // for an opening, a verge and a return. Reserve *all* paths first.
 function garden({id,line,centre,w,drive,publicFront}){
   if(drive||publicFront||!line)return
   const {lanes,edges}=local.get(id)
   const end=line.at(-1),back=unit(sub(end,centre)),along=unit(sub(line.at(-2),end))
   const room=mag(sub(line.at(-2),end)),alignment=dot(back,along)
   if(room<3.7||alignment<.66)return
   const gate=add(end,along,2.05/alignment),right=perp(back)
   const position=(x,z)=>add(add(gate,right,x),back,z)
   const space=(a,b,r)=>{
     if(crossesCourt(a,b,r))return false
     const s=segment(a,b,r,id)
     if([lanes,edges,paths,borders,walks].some(list=>list.some(q=>intersects(q,s))))return false
     for(let i=0;i<=1;i+=.25)if(obstructs(mix(a,b,i),r))return false
     return true
   }
   const wood=sample(id,'slats')<.32,height=.96+.32*sample(id,'screen')
   const colour=wood?0x754734:sample(id,'rail')<.6?0x3b4840:0x50413b
   function frame(a,b){
     const u=unit(sub(b,a))
     return (l,h,v)=>{
       const [x,z]=at(...add(add(a,u,l),perp(u),v))
       return [x,pavedHeight(x,z)+h,z]
     }
   }
   function run(a,b,corner){
     const length=mag(sub(b,a)),n=Math.ceil(length/2.34)
     const point=frame(a,b),{box}=toolsFor(batch,point)
     for(let i=corner?1:0;i<=n;i++){
       const u=i*length/n
       box('ashlar',0xb09d85,u,height/2,0,.22,height+.14,.22)
       box('plain',0xd2c9b7,u,height+.09,0,.29,.065,.29)
     }
     box('ashlar',0x8d8074,length/2,.045,0,length,.26,.17)
     for(const h of [.26,height-.12])box('plain',colour,length/2,h,0,length,.044,.044)
     const count=Math.ceil(length/.16)
     for(let i=0;i<count;i++)box('plain',colour,(i+.5)*length/count,(height+.18)/2,.033,wood?.108:.029,height-.18,.032)
     const [x,y,z]=point(0,0,0),[X,Y,Z]=point(length,0,0)
     fences.push({propertyBoundary:true,x:(x+X)/2,z:(z+Z)/2,y:min(y,Y)-.1,y2:max(y,Y)+height+.12,
       w:hypot(X-x,Z-z),d:.18,a:Math.atan2(z-Z,X-x)})
     borders.push(segment(a,b,.15,id))
   }
   for(const side of [-1,1]){
     const gap=(w/2+.33)/alignment
     const a=position(side*gap,0)
     if(room>5)for(let length=5.4;length>=2;length-=.8){
       const b=position(side*(gap+length),0),c=position(side*(gap+length),min(2,room-3))
       if(!space(a,b,.2)||!space(b,c,.2))continue
       run(a,b,false);run(b,c,true);break
     }
     const x=side*(gap+2)+dot(along,right)
     const b=position(x-.86,1),c=position(x+.86,1)
     if(space(b,c,.62)){
       const [x,z]=mix(b,c,.5)
       const {form,...options}=gardenMix(id+side,1.72,.94)
       plant(frame([x,z],c),id+side,form,{...options,compact:true})
       planted.push({id,x,z,form,basis:'gate'})
       borders.push(segment(b,c,.62,id))
     }
   }
 }
 // The archived canopy is a thinned sample. Recover observed crowns near
 // buildings where the original sample leaves a gap. A canopy centre is
 // only a candidate trunk position. Keep it fixed or reject it entirely.
 function recover(candidates,groves,clear){
   const bins=new Map(),cell=x=>Math.floor(x/12),key=(i,j)=>i*4096+j
   const visit=(x,z,r,cb)=>{
     for(let i=cell(x-r);i<=cell(x+r);i++)
       for(let j=cell(z-r);j<=cell(z+r);j++)if(cb(key(i,j)))return true
     return false
   }
   function insert(x,z,r,value){
     visit(x,z,r,k=>{
       if(!bins.has(k))bins.set(k,[])
       bins.get(k).push(value)
     })
   }
   for(const [x,z,h] of groves)insert(x,z,0,{x,z,h})
   for(const s of walls)if(s.id!=='river')insert(s.x,s.z,max(s.w,s.d),s)
   const added=[]
   // A dominant crown takes precedence over adjacent detections of the
   // same tree. Restrict this pass to gardens, leaving forest density alone.
   for(const root of [...candidates].sort((a,b)=>b[2]-a[2])){
     const [x,z,h]=root,p=[x,z]
     let near=false
     const occupied=visit(x,z,18,k=>{
       for(const q of bins.get(k)??[]){
         if(q.h){
           if(hypot(x-q.x,z-q.z)<max(2.6,.29*(h+q.h)))return true
         }else if(!near&&abs(q.x-x)<18+q.w&&abs(q.z-z)<18+q.d&&distance(p,q.a,q.b)<18)near=true
       }
     })
     if(occupied||!near||!clear(x,z,h)||blocked(p,1)||obstructs(p,1))continue
     if(nearby(p,walks,2).some(q=>distance(p,q.a,q.b)<q.r+.8))continue
     added.push(root)
     insert(x,z,0,{x,z,h})
   }
   return added
 }
 // Segments store half extents. Index full sizes once the boundaries
 // and beds are complete, before testing thousands of tree positions.
 let occupied
 function blocked(p,r){
   occupied??=spatial([...paths,...borders,...walks].map(s=>({...s,w:2*s.w,d:2*s.d})))
   return onCourt(p,r)||occupied.hit({x:p[0],z:p[1],w:2*r,d:2*r},(_,s)=>distance(p,s.a,s.b)<s.r+r)
 }
 // Texture and colour suggest low vegetation, not a botanical identity.
 // Fit runs in the observed direction and reject unresolved conflicts.
 const planted=[],beds3D=[]
 function plant(point,id,form,options,target=batch){
   const [x,y,z]=point(0,0,0)
   beds3D.push({x,y,z,point,id,form,options})
   return gardenShrub(plantFrame(target,point),id,form,options)
 }
 // Give existing surveyed planting, trees and paths first choice. Evidence
 // of low cover at a property supports a garden, not its exact layout.
 function frontGardens(target,groves,clear){
   const trunks=spatial(groves.map(([x,z])=>({x,z,w:1.4,d:1.4})))
   for(const entry of access){
     const {id,line,drive,forecourt}=entry
     if(!line||line.length<2||drive||forecourt||!beds[id]||sample(id,'open-yard')<.19)continue
     const {lanes,edges}=local.get(id)
     entranceBeds(entry,({id:key,bed,along,at:[x,z],axis,form,width,height,depth})=>{
       const p=[x,z],a=add(p,axis,-width/2),b=add(p,axis,width/2)
       // Stop foundation plants at the real wall return. A short front
       // beside a public green cannot justify a border across the lawn.
       if(!along&&!edges.some(s=>s.id===id&&distance(b,s.a,s.b)<2.25))return false
       const r=depth/2+.08,run=segment(a,b,r,id)
       if(crossesCourt(a,b,r)||!clear({x,z,a:Math.atan2(-axis[1],axis[0]),w:width,d:depth}))return false
       // The two aligned sections of one bed have square ends, not a
       // capsule at their shared end. All other reservations stay clear.
       run.bed=bed
       if([lanes,edges,paths,borders,walks].some(list=>list.some(q=>q.bed!==bed&&intersects(run,q))))return false
       if(trunks.hit({x,z,w:run.w*2,d:run.d*2},(_,t)=>distance([t.x,t.z],a,b)<r+1))return false
       for(let t=0;t<=1;t+=.25)if(obstructs(mix(a,b,t),r))return false
       // Follow the soil at the roots without querying the terrain again
       // for each leaf tip. Reject banks too steep for a planted border.
       const end=sign=>surveySurface(...at(...add(p,axis,sign*width/2)))
       const left=end(-1),right=end(1),[u,v]=at(x,z),base=surveySurface(u,v)
       if(abs(right-left)>.19*width||abs(base-(left+right)/2)>.08)return false
       const point=(l,h,d)=>{
         const [X,Z]=at(...add(add(p,axis,l),perp(axis),d))
         return [X,base-.035+h+l*(right-left)/width,Z]
       }
       plant(point,key,form,{width,depth,height,compact:true},target)
       planted.push({id,x,z,form,basis:'inferred-border'})
       borders.push(run)
       return true
     })
   }
   // Tree recovery already used the index. Include the new planting in
   // subsequent clearances and in the ground cover's no-grass areas.
   occupied=undefined
 }
 function yardCover(clear){
   for(const [id,rows] of Object.entries(beds)){
     const site=local.get(id)
     if(!site)continue
     let count=0
     for(const [x,z,dx,dz,n] of rows){
       const centre=[x,z],u=unit([dx,dz]),v=perp(u)
       const half=(n-1)*.36
       const bed=segment(add(centre,u,-half),add(centre,u,half),.66,id)
       if(crossesCourt(bed.a,bed.b,bed.r))continue
       if([site.edges,site.lanes,paths,borders,walks].some(list=>list.some(q=>intersects(bed,q))))continue
       if(!clear({x,z,a:Math.atan2(-dz,dx),w:half*2+1.2,d:1.2}))continue
       if([bed.a,centre,bed.b].some(p=>obstructs(p,.75)))continue
       const point=(l,h,b)=>{
         const [X,Z]=at(...add(add(centre,u,l),v,b))
         return [X,pavedHeight(X,Z)+h-.025,Z]
       }
       const seed=id+'/'+x+'/'+z
       const width=half*2+.94
       const crop=count===1&&n>=2&&sample(seed,'crop')<.32&&
         !site.lanes.some(q=>distance(centre,q.a,q.b)<8+q.r)&&
         [-1,1].every(s=>[-1,1].every(t=>abs(point(s*width/2,0,t*.43)[1]-point(0,0,0)[1])<.06))
       const {form,...options}=gardenMix(seed,width,.96)
       if(crop)kitchenRow(plantFrame(batch,point),seed,width)
       // The low-cover detector excludes mapped crowns. A texture response
       // alone is insufficient evidence for an eye-height privacy screen.
       else plant(point,seed,form,{...options,height:min(options.height,1+.34*sample(seed,'low')),compact:true})
       planted.push({id,x,z,form:crop?'kitchen':form,basis:'yard25'})
       borders.push(bed)
       if(++count===2)break
     }
   }
 }
 // Follow the same variable-width lane as the road surface. Use a
 // shared cross-section at every bend and drop both ends to road level.
 function pavements(painter){
   const drives=paths.filter(p=>p.r>1)
   const landings=access.filter(e=>!e.drive&&e.line)
   for(const {way,origin,side,start,end,width} of runs){
     const index=alignments.findIndex(([,pts,,id])=>id===way&&mag(sub(pts[0],origin))<.01)
     const [w,pts,widths]=layout.r[index]
     const dirs=pts.slice(1).map((p,i)=>unit(sub(p,pts[i])))
     const stations=pts.map((p,i)=>{
       const a=dirs[i-1]??dirs[i],b=dirs[i]??a
       const normal=perp(unit(add(a,b)))
       const radius=((widths?.[i-1]??widths?.[i]??w)+(widths?.[i]??widths?.[i-1]??w))/4
       const offset=r=>add(p,normal,side*(radius+r)/max(.85,dot(normal,perp(a))))
       return [offset(.03),offset(.18),offset(width)]
     })
     let s=0,chain=[]
     function finish(){
       const length=chain.length?chain.at(-1).s-chain[0].s:0
       if(length<6){chain=[];return}
       const run=[]
       for(const [i,row] of chain.entries()){
         const {centre,cut}=row
         let ramp=min(1,(row.s-chain[0].s)/1.6,(chain.at(-1).s-row.s)/1.6)
         for(const d of drives)ramp=min(ramp,max(0,distance(centre,d.a,d.b)-d.r-.12))
         // Blend the public paving down to the doorstep when the
         // stair ends on it. Restore kerb height beyond the landing.
         for(const e of landings){
           if(abs(e.toe[0]-centre[0])>width+2||abs(e.toe[1]-centre[1])>width+2)continue
           const gap=distance(e.toe,cut[0],cut[2])-e.width/2
           if(gap<1)ramp=min(ramp,.22+.78*max(0,gap))
         }
         const atHeight=([u,v],h)=>{
           const [x,z]=at(u,v)
           return [x,pavedHeight(x,z)+h,z]
         }
         const h=.03+.087*ramp
         row.points=[atHeight(cut[0],-.06),atHeight(cut[0],h),atHeight(cut[1],h),
           atHeight(cut[2],h-.017*ramp),atHeight(cut[2],-.06)]
         if(!i)continue
         const prev=chain[i-1],span=segment(prev.centre,centre,width/2,index)
         walks.push(span);run.push(span)
         for(let j=0;j<4;j++){
           const a=prev.points,b=row.points
           const face=[a[j],b[j],b[j+1],a[j+1]]
           if(side>0)face.reverse()
           if(j===1||j===2){top(...face);recordPaving?.('walk/'+way,...face)}
           painter.quad(['plain','stone','paving','plain'][j],[0x978e7f,0xbfb5a4,0xb1a795,0x736757][j],...face)
         }
       }
       footways.push({way,length,run})
       chain=[]
     }
     for(let i=1;i<pts.length;i++){
       const len=mag(sub(pts[i],pts[i-1])),count=Math.ceil(len/.55)
       const lanes=nearby(pts[i],roads,len+8).filter(q=>q.id!==index)
       const obstacles=nearby(pts[i],walls,len+8).concat(lanes)
       for(let j=i===1?0:1;j<=count;j++){
         const t=j/count,station=s+len*t
         if(station<start||station>end)continue
         const cut=stations[i].map((p,k)=>mix(stations[i-1][k],p,t))
         const centre=mix(cut[0],cut[2],.5)
         const span=segment(chain.at(-1)?.centre??centre,centre,width/2)
         if(obstacles.some(q=>intersects(q,span))){finish();continue}
         if(chain.length){
           const prev=chain.at(-1).cut
           if(cut.some((p,k)=>dot(dirs[i-1],sub(p,prev[k]))<.001)){finish();continue}
         }
         chain.push({centre,cut,s:station})
       }
       s+=len
     }
     finish()
   }
 }
 // Keep the survey axis and pitch. A mapped lane may be narrower or
 // offset from the photographed road. Trim to the named carriageway
 // across the full stripe length so paint cannot run onto a verge.
 function stripes(painter){
   for(const [street,first,last,width,observed,condition] of crossings){
     const along=unit(sub(last,first)),across=perp(along),n=Math.ceil(width/.32)
     const lanes=nearby(mix(first,last,.5),roads,14).filter(q=>alignments[q.id][5]===street)
     const length=mag(sub(last,first))
     const inside=t=>{
       for(let j=0;j<=n;j++){
         const p=add(add(first,along,t),across,width*(j/n-.5))
         if(!lanes.some(q=>distance(p,q.a,q.b)<=q.r-.18))return false
       }
       return true
     }
     let lo=0,hi=length
     while(lo<hi&&!inside(lo))lo+=.05
     while(hi>lo&&!inside(hi))hi-=.05
     if(hi-lo<2)continue
     const a=add(first,along,lo),b=add(first,along,hi)
     const count=min(observed,Math.round(observed*(hi-lo)/length))
     const vertex=(t,j)=>{
       const [x,z]=at(...add(mix(a,b,t),across,width*(j/n-.5)))
       return [x,pavedHeight(x,z)+.034,z]
     }
     const color=condition==='faded'?0xaaa99f:0xe0ded2
     for(let i=0;i<count;i++)for(let j=0;j<n;j++){
       const start=2*i/(2*count-1),end=(2*i+1)/(2*count-1)
       const face=[vertex(start,j),vertex(start,j+1),vertex(end,j+1),vertex(end,j)]
       painter.quad('plain',color,...face,.94)
       recordPaving?.('crossing/'+street+'/'+first,...face)
     }
   }
 }
 function assemble(painter){
   for(const e of access)link(e)
   pavements(painter)
   stripes(painter)
   for(const e of [...access].sort((a,b)=>b.w-a.w))if(e.line)pave(e)
   paved.length=0
   for(const e of access)garden(e)
 }
 // The aerial rows are low-vegetation observations, not permission to put
 // a hedge on every row. Keep the surface inference separate from shrub fits.
 function groundCover(collides,groves=[],channel=[],{lawns,lots=[]}={},homes=[]){
   const elevations=new Map()
   function elevation(x,z){
     const key=x+','+z
     if(!elevations.has(key)){
       if(elevations.size>=4096)elevations.clear()
       elevations.set(key,H(x,z))
     }
     return elevations.get(key)
   }
   return settlementCover({
     grid,noise,roads,lawns,height:(x,z)=>surveySurface(x,z,elevation),
     // An uncovered house with no resolved flower bed is still in a yard.
     // Use the same oriented envelopes as the other settlement ground layers.
     lots:[...lots,...homes.filter(p=>local.has(p.id)).map(({x,z,w,d,a})=>
       ({at:[x,z],width:w,depth:d,yaw:a}))],
     beds:[...beds3D.map(b=>grid(b.x,b.z)),...Object.values(beds).flat()],
     trees:groves.map(([x,z,h])=>({x,z,h})),
     // The river ribbon extends 7.5 metres either side of the survey line.
     water:channel.slice(1).map((b,i)=>({a:channel[i],b,r:7.8})),
     blocked:box=>collides(box)||blocked([box.x,box.z],.19)||obstructs([box.x,box.z],.19)
   })
 }
 return {walkingHeight,plant,beds3D,includes,front,threshold,opening,recover,assemble,yardCover,frontGardens,planted,access,blocked,borders,paths,footways,groundCover}
}

// Inspection cameras are derived from the same access geometry as the walk.
export const centreLots=centreStreets.flatMap(street=>Object.entries(source.lots)
 .filter(([,row])=>row[1]===street)
 .map(([id,[ring,,num,tag]])=>({id,street,ring,num,tag}))
 .sort((a,b)=>String(a.num).localeCompare(String(b.num),'sk',{numeric:true})))

const otherLots=Object.entries(source.lots)
 .filter(([,row])=>!centreStreets.includes(row[1])&&row[1]!=='Duklianska'&&row[2])
 .map(([id,[ring,street,num,tag]])=>({id,street:street||'Zborov',ring,num,tag}))
 .sort((a,b)=>a.street.localeCompare(b.street,'sk')||String(a.num).localeCompare(String(b.num),'sk',{numeric:true}))
export const villageLots=[...centreLots,...otherLots]

export function centrePose(estate,id,above=false){
 const {ring,tag}=villageLots.find(q=>q.id===id)
 const mid=ring.reduce((a,p)=>add(a,p,1/ring.length),[0,0])
 const entries=estate.network.access.filter(q=>q.id===id&&q.line)
 const e=entries.find(q=>!q.drive)??entries[0]
 let from=e?.centre,focus=e?.door??mid
 if(!from){
   let best=Infinity
   for(const [width,path] of estate.layout.r)if(width>=3)for(let i=1;i<path.length;i++){
     const p=project(mid,path[i-1],path[i]),d=mag(sub(p,mid))
     if(d<best&&d>8){from=p;best=d}
   }
 }
 // The nearest mapped lane can be a narrow footpath flush against a wall.
 // Prefer a clear view down the approach and avoid placing the eye in a crown.
 const heading=e?.normal
 const obstacles=estate.accepted.filter(b=>b.id!==id&&mag(sub([b.x,b.z],focus))<42)
 const trees=estate.groves.filter(([x,z])=>mag(sub([x,z],focus))<30)
 const fences=estate.fences.map(f=>[grid(f.x,f.z),f]).filter(([p])=>mag(sub(p,focus))<32)
 const road=from
 let best=Infinity
 if(e)for(const angle of [.24,-.24,0,.5,-.5,.86,-.86,1.16,-1.16]){
   const dir=add(heading.map(q=>q*cos(angle)),perp(heading),sin(angle))
   for(const d of [13,16,10,8,6,4]){
     const p=add(focus,dir,d)
     let cost=abs(d-13)+abs(angle-.12)*4+min(4,mag(sub(p,road))*.14)
     if(cost>=best)continue
     if(obstacles.some(b=>b.ring?.some((a,i)=>clearance(focus,p,a,b.ring[(i+1)%b.ring.length])<.48)))continue
     if(fences.some(([q,f])=>distance(q,add(p,dir,-.5),p)<.52+f.w/2))continue
     if(trees.some(([x,z,h])=>distance([x,z],focus,p)<min(h*.31,2.6)))cost+=12
     if(cost<best){best=cost;from=p}
   }
 }
 const radius=max(...ring.map(q=>mag(sub(q,mid))))
 if(above){
   from=add(mid,unit(sub(from,mid)),radius*1.6+6)
   focus=mid
 }
 const [x,z]=at(...from),[u,v]=at(...focus)
 return {eye:[x,pavedHeight(x,z)+(above?radius+8:1.62),z],target:[u,H(u,v)+(above?1:tag==="church"?10:tag==="chapel"?4:2.55),v],fov:above?55:68}
}
