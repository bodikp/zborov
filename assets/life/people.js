import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {group,drum,box,mesh} from './actors.js'

const v=(...args)=>new T.Vector3(...args)
const pos=o=>o.getWorldPosition(v())
const rotation=o=>o.getWorldQuaternion(new T.Quaternion())
const bone=(model,name)=>model.getObjectByName('Bip01_'+name)
const base='assets/life/people/'
export async function loadPeople(old){
 const loader=new GLTFLoader()
 const names=old?['farmer','neighbour']:['guest','host','pedestrian']
 const files=await Promise.all(names.map(async id=>[id,await loader.loadAsync(base+id+'.glb')]))
 const people=Object.fromEntries(files)
 if(old)people.farmer.strokes=await new T.FileLoader().setResponseType('json').loadAsync(base+'rake.json')
 return people
}

// Apply a rotation in world space irrespective of the FBX bind axes.
function turn(joint,q){
 const parent=rotation(joint.parent)
 joint.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent))
 joint.updateWorldMatrix(true,true)
}
function point(joint,tip,end){
 const p=pos(joint)
 turn(joint,new T.Quaternion().setFromUnitVectors(pos(tip).sub(p).normalize(),end.clone().sub(p).normalize()))
}
function reach(model,side,tool,height,pole){
 const sign=side==='L'?1:-1
 const at=(x,y,z)=>tool.localToWorld(v(sign*x,height+y,z))
 const target=at(.074,0,-.028)
 const joint=n=>bone(model,side+'_'+n)
 const arm=joint('UpperArm'),fore=joint('Forearm'),hand=joint('Hand'),finger=joint('Finger2')
 const start=pos(arm),a=start.distanceTo(pos(fore)),b=pos(fore).distanceTo(pos(hand))

 const axis=target.clone().sub(start).normalize()
 const length=T.MathUtils.clamp(target.distanceTo(start),Math.abs(a-b)+.01,a+b-.001)
 const bend=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 const along=(a*a-b*b+length*length)/(2*length)
 const elbow=start.clone().addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)))
 point(arm,fore,elbow)
 point(fore,hand,start.clone().addScaledVector(axis,length))
 // Lay the knuckles along the shaft. Wrap the two finger segments
 // around the wood and bring the thumb around from the opposite side.
 point(hand,finger,at(-.021,0,-.028))
 const across=pos(joint('Finger1')).sub(pos(joint('Finger4')))
 const alongHand=pos(finger).sub(pos(hand)).normalize()
 const direction=at(0,-1,0).sub(at(0,0,0))
 const project=x=>x.addScaledVector(alongHand,-x.dot(alongHand)).normalize()
 turn(hand,new T.Quaternion().setFromUnitVectors(project(across),project(direction)))
 for(let i=1;i<=4;i++){
  const name='Finger'+i
  const y=tool.worldToLocal(pos(joint(name))).y-height
  point(joint(name),joint(name+'1'),at(-.026,y,.008))
  point(joint(name+'1'),joint(name+'2'),at(-.006,y,.027))
 }
 point(joint('Finger0'),joint('Finger01'),at(.029,-.026,.012))
 point(joint('Finger01'),joint('Finger02'),at(.002,-.028,.02))
}

