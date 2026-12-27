// Street assembly from the original survey, before the village solver
// substitutes authored shapes. Dimensions and stationing are in EPSG 8353.
import {ShapeUtils,Vector2} from 'three'
import {frame,facade} from '../../assets/architecture/components.js'
import {H} from './land.js'
import {at} from './atlas.js'

import source from '../../places/sk/localities/zborov/geo/source.json' with {type:'json'}
import survey from '../../places/sk/localities/zborov/geo/modern.json' with {type:'json'}
import tones from '../../places/sk/localities/zborov/geo/roof25.json' with {type:'json'}
import {nearest} from './streetRoute.js'
import {station} from './roads.js'
import {resolveBuilding} from '../../assets/architecture/residential.js'
import {buildModern} from '../../assets/architecture/modern.js'
import {sample} from '../../assets/architecture/resolve.js'

const {cos,sin,min,max,abs}=Math
export function lotPoint({x,z,a},u,v){
 return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
}
function fit(ring){
 let best
 for(const [i,[u,v]] of ring.entries()){
   const [b,c]=ring[(i+1)%ring.length]
   if(Math.hypot(b-u,c-v)<.5)continue
   const a=Math.atan2(v-c,b-u)
   const xs=ring.map(([x,z])=>x*cos(a)-z*sin(a)),zs=ring.map(([x,z])=>x*sin(a)+z*cos(a))
   const w=max(...xs)-min(...xs),d=max(...zs)-min(...zs)
   if(best&&best.w*best.d<=w*d)continue
   const [x,z]=lotPoint({x:0,z:0,a},min(...xs)+w/2,min(...zs)+d/2)
   best={x,z,w,d,a}
 }
 const {x,z}=best,{s,side}=nearest(x,z),[u,v]=station(s)
 const q=Math.round((Math.atan2(u-x,v-z)-best.a)/(Math.PI/2))
 best.a+=q*Math.PI/2
 if(q%2)[best.w,best.d]=[best.d,best.w]
 return {...best,s,side}
}
export const properties=new Map()
for(const [id,[ring,street,n,tag]] of Object.entries(source.lots)){
 if(street!=='Duklianska')continue
 const p=fit(ring),height=survey.b.find(row=>row[0]===id)?.[6]
 properties.set(id,{...p,id,number:+n,ring,tag,height,colour:tones[id][0]})
}

// Where the way shares an edge, use the party wall as the common axis.
// Fit each half independently on its own side, including asymmetric pairs.
for(const p of properties.values()){
 for(const q of properties.values()){
   if(p===q)continue
   const shared=p.ring.filter(([x,z])=>q.ring.some(([u,v])=>u===x&&v===z))
   if(shared.length!==2)continue
   const [[x,z],[u,v]]=shared
   let a=Math.atan2(u-x,v-z)
   if(cos(p.a-a)<0)a+=Math.PI
   const us=p.ring.map(([i,j])=>(i-x)*cos(a)-(j-z)*sin(a))
   const width=max(...us.map(abs)),sign=Math.sign(max(...us)+min(...us))
   const [cx,cz]=lotPoint({x:(x+u)/2,z:(z+v)/2,a},sign*width/2,0)
   Object.assign(p,{x:cx,z:cz,w:width-.04,d:Math.hypot(u-x,v-z),a,pair:q.id,s:nearest(cx,cz).s,side:nearest(cx,cz).side})
 }
}
// Review against the registered 15 cm 2025 aerial tiles, facing the street.
// Estimate principal wall spans inside visible eaves. Do not fill the yard
// with the full rectangle of an annex. Shifts are local right / forward, m.
// Number : family, optional width, depth, shifts, dormer count.
const aerial={
 1:['eaves'],2:['hip'],3:['eaves'],4:['eaves',12.5,7.4,-1.65,-.8],6:['eaves',17.4,9.6,-1.7,-.6],
 7:['eaves'],8:['eaves'],
 10:['hip'],11:['hip'],12:['hip'],13:['hip'],14:['hip'],15:['hip'],
 16:['hip'],17:['hip'],18:['hip'],19:['hip'],
 21:['end',9.1,18.7,-.5,-2.3],22:['end',9.3,17.5,-.7,-.6],23:['hip',8.8,13.6],
 26:['end',9,20,1.9,0],27:['hip'],28:['wing',11.6,10.6,0,.8,0],
 29:['eaves'],30:['hip'],32:['end',8.1,11.4,0,.45],33:['eaves'],
 35:['hip'],36:['wing',13,11.8,0,-.6,0]
}
for(const p of properties.values()){
 const [family,w=p.w,d=p.d,u=0,v=0,dormers]=aerial[p.number]??['hall']
 const [x,z]=lotPoint(p,u,v),{s,side}=nearest(x,z)
 Object.assign(p,{x,z,w,d,s,side})
 const {id,height,colour,pair}=p
 if(p.tag==='yes'){
   // Funeral hall. No residential precedent for this irregular public building.
   Object.assign(p,{family:'hall',eave:4.4,rise:.35})
   continue
 }

 const choose=(part,...options)=>options[Math.floor(sample(id,part)*options.length)]
 const roof=colour==='red'?choose('roof','clay','standing'):colour==='rust'?'ribbed':
   colour==='graphite'?choose('roof','ribbed','standing'):'standing'
 const finishes={roof,wall:choose('wall','skim','render','roughcast','render','aged'),
   plinth:choose('base','concrete','stone','mosaic'),frame:choose('frame','white','white','painted')}
 const levels=height&&height>7.8&&d<7?2:1
 const values={levels}
 if(dormers!=null)values.dormers=dormers
 if(family==='eaves')values.join=!!pair
 if(family==='hip')values.bays=w>10?3:2
 const dimension=aerial[p.number].length>1?'orthophoto-2025/':'OSM/'
 const house=resolveBuilding({id,family,width:w,depth:d,finishes,values,
   sources:{width:dimension+id,depth:dimension+id}})
 // Street entrances remain assumptions. Keep party walls blind.
 Object.assign(house.parts,{entry:'front',join:!!pair})
 const [,r,g,b]=tones[id]
 house.tone=(r<<16)+(g<<8)+b
 house.origin.tone='roof25/'+id
 const across=family==='end'?w:d
 const nominal=house.parts.base+.12+2.95*levels
 if(height)house.parts.pitch=max(.4,min(1.1,2*(height-nominal)/across))
 const rise=min(4.45,house.parts.pitch*across/2)
 const eave=height?max(nominal-.25,height-rise):nominal
 Object.assign(p,{house,family,eave,rise})
}
export const streetBuildings=new Map([...properties].map(([id,p])=>
 [id,[p.number,id,p.x,p.z,p.w,p.d,p.a,p.eave,p.rise]]))

