// Street assembly from the original survey, before the village solver
// substitutes authored shapes. Dimensions and stationing are in EPSG 8353.
import {ShapeUtils,Vector2} from 'three'
import {frame,facade,roof,downpipe,dormer} from '../../assets/architecture/components.js'
import {H,pavedHeight} from './land.js'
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
   Object.assign(p,{x:cx,z:cz,w:width-1e-6,d:Math.hypot(u-x,v-z),a,pair:q.id,s:nearest(cx,cz).s,side:nearest(cx,cz).side})
 }
}
// Review against the registered 15 cm 2025 aerial tiles, facing the street.
// Estimate principal wall spans inside visible eaves. Do not fill the yard
// with the full rectangle of an annex. Shifts are local right / forward, m.
// Number : family, optional width, depth, shifts, dormer count.
const aerial={
 1:['row'],2:['row'],3:['eaves'],4:['row',14.4,8.35,-.85,-1.2],6:['row',17.4,9.8,-2.18,-.86],
 7:['row',undefined,9.55],8:['row',undefined,9.55],
 10:['hip'],11:['hip'],12:['hip'],13:['hip'],14:['hip'],15:['hip'],
 16:['hip'],17:['hip'],18:['hip'],19:['hip'],
 21:['end',9.1,18.7,-.5,-2.3],22:['end',9.3,17.5,-.7,-.6],23:['hip',8.8,13.6],
 26:['end',9,20,1.9,0],27:['hip',14.1,10.45,.9,-.55],28:['wing',11.6,10.6,0,.8,0],
 29:['row',16.8,7.05,0,.58],30:['row',9.2,9.82,.79,0],32:['row',8.1,11.4,0,.45],33:['eaves'],
 35:['hip'],36:['wing',13,11.8,0,-.6,0]
}
// PX-07 and adjacent frames, looking southwest. The openings run
// left to right from the tree toward the junction. The map division
// is less certain than the visible change of wall finish.
const row={
 1:{views:['PX-963097d3','PX-07','PX-194c343d'],color:0xa8bdc1,foot:0xd7d4c7,
    base:.23,door:.24,windows:[[.071,.68],[.474,1.23],[.835,1.22]],stacks:[.16,.68]},
 2:{views:['PX-963097d3','PX-07'],color:0xd7d7ce,foot:0x99a9bf,
    base:.42,windows:[[.34,1.32],[.81,1.25]],stacks:[.55]},
 // Side access is inferred from the clear yards. Window heights and
 // clear widths are estimates. The sill is measured from the stair toe.
 4:{views:['PX-10e4c365','PX-6a6d6efd','PX-01a205b8'],color:0xedece4,foot:0x885946,
    base:.5,eave:3.42,pipes:true,boards:true,trim:.51,windows:[[.27,1.74,1.02,1.43],[.78,1.75,1.02,1.43]],
    stacks:[.30,.49],side:{sign:-1,v:-.8,steps:2,gate:157,aroundCorner:true}},
 6:{views:['PX-4c3e6028','PX-df813eef','PX-06','PX-10e4c365'],color:0xd6cebc,foot:0x898477,
    base:.28,eave:3.12,ridge:-.9,over:.38,pipes:true,windows:[[.13,1.45,1.91,.78]],stacks:[.62],parts:['51103382'],
    side:{sign:1,v:-1.3,steps:1,gate:185}},
 7:{views:['PX-e3f7f6e4','PX-05','PX-1778815e'],color:0xe2b456,foot:0x6b493c,
    base:1.18,eave:4.44,pipes:true,frame:0x6a4734,windows:[[.15,1.33,1.94,1.46],[.49,1.36,1.94,1.46],[.84,1.32,1.94,1.46]],
    stacks:[.34,.63],side:{sign:1,v:-.9,steps:6,gate:268,hood:true}},
 8:{views:['PX-e3f7f6e4','PX-05'],color:0xe4ad83,foot:0x886d5e,
    base:1.87,eave:4.44,pipes:true,windows:[[.18,1.22,1.91,1.41,.12],[.51,1.22,1.91,1.41,.17],[.84,1.22,1.91,1.41,.92]],
    stacks:[.33,.72]},
 // The yellow end wall is visible across the bend. The front openings
 // and the landing beneath the short roof extension are inferred.
 29:{views:['PX-4c3e6028','PX-df813eef','PX-06'],color:0xe5c773,foot:0x817769,
    base:.46,eave:3.35,cover:'clay',door:.42,porch:4.7,frame:0x845338,
    windows:[[.13,1.49],[.27,1.16],[.64,1.63],[.83,1.63]],rear:[[.21,.46,1.49,.91]],stacks:[.51]},
 30:{views:['PX-06','PX-10e4c365','PX-6a6d6efd'],color:0xe6ad88,foot:0x8c7361,
    base:.43,eave:3.74,frame:0x423634,trimColor:0xffe1bf,veranda:2.45,
    windows:[[.27,1.66,1,1.61],[.74,1.68,1,1.61]],dormers:[.27,.74],stacks:[.02,.53],
    side:{sign:-1,v:2.3,steps:2,gate:178}},
 32:{views:['PX-01a205b8','PX-963097d3'],color:0xc9ad89,foot:0x573b31,
    base:.47,eave:3.49,frame:0x674639,cover:'clay',pipes:true,
    windows:[[.26,1.22,1.04,1.45],[.73,1.26,1.04,1.45]],stacks:[.64],
    side:{sign:-1,v:1.3,steps:1,gate:135}}
}
for(const p of properties.values()){
 // Keep the street wall fixed when extending paired roofs over the
 // deeper rear rooms visible on the orthophoto.
 const [family,w=p.w,d=p.d,u=0,v=family==='row'?(p.d-d)/2:0,dormers]=aerial[p.number]??['hall']
 const [x,z]=lotPoint(p,u,v),{s,side}=nearest(x,z)
 Object.assign(p,{x,z,w,d,s,side})
 const {id,height,colour,pair}=p
 if(p.tag==='yes'){
   // Funeral hall. No residential precedent for this irregular public building.
   const front=p.ring.map(([x,z],i)=>{
     const [u,v]=p.ring[(i+1)%p.ring.length]
     const edge=[(x+u)/2,(z+v)/2]
     return {i,edge,d:Math.hypot(u-x,v-z)>6?nearest(...edge).d:Infinity}
   }).sort((a,b)=>a.d-b.d)[0]
   Object.assign(p,{family:'hall',eave:4.4,rise:1.58,entry:front.edge,door:front.i})
   continue
 }

 if(row[p.number]){
   const [,r,g,b]=tones[id]
   const layout=row[p.number],eave=layout.eave??3.4
   const source=aerial[p.number].length>1?'orthophoto-2025/':'OSM/'
   const house={id,width:w,depth:d,tone:(r<<16)+(g<<8)+b,origin:{tone:'roof25/'+id,width:source+id},
     finishes:{roof:layout.cover??'standing',wall:layout.boards?'boards':'render',frame:layout.frame?'painted':'white',plinth:'concrete'}}
   Object.assign(p,{house,family,layout,eave,rise:height-eave})
   continue
 }
 const choose=(part,...options)=>options[Math.floor(sample(id,part)*options.length)]
 const roof=colour==='red'?choose('roof','clay','standing'):colour==='rust'?'ribbed':
   colour==='graphite'?choose('roof','ribbed','standing'):'standing'
 const finishes={roof,wall:choose('wall','skim','render','roughcast','render','aged'),
   plinth:choose('base','concrete','stone','mosaic'),frame:choose('frame','white','white','painted')}
 const levels=height&&height>7.8&&d<7?2:1
 const values={levels,canopy:!pair&&family!=='wing'&&sample(id,'entry')<.58}
 if(family==='end')Object.assign(values,{bays:w>8.5?3:2,loft:choose('loft','window','vents','twin'),clip:choose('clip',0,.19,.31)})
 if(dormers!=null)values.dormers=dormers
 if(family==='eaves')values.join=!!pair
 if(family==='hip'){
   values.bays=w>10||sample(id,'bays')>.56?3:2
   values.blinds=sample(id,'shutters')<.32
 }
 const dimension=aerial[p.number].length>1?'orthophoto-2025/':'OSM/'
 const house=resolveBuilding({id,family,width:w,depth:d,finishes,values,
   sources:{width:dimension+id,depth:dimension+id}})
 // Template entrances remain assumptions. Keep party walls blind.
 Object.assign(house.parts,{entry:'front',join:!!pair,stepFoot:.45})
 // The paired houses on the upper street share the ridge and have
 // differently finished slopes. Both front doors face the outer drive.
 if(pair&&family==='hip'&&aerial[properties.get(pair).number][0]==='hip')house.parts.party=1
 if(p.number===26)p.return={width:4.15,depth:9.9}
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
// A common pitch and eave for the attached rows. Keep the measured
// difference in finish without leaving an open seam between halves.
for(const p of properties.values()){
 if(!p.pair)continue
 const q=properties.get(p.pair)
 p.eave=q.eave=max(p.eave,q.eave)
 p.rise=q.rise=max(p.rise,q.rise)
 if(!p.layout)p.house.parts.pitch=2*p.rise/p.d
}
// Some mapped ways describe parts under one surveyed roof. Preserve
// their identifiers in the inventory without a second building or path.
export const coveredBy=new Map()
for(const p of properties.values())for(const id of p.layout?.parts??[]){
 if(coveredBy.has(id)||properties.has(id)||!source.lots[id])throw Error('Invalid building part '+id)
 coveredBy.set(id,p.id)
}
export const streetBuildings=new Map([...properties].map(([id,p])=>
 [id,[p.number,id,p.x,p.z,p.w,p.d,p.a,p.eave,p.rise]]))

// Return the actual stair toe, including changes to the template's sill.
// A survey-only call can omit the batch and discard the emitted faces.
const toes=new Map()
export function apron(p){
 if(p.layout){
   const side=p.layout.side
   if(side)return at(...lotPoint(p,side.sign*(p.w/2+side.steps*.31+.57),side.v))
   if(p.layout.door==null)return null
   return at(...lotPoint(p,(p.layout.door-.5)*p.w,p.d/2+.34))
 }
 if(!toes.has(p.id)){
   const [x,,z]=construct(p).entrance.apron
   toes.set(p.id,[x,z])
 }
 return toes.get(p.id)
}
// Each connected pair uses one ground reference across its shared ridge.
// Side flights extend along the gable normal. The last riser and the
// path use the same point, even on a sloping verge.
function sideFlight(g,{sign,v,steps,hood}){
 const x=-sign*v,sill=steps*.16,run=steps*.31+.57
 for(let j=0;j<steps;j++){
   const hi=(steps-j)*.16
   const depth=j ? .31 : .88
   g.box('ashlar',0xb6aba0,x,(hi-.36)/2,j ? .57+(j+.5)*.31 : .44,1.28,hi+.36,depth)
 }
 if(steps>2)for(const hand of [-1,1]){
   const u=x+hand*.595
   for(const [z,y] of [[.12,sill],[.72,sill],[run-.15,.16]])
     g.pipe('enamel',0x544945,[u,y,z],[u,y+.92,z],.027)
   g.pipe('enamel',0x544945,[u,sill+.92,.12],[u,sill+.92,.72],.034)
   g.pipe('enamel',0x544945,[u,sill+.92,.72],[u,1.08,run-.15],.034)
 }
 if(hood)g.box('standing',0x784939,x,sill+2.48,.67,2.14,.15,1.42)
 return {hole:{kind:'door',x,y:sill+1.06,w:1.04,h:2.12,frame:0x685043},
   entrance:{point:g.point(x,sill,-.14),apron:g.point(x,0,run)}}
}
function buildRow(p,batch,floor){
 const {layout:f,w,d,eave,rise,house}=p
 const toe=apron(p)??apron(properties.get(p.pair))
 const y=batch?pavedHeight(...toe)+.036:0
 const t=frame(batch??{quad(){}},(u,h,v)=>{
   const [x,z]=at(...lotPoint(p,u,v))
   return [x,y+h,z]
 })
 const front=t.at(0,0,d/2),back=t.at(0,0,-d/2,Math.PI)
 const style={wall:'render',color:f.color,base:f.base,foot:f.foot,skirt:'render',
   trim:f.trimColor??f.color,frame:f.frame??0xebe8e1,detail:true,seed:p.id}
 const lights=windows=>windows.map(([u,width,sill=.95,h=1.38,blind=0])=>({x:(u-.5)*w,y:sill+h/2,w:width,h,blind,
   divisions:width>1?[.5]:[],sill:0xd4d0c4}))
 const openings=lights(f.windows)
 let entrance
 if(f.door!=null){
   const x=(f.door-.5)*w
   openings.push({kind:'door',x,y:1.19,w:1.03,h:2.1,frame:0x5b5350,depth:.22})
   front.box('ashlar',0xb6ae9c,x,.027,.05,1.22,.226,.58)
   entrance={point:front.point(x,.14,-.22),apron:front.point(x,0,.34)}
   downpipe(front,w/2-.11,eave,.36)
   if(f.porch){
     front.box(house.finishes.roof,house.tone,x,2.78,.94,f.porch,.16,2.22)
     for(const sign of [-1,1])front.box('boards',0x704c37,x+sign*(f.porch/2-.22),1.16,1.82,.15,3.12,.15)
   }
 }
 facade(front,w,floor,eave,openings,{...style,wall:house.finishes.wall})
 facade(back,w,floor,eave,f.rear?lights(f.rear):[-.25,.25].map(u=>({x:u*w,y:1.62,w:1.25,h:1.36})),style)
 const other=properties.get(p.pair)
 const ridge=f.ridge??0,over=f.over??.3
 const outer=other?Math.sign((p.x-other.x)*cos(p.a)-(p.z-other.z)*sin(p.a)):0
 for(const end of outer?[outer]:[-1,1]){
   const g=t.at(end*w/2,0,0,end*Math.PI/2)
   const flight=end===f.side?.sign?sideFlight(g,f.side):null
   if(flight)entrance=flight.entrance
   facade(g,d,floor,eave,flight?[flight.hole]:[],style)
   g.polygon(f.boards?'upright':'render',f.boards?0x644332:f.color,
     [[-d/2,eave,0],[d/2,eave,0],[-end*ridge,eave+rise,0]])
   if(f.pipes)downpipe(front,end*(w/2-.11),eave,over+.06)
 }
 const extension=f.veranda??0
 if(extension){
   const x=-w/2-extension+.27
   for(const z of [-1,1]){
     t.box('render',f.color,-w/2-extension/2,eave-.24,z*(d/2-.18),extension,.47,.36)
     t.box('render',f.color,x,(eave-.6)/2,z*(d/2-.18),.42,eave+.6,.42)
   }
   t.box('render',f.color,x,eave-.24,0,.42,.47,d)
   t.polygon('render',f.color,[[x,eave,-d/2],[x,eave,d/2],[x,eave+rise,0]])
 }
 roof(t.at(-extension/2,0,0),{length:w+extension,depth:d,front:eave,peak:eave+rise,ridge,trimEnds:other?0:f.trim??.19,ends:!other,
   over,cover:house.finishes.roof,tone:house.tone,folds:f.cover?false:p.id})
 for(const u of f.dormers??[])for(const side of [-1,1]){
   const slope=rise/(d/2+over),inset=1.11,h=1.89,width=2.25
   const g=t.at((u-.5)*w,eave+inset*slope,side*(d/2+over-inset),side===1?0:Math.PI)
   dormer(g,{w:width,h,slope,run:(h+width*.36)/slope,style,cover:house.finishes.roof,tone:house.tone})
 }
 for(const u of f.stacks){
   const x=(u-.5)*w,peak=eave+rise
   t.box('courses',0x986d58,x,peak+.14,ridge,.52,1.24,.54)
   t.box('masonryBase',0x5f5751,x,peak+.8,ridge,.65,.1,.67)
   t.box('enamel',0x625958,x,peak-.12,ridge,.59,.4,.61)
 }
 return {entrance,openings,eave}
}
export function construct(p,batch,floor=-.6){
 if(p.layout)return buildRow(p,batch,floor)
 const {x,z,eave,rise,ring,house}=p
 const live=!!batch
 const y=batch?(house?H(...apron(p)):H(...at(...p.entry))):0
 batch??={quad(){}}
 // The eaves template and hip template put the door at opposite ends.
 const left=p.pair&&p.s<properties.get(p.pair).s
 const mirror=p.number===29||p.number===26||p.pair&&(p.family==='eaves'?!left:left)
 const point=(u,h,v)=>{
   const [X,Z]=at(...lotPoint(p,mirror?-u:u,v))
   return [X,h+y,Z]
 }
 if(house){
   // Hold both eaves level over a sloping lot without raising either stair.
   const lift=live&&p.pair?Math.max(0,H(...apron(properties.get(p.pair)))-y):0
   const result=buildModern(batch,house,{point,floor,height:eave+lift})
   if(p.return){
     const {width:w,depth:d}=p.return
     const t=frame(batch,point).at((p.w+w)/2,0,(p.d-d)/2)
     const e=3.04,style={wall:house.parts.wall,color:house.wallTone,base:.34,
       foot:house.palette.plinth.color,skirt:house.palette.plinth.key,trim:0xe3ddd3,seed:p.id}
     for(const sign of [-1,1])facade(t.at(0,0,sign*d/2,sign===1?0:Math.PI),w,floor,e,
       [{x:0,w:1.56,y:1.64,h:1.35}],style)
     facade(t.at(w/2,0,0,Math.PI/2),d,floor,e,[-2,2].map(x=>({x,w:1.26,y:1.64,h:1.35})),style)
     roof(t.at(0,0,0,Math.PI/2),{length:d,depth:w,front:e,peak:e+1.57,clip:1,cover:house.parts.material,tone:house.tone})
   }
   return result
 }
 const parapet=.35
 const loop=ring.map(([x,z])=>new Vector2(x,z))
 const top=ring.map(([u,v])=>{
   const [X,Z]=at(u,v)
   return [X,y+eave+parapet,Z]
 })
 for(const [i,j,k] of ShapeUtils.triangulateShape(loop,[]))
   batch.quad('standing',0xabbaba,top[k],top[j],top[i],top[i])
 const sign=ShapeUtils.isClockWise(loop)?1:-1
 for(const [i,[u,v]] of ring.entries()){
   const [b,c]=ring[(i+1)%ring.length],width=Math.hypot(b-u,c-v)
   const dx=(b-u)/width*sign,dz=(c-v)/width*sign
   const t=frame(batch,(l,h,r)=>{
     const [X,Z]=at((u+b)/2-dx*l-dz*r,(v+c)/2-dz*l+dx*r)
     return [X,y+h,Z]
   })
   const openings=[]
   if(i===p.door){
     // Three distinct covers visible on the hall in the 2025 crop.
     // Approximate the shallow pitches in the frame of the front wall.
     for(const [l,r,length,depth,peak,tone] of [
       [0,-3.1,width,6.2,1.16,0x566166],
       [-8.56,-17.05,7.24,21.8,1.03,0x9da6a8],
       [.23,-13.59,10.65,14.75,rise,0xd2d3cc]
     ])roof(t.at(l,0,r),{length,depth,front:eave+parapet,peak:eave+peak,
       over:.21,clip:1,cover:'standing',tone,folds:true})
     openings.push({x:0,y:1.25,w:2.2,h:2.5,kind:'door',frame:'oak'})
     t.box('standing',0x9ca4a1,0,3.24,1.12,6.4,.23,2.34)
     for(const side of [-1,1]){
       t.box('skim',0xe9e6d6,side*2.78,1.36,2.03,.3,3.65,.3)
       for(const k of [4.5,7.2,9.9])openings.push({x:k*side,y:2.61,w:1.48,h:1.22})
     }
   }
   facade(t,width,floor,eave,openings,
     {wall:'skim',color:0xe9e6d6,base:.32,foot:0x86827a,skirt:'ashlar',trim:0xeeeada,seed:p.id})
   t.box('standing',0xabbaba,0,eave+parapet/2,0,width+.03,parapet,.14)
 }
}
