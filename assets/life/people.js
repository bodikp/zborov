import {tailor} from './cloth.js'
import {faceSurface,expression} from './face.js'
import {sleeves,refine,felt,hair,trimFringe} from './detail.js'
import {surface} from '../household/surfaces.js'
import {studies,seconds} from './studies.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {group,box,mesh,pinBranches,turn,point,solveLimb} from './actors.js'

const v=(...args)=>new T.Vector3(...args)
const pos=o=>o.getWorldPosition(v())
const rotation=o=>o.getWorldQuaternion(new T.Quaternion())
const bone=(model,name)=>model.getObjectByName('Bip01_'+name)
const base='assets/life/people/'
export async function loadPeople(old){
 const loader=new GLTFLoader()
 const names=old?['farmer','neighbour','hen-brown','hen-white']:['guest','host','pedestrian']
 const files=await Promise.all(names.map(async id=>[id,await loader.loadAsync(base+id+'.glb')]))
 const people=Object.fromEntries(files)
 if(old)people.farmer.strokes=await new T.FileLoader().setResponseType('json').loadAsync(base+'rake.json')
 return people
}

// Keep the crossed shoes on the paving. Preserve the captured knee plane,
// shoe yaw and the original segment lengths while the torso leans.
function seatedFeet(root,model){
 const feet=[['L',-.036,.295,.102,-.064],['R',.006,.407,.093,-.152]].map(([side,x,z,y,pitch])=>{
  const [hip,knee,ankle]=['Thigh','Calf','Foot'].map(n=>bone(model,side+'_'+n))
  const bind=[hip,knee,ankle].map(o=>[o,o.quaternion.clone()])
  return {hip,knee,ankle,bind,x,z,y,pitch}
 })
 return {
  reset(){for(const foot of feet)for(const [o,q] of foot.bind)o.quaternion.copy(q)},
  plant(){
   for(const foot of feet)for(const [o,q] of foot.bind)q.copy(o.quaternion)
   root.updateWorldMatrix(true,true)
   for(const {hip,knee,ankle,x,z,y,pitch} of feet){
    // Level heel and ball together. Pitch about the chair's transverse axis.
    const axis=v(1,0,0).applyQuaternion(rotation(root))
    const q=new T.Quaternion().setFromAxisAngle(axis,pitch).multiply(rotation(ankle))
    const target=root.localToWorld(v(x,y-root.position.y,z))
    solveLimb(hip,knee,ankle,target,pos(knee).sub(pos(hip)))
    turn(ankle,q.multiply(rotation(ankle).invert()))
   }
  }
 }
}
function reach(model,side,tool,height,pole){
 const sign=side==='L'?1:-1
 // Grip from above. Bring the upper wrist around the shaft so the
 // fingers curl towards the palm without twisting the shirt cuff.
 const roll=side==='R'?-.88:0
 const at=(x,y,z)=>tool.localToWorld(v(sign*x,height-y,-z).applyAxisAngle(v(0,1,0),roll))
 const target=at(.074,0,-.028)
 const joint=n=>bone(model,side+'_'+n)
 const arm=joint('UpperArm'),fore=joint('Forearm'),hand=joint('Hand'),finger=joint('Finger2')
 solveLimb(arm,fore,hand,target,pole)
 // Lay the knuckles along the shaft. Wrap the two finger segments
 // around the wood and bring the thumb around from the opposite side.
 point(hand,finger,at(-.021,0,-.028))
 const across=pos(joint('Finger1')).sub(pos(joint('Finger4')))
 const alongHand=pos(finger).sub(pos(hand)).normalize()
 const direction=at(0,-1,0).sub(at(0,0,0))
 const project=x=>x.addScaledVector(alongHand,-x.dot(alongHand)).normalize()
 turn(hand,new T.Quaternion().setFromUnitVectors(project(across),project(direction)))
 // The distal joint has no child in this skeleton. Its local X axis
 // runs to the nail, and must roll back towards the handle as well.
 function curl(tip,end){
  const direction=v(1,0,0).applyQuaternion(rotation(tip))
  turn(tip,new T.Quaternion().setFromUnitVectors(direction,end.sub(pos(tip)).normalize()))
 }
 for(const [i,depth,reach,tipDepth] of [[1,.024,.013,.021],[2,.022,.016,.018],[3,.024,.011,.021],[4,.036,.004,.024]]){
  const name='Finger'+i
  const y=height-tool.worldToLocal(pos(joint(name))).y
  point(joint(name),joint(name+'1'),at(i===4?-.029:-.026,y,.008))
  point(joint(name+'1'),joint(name+'2'),at(-.006,y,depth))
  curl(joint(name+'2'),at(reach,y+.001*(i-2),tipDepth))
 }
 // Oppose the thumb above the index finger, on its own track.
 point(joint('Finger0'),joint('Finger01'),at(.026,-.034,.014))
 point(joint('Finger01'),joint('Finger02'),at(.003,-.04,.031))
 curl(joint('Finger02'),at(-.016,-.042,.026))
}

