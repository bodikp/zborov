// One neutral parish assembly in the surveyed frame of the chapel.
// The coefficients below are reconstruction estimates from base14. They
// preserve its camera frame and are not surveyed dimensions.
import {Group} from 'three'
import {at,angle,k} from './atlas.js'
import {landmarks,frames} from './heritage.js'
import {parishDoorLeaf} from './parishFinish.js'
import {glazedDoor} from './parishInterior.js'
import {painter} from './villageCraft.js'
import {sideAnnex} from './parishAnnex.js'

export const entrance={halfWidth:1.30,spring:2.12,crown:3.47,front:1.08,floor:.116}
const dimensions={
 entrance,
 local:[0.7152556524279747,0.9235694881335965,0.6328914298911898],
 factor:0.8639186717046872,
 shift:-0.9577815571590649,
 // Tower level in the original asset, fitted level in the shared scene.
 knots:[
  [-1, -0.7152556524279747],
  [0, 0],
  [5.4, 3.8623805231110637],
  [9.23, 6.738286869132934],
  [13.93, 10.32006648620196],
  [15.6, 11.734302670263956],
  [18.5, 14.346287039996012],
  [21, 16.51213113739736],
  [23.45, 18.831727690218393],
  [26, 21.645133326964718],
  [27.34, 22.77492187490631],
  [30.44, 27.448727687310683],
  [39.5, 40.01668132914198],
  [42, 42.51668132914198],
 ],
 annex:[6.075483804393483,10.01767177709642,11.55933957027688,-8.399606607742118,-8.829606607742118,-16.336829791499568,2.53185544071949,8.586724307390533],
 lights:[-9.590944432163456,2.119096950448897,2.0266142851949764],
 hips:[[9.313,-16.511],[10.92,-17.572]],
 axis:{"slope":-0.08093728306382468,"head":2.1340041330979673,"pivot":16.511,"nave":[6.04902631416674,6.485888840828262,10.586937447770673,14.368525848329195]},
 supports:[5.81,11.12],
 roof:{"eave":1.18,"ridge":0.16,"end":-17.86,"axis":-0.76,"level":7.98},
 shelfWidth:0.397,
 lancets:{"axis":0.096,"spacing":1.626,"r":0.168,"rise":0.267,"head":6.746,"z":-26.85},
 clearance:true,
 gallery:true,
 fittings:true,
 spring:4.45,
 radius:2.97,
 rise:3.04,
 frame:[-4.31,3.14,-20.06],
 beam:[4.27,3.93,-20.05],
}

// Map legacy painter coordinates into the parish survey frame. Blend the
// correction out across the tower to nave junction. The fitted south annex
// already uses the new frame, except for the skew of its long wall.
const [u,v,h,a]=frames[2], [X,Z]=at(u,v)
const c=Math.cos(a+angle),s=Math.sin(a+angle),scale=Math.sqrt(k)
const ramp=t=>Math.max(0,Math.min(1,t))
function align(vertices,annex){
 const {factor,shift,knots,axis,roof,local:[portal,depth,offset]}=dimensions
 for(let i=0;i<vertices.length;i+=3){
  const y=vertices[i+1]-h,px=(vertices[i]-X)*scale,pz=(vertices[i+2]-Z)*scale
  const x=c*px-s*pz,z=s*px+c*pz
  const mix=ramp((z+10)/5)
  const door=ramp((3.5-Math.abs(x))/1.9)*ramp((6.25-y)/.85)
  const delta=axis.slope*Math.max(0,z+axis.pivot)
  let U=x+mix*(shift+x*(factor-1+door*(portal-factor)))
  if(annex)U=x+delta
  else if(x>4.5&&z<-3.4)U=Math.min(U,x+delta*ramp((x-4.5)/1.2))
  // Allow the interior to narrow without pulling the outside faces in.
  const limit=z< -19.9&&z> -21.1?10.2:9.4
  if(!annex&&z<-4.32&&y<limit&&Math.abs(x)<5.85){
   const fade=z<-18&&z>-21.1?.78:1.25
   const weight=Math.min(1,(-z-4.32)/.64,(5.85-Math.abs(x))/fade,(limit-y)/.45)
   const centre=shift*Math.max(0,(z+25.69)/25.69)
   U+=weight*(centre+(.755-.04*mix)*x-U)
  }
  const V=annex?z:z+mix*(offset+z*(depth-1))
  vertices[i]=X+(c*U+s*V)/scale
  vertices[i+2]=Z+(c*V-s*U)/scale
  if(annex)continue
  let j=1
  while(j<knots.length-1&&y>knots[j][0])j++
  const [b,B]=knots[j-1],[t,T]=knots[j]
  const nave=y<13.15?y*.755:9.92825+(y-13.15)*.96+Math.max(0,y-17.84)*.15
  const mapped=mix*(B+(y-b)*(T-B)/(t-b))+(1-mix)*nave
  // Level the continuous eaves above the oratory without moving its hips.
  const weight=z< -3.4&&z> -24.1&&Math.abs(x)>5.85?
   ramp(Math.min((y-9.46)/(10.3-9.46),(12.25-y)/1.25)):0
  const level=roof.level+(y-9.72-roof.eave)*.755
  vertices[i+1]=h+mapped+weight*(level-mapped)
 }
}

