import * as T from 'three'
import {refine} from './detail.js'

// Pose-corrective shapes on the jacket and work shirt. Keep the original UVs,
// seam splits and walking rig. A bent sleeve needs volume at the outer elbow
// and a group of compressed, oblique folds on the inside of the joint.
const {sin,cos,exp}=Math
const smooth=T.MathUtils.smoothstep
const vector=()=>new T.Vector3()
export function tailor(skin,farmer){
 const sleeve=/_Forearm|_UpperArm/
 refine(skin,name=>sleeve.test(name)?.37:0)
 knuckles(skin,farmer)
 const g=skin.geometry,{position,skinIndex,color,normal}=g.attributes
 const shapes=[],normals=[],drivers=[]
 for(const side of ['L','R']){
  const bones=skin.skeleton.bones
  const [shoulder,elbow,wrist]=['UpperArm','Forearm','Hand'].map(j=>bones.find(o=>o.name==='Bip01_'+side+'_'+j))
  // Bone inverses give bind coordinates even for a parented café actor.
  const bind=o=>vector().setFromMatrixPosition(skin.skeleton.boneInverses[bones.indexOf(o)].clone().invert())
  const A=bind(shoulder),B=bind(elbow),C=bind(wrist)
  const upper=B.clone().sub(A).normalize(),lower=C.clone().sub(B).normalize()
  const inner=lower.clone().sub(upper).normalize(),across=upper.clone().cross(lower).normalize()
  const offsets=new Float32Array(position.count*3),turns=new Float32Array(offsets.length)
  for(let i=0;i<position.count;i++){
   const joint=bones[skinIndex.getX(i)]
   if(joint!==elbow&&joint!==shoulder)continue
   const p=vector().fromBufferAttribute(position,i).sub(B)
   const axis=upper.clone().lerp(lower,smooth(p.dot(upper)+p.dot(lower),-.1,.1)).normalize()
   const h=p.dot(axis)
   const radial=p.clone().addScaledVector(axis,-h).normalize()
   const n=vector().fromBufferAttribute(normal,i)
   const angle=radial.dot(across),inward=radial.dot(inner)
   const compression=smooth(inward,-.85,.86)
   const fade=smooth(h,-.19,-.12)*(1-smooth(h,.16,.214))
   const s=h+.024*angle+.008*sin(5*angle+2*inward)
   // A smooth transition between the two halves of the sleeve, with
   // rolled fabric either side of the bend and a pinch at its centre.
   function profile(u){
    const bunch=exp(-((u/.098)**2))
    const rolled=.0076*sin(123*u-.4)+.003*sin(213*u+.8)+.0024*cos(83*u)
    return fade*((.0045-.008*compression)*exp(-((u/.045)**2))+
      (.19+.95*compression)*rolled*bunch)*(farmer?1:.72)
   }
   const height=profile(s)
   const slope=(profile(s+.003)-profile(s-.003))/.006
   radial.clone().multiplyScalar(height).toArray(offsets,3*i)
   const normalDelta=n.clone().addScaledVector(axis,-slope*.78).normalize().sub(n)
   normalDelta.toArray(turns,3*i)
   // Shade only the recessed part of the folds. Keep the woven pattern
   // moving with its original vertices at the shoulder and cuff.
   const shade=1-.24*compression*fade*exp(-((s/.078)**2))
   color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
  }
  shapes.push(new T.BufferAttribute(offsets,3))
  normals.push(new T.BufferAttribute(turns,3))
  drivers.push(()=>{
   elbow.getWorldPosition(B)
   upper.copy(shoulder.getWorldPosition(A)).sub(B).normalize()
   lower.copy(wrist.getWorldPosition(C)).sub(B).normalize()
   return .14+.86*smooth(upper.dot(lower),-.91,.69)
  })
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=shapes
 g.morphAttributes.normal=normals
 skin.updateMorphTargets()
 return ()=>{
  for(const [index,driver] of drivers.entries())skin.morphTargetInfluences[index]=driver()
 }
}
// Bake small-scale colour variation on the actual articulated digits.
// These coordinates are in millimetres down each phalanx. The dorsal
// side in both bind poses is local -Y. Retain the original nail texture.
function knuckles(skin,farmer){
 const {bones,boneInverses}=skin.skeleton
 const {position,color,skinIndex,skinWeight}=skin.geometry.attributes
 const digits=bones.map((bone,k)=>{
  const key=/_Finger([0-4])([12]?)$/.exec(bone.name)
  if(!key)return null
  const frame=boneInverses[k]
  const scale=1000/new T.Vector3().setFromMatrixScale(frame).x
  return {frame,scale,thumb:key[1]==='0',tip:key[2]==='2'}
 })
 const p=vector()
 for(let i=0;i<position.count;i++){
  let light=1,red=0,nail=0
  for(let j=0;j<4;j++){
   const d=digits[skinIndex.getComponent(i,j)]
   if(!d)continue
   const w=skinWeight.getComponent(i,j)
   p.fromBufferAttribute(position,i).applyMatrix4(d.frame).multiplyScalar(d.scale)
   const back=1-smooth(p.y,-3,2)
   const crease=exp(-((p.x/4)**2))*(.46+.54*cos(p.x*2+.11*p.z))
   const seam=smooth(Math.abs(p.z),4,9)
   light-=w*(.28*crease+.19*seam)
   red+=w*back*exp(-((p.x/6)**2))
   if(!d.tip)continue
   const at=d.thumb?19:farmer?14:13
   const edge=Math.hypot((p.x-at)/(d.thumb?7:5.8),p.z/(d.thumb?6.1:4.9))
   nail+=w*back*(1-smooth(edge,.60,1.14))
   light-=.18*w*back*exp(-(((edge-1.11)/.22)**2))
  }
  color.setXYZ(i,color.getX(i)*light*(1+.14*red+.26*nail),
   color.getY(i)*light*(1-.10*red+.38*nail),color.getZ(i)*light*(1-.08*red+.47*nail))
 }
}
