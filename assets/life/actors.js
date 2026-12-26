import * as T from 'three'
const materials=new Map(),sphere=new T.SphereGeometry(1,20,14),cube=new T.BoxGeometry()
export function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
export const group=(p,...xyz)=>add(p,new T.Group(),...xyz)
export function mesh(p,g,c,...xyz){
 if(!materials.has(c))materials.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.84}))
 const m=add(p,new T.Mesh(g,materials.get(c)),...xyz)
 m.castShadow=m.receiveShadow=true
 return m
}
export function oval(p,c,x,y,z,w,h,d){
 const m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m
}
export function box(p,c,x,y,z,w,h,d){
 const m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m
}
export const drum=(p,c,x,y,z,a,b,h)=>mesh(p,new T.CylinderGeometry(a,b,h,32),c,x,y,z)
// Rocketbox attaches some limbs to a rotating parent further up the chain.
// Preserve their rest transform in the grandparent frame, lever arm included.
export function pinBranches(joint,...limbs){
 const rest=joint.quaternion.clone(),inverse=new T.Quaternion()
 const fixed=limbs.map(o=>[o,o.position.clone(),o.quaternion.clone()])
 return ()=>{
  inverse.copy(joint.quaternion).invert().multiply(rest)
  for(const [o,p,q] of fixed){
   o.position.copy(p).applyQuaternion(inverse)
   o.quaternion.multiplyQuaternions(inverse,q)
  }
 }
}