// Return the actual stair toe, including changes to the template's sill.
// A survey-only call can omit the batch and discard the emitted faces.
const toes=new Map()
export function apron(p){
 if(!toes.has(p.id)){
   const [x,,z]=construct(p).entrance.apron
   toes.set(p.id,[x,z])
 }
 return toes.get(p.id)
}
export function construct(p,batch,floor=-.6){
 const {x,z,eave,rise,ring,house}=p
 const y=batch?(house?H(...apron(p)):H(...at(x,z))):0
 batch??={quad(){}}
 const point=(u,h,v)=>{
   // Mirror the entry toward the outside drive on attached lots.
   const mirror=p.pair&&p.family==='hip'&&p.s<properties.get(p.pair).s
   const [X,Z]=at(...lotPoint(p,mirror?-u:u,v))
   return [X,h+y,Z]
 }
 if(house)return buildModern(batch,house,{point,floor,height:eave})
 const loop=ring.map(([x,z])=>new Vector2(x,z))
 const top=ring.map(([u,v])=>{
   const [X,Z]=at(u,v)
   return [X,y+eave+rise,Z]
 })
 for(const [i,j,k] of ShapeUtils.triangulateShape(loop,[]))
   batch.quad('standing',0xabbaba,top[k],top[j],top[i],top[i])
 const sign=ShapeUtils.isClockWise(loop)?-1:1
 const front=ring.map(([x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length]
   return Math.hypot(u-x,v-z)>6?nearest((x+u)/2,(z+v)/2).d:Infinity
 })
 for(const [i,[u,v]] of ring.entries()){
   const [b,c]=ring[(i+1)%ring.length],width=Math.hypot(b-u,c-v)
   const dx=(b-u)/width*sign,dz=(c-v)/width*sign
   const t=frame(batch,(l,h,r)=>{
     const [X,Z]=at((u+b)/2-dx*l-dz*r,(v+c)/2-dz*l+dx*r)
     return [X,y+h,Z]
   })
   const door=front[i]===min(...front)
   facade(t,width,floor,eave,door?[{x:0,y:1.25,w:2.2,h:2.5,kind:'door',frame:'oak'}]:[],
     {wall:'skim',color:0xe9e6d6,base:.32,foot:0x86827a,skirt:'ashlar',trim:0xeeeada,seed:p.id})
   t.box('standing',0xabbaba,0,eave+rise/2,0,width+.03,rise,.14)
 }
}
