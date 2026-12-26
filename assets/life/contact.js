import * as T from 'three'
import {mesh} from './actors.js'
import {rakePose} from './people.js'
import {seconds} from './studies.js'
import {surface} from '../household/surfaces.js'

const {sin,cos,PI}=Math
const clamp=T.MathUtils.clamp

// Round the corners of a subdivided linen pad, retaining a grid across the
// seat. Store pressure in the fabric shading and compress the side wall too.
export function cushion(seat,actor){
 const g=new T.BoxGeometry(.453,.061,.413,32,8,30)
 const {position}=g.attributes,p=new T.Vector3(),near=new T.Vector3()
 const extent=new T.Vector3(.2075,.0115,.1875),min=extent.clone().negate()
 const colour=new T.BufferAttribute(new Float32Array(3*position.count),3)
 g.setAttribute('color',colour)
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i)
  near.copy(p).clamp(min,extent)
  p.sub(near).setLength(.019).add(near)
  position.setXYZ(i,p.x,p.y,p.z)
 }
 const rest=position.clone()
 const fabric=surface('linen').clone()
 fabric.vertexColors=true
 const pad=mesh(seat,g,fabric,0,.456,0)
 pad.name='Seat cushion'
 // Read only the area of denim or trouser cloth near the seat at bind.
 const skin=actor.root.getObjectsByProperty('isSkinnedMesh',true).find(o=>o.material.name.endsWith('_body'))
 seat.updateWorldMatrix(true,false)
 seat.updateMatrixWorld(true)
 const probes=[]
 const transform=new T.Matrix4()
 function local(){transform.copy(seat.matrixWorld).invert().multiply(skin.matrixWorld)}
 local()
 for(let i=0;i<skin.geometry.attributes.position.count;i++){
  skin.getVertexPosition(i,p).applyMatrix4(transform)
  if(p.y>.4&&p.y<.56&&Math.abs(p.x)<.23&&Math.abs(p.z)<.26)probes.push([i,p.clone()])
 }
 return ()=>{
  if(!seat.visible)return
  seat.updateWorldMatrix(true,false)
  seat.updateMatrixWorld(true)
  local()
  for(const [i,point] of probes)skin.getVertexPosition(i,point).applyMatrix4(transform)
  for(let i=0;i<rest.count;i++){
   const x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i)
   let depth=0
   for(const [,point] of probes){
    const r2=(x-point.x)**2+(z-point.z)**2
    depth=Math.max(depth,.487-point.y-1.75*r2)
   }
   depth=Math.min(depth,.044)
   const h=(y+.0305)/.061
   position.setY(i,y-h*depth)
   const shade=(1-.61*h*T.MathUtils.smoothstep(depth,0,.026))*(.78+.22*h)
   colour.setXYZ(i,shade,shade,shade)
  }
  colour.needsUpdate=position.needsUpdate=true
  g.computeVertexNormals()
 }
}

// A bowed, tapering cut stem. The two sides of a bend catch light differently.
function stalk(){
 const g=new T.CylinderGeometry(.00065,.0022,1,3,3,true)
 const a=g.attributes.position
 for(let i=0;i<a.count;i++){
  const u=a.getY(i)+.5
  a.setX(i,a.getX(i)+.011*sin(PI*u))
  a.setZ(i,a.getZ(i)+.014*sin(2*PI*u))
 }
 g.computeVertexNormals()
 return g
}

export function hayfield(stage,farmer,strokes){
 const hay=new T.InstancedMesh(stalk(),new T.MeshStandardMaterial({roughness:.92}),4608)
 const m=new T.Object3D(),loose=[]
 hay.name='Hay'
 stage.add(hay)
 // Stems in the same handful tend to lie together, with broken lengths
 // and crosswise strays. More weathered, darker straw below the surface.
 for(let i=0;i<hay.count;i++){
  const j=Math.floor(i/6),r=.89*Math.sqrt(j*6/hay.count)
  const x=.32+r*sin(j*4)+.053*cos(i*3.2),z=1.2+r*cos(j*4)*.57+.047*sin(i*2.4)
  const layer=.5+.45*sin(i*22.3)
  const y=.014+(.012+.29*(1-r)**2)*layer
  m.position.set(x,y,z)
  const yaw=j*1.08+.38*sin(i*7)
  m.rotation.set(0,yaw,PI/2+.047*sin(i*7),'YXZ')
  m.scale.y=.27+.15*cos(i*3)+.06*sin(j*1.34)
  m.updateMatrix()
  hay.setMatrixAt(i,m.matrix)
  hay.setColorAt(i,new T.Color().setHSL(.096+.032*sin(i*7),.42+.11*cos(j),.22+.18*layer+.109*cos(i)))
  if(z<1.16&&Math.abs(x-.44)<.49)loose.push([i,x,y,z,m.quaternion.clone(),m.scale.y])
 }
 // Look back along the captured path for a loaded draw. Time offsets are
 // measured in seconds so playback and direct frame seeks always agree.
 const loop=seconds('farmer')
 function at(t){
  const [x,y,z]=rakePose(strokes,(t+loop)%loop)
  const point=new T.Vector3(.236+x*.49,.84*Math.max(0,y+.09),.955+z*.55)
  return stage.worldToLocal(farmer.root.localToWorld(point))
 }
 const axis=new T.Vector3(0,1,0)
 return t=>{
  if(!hay.visible)return
  const now=at(t),recent=at(t-.075),start=at(t-.31)
  const travel=start.clone().sub(recent)
  const draw=clamp((travel.x*.667+travel.z*.745)/.18,0,1)
  const load=clamp(1-now.y/.11,0,1)
  const centre=now.clone().lerp(start,.45)
  for(const [i,x,y,z,q,length] of loose){
   const dx=x-centre.x,dz=z-centre.z
   const along=dx*.667+dz*.745,across=dx*.745-dz*.667
   const influence=Math.max(0,1-(across/.41)**2-(along/.24)**2)
   const catchment=influence*load
   const drag=influence*draw*(.23+.77*load)*(.75+.22*sin(i))
   m.position.set(x-travel.x*drag,Math.max(.011,y*(1-.56*catchment)+drag*.055),z-travel.z*drag)
   m.scale.y=length
   m.quaternion.setFromAxisAngle(axis,drag*sin(i*7)*.78).multiply(q)
   m.updateMatrix();hay.setMatrixAt(i,m.matrix)
  }
  hay.instanceMatrix.needsUpdate=true
 }
}
