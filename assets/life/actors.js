import * as T from 'three'
const {sin,cos,PI}=Math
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
const sides=[-1,1]
export function hen(parent,phase,color){
 const root=group(parent),neck=group(root,0,.21,.076)
 oval(root,color,0,.195,0,.098,.11,.167)
 for(const s of sides){
  oval(root,color,.073*s,.202,-.023,.04,.079,.134).rotation.x=-.25
  drum(root,0xbc792e,.04*s,.065,0,.009,.007,.126)
  for(let j=-1;j<=1;j++)oval(root,0xbc792e,.04*s+j*.012,.01,.026,.006,.006,.042).rotation.y=.43*j
  oval(neck,0x16130e,.036*s,.139,.062,.007,.008,.008)
 }
 for(let i=-2;i<=2;i++)oval(root,0x362b25,i*.019,.272,-.15,.02,.109,.034).rotation.x=-.77
 oval(neck,color,0,.071,.026,.049,.099,.048).rotation.x=.34
 oval(neck,color,0,.132,.052,.041,.046,.047)
 for(let i=0;i<4;i++)oval(neck,0xb72619,0,.172,.018+i*.017,.01,.024,.013)
 oval(neck,0xb72619,0,.099,.086,.016,.031,.013)
 drum(neck,0xe2a63e,0,.129,.11,.001,.016,.044).rotation.x=PI/2
 return {root,update(t){neck.rotation.x=.11+2.52*Math.max(0,sin(t*3+phase))**3;neck.rotation.y=.3*cos(t+phase)}}
}
