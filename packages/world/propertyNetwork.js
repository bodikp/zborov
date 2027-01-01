// Survey-frame geometry for the 2026 village. The original four streets
// retain their review order. A frontage never implies parcel ownership.
import {settlementCover} from '../../assets/ground/settlement.js'
import {groundSupport} from './ground-support.js'
import source from '../../places/sk/localities/zborov/geo/source.json' with {type:'json'}
import {propertyGenerator} from '../../assets/architecture/property-generator.js'
import plans from '../../places/sk/localities/zborov/worlds/2026/properties.json' with {type:'json'}
import parking from '../../places/sk/localities/zborov/worlds/2026/access.json' with {type:'json'}
import driveEnds from '../../places/sk/localities/zborov/geo/drives25.json' with {type:'json'}
import crossings from '../../places/sk/localities/zborov/geo/crossings25.json' with {type:'json'}
import courts from '../../places/sk/localities/zborov/geo/forecourts25.json' with {type:'json'}
import runs from '../../places/sk/localities/zborov/geo/pavements25.json' with {type:'json'}
import alignments from '../../places/sk/localities/zborov/geo/roads.json' with {type:'json'}
import beds from '../../places/sk/localities/zborov/geo/yard25.json' with {type:'json'}
import water from '../../places/sk/localities/zborov/geo/water.json' with {type:'json'}
import {at,grid} from './atlas.js'
import {station} from './roads.js'
import {accessEdges,obstructs} from './streetAccess.js'
import {H,pavedHeight,surveySurface,surveyIntrusion,noise} from './land.js'
import {data} from './geo/district.js'
import {residentialFronts} from '../../assets/scenes/town.js'
import {sub,add,dot,perp,mag,unit,mix,project,distance,clearance,segment,intersects,nearby} from '../../assets/architecture/site-plan.js'

export const centreStreets=['Námestie Čsl. Arm.','SNP','Šarišská','Osloboditeľov']
const {min,max,abs,hypot,cos,sin}=Math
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
// Preserve the canopy and ground cover channels when painting hard surfaces.
export function paintCourts(g){
 g.save()
 g.globalCompositeOperation='lighter'
 g.fillStyle='#ff0000'
 for(const [z,edges] of hardGround){
   for(let i=0;i<edges.length;i+=2)g.fillRect(edges[i],z,edges[i+1]-edges[i],1)
 }
 g.restore()
}
// Four existing landmark models replace survey buildings. A site omitted
// from the polygon builder for any other reason is a coverage failure.
const landmarks=new Set(['50952056','50952090','51103422','51103425'])
export function villageProperties(){
 const survey=Object.entries(source.lots).map(([id,[,street,number]])=>({
   id,street,number,ring:data[id][0],
   level:landmarks.has(id)?'L3':street==='Duklianska'||centreStreets.includes(street)?'L2':'L1'
 }))
 const assembly=propertyGenerator(plans,survey,{opening:parking})
 for(const id of landmarks)assembly.built(id,'landmark')
 return assembly
}

export function propertyNetwork(layout,batch,fences,recordPaving,assembly){
 const {sites}=assembly
 const parking={}
 for(const [id,site] of sites)if(site.opening)parking[id]=site.opening
 function includes(id){
   const {source:{street,number},model:{tag}}=sites.get(id)
   return centreStreets.includes(street)||!!number||['house','detached','bungalow'].includes(tag)
 }
 const roads=[],walls=[]
 for(const [index,[width,pts,widths]] of layout.r.entries())for(let i=1;i<pts.length;i++){
   const half=(widths?.[i-1]??width)/2
   if(half>=.85)roads.push(segment(pts[i-1],pts[i],half,index))
 }
 for(const [id,{source:{ring}}] of sites){
   for(let i=0;i<ring.length;i++)walls.push(segment(ring[i],ring[(i+1)%ring.length],.06,id))
 }
 for(let i=1;i<water.length;i++)walls.push(segment(water[i-1],water[i],3.1,'river'))
 // Keep the built sidewalk (including its outer kerb) free along its entire run.
 const walks=[]
 const footways=[]
 for(let i=7;i<678;i++)walks.push(segment(station(i,4.35),station(i+1,4.35),.96))
 const {top,height:walkingHeight}=groundSupport()

 const fronts=residentialFronts({batch,sites,roads,walls,walks,fences,at,grid,pavedHeight,
   surveySurface,surveyIntrusion,driveEnds,parking,beds,bedSource:'yard25',onCourt,obstructs,top,recordPaving})
 const {access,paths,borders,blocked,beds3D,local}=fronts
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
   fronts.assemble(()=>{pavements(painter);stripes(painter)})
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
     grid,noise,roads:[...roads,...accessEdges()],lawns,height:(x,z)=>surveySurface(x,z,elevation),
     // An uncovered house with no resolved flower bed is still in a yard.
     // Use the same oriented envelopes as the other settlement ground layers.
     lots:[...lots,...homes.filter(p=>local.has(p.id)||sites.get(p.id)?.model.parent||sites.get(p.id)?.model.gate).map(({x,z,w,d,a})=>
       ({at:[x,z],width:w,depth:d,yaw:a}))],
     beds:[...beds3D.map(b=>grid(b.x,b.z)),...Object.values(beds).flat()],
     trees:groves.map(([x,z,h])=>({x,z,h})),
     // The river ribbon extends 7.5 metres either side of the survey line.
     water:channel.slice(1).map((b,i)=>({a:channel[i],b,r:7.8})),
     blocked:box=>collides(box)||blocked([box.x,box.z],.19)||obstructs([box.x,box.z],.19)
   })
 }
 return {...fronts,sites,walkingHeight,includes,recover,assemble,footways,groundCover}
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