function reply(t){
 const smooth=T.MathUtils.smoothstep
 const accent=(a,b,c)=>smooth(t,a,b)*(1-smooth(t,b,c))
 return accent(8.52,9.28,10.08)+.79*accent(9.49,10.19,11.11)
}
// The source gesture floats above the crossed legs at the start and end.
// Lower the stacked hands together, preserving wrist orientation. Fade to
// the captured elbow planes and hand paths before the speaker leans in.
function seatedArms(root,model){
 const arms=['L','R'].map(side=>['UpperArm','Forearm','Hand'].map(n=>bone(model,side+'_'+n)))
 const joints=arms.flat().map(o=>[o,o.quaternion.clone()])
 return {
  reset(){for(const [o,q] of joints)o.quaternion.copy(q)},
  pose(t){
   for(const [o,q] of joints)q.copy(o.quaternion)
   const smooth=T.MathUtils.smoothstep
   const rest=1-smooth(t,.22,1.05)+smooth(t,12.14,13.07)
   const hold=smooth(t,1.19,1.76)*(1-smooth(t,10.95,11.56))
   if(!rest&&!hold)return
   const lift=reply(t),seat=rotation(root)
   const pressure=smooth(t,4.81,5.91)*(1-smooth(t,7.1,8.39))
   for(const [side,[upper,elbow,hand]] of arms.entries()){
    const q=rotation(hand)
    const shift=v(0,-.104,.006).multiplyScalar(rest)
    if(side===0){
     // Slide the supporting fingers under the outside of the sleeve.
     shift.addScaledVector(v(-.006,-.038+.019*pressure-.005*lift,.004+.025*pressure+.003*lift),hold)
    }else{
     // Release the chin for two beats of the speaker's next phrase.
     shift.addScaledVector(v(-.041,-.065,.104),lift)
     shift.addScaledVector(v(.009,.01,-.002),pressure)
     const flick=new T.Quaternion().setFromEuler(new T.Euler(.58*lift,.14*lift,-.21*lift))
     q.premultiply(seat.clone().multiply(flick).multiply(seat.clone().invert()))
    }
    shift.applyQuaternion(seat)
    solveLimb(upper,elbow,hand,pos(hand).add(shift),pos(elbow).sub(pos(upper)))
    turn(hand,q.multiply(rotation(hand).invert()))
   }
  }
 }
}

