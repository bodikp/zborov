import {sample} from '../architecture/resolve.js'
import {toolsFor} from '../architecture/batch.js'
import {gardenShrub,gardenMix,kitchenRow,entranceBeds} from '../vegetation/garden.js'
import {frame as plantFrame} from '../architecture/components.js'
import {spatial,lotPoint} from '../architecture/sites.js'
import {sub,add,dot,perp,mag,unit,mix,project,distance,segment,intersects,segmentSearch} from '../architecture/site-plan.js'
import {vergeBed} from './verge-bed.js'
import {approachPaving} from './approach-paving.js'

const {min,max,abs,hypot,cos,sin}=Math
const identity=(x,z)=>[x,z]
const none=()=>false

// One network per settlement and era. Roads, walls and walks are segments in
// plan metres. Only the adapter knows the map, survey projection and source
// of any observed apron or low vegetation. Take private paths into a walker
// only when its town supplies a walking surface callback.
export function residentialFronts({batch,roads=[],walls:outlines=[],walks=[],fences=[],lots=[],
  at=identity,grid=identity,identifyFronts=false,pavedHeight,surveySurface=pavedHeight,surveyIntrusion=()=>0,
  driveEnds={},parking={},sites,targets:gateTargets={},beds={},bedSource='survey',onCourt=none,obstructs=none,top=()=>{},recordPaving}){
 const paths=[],access=[],borders=[],walls=outlines.slice()
 const point=([x,,z])=>grid(x,z)
 const grade=.35,pavingLift=.048
 // Rectangular templates use the emitted walls. Surveyed polygon builders
 // can instead supply their actual wall segments, including return wings.
 for(const {id,at:[x,z],width,depth,yaw=0} of lots){
   const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
     lotPoint({x,z,a:yaw},width*u/2,depth*v/2))
   for(let i=0;i<4;i++)walls.push(segment(ring[i],ring[(i+1)%4],.06,id))
 }
 function crossesCourt(a,b,r){
   const n=max(1,Math.ceil(mag(sub(b,a))/.4))
   for(let i=0;i<=n;i++)if(onCourt(mix(a,b,i/n),r))return true
   return false
 }
 const local=new Map(),nearWalls=segmentSearch(walls),nearRoads=segmentSearch(roads)
 function site(id,centre,radius=105){
   const area={lanes:nearRoads(centre,radius),edges:nearWalls(centre,radius)}
   local.set(id,area)
   return area
 }
 function front(p,eligible){
   const {x,z,a,id}=p
   const radius=max(105,hypot(p.w,p.d)+26)
   const {lanes,edges}=site(id,[x,z],radius)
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
 // For lots built before paths, leave space at the toe to step off the
 // flight. Test candidate runs against nearby returns and public paving
 // without reserving a path until the actual door has been emitted.
 function fitEntrance(id,point,args){
   const origin=gridPoint(args.x,args.z)
   const edges=nearWalls(origin,7),lanes=nearRoads(origin,7)
   function gridPoint(x,z){
     const [u,,v]=point(x,0,z)
     return grid(u,v)
   }
   return threshold(id,false,point,{...args,clear(x,w,run){
     if(!args.clear(x,w,run))return false
     const end=gridPoint(x,run)
     const flight=segment(origin,end,w/2)
     return !edges.some(edge=>edge.id!==id&&intersects(flight,edge))&&
       !lanes.some(road=>distance(end,road.a,road.b)<road.r+.32)
   }})
 }
 // Survey corners describe the wall, not the foot of an external stair.
 // Evaluate each feasible run on the approach surface. Prefer the existing
 // floor datum, then the shortest stair with a comfortable rise.
 function threshold(id,publicFront,point,{x,z,width,drive,base,limit,treadEnd,clear}){
   let best
   for(let steps=0;steps<=(drive?0:14);steps++){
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
   const entry={id:h.id,toe,normal,drive:o.drive,width:o.width,publicFront,steps:o.steps,sill:o.point[1],ground:o.toe[1],door:point(o.point)}
   access.push(entry)
   return entry
 }
 // A registered plot already owns its openings, verge and planting. Never
 // fall back to a different street if the planned opening cannot be reached.
 function connectPlots(plots,entrances,{maxReach=23}={}){
   for(const {id,landing,driveLanding,edge,point:place,plan,planted=[]} of plots){
     // Reserve existing fence spans and beds, leaving both openings free.
     const span=(p,z)=>point(place(p,0,z))
     for(const [l,r] of plan.spans)borders.push(segment(span(l,plan.gateZ),span(r,plan.gateZ),.16,id))
     for(const {x,z,width,depth} of planted){
       const axis=unit(sub(span(1,0),span(0,0))),p=grid(x,z)
       borders.push(segment(add(p,axis,-width/2),add(p,axis,width/2),depth/2,id))
     }
     const entrance=entrances.get(id),origin=span(0,plan.gateZ)
     const outward=unit(sub(span(0,plan.gateZ+1),origin))
     function connect(door,corners,drive){
       const gate=corners.map(point),end=mix(...gate,.5)
       const centre=add(end,outward,dot(sub(origin,end),outward))
       const target={end,centre,outward,landing:corners,width:mag(sub(...gate)),road:edge?.way}
       if(!door||!!door.drive!==drive){
         access.push({id,gate:target,reason:door?'vehicle-only':'missing-door'})
         return
       }
       const e=opening({id},door,false)
       e.gate=target
       if(mag(sub(e.door,centre))>maxReach)e.reason='too-far'
       else if(dot(sub(end,e.toe),outward)<.25)e.reason='short-setback'
     }
     site(id,origin,maxReach+plan.width/2+6)
     connect(entrance,landing,false)
     if(driveLanding)connect(entrance?.garage,driveLanding,true)
   }
 }
 function link(entry,register=true){
   if(entry.reason)return
   const {id,toe,normal,drive,width,gate}=entry
   const {lanes,edges}=local.get(id)??site(id,toe)
   // Project from the observed driveway opening where possible. The
   // survey point guides both route searches without moving the road.
   const plannedGate=gateTargets[id]
   const marker=(drive&&driveEnds[id])||plannedGate
   const candidates=[]
   if(gate){
     const dir=sub(gate.end,toe)
     candidates.push({...gate,length:mag(dir),align:dot(normal,unit(dir)),miss:0})
   }else for(const lane of lanes){
     const centre=project(marker||toe,lane.a,lane.b),dir=sub(centre,toe),u=unit(dir)
     const length=mag(dir)-lane.r,align=dot(normal,u)
     if(length>96||drive&&lane.r<1.2)continue
     if(plannedGate&&(length<.35||length>36||mag(sub(centre,plannedGate))>lane.r+2.4))continue
     const v=marker&&mag(sub(centre,marker))>.2?unit(sub(centre,marker)):u
     const end=add(centre,v,-lane.r+.12)
     const miss=marker?mag(sub(end,marker)):0
     if(plannedGate&&miss>2.5)continue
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
   const reaches=(a,b)=>!gate||dot(unit(sub(b,a)),gate.outward)>.3
   search:for(const w of gate?[gate.width]:drive?[width+.24,width]:[entry.publicFront?1.83:1.24,.96]){
     for(const c of candidates){
       const {end,length,align}=c
       if(align<.4)continue
       const start=add(toe,normal,-.022)
       const line=[start]
       if(length>max(2,w*1.3)&&align<.93)line.push(add(toe,normal,min(1.65,length*.42)))
       if(!reaches(line.at(-1),end))continue
       line.push(length>.15?end:add(toe,normal,.28))
       const spans=line.slice(1).map((b,i)=>segment(line[i],b,w/2,id))
       if(spans.some(s=>edges.some(e=>e.id!==id&&intersects(s,e))))continue
       if(spans.some(s=>edges.some(e=>e.id===id&&intersects({...s,r:.025},e))))continue
       if(plannedGate&&spans.some(s=>{
         if(paths.some(q=>intersects(s,q)))return true
         const n=Math.ceil(mag(sub(s.a,s.b))/.55)
         for(let i=0;i<=n;i++)if(obstructs(mix(s.a,s.b,i/n),s.r))return true
         return Math.abs(pavedHeight(...s.a)-pavedHeight(...s.b))>grade*mag(sub(s.a,s.b))+.12
       }))continue
       if(plannedGate&&!canPave({...entry,line,w,centre:c.centre,roadWidth:c.lane.r*2},edges))continue
       direct={line,w,centre:c.centre,roadWidth:gate?undefined:c.lane.r*2,length:length+4*c.miss}
       if(direct.length<=candidates[0].length+4*candidates[0].miss+10)return commit(direct)
       break search
     }
   }
   if(plannedGate){
     if(direct)return commit(direct)
     entry.reason='unconfirmed-route'
     return
   }
   // A rear building may be accessible only around a corner. Form a
   // visibility graph of clear corners and nearby lanes in survey metres.
   // No path is preferable to a segment passing through another building.
   const w=gate?.width??(drive?width:.98),r=w/2+.08
   const start=add(toe,normal,-.022)
   const clear=(a,b)=>{
     if(gate&&dot(sub(b,gate.end),gate.outward)>.001)return false
     const span=segment(a,b,r)
     return !edges.some(e=>intersects(span,e))
   }
   const lead=[max(1.25,w*.78),w*.65].map(run=>add(toe,normal,run))
     .find(p=>!edges.some(e=>e.id!==id&&intersects(segment(start,p,r),e)))
   if(!lead)return direct&&commit(direct)
   const nodes=[lead]
   if(gate){
     // Keep a short straight approach through the opening. A side door
     // sometimes needs a turn around the corner of its own house.
     for(const d of [1.05,2.15]){
       const p=add(gate.end,gate.outward,-d)
       if(clear(p,p))nodes.push(p)
     }
     for(const side of [-1,1]){
       const p=add(lead,perp(normal),side*1.15)
       if(clear(p,p))nodes.push(p)
     }
   }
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
       if(v<best&&reaches(a,t.end)&&clear(a,t.end)){best=v;last=i;target=t}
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
   commit({line,w,centre:target.centre,roadWidth:gate?undefined:target.lane.r*2})
 }
 // Infer short garden boundaries only when the approach leaves room
 // for an opening, a verge and a return. Reserve *all* paths first.
 const fenceRuns=[]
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
     // Fit the planned span on this side of the actual opening. Never
     // extend into a neighbour just to mirror the opposite fence.
     const site=sites?.get(id)
     const spans=site?.level==='L1'&&site.model.boundary
     let extent=5.4
     if(spans){
       const limits=spans.flatMap(line=>line.map(p=>{
         const offset=sub(p,gate)
         return abs(dot(offset,back))<4?side*dot(offset,right)-gap:0
       }))
       extent=min(6.8,max(0,...limits))
     }
     if(room>5)for(let length=extent;length>=2;length-=.8){
       const b=position(side*(gap+length),0),c=position(side*(gap+length),min(2,room-3))
       if(!space(a,b,.2)||!space(b,c,.2))continue
       run(a,b,false);run(b,c,true)
       fenceRuns.push({id,a,b,out:back.map(v=>-v),side})
       break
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
   function reserve(id,{id:key,bed,along,at:[x,z],axis,form,width,height,depth},basis){
     const {lanes,edges}=local.get(id)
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
     planted.push({id,x,z,form,basis})
     borders.push(run)
     return true
   }
   for(const entry of access){
     const {id,line,drive,forecourt}=entry
     if(!line||line.length<2||drive||forecourt||!beds[id]||sample(id,'open-yard')<.19)continue
     entranceBeds(entry,section=>reserve(id,section,'inferred-border'))
   }
   // Street-side cover comes last so the existing garden, private
   // paths, public walks and surveyed trees always take precedence.
   for(const {id,a,b,out,side} of fenceRuns){
     const bed=vergeBed(id+'.verge.'+side,a,b,out,[])
     if(bed)reserve(id,{...bed,bed:bed.id,along:true,at:[bed.run.x,bed.run.z]},'verge')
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
       planted.push({id,x,z,form:crop?'kitchen':form,basis:bedSource})
       borders.push(bed)
       if(++count===2)break
     }
   }
 }

 const {pave,meetWalk,acrossCourt,sections,canPave,finish}=approachPaving({
   batch,at,pavedHeight,surveySurface,surveyIntrusion,onCourt,roads,walks,paths,local,top,recordPaving,grade,pavingLift,obstructs,driveEnds
 })
 // A numeric parking proposal has no door of its own. Refit its road
 // end in the finished world, keeping every existing threshold and route.
 const pads=[]
 function openParking(){
   const garages=new Set(access.filter(e=>e.drive).map(e=>e.id))
   for(const {id,publicFront,gate,line} of access){
     const proposal=parking[id]
     if(!proposal||!line||gate||publicFront||garages.has(id)||driveEnds[id])continue
     const {drive:[mouth,tip],width:w}=proposal
     const {lanes,edges}=local.get(id)
     const lane=lanes.filter(l=>l.r>=1.6).sort((a,b)=>
       distance(mouth,a.a,a.b)-distance(mouth,b.a,b.b))[0]
     if(!lane)continue
     const centre=project(mouth,lane.a,lane.b),normal=unit(sub(centre,tip))
     const end=add(centre,normal,.12-lane.r)
     if(mag(sub(end,mouth))>1||mag(sub(tip,end))<5.1||mag(sub(line.at(-1),end))>13)continue
     const laneAxis=unit(sub(lane.a,lane.b))
     if(abs(dot(laneAxis,normal))>.2)continue
     // The road may be chopped into very short segments. Check the
     // entire mouth against the carriageway, including adjoining spans.
     if([-1,-.5,0,.5,1].some(s=>{
       const p=add(end,perp(normal),s*w/2)
       return !lanes.some(l=>l.r>=1.6&&distance(p,l.a,l.b)<l.r-.02)
     }))continue
     const reservation=segment(tip,end,w/2,id)
     if([paths,borders,edges,walks].some(list=>list.some(q=>intersects(q,reservation))))continue
     if(crossesCourt(tip,end,w/2))continue
     let last,ok=true
     for(let i=0;i<=12;i++){
       const p=mix(tip,end,i/12),h=surveySurface(...at(...p))
       if(obstructs(p,w/2)||i&&abs(h-last)>.15*mag(sub(tip,end))/12)ok=false
       last=h
     }
     if(!ok)continue
     const pad={id:id+'/parking',drive:true,w,width:w,roadWidth:lane.r*2,normal,centre,line:[tip,end],
       ground:surveySurface(...at(...tip))+pavingLift}
     if(identifyFronts&&!canPave(pad,edges))continue
     pads.push(pad)
     paths.push(reservation)
   }
 }
 function assemble(publicWays){
   for(const e of access){
     link(e)
     if(!e.line)e.reason??='obstructed'
   }
   openParking()
   // Fit kerbs after reserving all paths but before cutting their aprons.
   publicWays?.()
   for(const e of [...access].sort((a,b)=>b.w-a.w)){
     if(!e.line)continue
     // Assembly order differs from the order of the buildings. Select
     // the owner again when writing triangles into the shared batch.
     if(e.gate||identifyFronts)batch.part(e.id+(e.drive?'.drive':'.path'))
     pave(e)
   }
   for(const pad of pads){
     if(identifyFronts)batch.part(pad.id)
     pave(pad)
   }
   finish()
   for(const e of access)if(!e.gate){
     if(identifyFronts)batch.part(e.id+'.garden')
     garden(e)
   }
   occupied=undefined
 }
 function shadeGround(shade){
   for(const {a,b,r} of borders)shade(a,b,.86+1.42*r,r<.25?.55:.88)
   for(const {a,b,r} of paths)shade(a,b,.72+r,.38)
 }
 return {front,threshold,fitEntrance,opening,connectPlots,assemble,shadeGround,plant,yardCover,frontGardens,blocked,
   access,paths,pads,borders,beds3D,planted,local}
}
