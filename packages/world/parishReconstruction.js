// The 2026 parish assembly in the surveyed frame of the chapel.
// The coefficients below are reconstruction estimates from base14. They
// preserve its camera frame and are not surveyed dimensions.
import {Group,Matrix4,MeshStandardMaterial,DoubleSide} from 'three'
import {churchFinishes} from '../../assets/materials/church.js'
import {at,angle,k} from './atlas.js'
import {places as frames,towerOffset} from './insideVillage.js'
import {parishDoorLeaf} from './parishFinish.js'
import {glazedDoor,innerDoor,cupPosition,lampPoint,westVault,vaultSegments} from './parishInterior.js'
import {painter} from './villageCraft.js'
import {sculpture,sculptureMarks} from './parishSculpture.js'
import {sideAnnex,westReturns} from './parishAnnex.js'

export const entrance={halfWidth:1.30,spring:2.12,crown:3.47,front:1.08,floor:.116}
export const dimensions={
 entrance,vaultX,sculpture,
 local:[0.7152556524279747,0.9235694881335965,0.6328914298911898],
 factor:0.8639186717046872,
 shift:towerOffset,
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
 // Two arched lights in the sanctuary. LM-153 constrains their projection
 // from the nave. The depth of the splays and the outer faces are inferred.
 lancets:{z:-26.793,throat:-28.655,head:7.10,r:.186,centres:[-1.55,1.89]},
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
function towerLevel(y){
 const {knots}=dimensions
 let j=1
 while(j<knots.length-1&&y>knots[j][0])j++
 const [b,B]=knots[j-1],[t,T]=knots[j]
 return B+(y-b)*(T-B)/(t-b)
}

function towerShift(x,y){
 const {factor,shift,local:[portal]}=dimensions
 const door=ramp((3.5-Math.abs(x))/1.9)*ramp((6.25-y)/.85)
 return shift+x*(factor-1+door*(portal-factor))
}

// Section widths were inferred in the frame of the opening. Invert
// the smooth blend into the broader tower at the sides of the web.
function vaultX(x,y){
 const target=dimensions.local[0]*x+dimensions.shift
 let lo=-3,hi=3
 for(let i=0;i<30;i++){
  const u=(lo+hi)/2
  if(u+towerShift(u,y)<target)lo=u
  else hi=u
 }
 return (lo+hi)/2
}

function align(vertices,annex){
 const {shift,axis,roof,local:[,depth,offset]}=dimensions
 for(let i=0;i<vertices.length;i+=3){
  const y=vertices[i+1]-h,px=(vertices[i]-X)*scale,pz=(vertices[i+2]-Z)*scale
  const x=c*px-s*pz,z=s*px+c*pz
  const mix=ramp((z+10)/5)
  const delta=axis.slope*Math.max(0,z+axis.pivot)
  let U=x+mix*towerShift(x,y)
  if(annex)U=x+delta
  else if(x>4.5&&z<-3.4)U=Math.min(U,x+delta*ramp((x-4.5)/1.2))
  // Allow the interior to narrow without pulling the outside faces in.
  // Keep the reveal, spandrel and jamb at one width all the way to
  // the chancel ceiling. Fading the jamb out at the eaves left a wedge
  // through the wall above each light when seen from the east.
  const chancel=z< -25.35&&Math.abs(x)<4.45
  const limit=chancel||z< -19.9&&z> -21.1?10.2:9.4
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
  const nave=y<13.15?y*.755:9.92825+(y-13.15)*.96+Math.max(0,y-17.84)*.15
  const mapped=mix*towerLevel(y)+(1-mix)*nave
  // Level the continuous eaves above the oratory without moving its hips.
  const weight=z< -3.4&&z> -24.1&&Math.abs(x)>5.85?
   ramp(Math.min((y-9.46)/(10.3-9.46),(12.25-y)/1.25)):0
  const level=roof.level+(y-9.72-roof.eave)*.755
  vertices[i+1]=h+mapped+weight*(level-mapped)
 }
}

function innerLeaf(side){
 const group=new Group(),brush=painter({},group,[],'St Margaret inner leaves')
 brush.frame(u,v,a,h)
 glazedDoor(brush,side)
 brush.finish()
 return group
}

// Apply the hinge rotation *after* the site correction. Rotating in
// painter coordinates would stretch a folded door along the depth axis.
function fold(vertices,side,inside){
 const {shift,local:[width,depth,offset]}=dimensions
 const x=shift+width*side*(inside?.87:.973),z=offset+depth*(inside?2.88:4.135)
 const px=X+(c*x+s*z)/scale,pz=Z+(c*z-s*x)/scale
 const out=vertices.slice()
 for(let i=0;i<vertices.length;i+=3){
  out[i]=px-side*(vertices[i+2]-pz)
  out[i+2]=pz+side*(vertices[i]-px)
 }
 return out
}

export const parishFrame=new Matrix4().makeRotationY(-a-angle)
 .multiply(new Matrix4().makeTranslation(-X,-h,-Z))

// Preserve world-space placement and the receiver order of the bake.
// The metric material coordinates use the same local frame as Cycles.
export function parishMaterials(group,redraw){
 const children=[]
 group.traverse(mesh=>{
  if(!mesh.isMesh)return
  children.push(mesh)
  const previous=mesh.material
  mesh.material=new MeshStandardMaterial({side:DoubleSide,vertexColors:true})
  if(previous.userData.clearPane){
   mesh.material.userData.clearPane=true
   mesh.material.depthWrite=false
  }
  previous.dispose()
 })
 return churchFinishes('zborov',{children},g=>{
  g.applyMatrix4(parishFrame)
  g.computeVertexNormals()
 },redraw)
}

// Build each batch once. The renderer uses the fitted float buffers, while
// registration tools can observe the same vertices before float rounding.
function fit(root,role,record,{returns=false,side,open}={}){
 const meshes=[]
 root.traverse(m=>{if(m.isMesh)meshes.push(m)})
 for(const mesh of meshes){
  // The new hinged leaves replace the old fixed pane across the opening.
  if(mesh.name==='St Margaret · glass'){
   mesh.removeFromParent()
   mesh.geometry.dispose()
   mesh.material.dispose()
   continue
  }
  const g=mesh.geometry,{position,color}=g.attributes
  let vertices=Array.from(position.array)
  if(role!=='chapel'&&!returns)align(vertices,role==='annex')
  const emit=(key,points)=>record?.({role:key,name:mesh.name,vertices:points,
   faces:Array.from(g.index.array),colours:color.array})
  if(side){
   const folded=fold(vertices,side,role==='inner')
   emit(role+'Shut',vertices)
   emit(role+'Folded',folded)
   if(open)vertices=folded
   roleForDoor(mesh,role+(open?'Folded':'Shut'))
  }else{
   mesh.userData.role=role
   emit(role,vertices)
  }
  if(role!=='chapel'){
   position.array.set(vertices)
   g.computeVertexNormals()
   g.computeBoundingBox()
   g.computeBoundingSphere()
  }
 }
}
function roleForDoor(mesh,role){
 mesh.userData.role=role
 if(mesh.name.endsWith(' · glass')){
  Object.assign(mesh.material,{transparent:true,opacity:.19,depthWrite:false,roughness:.061})
  mesh.material.userData.clearPane=true
  mesh.material.onBeforeCompile=()=>{}
 }
}

export function parishDoors(open,record){
 const group=new Group()
 for(const side of [-1,1]){
  const outer=parishDoorLeaf(frames[2],side),inner=innerLeaf(side)
  fit(outer,side>0?'right':'left',record,{side,open})
  fit(inner,'inner',record,{side,open})
  group.add(...outer.children,...inner.children)
 }
 return group
}

// Fit collision footprints with the same nonlinear site correction as the
// walls. Keep the corners as a polygon as the mapping can shear a rectangle.
function fitBody(body,annex){
 const {x,z,y,y2,w,d,a}=body
 const points=body.ring??[[1,1],[-1,1],[-1,-1],[1,-1]].map(([u,v])=>[
  x+(u*w*Math.cos(a)+v*d*Math.sin(a))/2,z+(v*d*Math.cos(a)-u*w*Math.sin(a))/2])
 const base=points.flatMap(([u,v])=>[u,y,v]),top=points.flatMap(([u,v])=>[u,y2,v])
 align(base,annex)
 align(top,annex)
 const heights=arr=>points.map((_,i)=>arr[3*i+1])
 return {landmark:'margaret',ring:points.map((_,i)=>[base[i*3],base[i*3+2]]),y:Math.min(...heights(base)),y2:Math.max(...heights(top))}
}

// Supply the actual fitted surfaces to the town footprint audit. The painter
// emits the base geometry before alignment, including the old fixed pane.
export function recordParish(root,recordFace){
 root.traverse(m=>{
  if(!m.isMesh)return
  const p=m.geometry.attributes.position,key=m.name.split(' · ').at(-1)
  const point=i=>[p.getX(i),p.getY(i),p.getZ(i)]
  for(let i=0;i<p.count;i+=4)recordFace('51103422',key,point(i),point(i+1),point(i+2),point(i+3))
 })
}

export function fitParish(church,chapel,bodies,solids,record){
 const returns=church&&westReturns(frames[2])
 if(church){
  fit(returns,'annex',record,{returns:true})
  fit(church,'church',record)
  church.add(returns)
  for(const body of bodies)solids.push(fitBody(body,false))
 }
 if(chapel)fit(chapel,'chapel',record)
 if(church){
  const annexBodies=[]
  const annex=sideAnnex(frames[2],dimensions,annexBodies)
  fit(annex,'annex',record)
  church.add(annex)
  for(const body of annexBodies)solids.push(fitBody(body,true))
 }
}

// Points at the passage end of the vestibule. Use the same local mapping
// as the corresponding arch and floor vertices, before projection.
function passagePoint([x,y,z]){
 const {shift,local:[width,depth,offset]}=dimensions
 return [shift+width*x,y*width,offset+z*depth]
}
// Survey frame at the narrowest section of each east window. The
// painted surfaces of the church interior use a different local scale.
export function chancelMarks(){
 const {centres,head,throat}=dimensions.lancets
 return centres.map(x=>[x*.755,head*.755,throat])
}

export function entranceMarks(){
 const {halfWidth:r,spring,crown,front:z,floor}=entrance
 return [[0,crown,z],[r,spring,z],[-r,spring,z],[r,floor,z],[-r,floor,z]].map(passagePoint)
}

export function vestibuleMarks(){
 const {spring,rail,foot}=innerDoor
 const [top,left,right,lf,rf]=entranceMarks()
 const pair=(x,y,z)=>[1,-1].map(side=>passagePoint([side*x,y,z]))
 return [
  passagePoint([0,spring+.934,2.806]),passagePoint([0,3.409,2.663]),top,
  ...pair(.87,spring,2.88),...pair(.87,foot,2.88),left,right,lf,rf,...pair(.828,rail,2.83)
 ]
}

// LM-154 rim centres follow the geometry. Keep the ceiling rose, top
// casting and pendant tip separate from the rim measurements.
export function lampMarks(){
 const {local:[width,depth]}=dimensions
 const cups=Array.from({length:12},(_,i)=>{
  const [t,r,y]=cupPosition(i)
  return passagePoint(lampPoint([r*Math.cos(t),y,r*Math.sin(t)],width/depth))
 })
 return {cups,stem:[5.584,4.55,3.274].map(y=>passagePoint(lampPoint([0,y,0],width/depth)))}
}

// Closed right leaf. The frame corners are behind the applied moulding.
// Keep both locations explicit for the portal registration audit.
export function portalMarks(){
 const pair=(x,y,z)=>[-x,x].map(u=>passagePoint([u,y,z]))
 return {
  shelf:pair(1.31,3.813,4.36),
  imposts:pair(1.315,2.663,4.53),
  frame:[.17,.83].map(x=>passagePoint([x,.328,4.17])),
  lip:[.187,.813].map(x=>passagePoint([x,.345,4.187])),
 }
}

// Sample actual strip vertices along the two plaster breaks for the
// development profile check. At the crown the tower scale changes.
export function vaultProfiles(){
 return [1,-1].map(side=>Array.from({length:vaultSegments+1},(_,i)=>
  westVault(side,Math.sin(i*Math.PI/(2*vaultSegments)),dimensions).map(([x,y,z])=>{
   const [,depth,offset]=dimensions.local
   return [x+towerShift(x,y),towerLevel(y),z+offset+z*(depth-1)]
  })
 ))
}

// The shelf and figure controls share the corrected scale of the wall.
export function figureMarks(carrier){
 const {local:[width,depth,offset],shift}=dimensions
 return sculptureMarks(carrier).map(([x,y,d])=>[
  shift+width*x,y*width,entrance.front*depth+offset-d*width,
 ])
}
