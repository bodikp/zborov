import * as T from 'three'
// Spatial draw lists only. Children reuse every original BufferAttribute.
// The parent's triangle ranges remain available for survey and collision.
export function sectors(mesh,land=false,sizeOverride=0){
 const g=mesh.geometry,index=g.index?.array
 if(!index||index.length<(sizeOverride?61000:180000))return []
 const p=g.attributes.position.array,cells=new Map()
 const size=sizeOverride||(land?68:33)
 function bin(x){
   if(!land)return Math.floor(x/size)
   const d=Math.abs(x)
   return Math.sign(x)*(d<200?1+Math.floor(d/size):d<500?4:d<1600?5:6)
 }
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
  const id=bin((p[a]+p[b]+p[c])/3)*100+bin((p[a+2]+p[b+2]+p[c+2])/3)
  if(!cells.has(id))cells.set(id,[])
  cells.get(id).push(index[i],index[i+1],index[i+2])
 }
 if(cells.size<2)return []
 const v=new T.Vector3(),out=[]
 for(const [id,triangles]of cells){
   const h=new T.BufferGeometry()
   for(const [key,a] of Object.entries(g.attributes))h.setAttribute(key,a)
   h.setIndex(triangles)
   const box=h.boundingBox=new T.Box3()
   for(let k of triangles)box.expandByPoint(v.fromArray(p,3*k))
   h.boundingSphere=box.getBoundingSphere(new T.Sphere())
   const draw=new T.Mesh(h,mesh.material)
   draw.castShadow=mesh.castShadow;draw.receiveShadow=mesh.receiveShadow
   draw.userData.drawSector=true
   draw.name=mesh.name+' · '+id
   out.push(draw);mesh.add(draw)
 }
 mesh.layers.disable(0)
 return out
}
