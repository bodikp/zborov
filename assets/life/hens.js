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
 for(let i=0;i<13;i++)oval(root,0xd4a65b,.04*Math.sin(i*4),.0017,.237+.046*Math.sin(i),.002,.0017,.004).rotation.y=i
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
 }
 update(0)
 return {root,update}
}
