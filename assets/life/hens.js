import * as T from 'three'
import {plumage} from './plumage.js'
import {refine} from './detail.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {group,oval,pinBranches,turn,solveLimb} from './actors.js'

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
 const bind=skin.geometry.attributes.position
 refine(skin,(n,i)=>{
  if(n==='chicken_Head'&&bind.getZ(i)<.17)return .46
  return /Tail|Spine|Neck|Clavicle|UpperArm|Pelvis|Finger/.test(n)?.60:0
 })
 // The source tail ends in a folded polygon fan. Tuck it into the rump
 // under the separated vanes, without cutting a hole at the attachment.
 const surface=skin.geometry.attributes.position
 for(let i=0;i<surface.count;i++){
  const x=surface.getX(i),y=surface.getY(i),z=surface.getZ(i)
  const tail=T.MathUtils.smoothstep(-z,.105,.166)*T.MathUtils.smoothstep(y,.15,.205)
  surface.setXYZ(i,x*(1-.47*tail),y-(y-.24)*tail*.38,z-(z+.103)*tail*.76)
 }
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
 const jaw=hinge('Mouth'),swivel=bone('Neck1')
 const axis=new T.Vector3(),q=new T.Quaternion()
 // Keep the toes at their original floor contacts as the bird settles
 // over its hocks. Save targets relative to the bird, before placement.
 const pos=o=>o.getWorldPosition(new T.Vector3())
 const rot=o=>o.getWorldQuaternion(new T.Quaternion())
 const pelvis=bone('Pelvis'),rest=pelvis.position.clone()
 const legs=['L','R'].map(s=>{
  const [hip,knee,foot]=['Thigh','Calf','Foot'].map(k=>bone(s+'_'+k))
  const anchor=root.worldToLocal(pos(foot))
  const angle=rot(root).invert().multiply(rot(foot))
  return {hip,knee,foot,anchor,angle,bind:knee.quaternion.clone()}
 })
 function plant(offset){
  pelvis.position.copy(rest).add(pelvis.parent.worldToLocal(pos(pelvis.parent).add(offset)))
  for(const {hip,knee,foot,anchor,angle,bind} of legs){
   knee.quaternion.copy(bind)
   solveLimb(hip,knee,foot,root.localToWorld(anchor.clone()),pos(knee).sub(pos(hip)))
   turn(foot,rot(root).multiply(angle).multiply(rot(foot).invert()))
  }
 }
 const kernels=[]
 for(let i=0;i<16;i++){
  const k=oval(root,i%3?0xd5aa67:0xab763e,.042*Math.sin(i*4),.0017,.237+.046*Math.sin(i),.002,.0017,.0037)
  if(i===1)k.position.set(.016,.0017,.237)
  k.name='Grain '+i
  k.rotation.y=i
  kernels.push(k)
 }
 // At release the next kernels settle out of the little cluster. Keep the
 // pile still at the repeat boundary, even in the macro view.
 const cluster=[-.005,.021]
 for(const [i,x] of cluster.entries()){
  const neighbour=kernels[i].clone()
  neighbour.name='Seed cluster '+i
  neighbour.position.set(x,.0017,.238)
  root.add(neighbour)
 }
 const tip=new T.Vector3()
 function update(seconds){
  const t=(seconds+phase)%peckSeconds,cycle=t*2*Math.PI/peckSeconds
  const hit=dip(t,1,.42,.48)+dip(t,1.7,.22,.53)
  const lower=.48*dip(t,1.38,.91,1.06)
  const d=lower+(1-lower)*hit
  pelvis.position.copy(rest)
  // Fold the neck closer to the breast on the way down. The upper
  // neck reaches last rather than extending all the joints together.
  const gather=4*d*(1-d)*(1-T.MathUtils.smoothstep(d,.73,.99))
  spine(.494*d-.089*gather)
  const pitch=.45*d-.165*gather
  neck(pitch)
  middle(.59*d-.30*gather)
  upper(.34*d+.78*gather)
  // Transfer part of the reach to the legs. Preserve the strike by
  // translating the body by the change in reach at the base of the skull.
  const skull=bone('Head'),before=pos(skull)
  const tuck=.10*d+.034*lower+.045*gather
  neck(pitch-tuck)
  head(-.70*d+tuck-.08*gather+.07*Math.sin(3*cycle)*(1-d))
  skull.rotateX(.41*(1-d)*Math.sin(cycle*2+.42))
  const weight=new T.Vector3(.009*Math.sin(2*cycle-.6),-.008,.003)
  const shift=weight.multiplyScalar(gather).applyQuaternion(rot(root))
  plant(before.sub(pos(skull)).add(shift))
  tail(-.34*d+.063*Math.sin(cycle*3)+.036*Math.sin(cycle*5-1.3))
  // Analytic delayed stroke, so the tips follow the flex at each dip
  // even when a reviewer seeks backwards across the loop boundary.
  const delayed=dip(t-.115,1,.42,.48)+dip(t-.115,1.7,.22,.53)
  flutter(.65*Math.sin(cycle*4)-.35*d,.12+.47*d+.08*Math.sin(cycle*2),
   .22*Math.sin(cycle*3-.47)+1.65*(delayed-hit))
  // Yaw from the base of the neck towards a second seed, leaving the feet
  // and the height of the beak unchanged. Close the jaw coming out of a dip.
  axis.set(0,1,0).applyQuaternion(swivel.getWorldQuaternion(q).invert())
  swivel.rotateOnAxis(axis,.119*dip(t,1.7,.4,.48))
  jaw(-.091*(dip(t,1.075,.064,.27)+dip(t,1.775,.064,.27)))
  for(const [i,hitTime] of [1,1.7].entries()){
   const kernel=kernels[i],dt=t-hitTime
   const refill=1.91+.11*i
   kernel.visible=dt<.135||t>refill
   if(dt>0&&dt<.135){
    root.updateWorldMatrix(true,false)
    rig.updateMatrixWorld(true)
    skin.localToWorld(skin.getVertexPosition(656,tip))
    kernel.position.copy(root.worldToLocal(tip))
    kernel.scale.set(.002,.0017,.0037).multiplyScalar(1-ease((dt-.062)/.073))
   }else{
    kernel.position.set(i*.016,.0017,.237)
    kernel.scale.set(.002,.0017,.0037)
    if(t>refill){
     const roll=ease((t-refill)/.52)
     kernel.position.x=T.MathUtils.lerp(cluster[i],i*.016,roll)
     kernel.position.z+=.001*(1-roll)
     kernel.position.y-=.001*(1-roll)
    }
   }
  }
 }
 update(0)
 return {root,update}
}