// Compose each rigid inner leaf in its own hinge frame. The opening angle
// when folded back toward the nave is an estimate, as for the outer leaves.
function entry(folded){
 const g=new Group(),brush=painter({},g,[],'St Margaret inner leaves')
 brush.frame(u,v,a,h)
 for(const side of [-1,1]){
  const hinge=side*.87,pivot=2.88
  const {B,Q,f}=brush.turned(hinge,pivot,folded?-side*Math.PI/2:0)
  const local=([x,y,z])=>[x-hinge,y,z-pivot]
  const at=p=>f(...local(p))
  glazedDoor({
   block:(m,col,x,y,z,...args)=>B(m,col,...local([x,y,z]),...args),
   face:(m,col,a,b,c,d,shade)=>Q(m,col,...[a,b,c,d].map(local),shade),
   strip:(m,col,n,edge)=>brush.strip(m,col,n,(i,j)=>at(edge(i,j))),
   round:(m,col,x,z,y,...args)=>{
    const [X,Y,Z]=at([x,y,z])
    brush.round(m,col,X,Z,Y,...args)
   }
  },side)
 }
 brush.finish()
 return g
}

export function parishGeometry(){
 const groups=frames.map(()=>new Group())
 landmarks({},groups,[],true,true,dimensions)
 const parts=[['church',groups[2]],['chapel',groups[3]],['annex',sideAnnex(frames[2],dimensions)]]
 for(const side of [-1,1])for(const folded of [true,false]){
  const role=(side>0?'right':'left')+(folded?'Folded':'Shut')
  parts.push([role,parishDoorLeaf(frames[2],side,folded)])
 }
 parts.push(['innerShut',entry(false)],['innerFolded',entry(true)])
 const meshes=[]
 for(const [role,group] of parts)group.traverse(m=>{
  if(!m.isMesh||m.name==='St Margaret · glass')return
  const geo=m.geometry,vertices=Array.from(geo.attributes.position.array)
  if(role!=='chapel')align(vertices,role==='annex')
  meshes.push({role,name:m.name,vertices,faces:Array.from(geo.index.array)})
 })
 return meshes
}

// Points at the passage end of the vestibule. Use the same local mapping
// as the corresponding arch and floor vertices, before projection.
export function entranceMarks(){
 const {halfWidth:r,spring,crown,front:z,floor}=entrance
 return [[0,crown,z],[r,spring,z],[-r,spring,z],[r,floor,z],[-r,floor,z]].map(([x,y,z])=>{
  const {shift,local:[width,depth,offset]}=dimensions
  return [shift+width*x,y*width,offset+z*depth]
 })
}
