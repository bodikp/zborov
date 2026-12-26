import * as T from 'three'
import {plumage} from './plumage.js'
import {refine} from './detail.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {group,oval,pinBranches} from './actors.js'

import {seconds} from './studies.js'
const peckSeconds=seconds('hen')
// Short strike, slower recovery and a shallow second wind-up.
const ease=u=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,u)))
function dip(t,hit,down,up){
 return t<hit?ease(1+(t-hit)/down):1-ease((t-hit)/up)
}
export function hen(parent,asset,phase=0){
 const root=group(parent),rig=clone(asset.scene)
 root.add(rig)
 rig.traverse(o=>{
  if(!o.isSkinnedMesh)return
  o.castShadow=o.receiveShadow=true
  o.frustumCulled=false
  o.material.map.anisotropy=8
 })
 const skin=rig.getObjectByProperty('isSkinnedMesh',true)
 refine(skin,n=>/Tail|Spine|Neck|Clavicle|UpperArm|Pelvis|Finger/.test(n)?.60:0)
 const flutter=plumage(rig,skin.material.name.includes('white'))
 const bone=name=>rig.getObjectByName('chicken_'+name)
 // In this rig the thighs follow Spine and the wings follow Neck.
 // Cancel their parent's pitch at the attachment, including its lever arm.
 function hinge(name,attachments=[]){
  const joint=bone(name),rest=joint.quaternion.clone()
  const pin=attachments.length&&pinBranches(joint,...attachments.map(bone))
  return angle=>{
   joint.quaternion.copy(rest);joint.rotateZ(angle)
   if(pin)pin()
  }
 }
 const spine=hinge('Spine',['L_Thigh','R_Thigh']),neck=hinge('Neck',['L_Clavicle','R_Clavicle'])
 const middle=hinge('Neck1'),upper=hinge('Neck2'),head=hinge('Head'),tail=hinge('Tail')
 const jaw=hinge('Mouth'),turn=bone('Neck1')
 const axis=new T.Vector3(),q=new T.Quaternion()
 const kernels=[]
 for(let i=0;i<16;i++){
  const k=oval(root,i%3?0xd5aa67:0xab763e,.042*Math.sin(i*4),.0017,.237+.046*Math.sin(i),.002,.0017,.0037)
  if(i===1)k.position.set(.016,.0017,.237)
  k.name='Grain '+i
  k.rotation.y=i
  kernels.push(k)
 }
 const tip=new T.Vector3()
 function update(seconds){
  const t=(seconds+phase)%peckSeconds,cycle=t*2*Math.PI/peckSeconds
  const hit=dip(t,1,.42,.48)+dip(t,1.7,.22,.53)
  const lower=.48*dip(t,1.38,.91,1.06)
  const d=lower+(1-lower)*hit
  spine(.494*d)
  neck(.45*d)
  middle(.59*d)
  upper(.34*d)
  head(-.70*d+.07*Math.sin(3*cycle)*(1-d))
  bone('Head').rotateX(.41*(1-d)*Math.sin(cycle*2+.42))
  tail(-.18*d+.045*Math.sin(cycle*3))
  // Analytic delayed stroke, so the tips follow the flex at each dip
  // even when a reviewer seeks backwards across the loop boundary.
  const delayed=dip(t-.09,1,.42,.48)+dip(t-.09,1.7,.22,.53)
  flutter(.65*Math.sin(cycle*4)-.35*d,.12+.47*d+.08*Math.sin(cycle*2),
   .14*Math.sin(cycle*3-.47)+1.36*(delayed-hit))
  // Yaw from the base of the neck towards a second seed, leaving the feet
  // and the height of the beak unchanged. Close the jaw coming out of a dip.
  axis.set(0,1,0).applyQuaternion(turn.getWorldQuaternion(q).invert())
  turn.rotateOnAxis(axis,.119*dip(t,1.7,.4,.48))
  jaw(-.091*(dip(t,1.075,.064,.27)+dip(t,1.775,.064,.27)))
  for(const [i,hitTime] of [1,1.7].entries()){
   const kernel=kernels[i],dt=t-hitTime
   kernel.visible=dt<.135||t>3.62
   if(dt>0&&dt<.135){
    root.updateWorldMatrix(true,false)
    rig.updateMatrixWorld(true)
    skin.localToWorld(skin.getVertexPosition(656,tip))
    kernel.position.copy(root.worldToLocal(tip))
    kernel.scale.set(.002,.0017,.0037).multiplyScalar(1-ease((dt-.062)/.073))
   }else{
    kernel.position.set(i*.016,.0017,.237)
    kernel.scale.set(.002,.0017,.0037)
    if(t>3.62)kernel.scale.multiplyScalar(ease((t-3.62)/.18))
   }
  }
 }
 update(0)
 return {root,update}
}
