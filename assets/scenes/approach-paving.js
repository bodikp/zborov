import {pavingLayout,apronTone} from '../materials/paving-layout.js'
import {sample} from '../architecture/resolve.js'
import {sub,add,dot,perp,mag,unit,mix,project,distance,segment,nearby,intersects} from '../architecture/site-plan.js'

// The same graded polygons supply the visible path, walking support and
// inspection tools. Plan points are in survey metres, heights in render space.
const {min,max,abs,hypot}=Math

export function approachPaving({batch,at,pavedHeight,surveySurface,surveyIntrusion,
  onCourt,roads,walks,paths,local,top,recordPaving,grade,pavingLift,obstructs,driveEnds}){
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
 // Ease the turn into an ordinary drive only on a straight, well
 // supported mouth. Surveyed drives, fitted gates and pavement crossings
 // keep their widths. Reserve the two new shoulders before planting.
 function flareDrive(e,cuts){
   if(!e.drive||driveEnds[e.id]||String(e.id).endsWith('/parking')||e.w<2.2)return
   const mouth=cuts.at(-1),start=cuts.at(-2)
   const across=unit(sub(mouth[1],mouth[0]))
   const lengths=mouth.map((p,i)=>mag(sub(p,start[i])))
   const room=min(...lengths)
   if(room<1.8||mouth.some((p,i)=>abs(dot(unit(sub(p,start[i])),across))>.24))return
   const lanes=nearby(e.line.at(-1),roads,e.w+1)
   const extra=min(.45,e.w*.14),run=min(1.45,room*.68)
   const lip=mouth.map((p,i)=>add(p,across,i?extra:-extra))
   if(!lanes.some(l=>l.r>=1.6&&lip.every(p=>distance(p,l.a,l.b)<l.r-.055)))return
   const from=mouth.map((p,i)=>mix(p,start[i],run/lengths[i]))
   // A capsule around the medial line reserves the entire triangular
   // addition, including the soil between its old and new edges.
   const margins=from.map((p,i)=>segment(p,mix(mouth[i],lip[i],.5),extra/2+.04,e.id))
   const {edges}=local.get(e.id)
   for(const m of margins){
     if([edges,walks].some(list=>list.some(s=>intersects(m,s)))||paths.some(s=>s.id!==e.id&&intersects(m,s)))return
     for(const t of [0,.25,.5,.75,1]){
       const p=mix(m.a,m.b,t)
       if(onCourt(p,m.r)||obstructs(p,m.r))return
     }
   }
   cuts.splice(-1,1,from,lip)
   paths.push(...margins)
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
 function sections({line,w,normal,gate}){
   return line.map((p,i)=>{
     const prev=i?unit(sub(p,line[i-1])):normal
     const next=i+1<line.length?unit(sub(line[i+1],p)):prev
     if(gate&&i===line.length-1)return [-1,1].map(s=>add(p,perp(gate.outward),s*w/2))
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
   if(e.gate||e.drive||e.sidewalk||e.line.length!==2)return
   const [start,end]=e.line,forward=unit(sub(end,start))
   for(const {entry:q,finish} of paved){
     if(!q||q.gate||q.drive||q.sidewalk)continue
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
 function pave(e){
   const {line,w,drive,id}=e
   const cuts=sections(e)
   if(!e.gate)meetWalk(cuts,e)
   // Preserve the full collision route even where a separate strip of
   // paving would run through an already continuous paved forecourt.
   if(acrossCourt(line,cuts)){
     e.forecourt=true
     return
   }
   if(!e.sidewalk&&!e.gate){
     meetRoad(cuts,e)
     flareDrive(e,cuts)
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
         const lip=!e.gate&&!e.sidewalk&&i===cuts.length-1&&k===n
         p.tone=apronTone((j/columns-.5)*w,{drive,edge,lip})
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
       // Match the linear inside edge of an existing gate strip, even
       // when the ground slopes across the opening.
       const target=e.gate?e.gate.landing[1][1]*(1-j/columns)+e.gate.landing[0][1]*j/columns
         :surveySurface(end[0],end[2])+separation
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
   // The matching gate is already built. Easing a cross slope must not
   // pull the final row away from its two fixed landing corners.
   if(e.gate){
     const [left,right]=e.gate.landing
     rows.at(-1).forEach((p,j)=>{p[1]=right[1]+(left[1]-right[1])*j/columns})
   }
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
 // A template door can point sideways relative to an inferred gate.
 // Check the actual four corners after widening and fitting to the kerb.
 // A convex span stays upright under bilinear subdivision.
 function canPave(entry,edges){
   const cuts=sections(entry)
   meetRoad(cuts,entry)
   for(let i=1;i<cuts.length;i++){
     const ring=[...cuts[i-1],cuts[i][1],cuts[i][0]]
     for(let k=0;k<4;k++){
       const a=ring[k],b=ring[(k+1)%4],c=ring[(k+2)%4]
       if(dot(perp(sub(b,a)),sub(c,b))>=-1e-5)return false
       const side=segment(a,b,.01)
       if(edges.some(e=>intersects(e,side)))return false
     }
   }
   return true
 }
 return {pave,meetWalk,acrossCourt,sections,canPave,finish(){paved.length=0}}
}