// The imported resting pose holds the fingers nearly parallel. Relax
// the outer fingers first and retain the captured support during the lean.
function fingerPose(model){
 const joints=[]
 for(const side of ['L','R'])for(let i=1;i<=4;i++){
  const name=side+'_Finger'+i
  for(const [k,suffix] of ['','1','2'].entries()){
   const o=bone(model,name+suffix)
   joints.push({o,rest:o.quaternion.clone(),side,i,k})
  }
 }
 return {
  reset(){for(const {o,rest} of joints)o.quaternion.copy(rest)},
  pose(t){
   const reach=T.MathUtils.smoothstep(t,.67,1.8)*(1-T.MathUtils.smoothstep(t,11.38,12.69))
   const open=reply(t)
   for(const {o,rest,i,k,side} of joints){
    rest.copy(o.quaternion)
    const relaxed=(.018+.073*i)*(side==='L'?.69:1)
    // Keep the captured support hand clear of the tabletop as the
    // elbow releases, then curl the fingers again over the lap.
    const relax=side==='L'?(1-reach)**2:1
    const gesture=(i-1)*.046*(1+.32*Math.sin(t*2.8+i))*(1+.51*open)
    const bend=side==='L'?relaxed*relax:T.MathUtils.lerp(relaxed,gesture,reach)
    o.rotateZ(bend*[.38,1,.63][k])
    if(k===0)o.rotateY((i-2.5)*.021*(side==='L'?-relax:1+.65*open))
   }
  }
 }
}

// Fingertips keep a constant pose relative to the wood, so the soft
// occlusion in the webbing and around the shaft can be baked once.
function gripShade(model,tool){
 const skin=model.getObjectsByProperty('isSkinnedMesh',true).find(o=>o.material.name.endsWith('_body'))
 const {color,skinIndex}=skin.geometry.attributes
 model.updateMatrixWorld(true)
 const relative=tool.matrixWorld.clone().invert().multiply(skin.matrixWorld)
 const p=v(),smooth=T.MathUtils.smoothstep
 for(let i=0;i<color.count;i++){
  const match=/_([LR])_(Hand|Finger)/.exec(skin.skeleton.bones[skinIndex.getX(i)].name)
  if(!match)continue
  skin.getVertexPosition(i,p).applyMatrix4(relative)
  const lateral=p.y-(match[1]==='L'?1.165:1.42)
  const seam=Math.min(...[.033,.0115,-.011,-.031].map(d=>Math.abs(d-lateral)))
  const r=Math.hypot(p.x,p.z)
  const contact=.53+.47*smooth(r,.014,.034)
  const web=1-.41*(1-smooth(seam,.001,.0055))*(1-smooth(r,.038,.056))
  const shade=web*contact
  color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
 }
}

// Crossfade the ten overlapping source frames at the loop boundary.
export function rakePose(strokes,t){
 const n=strokes.length-10,u=t*studies.farmer.fps%n,i=Math.floor(u)
 const key=j=>strokes[j].map((x,k)=>j<10?T.MathUtils.lerp(strokes[n+j][k],x,j/10):x)
 const next=key((i+1)%n)
 return key(i).map((a,k)=>T.MathUtils.lerp(a,next[k],u-i))
}

