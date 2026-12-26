import {createAsset} from '../household/catalog.js'
import {shelterbelt} from '../scenes/woodland.js'
import * as T from 'three'
import {inhabitant,hen,group,mesh,drum,box,oval} from './actors.js'
import {household} from '../../packages/world/life.js'
const wood=0x805132,iron=0x262725,cream=0xf2dfbb,white=0xfff4e6
const {PI,sin,cos}=Math
function chair(p){
 box(p,wood,0,.427,0,.46,.045,.44)
 for(const s of [-1,1]){
  for(const d of [-1,1])box(p,iron,s*.195,.213,d*.188,.023,.426,.023)
  box(p,iron,s*.2,.665,-.205,.023,.5,.023)
 }
 for(let i=0;i<4;i++)box(p,wood,0,.67+i*.069,-.213,.435,.054,.028)
}
function cafe(p,place){
 drum(p,wood,0,.74,0,.474,.474,.052)
 drum(p,iron,0,.36,0,.037,.045,.72)
 drum(p,iron,0,.015,0,.26,.28,.03)
 for(const s of [-1,1]){
  const seat=group(p,s*.745,0,0)
  seat.rotation.y=-s*PI/2
  chair(seat)
  place(inhabitant(seat,'sit',{woman:s<0,phase:s*1.4,shirt:s<0?0xa64924:0x174443,pants:s<0?0x354865:0x776a50}))
  const cup=group(p,s*.256,.766,.04)
  drum(cup,white,0,.007,0,.082,.063,.014)
  drum(cup,white,0,.053,0,.043,.031,.076)
  drum(cup,0x351604,0,.092,0,.038,.038,.002)
  mesh(cup,new T.TorusGeometry(.02,.005,8,20),white,s*.045,.057,0)
 }
 box(p,cream,-4,1.8,-2.86,11,3.6,.32)
 for(let i=-3;i<1;i++){
  const x=i*2
  box(p,0x273838,x,1.45,-2.66,1.72,2,.1)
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
function farm(p,place){
 const cart=group(p,-2.65,0,-2.62),model=household()
 model(cart,'cart');model(group(cart,2.3,0,0),'horse')
 place(inhabitant(p,'rake',{period:true,shirt:0xdfd3b4,pants:0x4a4236}),-.52,0,.12,.73)
 for(const [i,x,z] of [[0,1.25,.15],[1,1.9,.64],[2,1.55,1.26]]){
  place(hen(p,i*1.4,[0x923e19,white,0xbb7337][i]),x,0,z,-1+i*2)
 }
 for(let i=0;i<12;i++)box(p,wood,2.7+i*.99,.56,-2,.105,1.12,.108)
 for(const y of [.42,.91])box(p,wood,8.25,y,-2,11.2,.099,.06)
 // A drift of individual cut stalks.
 const hay=new T.InstancedMesh(new T.CylinderGeometry(.002,.003,1,4),new T.MeshStandardMaterial(),4200)
 const m=new T.Object3D()
 for(let i=0;i<hay.count;i++){
  const r=.92*Math.sqrt(i/hay.count)
  m.position.set(.32+r*sin(i*4),.015+.17*(1-r)**2*(1+sin(i)),1.2+r*cos(i*4)*.57)
  m.rotation.set(0,i*1.01,PI/2+.046*sin(i*7))
  m.scale.y=.29+.18*cos(i*3)
  m.updateMatrix();hay.setMatrixAt(i,m.matrix);hay.setColorAt(i,new T.Color().setHSL(.1+.025*sin(i),.47,.39+.17*cos(i)))
 }
 p.add(hay)
}
export function setting(p,old,map){
 const actors=[]
 function place(a,x=0,y=0,z=0,yaw=0){
  actors.push(a);a.root.position.set(x,y,z);a.root.rotation.y=yaw
 }
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(15,15);map.colorSpace=T.SRGBColorSpace
 const floor=mesh(p,new T.PlaneGeometry(48,48),new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.023}),0,0,0)
 floor.rotation.x=-PI/2;floor.castShadow=false
 if(old)farm(p,place);else cafe(p,place)
 const walker=inhabitant(p,'walk',{woman:old,period:old,shirt:old?0x876758:0x876f56})
 place(walker)
 const belt=group(p)
 shelterbelt(belt,{definition:{id:'garden'},elevation:()=>0},true)
 belt.scale.set(.46,.69,.46)
 const house=createAsset(old?'H1':'H3')
 house.position.set(old?-5:5,0,-11)
 p.add(house)
 if(old){
  const grass=new T.InstancedMesh(new T.ConeGeometry(.013,1,3),new T.MeshStandardMaterial(),26000)
  const stem=new T.Object3D()
  for(let i=0;i<grass.count;i++){
   const x=sin(i*317)*7,z=cos(i*109)*6,r=Math.hypot(x,z)
   const h=(.065+.055*sin(i*57))*(r<2.1?.12:1+.42*cos(5*x+z))
   stem.position.set(x,h*.44,z)
   stem.rotation.set(.42*cos(i),i,.4*sin(i*17))
   stem.scale.y=h;stem.updateMatrix()
   grass.setMatrixAt(i,stem.matrix)
   grass.setColorAt(i,new T.Color().setHSL(.17+.04*sin(i),.49,.25+.12*cos(i)))
  }
  p.add(grass)
 }
 return t=>{
  const u=t*1.09%22
  walker.root.position.set(u<11?u-5.5:16.5-u,0,old?-4.24:-.83)

  walker.root.rotation.y=u<11?PI/2:-PI/2
  actors.forEach(a=>a.update(t))
 }
}
