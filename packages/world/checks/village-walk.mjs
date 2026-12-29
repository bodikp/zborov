import {landmarkIds} from '../heritage.js'
import {bankStones} from '../../../assets/ground/alluvium.js'
import {roomPoint,places} from '../insideVillage.js'
import {station,curbHeight} from '../roads.js'
import {lotPoint,overlaps,roadSegments,spatial} from '../../../assets/architecture/sites.js'
import {passage} from '../villageWalk.js'
import {scene,hill} from '../setup.mjs'
import {castle} from '../fortress.js'
import {settlement,estates,historicCover} from '../valley.js'
import {buildWorld} from '../collision.js'
import {player,support} from '../walker.js'
import {bridges,villageStep} from '../ford.js'
import {at,grid} from '../atlas.js'
import channel from '../../../places/sk/localities/zborov/geo/channel.json' with {type:'json'}
import {H,surveySurface,surveyIntrusion,surveyGround,shoreline,channelRadius} from '../land.js'
import {visit,destinations} from '../villageStops.js'
import * as T from 'three'
castle({});scene.updateMatrixWorld(true)
const town=settlement(scene,{},{clear(){},paint(){}}),world=buildWorld(hill),body=player(world)
let failures=0,steps=0,full=0
function fail(...msg){failures++;console.error(...msg)}
for(let n of [1955,2026]){
 town.select(n);world.setup(n)
 const {accepted,reduced,roads}=estates[n]
 console.log(n,accepted.length,reduced,roads.length)
 if(n===1955){
   const {architecture,layout,yards,crops,groves}=estates[n]
   for(const p of accepted)if(crops(p.x,p.z))fail(n,'cultivation inside building',p.id)
   for(const [x,z] of groves)if(crops(x,z))fail(n,'cultivation at trunk',x,z)
   const cover=historicCover(estates[n])
   for(const {ring,tone} of layout.fields){
     let cultivated=false
     for(let i=0;i<=80;i++){
       const t=i/80
       const mid=k=>((ring[0][k]+ring[3][k])*(1-t)+(ring[1][k]+ring[2][k])*t)/2
       const crop=crops(mid(0),mid(1))
       if(crop?.tone!==tone||crop.coverage<=.5)continue
       const plant=cover(...at(mid(0),mid(1)))
       if(plant?.stand>=0&&plant.stand<=1){cultivated=true;break}
     }
     if(!cultivated)fail(n,'lost field strip',ring)
   }
   let laneSamples=0
   const access=yards.access.filter(a=>!a.unresolved).map(a=>[a.width,a.points])
   for(const [,points] of [...layout.r,...layout.footways,...access]){
     for(let j=1;j<points.length;j++){
       const [x,z]=points[j-1],dx=points[j][0]-x,dz=points[j][1]-z
       const count=Math.max(1,Math.ceil(2*Math.hypot(dx,dz)))
       for(let i=0;i<=count;i++){
         laneSamples++
         if(crops(x+i*dx/count,z+i*dz/count))fail(n,'cultivated lane',points[j-1],points[j])
       }
     }
   }
   console.log(n,'cultivated strips',layout.fields.length,'lane samples',laneSamples)
   const candidates=new Set(layout.b.map(([id])=>id))
   const placed=new Set(accepted.map(p=>p.id))
   const modeled=new Set(architecture.filter(h=>h.year===n&&h.template).map(h=>h.id))
   if(candidates.size!==layout.b.length||placed.size!==accepted.length||modeled.size!==architecture.length)
     fail(n,'duplicate or incomplete building record')
   for(const id of placed)if(!candidates.has(id)||!modeled.has(id))fail(n,'missing placement or template',id)
   for(const id of [...modeled,...Object.keys(layout.fits)])if(!placed.has(id))fail(n,'unplaced fit',id)
   console.log(n,'regional templates',Object.fromEntries(
     [...Map.groupBy(architecture,h=>h.template)].map(([id,rows])=>[id,rows.length])))
   for(const [template,options] of Object.entries(layout.finishes??{})){
     const choices=Object.values(options).flat()
     const linked=architecture.filter(h=>h.template===template)
     for(const h of linked){
       if(layout.fits[h.id]&&choices.some(o=>o&&Object.values(h.origin).includes(o.source)))
         fail(n,'regional finish overwrote placement',h.id)
     }
     const fields=new Set(choices.flatMap(o=>Object.keys(o?.values??{})).map(k=>k==='roof'?'material':k))
     const signature=h=>[...fields].map(key=>h.parts[key]??'-').join('/')
     console.log(n,template,[...fields].join('/'),Object.fromEntries(
       [...Map.groupBy(linked,signature)].map(([id,rows])=>[id,rows.length])))
   }
   const footways=roadSegments(layout.footways)
   for(const p of accepted)if(footways.some(w=>overlaps(p,w)))fail(n,'footway crosses property',p.id)
   // Test the full painted width, including the soft edges outside the
   // collision strip. An open centreline can still hide a blocked entrance.
   const margins=footways.map(s=>({...s,d:s.d/.85}))
   for(const bed of yards.beds.filter(b=>b.id.startsWith('estate/')))
     if(margins.some(w=>overlaps(bed,w)))fail(n,'shrub over footway',bed.id)
   const edges=yards.beds.filter(b=>b.id.startsWith('boundary/'))
   const protectedWays=[...margins,...roads.map(q=>({...q,d:q.d/.85}))]
   for(const line of layout.planting.boundaries)
     if(!edges.some(b=>b.id.startsWith('boundary/'+line.id+'/')))fail(n,'lost planted boundary',line.id)
   for(const b of edges)if(protectedWays.some(q=>overlaps(b,q)))fail(n,'boundary on lane',b.id)
   for(const [x,z] of layout.planting.trees){
     const root={x,z,w:2,d:2,a:0}
     if(edges.some(q=>overlaps(q,root)))fail(n,'boundary displaced tree',x,z)
   }
   console.log(n,'planted boundaries',layout.planting.boundaries.length,'groups',edges.length)
   const receivers=new Set(town.regionalMeshes)
   if(receivers.size!==town.regionalMeshes.length)fail(n,'duplicate lighting receiver')
   for(const group of ['Šerédy manor','St Sophia','St Margaret','Crossings','Regional']){
     if(!town.regionalMeshes.some(m=>m.name.startsWith(group+' · ')&&!m.material.userData.windowPane))
       fail(n,'missing opaque lighting receivers',group)
   }
   const panes=town.regionalMeshes.filter(m=>m.material.userData.windowPane)
   if(!panes.some(m=>m.name==='Šerédy manor · glazing'))fail(n,'manor absent from window reflections')
   // Road contact alone does not detect walking on the river bed.
   // Match the full water strip used by the visitor and the lot exclusions.
   const water=roadSegments([[2*channelRadius/.85,channel]])
   const spans=layout.crossings.map(([x,z,u,v,w])=>roadSegments([[w,[[x,z],[u,v]]]])[0])
   const sameSpan=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<.01&&Math.abs(a.w-b.w)<.01&&Math.abs(Math.sin(a.a-b.a))<.001
   const overWater=[...roads,...footways].filter(s=>water.some(w=>overlaps(s,w)))
   for(const s of overWater)if(!spans.some(b=>sameSpan(s,b)))fail(n,'unbridged water',s)
   for(const b of spans)if(!overWater.some(s=>sameSpan(s,b)))fail(n,'unconnected bridge',b)
   console.log(n,'channel crossings',overWater.length,'decks',spans.length)
   // A through walk can miss a side lane turning into a rail post.
   // Check the walking line everywhere and the whole crossing lane where
   // traffic runs across the end of the bridge.
   for(const b of spans)for(const side of [-1,1])for(const end of [-1,1]){
     const [x,z]=lotPoint(b,end*b.w/2,side*(b.d/.85/2-.095))
     const post={x,z,a:b.a,w:.16,d:.15}
     for(const road of protectedWays){
       const lateral=Math.abs(Math.sin(road.a-b.a))>.5
       if(overlaps(lateral?road:{...road,d:0},post))fail(n,'track meets bridge post',x,z,road)
     }
   }
   // Follow each arm of a road junction near a landing. The straight
   // walk across the bridge alone cannot exercise a turn past the rail.
   let arms=0
   for(const road of roads)for(const sign of [-1,1]){
     const end=lotPoint(road,sign*road.w/2,0)
     if(!spans.some(b=>[-1,1].some(s=>{
       const [x,z]=lotPoint(b,s*b.w/2,0)
       return Math.hypot(x-end[0],z-end[1])<8
     })))continue
     const distance=Math.min(8,road.w),count=Math.ceil(distance/.07)
     const point=i=>at(...lotPoint(road,sign*(road.w/2-distance*i/count),0))
     const [x,z]=point(count)
     if(!body.place(x,support(x,z,0,n),z,0)){fail(n,'blocked bridge approach',end);continue}
     for(let i=count-1;i>=0;i--){
       const [u,v]=point(i)
       body.move(u-body.pos.x,v-body.pos.z)
       if(Math.hypot(body.pos.x-u,body.pos.z-v)>.015){
         fail(n,'bridge approach',end,grid(u,v));break
       }
       if(i===0)arms++
     }
   }
   console.log(n,'bridge approach arms',arms)
   let posts=0,deepestLanding=0
   for(const b of bridges.filter(s=>s.year===n)){
     // The walker follows a support plane. Check the visible terrain
     // independently, including both edges of every graded landing.
     const deck=(u,v)=>[b.x+b.cos*u+b.sin*v,b.y+b.rise*u,b.z-b.sin*u+b.cos*v]
     const l=b.len/2,r=b.w/2
     const A=deck(-l,-r),B=deck(-l,r),C=deck(l,r),D=deck(l,-r)
     if(Math.max(surveyIntrusion(A,B,C),surveyIntrusion(A,C,D))>0)
       fail(n,'terrain through deck',b.id)
     for(const u of [-l,l])for(let i=0;i<=64;i++){
       const [x,y,z]=deck(u,r*(i/32-1))
       const gap=y-surveySurface(x,z)
       if(!(gap>=0&&gap<=.1765))fail(n,'unsupported plank end',b.id,u,i,gap)
       deepestLanding=Math.max(deepestLanding,gap)
     }
     if(b.footings?.length!==4)fail(n,'missing bridge footing',b.id)
     for(const post of b.footings??[]){
       posts++
       for(const dx of [-.17,-.085,0,.085,.17])for(const dz of [-.22,-.11,0,.11,.22]){
         const u=post.x+dx,v=post.z+dz
         const x=b.x+b.cos*u+b.sin*v,z=b.z-b.sin*u+b.cos*v
         const y=b.y+b.rise*u+post.bottom
         if(!(surveySurface(x,z)-y>.20))fail(n,'unsupported bridge post',b.id,x,z)
       }
     }
   }
   if(posts!==4*spans.length)fail(n,'incomplete bridge footings')
   console.log(n,'landing samples',130*spans.length,'maximum exposed depth mm',Math.round(1000*deepestLanding))
   console.log(n,'timber bridge posts',posts,'bed samples',25*posts)
   // Signed depth follows the same terrain triangles as the approaches.
   const {position,streamBed,uv}=town.water.geometry.attributes
   let shallows=0,deep=0
   for(let i=0;i<position.count;i++){
     const h=position.getY(i)-surveySurface(position.getX(i),position.getZ(i))
     if(!(Math.abs(streamBed.getY(i)-h)<1e-4&&Math.abs(streamBed.getX(i)-2*channelRadius*uv.getX(i))<1e-4))
       fail(n,'stream bed mismatch',i)
     if(h>0&&h<.25)shallows++
     if(h>1)deep++
   }
   if(!shallows||!deep)fail(n,'missing river depth range')
   console.log(n,'river vertices',position.count,'shallows',shallows,'deep',deep)
   let probes=0,exposed=0,reeds=0
   for(let i=1;i<channel.length;i++){
     const [x,z]=channel[i],dx=x-channel[i-1][0],dz=z-channel[i-1][1],len=Math.hypot(dx,dz)
     if(!len)continue
     for(let d=-channelRadius;d<=channelRadius;d+=.25){
       const u=x+dz*d/len,v=z-dx*d/len,pos=at(u,v),y=surveyGround(...pos)
       if(!Number.isFinite(y))continue
       const {edge,rise}=shoreline(u,v,y)
       if(edge>0)continue
       probes++
       if(rise>.045)exposed++
       const plant=cover(...pos)
       if(!plant?.cover)continue
       if(rise<=.045||yards.groundBlocked({x:u,z:v,w:.48,d:.48,a:0}))fail(n,'wet or obstructed root',u,v)
       if(plant.cover==='bank')reeds++
     }
   }
   if(!reeds)fail(n,'missing bank cover')
   console.log(n,'water samples',probes,'exposed',exposed,'eligible for reeds',reeds)
   const height=(u,v)=>surveySurface(...at(u,v))
   const shrubs=yards.beds.filter(b=>b.id.startsWith('bank/'))
   if(!shrubs.length)fail(n,'missing bank shrubs')
   for(const bed of shrubs){
     if(yards.groundBlocked(bed))fail(n,'obstructed bank shrub',bed.id)
     for(let i=0;i<=24;i++){
       const [u,v]=lotPoint(bed,bed.w*(i/24-.5),0)
       if(!(shoreline(u,v,height(u,v)).rise>.045))fail(n,'submerged shrub',bed.id)
     }
   }
   console.log(n,'bank shrub groups',shrubs.length)
   let deposits=0
   for(const stone of bankStones(channel,{radius:channelRadius,height,shoreline,blocked:yards.groundBlocked})){
     const {x,z,y,h}=stone
     const {edge,rise}=shoreline(x,z,y)
     if(!(edge<=0&&rise+h>0&&rise<=.72)||spans.some(b=>overlaps(b,stone))||
       roads.some(r=>overlaps(r,stone))||footways.some(f=>overlaps(f,stone)))
       fail(n,'misplaced bank stone',stone.id)
     deposits++
   }
   if(!deposits)fail(n,'missing gravel on exposed banks')
   console.log(n,'exposed bank stones',deposits)
   const drives=yards.access.filter(e=>e.drive)
   console.log(n,'modelled openings by width',Object.fromEntries(
     [...Map.groupBy(yards.access,e=>e.width)].map(([w,arr])=>[w,arr.length])),'wagon',drives.length)
   // A centreline can pass even when the uphill corner is buried.
   let samples=0,lowest=Infinity,highest=-Infinity
   for(const {id,drive,bed,point,width,out,toe} of yards.doors){
     if(!drive)continue
     if(!bed){fail(n,'missing gate bed',id);continue}
     const [x,y,z]=point,[a,b]=at(...toe),[c,d]=at(...out)
     const dx=c-a,dz=d-b
     for(let i=-20;i<=20;i++)for(const v of [0,.11,.21]){
       const u=i*width/40
       const gap=y+bed.slope*u-surveySurface(x+dz*u+dx*v,z-dx*u+dz*v)
       if(!(gap>0&&gap<bed.depth))fail(n,'gate contact',id,u,v,gap)
       lowest=Math.min(lowest,gap);highest=Math.max(highest,gap);samples++
     }
   }
   console.log(n,'gate bed samples',samples,'exposed stone mm',Math.round(lowest*1000),Math.round(highest*1000))
   // The body stops short of the door. Check the actual stone and
   // the rendered terrain independently, including both downhill corners.
   let flights=0,treads=0,flush=0,heightMin=Infinity,heightMax=-Infinity
   for(const {id,drive,point:[x,y,z],toe,out,ground,bed,steps,stairWidth,width} of yards.doors){
     if(drive)continue
     const [a,b]=at(...toe),[c,d]=at(...out)
     // toe to out is one local unit. Preserve the atlas scale in both axes.
     const dx=c-a,dz=d-b
     const level=(u,v)=>surveySurface(x+dz*u+dx*v,z-dx*u+dz*v)
     if(!steps){
       if(!bed){fail(n,'unseated sill',id);continue}
       flush++
       for(let j=-10;j<=10;j++)for(const v of [0,.105,.215]){
         const u=j*(width+.17)/20,gap=y+bed.slope*u-level(u,v)
         if(!(gap>0&&gap<bed.depth))fail(n,'sill contact',id,u,v,gap)
       }
       continue
     }
     flights++
     for(let i=0;i<steps;i++){
       treads++
       const top=y-(y-ground)*i/steps
       for(let j=-10;j<=10;j++)for(const v of [i?.15:-.01,.31,steps>1?.47:.63]){
         const h=level(j*stairWidth/20,v+i*.295)
         if(!(h<top&&h>=ground-.24))fail(n,'step contact',id,i,j,v,h,top)
       }
     }
     for(let j=-10;j<=10;j++){
       const u=j*stairWidth/20
       const drop=ground+(y-ground)/steps-surveySurface(a+dz*u,b-dx*u)
       if(!(drop>0&&drop<=.20))fail(n,'bottom step drop',id,j,drop)
       heightMin=Math.min(heightMin,drop);heightMax=Math.max(heightMax,drop)
     }
   }
   console.log(n,'flights',flights,'treads',treads,'flush',flush,'drops mm',Math.round(1000*heightMin),Math.round(1000*heightMax))
   const openings=new Set(yards.access.map(e=>e.id))
   for(const id of placed)if(!openings.has(id))fail(n,'missing approach',id)
   // Centreline collision misses a fence or planting bed clipping the
   // side of a gate. Check the entire reserved width including the toe.
   const fixtures=spatial([...yards.rails,...yards.beds,...yards.remains])
   const tracks=roadSegments([...layout.r,...layout.footways]).map(r=>({...r,d:r.d/.85}))
   for(const wall of yards.remains){
     const full={...wall,w:wall.w+1.3,d:wall.d+1.3}
     if(tracks.some(r=>overlaps(full,r)))fail(n,'wall rubble in track',wall.id)
     if(groves.some(([x,z])=>overlaps(wall,{x,z,w:.55,d:.55,a:0})))fail(n,'trunk in wall',wall.id)
     if([...accepted,...yards.beds,...yards.rails].some(p=>overlaps(wall,p)))fail(n,'overlapping wall',wall.id)
     const [x,z]=at(wall.x,wall.z)
     if(!world.contact(x,support(x,z,0,n),z))fail(n,'missing wall collision',wall.id)
   }
   console.log(n,'wall bases',yards.remains.length)
   let checked=0,strips=0
   const blocked=new Set()
   for(const {id,points,unresolved,width,drive} of yards.access){
     if(drive&&width<2)fail(n,'narrow cart approach',id,width)
     if(unresolved)fail(n,'unresolved approach',id)
     for(const section of roadSegments([[width,points]])){
       strips++
       if(fixtures.hit({...section,d:width},overlaps))fail(n,'yard fixture in approach',id)
     }
     for(let j=1;j<points.length;j++){
       const [a,b]=points[j-1],[u,v]=points[j]
       const length=Math.hypot(u-a,v-b),count=Math.ceil(length/.24)
       for(let i=0;i<=count;i++){
         // The walking body may stop against the doorstep itself.
         if(j===1&&i*length/count<.45)continue
         const [x,z]=at(a+(u-a)*i/count,b+(v-b)*i/count)
         checked++
         if(world.contact(x,support(x,z,0,n),z))blocked.add(id)
       }
     }
   }
   console.log(n,'approaches',yards.access.length,'full-width sections',strips,'samples',checked,'blocked',blocked.size)
   if(blocked.size)fail(n,'blocked approaches',[...blocked])
   const omitted=[...candidates].filter(id=>!placed.has(id))
   console.log(n,'template properties',modeled.size,'omitted',omitted.length,omitted.join(','))
   const lost=omitted.filter(id=>!Object.hasOwn(layout.omitted,id))
   const stale=[],pending=[]
   for(const [id,target] of Object.entries(layout.omitted)){
     if(!candidates.has(id)||placed.has(id)){stale.push(id);continue}
     if(target===null){pending.push(id);continue}
     if(target==='road'){
       const [,x,z,w,d,a]=layout.b.find(row=>row[0]===id)
       if(!roads.some(r=>overlaps(r,{x,z,w,d,a})))stale.push(id)
     }else if(!placed.has(target)&&!landmarkIds.includes(target))stale.push(id)
   }
   if(lost.length||stale.length)fail(n,'review changed building placements',{lost,stale})
   console.log(n,'pending marks',pending.length,pending.join(','))
 }
 for(let b of bridges.filter(o=>o.year===n))for(let sign of [-1,1]){
    const length=b.len+1.8,dx=b.cos*sign,dz=-b.sin*sign,x=b.x-dx*length/2,z=b.z-dz*length/2
    if(!body.place(x,H(x,z),z,0))fail(n,'bridge start',x,z)
    const turns=Math.ceil(length/.07)
    for(let i=1;i<=turns;i++){
     body.move(dx*length/turns,dz*length/turns)
     steps++
     if(Math.hypot(body.pos.x-x-dx*i*length/turns,body.pos.z-z-dz*i*length/turns)>.015){fail(n,'span',grid(b.x,b.z),sign,i,grid(body.pos.x,body.pos.z));break}
     if(i===turns)full++
    }
 }
 for(const [i,t] of destinations.entries()){
    let [pt]=visit(i,.5,n),p=new T.Vector3(...pt),[x,y,z]=pt
    if(world.inside(p)||world.touches(p,p,.21))fail(n,'blocked view',t[0],world.touches(p,p,.21))
    if(t[1][2]<3&&!body.place(x,support(x,z,y,n),z,0))fail(n,'start',t[0],grid(x,z),world.contact(x,support(x,z,y,n),z,.42))
 }
 for (const duk of (n===2026?[false,true,"sar"]:[false,true])) {const course=passage(n,duk)
 for(let sign of [1,-1]){
   const {length,sample}=course, [x,z]=sample(sign===1?0:length)
   if(!body.place(x,support(x,z,0,n),z,0))fail(n,'route start')
   for(let d=0;d<length+.11;d+=.11){
     let [a,b]=sample(sign===1?d:length-d)
     body.move(a-body.pos.x,b-body.pos.z)
     if(Math.hypot(body.pos.x-a,body.pos.z-b)>.028){
      fail(n,'walk',sign,d,grid(a,b),world.contact(a,H(a,b),b,.43)?.name)
      break
     }
   }
 }
 console.log('walk length',course.length)}
 if(n===2026){
   let cnt=0
   for(const sign of [-1,1])for(const side of [3.99,4.34,4.72]){
    const first=sign===1?8:677
    const [x,z]=at(...station(first,side))
    if(!body.place(x,support(x,z,0,n),z,0))fail(n,'sidewalk start')
    for(let i=0;i<=6690;i++){
      const s=first+sign*i*.1,[u,v]=at(...station(s,side))
      body.move(u-body.pos.x,v-body.pos.z)
      const drift=Math.hypot(body.pos.x-u,body.pos.z-v)
      if(drift>.02||support(u,v,0,n)-H(u,v)<.032){
       fail(n,'sidewalk',s,side,drift,support(u,v,0,n)-H(u,v));break
      }
      cnt++
    }
   }
   console.log('sidewalk steps',cnt)
 }
 if(n===2026){
  for(const [k,path]of [
    [[0,13.7],[0,5],[1.27,3.4],[1.27,-6.29],[-1.27,-6.29],[-1.27,1.8],[-4,1.8],[-4,0],[-10,0]],
    [[0,15],[0,0],[0,-10]],
    [[0,7],[0,-5],[0,-18],[0,-22]],
    [[0,5],[0,0],[0,-.6]]
   ].entries()){
   const [u,v]=at(...roomPoint(k,...path[0]))
   if(!body.place(u,support(u,v,0,n),v,0)){fail(k,'outside blocked',grid(u,v),world.contact(u,support(u,v,0,n),v));continue}
   const round=path.concat(path.slice(0,-1).reverse())
   let count=0
   route:for(let j=1;j<round.length;j++){
    const [x,z]=round[j-1],[a,b]=round[j],m=Math.ceil(Math.hypot(a-x,b-z)/.075)
    for(let i=1;i<=m;i++){
     const p=x+(a-x)*i/m,q=z+(b-z)*i/m,[X,Z]=at(...roomPoint(k,p,q)),y=body.pos.y
     body.move(X-body.pos.x,Z-body.pos.z)
     const drift=Math.hypot(body.pos.x-X,body.pos.z-Z)
     if(drift>.017||Math.abs(body.pos.y-y)>.28){fail(k,'passage',p,q,'drift',drift,'y',y,'target',support(X,Z,y,n),'contact',world.contact(X,support(X,Z,y,n),Z,.43));break route}
     count++
    }
    if(j===path.length-1)console.log('Interior',k,'floor',body.pos.y-places[k][2])
   }
   console.log(k,count,'samples')
  }
 }
 let blocks=[],samples=0
 for(let p of roads)for(let i=0;i<=p.w;i+=.5){
   let [x,z]=at(p.x+(i-p.w/2)*Math.cos(p.a),p.z-(i-p.w/2)*Math.sin(p.a))
   samples++;let h=support(x,z,0,n),o=world.contact(x,h,z)
   if(o)blocks.push([o.name,grid(x,z).map(Math.round),roads.indexOf(p)])
 }
 console.log('road samples',samples,'conflicts',blocks.length);if(blocks.length)fail(n,Array.from(new Map(blocks.map(q=>[q[0]+'-'+q[2],q])).values()).slice(0,40))
}
console.log({failures,steps,full});if(failures)process.exitCode=1