// Retain the captured weight shift, reach, lateral sweep and shoulder turn.
// Fit a fixed-length wooden rake and solve elbows for its two grips.
function rake(root,model,strokes){
 const tool=group(root),wood=surface('wood')
 tool.name='Hay rake'
 const finish=wood.clone()
 finish.vertexColors=true
 const handle=mesh(tool,new T.CylinderGeometry(.016,.018,1.72,32,120),finish,0,.86,0)
 const positions=handle.geometry.attributes.position
 const colour=[]
 for(let i=0;i<positions.count;i++){
  const y=positions.getY(i)+.86
  const gap=Math.min(Math.abs(y-1.165),Math.abs(y-1.42))
  const light=.41+.59*T.MathUtils.smoothstep(gap,.024,.071)
  colour.push(light,light,light)
 }
 handle.geometry.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 // The household board texture runs along U. Map the grain up the handle.
 const uv=handle.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*1.5,uv.getX(i)*.18)
 box(tool,wood,0,0,0,.64,.045,.048)
 for(let i=-6;i<=6;i++)box(tool,wood,.046*i,-.029,-.034,.012,.098,.014).rotation.x=.72
 const spine=bone(model,'Spine'),head=bone(model,'Head')
 const plant=pinBranches(spine,bone(model,'L_Thigh'),bone(model,'R_Thigh'))
 const origin=model.position.clone()
 const stance=['L','R'].map(side=>{
  const [hip,knee,foot]=['Thigh','Calf','Foot'].map(n=>bone(model,side+'_'+n))
  const anchor=root.worldToLocal(pos(foot))
  const sole=rotation(root).invert().multiply(rotation(foot))
  return {hip,knee,foot,anchor,sole,side}
 })
 const rest=model.getObjectsByProperty('isBone',true).map(o=>[o,o.quaternion.clone()])
 return t=>{
  for(const [o,q] of rest)o.quaternion.copy(q)
  const [x,y,z,shift,twist,tilt]=rakePose(strokes,t)
  const load=T.MathUtils.smoothstep(z,.16,.56)
  const lift=T.MathUtils.smoothstep(y,-.072,.075)
  // The torso trails the teeth during a loaded draw, then recovers as
  // they come clear. Use a fixed time offset even when scrubbing.
  const prior=rakePose(strokes,(t+seconds('farmer')-.135)%seconds('farmer'))
  const effort=T.MathUtils.smoothstep(prior[2]-z,.025,.175)*(1-lift)
  const weight=.64*load+.36*T.MathUtils.smoothstep(prior[2],.16,.56)
  model.position.copy(origin).add(v(.019+.17*shift,-.014-.069*weight-.01*effort,.038*weight-.038*effort))
  const lean=.269+.49*z+.16*prior[2]-.28*y+.048*effort
  const bend=angle=>new T.Quaternion().setFromAxisAngle(v(1,0,0),angle)
  root.updateWorldMatrix(true,true)
  const facing=rotation(root)
  function localTurn(o,q){turn(o,facing.clone().multiply(q).multiply(facing.clone().invert()))}
  localTurn(spine,new T.Quaternion().setFromEuler(new T.Euler(lean,-twist*.64,-shift*.55-.065*lift,'YXZ')))
  plant()
  // Let the knees take the load as the teeth reach out. Constrain the
  // entire boot, including its pitch and toe direction, in yard space.
  for(const {hip,knee,foot,anchor,sole,side} of stance){
   const pole=v(side==='L'?.14:-.14,0,1).applyQuaternion(facing)
   solveLimb(hip,knee,foot,root.localToWorld(anchor.clone()),pole)
   turn(foot,facing.clone().multiply(sole).multiply(rotation(foot).invert()))
  }
  localTurn(head,bend(.2-lean*.35))
  // Keep the captured shaft direction, rolling the head level across the soil.
  const incline=-.56+tilt*.14
  const pitch=-Math.acos(Math.cos(.24)*Math.cos(incline))
  const yaw=Math.atan2(Math.sin(.24),-Math.cos(.24)*Math.sin(incline))
  // Sweep the shaft past the right shoulder on the lift, clear of the brim.
  tool.rotation.set(pitch,yaw+.135*lift,0,'YXZ')
  // Support the bottom corner of the tilted teeth, including their thickness.
  const depth=.029*Math.cos(pitch)-.034*Math.sin(pitch)+.049*Math.cos(pitch+.72)+.007*Math.abs(Math.sin(pitch+.72))
  tool.position.set(.236+x*.49,.001+depth+Math.max(0,y+.09)*.84,.955+.55*z)
  for(const [s,h,sign] of [['L',1.165,1],['R',1.42,-1]]){
   reach(model,s,tool,h,v(sign*.65,-1,-.35).applyQuaternion(facing))
  }
 }
}
function feltHat(model){
 const head=bone(model,'Head'),hat=group(model)
 hat.name='Felt hat'
 hat.position.copy(model.worldToLocal(pos(head)))
 hat.position.y+=.157
 hat.rotation.x=-.16
 felt(hat)
 head.attach(hat)
}

