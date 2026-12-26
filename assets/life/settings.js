import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {createAsset} from '../household/catalog.js'
import {surface} from '../household/surfaces.js'
import * as T from 'three'
import {person} from "./people.js"
import {hen} from './hens.js'
import {group,mesh,drum,box,oval} from './actors.js'
import {household} from '../../packages/world/life.js'
const wood=0x805132,iron=0x262725,cream=0xf2dfbb,white=0xfff4e6
const {PI,sin,cos}=Math
// Soft, short-range occlusion below shoes, furniture and the pottery.
function contact(p,x,z,width,depth,alpha=.44,y=.004){
 const n=48,data=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const d=((i+.5)/n-.5)**2+((j+.5)/n-.5)**2
  data[4*(j*n+i)+3]=Math.round(255*Math.max(0,1-4*d)**2)
 }
 const map=new T.DataTexture(data,n,n)
 map.magFilter=T.LinearFilter;map.needsUpdate=true
 const shadow=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map,opacity:alpha,transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2
 shadow.position.set(x,y,z)
 p.add(shadow)
}
function chair(p,guest){
 contact(p,0,.13,1.03,1.14)
 if(guest){
  // Occlusion centred on the crossed shoes, at heel and ball.
  for(const [x,z] of [[-.042,.304],[.052,.425]])contact(p,x,z,.083,.091,.9,.0003)
  for(const [x,z] of [[-.025,.423],[.012,.534]])contact(p,x,z,.15,.20,.89,.0003)
 }else for(const s of [-1,1])contact(p,s*.113,.51,.24,.46,.58)

 box(p,wood,0,.405,0,.46,.044,.44)
 for(const s of [-1,1]){
  for(const d of [-1,1])box(p,iron,s*.195,.202,d*.188,.023,.404,.023)
  box(p,iron,s*.2,.665,-.205,.023,.5,.023)
 }
 for(let i=0;i<4;i++)box(p,wood,0,.67+i*.069,-.213,.435,.054,.028)
}
export const seating={radius:.44,top:.744,offset:.802,forward:.032,guest:.009,host:.003,base:.16}
function cafe(p,place,people){
 const table=group(p)
 table.name='Table'
 const {radius,top,offset,forward}=seating
 contact(p,0,0,1.46,1.46)
 drum(table,surface('oak'),0,top-.026,0,radius,radius,.052)
 drum(table,iron,0,.35,0,.037,.045,.70)
 drum(table,iron,0,.015,0,.14,seating.base,.03)
 for(const s of [-1,1]){
  const seat=group(p,s*offset,0,0)
  seat.rotation.y=-s*PI/2
  chair(seat,s<0)
  mesh(seat,new RoundedBoxGeometry(.453,.061,.413,3,.021),surface('linen'),0,.456,0)
  const id=s<0?'guest':'host'
  seat.name=id+' chair'
  place(person(seat,id,people[id]),0,seating[id],forward)
  const cup=group(table,s*.222,top,.16)
  contact(cup,0,0,.23,.23,.57,.002)
  drum(cup,white,0,.007,0,.082,.063,.014)
  drum(cup,white,0,.053,0,.043,.031,.076)
  drum(cup,0x351604,0,.092,0,.038,.038,.002)
  mesh(cup,new T.TorusGeometry(.02,.005,8,20),white,s*.045,.057,0)
 }
 box(p,surface('plaster'),-4,1.8,-2.86,11,3.6,.32)
 for(let i=-3;i<1;i++){
  const x=i*2
  box(p,new T.MeshStandardMaterial({color:0x4f6565,metalness:.6,roughness:.18}),x,1.45,-2.66,1.72,2,.1)
  for(const j of [-1,0,1])box(p,0x493527,x+.85*j,1.45,-2.59,.062,2.1,.09)
  for(const j of [-1,1])box(p,wood,x,1.45+j,-2.58,1.8,.095,.17)
  box(p,wood,x,2,-2.58,1.8,.041,.054)
 }
 for(let i=0;i<41;i++){
  const x=1.39-i*.233,c=i%2?0x275745:white
  box(p,c,x,2.92,-1.77,.234,.035,2.08).rotation.x=.28
  box(p,c,x,2.54,-.78,.234,.2,.029)
 }
 for(const x of [-2,1.39]){
  drum(p,0xaa5632,x,.263,-1.5,.29,.19,.525)
  for(let i=0;i<42;i++){
   oval(p,0x4b6428,x+.22*sin(i),.58+.11*cos(i*8),-1.5+.19*cos(i),.093,.105,.079)
   oval(p,i%2?0xbe332a:0xd64939,x+.21*sin(i),.739+.094*cos(i*8),-1.5+.2*cos(i),.041,.047,.045)
  }
 }
}
function farm(p,place,people){
 const cart=group(p,-2.65,0,-2.62),model=household()
 model(cart,'cart');model(group(cart,2.3,0,0),'horse')
 const farmer=person(p,'farmer',people.farmer)
 place(farmer,-.52,0,.12,.73)
 contact(farmer.root,0,.05,.95,.74)
 for(const [i,x,z] of [[0,1.25,.15],[1,1.9,.64],[2,1.55,1.26]]){
  const bird=hen(p,people[i===1?'hen-white':'hen-brown'],i*1.31)
  bird.root.name=i?'flock'+i:'hen'
  place(bird,x,0,z,-1+i*2)
  contact(bird.root,0,0,.34,.44,.56,.001)
 }
 for(let i=0;i<12;i++)box(p,wood,2.7+i*.99,.56,-2,.105,1.12,.108)
 for(const y of [.42,.91])box(p,wood,8.25,y,-2,11.2,.099,.06)
 // A drift of individual cut stalks.
 const hay=new T.InstancedMesh(new T.CylinderGeometry(.002,.003,1,4),new T.MeshStandardMaterial(),4200)
 const m=new T.Object3D(),loose=[]
 for(let i=0;i<hay.count;i++){
  const r=.92*Math.sqrt(i/hay.count)
  m.position.set(.32+r*sin(i*4),.015+.17*(1-r)**2*(1+sin(i)),1.2+r*cos(i*4)*.57)
  if(m.position.z<1.08&&Math.abs(m.position.x-.44)<.46)loose.push([i,m.position.clone()])
  m.rotation.set(0,i*1.01,PI/2+.046*sin(i*7))
  m.scale.y=.29+.18*cos(i*3)
  m.updateMatrix();hay.setMatrixAt(i,m.matrix);hay.setColorAt(i,new T.Color().setHSL(.1+.025*sin(i),.47,.39+.17*cos(i)))
 }
 hay.name='Hay'
 p.add(hay)
 // Bend the loose fringe beneath the moving rake. Recompute from the
 // undisturbed positions so reversing the playhead never accumulates drift.
 const rake=farmer.root.getObjectByName('Hay rake')
 const point=new T.Vector3(),matrix=new T.Matrix4()
 return ()=>{
  if(!hay.visible)return
  p.worldToLocal(rake.getWorldPosition(point))
  const load=T.MathUtils.clamp((.18-point.y)/.085,0,1)
  for(const [i,{x,y,z}] of loose){
   const d=((x-point.x)/.37)**2+((z-point.z)/.24)**2
   const bend=load*Math.max(0,1-d)**2
   hay.getMatrixAt(i,matrix)
   matrix.setPosition(x-.036*bend,Math.max(.008,y*(1-.6*bend)),z-.052*bend)
   hay.setMatrixAt(i,matrix)
  }
  hay.instanceMatrix.needsUpdate=true
 }
}
export function setting(p,old,map,people){
 const actors=[]
 function place(a,x=0,y=0,z=0,yaw=0){
  actors.push(a);a.root.position.set(x,y,z);a.root.rotation.y=yaw
 }
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(15,15);map.colorSpace=T.SRGBColorSpace
 const floor=mesh(p,new T.PlaneGeometry(48,48),new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.023}),0,0,0)
 floor.rotation.x=-PI/2;floor.castShadow=false
 const stage=group(p)
 const respond=old?farm(stage,place,people):cafe(stage,place,people)
 const walkerId=old?'neighbour':'pedestrian'
 const walker=person(stage,walkerId,people[walkerId])
 place(walker)
 contact(walker.root,0,.05,.71,.94)
 const house=createAsset(old?'H1':'H3')
 house.position.set(old?-5:5,0,-11)
 stage.add(house)
 if(old){
  const grass=new T.InstancedMesh(new T.ConeGeometry(.004,1,3),new T.MeshStandardMaterial(),26000)
  let count=0
  const stem=new T.Object3D()
  for(let i=0;i<grass.count;i++){
   const x=sin(i*317)*7,z=cos(i*109)*6,r=Math.hypot(x,z)
   if(r<2.23+.23*cos(4*x+z))continue
   const h=(.065+.055*sin(i*57))*(1+.42*cos(5*x+z))
   stem.position.set(x,h*.44,z)
   stem.rotation.set(.42*cos(i),i,.4*sin(i*17))
   stem.scale.y=h;stem.updateMatrix()
   grass.setMatrixAt(count,stem.matrix)
   grass.setColorAt(count++,new T.Color().setHSL(.18+.04*sin(i),.44,.17+.09*cos(i)))
  }
  grass.count=count
  stage.add(grass)
 }
 function update(t){
  const u=(t*1.1+(old?.35:5.6))%22
  walker.root.position.set(u<11?u-5.5:16.5-u,0,old?-4.24:-.83)

  walker.root.rotation.y=u<11?PI/2:-PI/2
  for(const a of actors)if(a.root.visible&&a.root.parent.visible)a.update(t)
  respond?.()
 }
 function isolate(id){
  const keep={farmer:['farmer','Hay'],hen:['hen'],guest:['guest chair','Table']}
  for(const obj of stage.children)obj.visible=!id||keep[id].includes(obj.name)
 }
 return {update,isolate}
}
