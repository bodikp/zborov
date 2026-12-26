import * as T from 'three'
import {mesh} from './actors.js'
import {rakePose} from './people.js'
import {seconds,studies} from './studies.js'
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
 hay.castShadow=hay.receiveShadow=true
 stage.add(hay)
 // Stems in the same handful tend to lie together, with broken lengths
 // and crosswise strays. More weathered, darker straw below the surface.
 for(let i=0;i<hay.count;i++){
  const j=Math.floor(i/6),r=.89*Math.sqrt(j*6/hay.count)
  const x=.38+r*sin(j*4)+.053*cos(i*3.2),z=1.033+r*cos(j*4)*.56+.047*sin(i*2.4)
  const layer=.5+.45*sin(i*22.3)
  const y=.014+(.013+.201*(1-r)**2)*layer
  m.position.set(x,y,z)
  const yaw=j*1.08+.38*sin(i*7)
  m.rotation.set(0,yaw,PI/2+.047*sin(i*7),'YXZ')
  m.scale.y=.27+.15*cos(i*3)+.06*sin(j*1.34)
  m.updateMatrix()
  hay.setMatrixAt(i,m.matrix)
  hay.setColorAt(i,new T.Color().setHSL(.096+.032*sin(i*7),.42+.11*cos(j),.19+.15*layer+.109*cos(i)))
  if(z<1.21&&Math.abs(x-.44)<.57)loose.push([i,x,y,z,m.quaternion.clone(),m.scale.y])
 }
 // Integrate contact once at the study rate. A stem can stay caught
 // after the teeth rise. It then slips, rolls off and settles in the
 // loose windrow. Run in the cycle before recording to avoid a hard reset.
 const {frames,fps}=studies.farmer
 const path=Array.from({length:frames},(_,i)=>{
  const [x,y,z]=rakePose(strokes,i/fps)
  const p=new T.Vector3(.236+x*.49,.84*Math.max(0,y+.09),.955+z*.55)
  return stage.worldToLocal(farmer.root.localToWorld(p))
 })
 const smooth=T.MathUtils.smoothstep
 const samples=new Float32Array(frames*loose.length*3)
 for(const [j,[i,x,y,z]] of loose.entries()){
  const slip=.85+.14*sin(i*2.3)
  const spring=.021+.007*cos(i*3.2)
  // Stalks near the top of the pile slip over the crossbar. The teeth
  // carry more of the lower layer through the lift.
  const carried=1-.68*smooth(y,.075,.165)
  let drag=0,vel=0,lift=0,hold=0
  for(let step=-4*frames;step<frames;step++){
   const frame=(step+4*frames)%frames
   const p=path[frame],last=path[(frame+frames-1)%frames]
   const pull=(last.x-p.x)*.667+(last.z-p.z)*.745
   const dx=x-p.x,dz=z-p.z
   const along=dx*.667+dz*.745-.93*drag
   const across=dx*.745-dz*.667
   const under=(1-smooth(Math.abs(along),.041,.16))*(1-smooth(Math.abs(across),.20,.345))
   const touch=under*(1-smooth(p.y-y,.003,.085))
   const resist=touch*smooth(pull,-.004,.018)
   hold=Math.max(touch,hold*(.82+.1*slip))
   // Pull back more strongly than the outward combing stroke. Damping
   // carries the load past a change in direction without a sudden recoil.
   vel=.58*vel+.42*(pull*(.13*touch+1.17*resist)*slip-spring*drag)
   drag=clamp(drag+vel,-.023,.315)
   const caught=hold*slip*smooth(drag,.001,.046)
   const bundle=.32+.68*(.5+.5*sin(Math.floor(i/6)*7.19))**4
   // The swept stems form a ridge in front of the teeth. On the
   // return stroke a few tufts ride up, then fall across the ridge.
   const ridge=smooth(drag,.045,.23)*(1-smooth(y,.07,.14))
   const rise=.081*ridge*bundle+caught*carried*(.034+1.05*bundle*p.y)-y*.48*touch
   lift+=.61*(rise-lift)
   if(step< -frames)continue
   // Blend two adjacent settled passes. At the wrap the last integrated
   // sample is followed by its true successor, including marginal catches.
   const k=3*(frame*loose.length+j)
   const w=step<0?1:1-smooth(frame,0,frames-1)
   samples[k]+=w*(drag-samples[k])
   samples[k+1]+=w*(lift-samples[k+1])
   samples[k+2]+=w*(caught-samples[k+2])
  }
 }
 const axis=new T.Vector3(0,1,0),tilt=new T.Vector3(.745,0,-.667),roll=new T.Quaternion()
 return t=>{
  if(!hay.visible)return
  const moment=t%seconds('farmer')*fps,frame=Math.floor(moment)%frames
  const u=moment-Math.floor(moment)
  const a=3*frame*loose.length,b=3*((frame+1)%frames)*loose.length
  const value=i=>T.MathUtils.lerp(samples[a+i],samples[b+i],u)
  for(const [j,[i,x,y,z,q,length]] of loose.entries()){
   const k=j*3,drag=value(k),lift=value(k+1),caught=value(k+2)
   const sway=.23*drag*sin(7*i)
   m.position.set(x-.667*drag+.745*sway,Math.max(.011,y+lift),z-.745*drag-.667*sway)
   m.scale.y=length
   m.quaternion.setFromAxisAngle(axis,drag*(1.45*sin(i*7)-1.1))
    .multiply(roll.setFromAxisAngle(tilt,caught*.42*sin(i*3))).multiply(q)
   m.updateMatrix();hay.setMatrixAt(i,m.matrix)
  }
  hay.instanceMatrix.needsUpdate=true
 }
}