export function person(parent,id,asset){
 const root=group(parent),model=asset.scene
 root.name=id
 root.add(model)
 root.updateWorldMatrix(true,false)
 model.updateMatrixWorld(true)
 let cloth
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return
  o.castShadow=o.receiveShadow=true
  o.frustumCulled=false
  const m=o.material
  if((id==='farmer'||id==='guest')&&m.name.endsWith('_body')){
   sleeves(o,id==='farmer')
   cloth=tailor(o,id==='farmer')
  }
  if(id==='guest'&&m.name.endsWith('_opacity')){
   trimFringe(o)
   refine(o,n=>n==='Bip01_Head'?.24:0)
  }
  if((id==='guest'||id==='farmer')&&m.name.endsWith('_head')){
   const p=v(),toModel=model.matrixWorld.clone().invert().multiply(o.matrixWorld)
   // The brim excludes the sky above the temples even on the sunlit side.
   const shade=(_,i)=>{
    o.getVertexPosition(i,p).applyMatrix4(toModel)
    const light=1-.45*T.MathUtils.smoothstep(p.y-.11*p.z,1.635,1.738)
    return [light,light,light]
   }
   refine(o,n=>n==='Bip01_Head'?.29:n==='Bip01_MJaw'?.21:0,id==='farmer'?shade:null)
  }
  if(['guest','host','farmer'].includes(id)&&m.name.endsWith('_head'))faceSurface(o,id)
  if(m.transparent){
   m.alphaTest=.08;m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide
  }
  if(m.map)m.map.anisotropy=8
 })
 const sway=id==='guest'?hair(model,bone(model,'Head')):null
 const clip=asset.animations[0],mixer=new T.AnimationMixer(model)
 mixer.clipAction(clip).play()
 mixer.setTime(0)
 const pelvis=bone(model,'Pelvis'),head=bone(model,'Head')
 if(asset.strokes)feltHat(model)
 const face=expression(model,id)
 const work=asset.strokes&&rake(root,model,asset.strokes)
 const walking=id==='pedestrian'||id==='neighbour'
 const duration=clip.duration-1/30
 const headPose=head.quaternion.clone()
 const feet=id==='guest'?seatedFeet(root,model):null
 const arms=id==='guest'?seatedArms(root,model):null
 const fingers=id==='guest'?fingerPose(model):null
 function update(t){
  if(work){work(t);cloth();face.pose(t,pos(root.getObjectByName('Hay rake')));return}
  if(walking){
   mixer.setTime(1/30+t%duration)
   face.pose(t)
   model.position.z=0
   model.position.z=-model.worldToLocal(pos(pelvis)).z
   return
  }
  // Let the listener settle between gestures.
  const phase=id==='guest'?(t+1.2)%(duration+1):(t%seconds('guest'))*2/seconds('guest')%1*(duration+4)
  head.quaternion.copy(headPose)
  feet?.reset()
  arms?.reset()
  fingers?.reset()
  mixer.setTime(Math.min(phase,duration))
  feet?.plant()
  arms?.pose(t%seconds('guest'))
  cloth?.()
  fingers?.pose(t%seconds('guest'))
  sway?.(t%seconds('guest'))
  headPose.copy(head.quaternion)
  const nod=.042*Math.sin(id==='guest'?t*16*Math.PI/seconds(id):16*t*Math.PI/seconds('guest')+1)
  head.rotateZ(nod)
  if(id==='guest'){
   // Raise the face toward the other chair during the long lean. Share
   // the change in aim between the head and eyes, easing off at the cup.
   const u=t%seconds('guest'),smooth=T.MathUtils.smoothstep
   const lean=smooth(u,.34,1.79)*(1-smooth(u,11.1,12.49))
   const down=smooth(u,2.98,3.7)*(1-smooth(u,4.12,4.86))
   const lift=lean*(.15+.042*Math.sin(2.16*u)-.134*down)
   const axis=v(1,0,0).applyQuaternion(rotation(root))
   turn(head,new T.Quaternion().setFromAxisAngle(axis,-lift))
   turn(head,new T.Quaternion().setFromAxisAngle(v(0,1,0),lean*(.084+.027*Math.cos(3*u))))
  }
  face.pose(t)
 }
 update(0)
 if(work)gripShade(model,root.getObjectByName('Hay rake'))
 return {root,head,face,update}
}