// Retain the captured weight shift, reach, lateral sweep and shoulder turn.
// Fit a fixed-length wooden rake and solve elbows for its two grips.
function rake(root,model,strokes){
 const tool=group(root),wood=0x956338
 tool.name='Hay rake'
 drum(tool,wood,0,.86,0,.016,.018,1.72)
 box(tool,wood,0,0,0,.64,.045,.048)
 for(let i=-6;i<=6;i++)box(tool,wood,.046*i,-.029,-.034,.012,.098,.014).rotation.x=.72
 const spine=bone(model,'Spine'),head=bone(model,'Head')
 const rest=model.getObjectsByProperty('isBone',true).map(o=>[o,o.quaternion.clone()])
 return t=>{
  for(const [o,q] of rest)o.quaternion.copy(q)
  const n=strokes.length-10,u=t*27%n,i=Math.floor(u)
  const key=j=>strokes[j].map((x,k)=>j<10?T.MathUtils.lerp(strokes[n+j][k],x,j/10):x)
  const next=key((i+1)%n)
  const [x,y,z,shift,twist,tilt]=key(i).map((a,k)=>T.MathUtils.lerp(a,next[k],u-i))
  const lean=.27+.65*z-.28*y
  const bend=angle=>new T.Quaternion().setFromAxisAngle(v(1,0,0),angle)
  root.updateWorldMatrix(true,true)
  const facing=rotation(root)
  function localTurn(o,q){turn(o,facing.clone().multiply(q).multiply(facing.clone().invert()))}
  localTurn(spine,new T.Quaternion().setFromEuler(new T.Euler(lean,-twist*.64,-shift*.55,'YXZ')))
  localTurn(head,bend(.2-lean*.35))
  tool.rotation.set(-.56+tilt*.14,0,.24)
  tool.position.set(.236+x*.49,.085+Math.max(0,y+.09)*.84,.955+.55*z)
  for(const [s,h,sign] of [['L',1.165,1],['R',1.42,-1]]){
   reach(model,s,tool,h,v(sign*.65,-1,-.35).applyQuaternion(facing))
  }
 }
}
// Eyelids are paired, head-local joints in the Rocketbox facial rig.
function expression(model,id){
 const face=['guest','host'].includes(id)
 const parts=['REyeBlinkTop','LEyeBlinkTop','REyeBlinkBottom','LEyeBlinkBottom','MJaw','LMouthCorner','RMouthCorner']
 const joints=parts.map(n=>bone(model,n))
 const rest=joints.map(j=>j.position.clone())
 const offset=['guest','host','neighbour','pedestrian','farmer'].indexOf(id)*1.67
 return t=>{
  const phase=t+offset,blink=Math.exp(-(((phase%4.13-1.2)/.063)**2))
  for(let i=0;i<2;i++){
   joints[i].position.lerpVectors(rest[i],rest[i+2],.76*blink)
   joints[i+2].position.lerpVectors(rest[i+2],rest[i],.22*blink)
  }
  if(face){
   const speech=Math.max(0,Math.sin(.92*t+(id==='guest'?0:Math.PI)))
   joints[4].position.copy(rest[4]).x-=speech*(.16+.12*Math.sin(21*t)+.07*Math.sin(12*t))
   for(let i=5;i<7;i++)joints[i].position.copy(rest[i]).x+=.08+.07*Math.sin(phase*1.3)
  }
 }
}

function feltHat(model){
 const head=bone(model,'Head'),hat=group(model)
 hat.position.copy(model.worldToLocal(pos(head)))
 hat.position.y+=.157
 hat.rotation.x=-.16
 const profile=[[.001,.093],[.068,.099],[.088,.078],[.103,.011],[.112,.002],[.159,-.009],[.16,-.003],[.103,.012]]
 const crown=mesh(hat,new T.LatheGeometry(profile.map(pair=>new T.Vector2(...pair)),48),0x544336)
 crown.material.side=T.DoubleSide
 drum(hat,0x382c22,0,.025,0,.1,.105,.033)
 hat.scale.z=1.12
 head.attach(hat)
}

export function person(parent,id,asset){
 const root=group(parent),model=asset.scene
 root.name=id
 root.add(model)
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return
  o.castShadow=o.receiveShadow=true
  o.frustumCulled=false
  const m=o.material
  if(m.transparent){
   m.alphaTest=.08;m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide
  }
  if(m.map)m.map.anisotropy=8
 })
 const clip=asset.animations[0],mixer=new T.AnimationMixer(model)
 mixer.clipAction(clip).play()
 mixer.setTime(0)
 const pelvis=bone(model,'Pelvis'),head=bone(model,'Head')
 if(asset.strokes)feltHat(model)
 const animateFace=expression(model,id)
 const work=asset.strokes&&rake(root,model,asset.strokes)
 const walking=id==='pedestrian'||id==='neighbour'
 const duration=clip.duration-1/30
 const headPose=head.quaternion.clone()
 function update(t){
  animateFace(t)
  if(work){work(t);return}
  if(walking){
   mixer.setTime(1/30+t%duration)
   model.position.z=0
   model.position.z=-model.worldToLocal(pos(pelvis)).z
   return
  }
  // Let the listener settle between gestures.
  const phase=(t+(id==='guest'?1.2:0))%(duration+(id==='guest'?1:4))
  head.quaternion.copy(headPose)
  mixer.setTime(Math.min(phase,duration))
  headPose.copy(head.quaternion)
  const nod=.042*Math.sin(3*t+(id==='guest'?0:1))
  head.rotateZ(nod)
 }
 update(0)
 return {root,head,update}
}
