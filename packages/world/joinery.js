// Builder for closed rectangular section rafters, blockwork, planking and forged details.
// All coordinates are local metres. Keep four independent UV fronts and two full end caps.
import * as T from 'three'
import {root, layers} from './fabric.js'
import {noise} from './land.js'
const v=a=>new T.Vector3(...a),vert=v([0,1,0])
export const passable=[],obstructions=[]
export function makeKit(maps){
 const tables=new Map()
 const mat=(map,normalMap,r,metalness=0)=>new T.MeshStandardMaterial({map:map||null,normalMap:normalMap||null,metalness,roughness:r,vertexColors:true})
 const materials={oak:mat(maps.wood_table_001_diff,maps.wood_table_001_nor_gl,.79),iron:mat(null,null,.43,.51),wall:mat(maps.stones,maps.normal,.93),lime:mat(maps.plaster,maps.plastern,.89),road:mat(maps.cobblestone_floor_01_diff,maps.cobblestone_floor_01_nor_gl,.94),brass:mat(null,null,.38,.44)}
 const pitch={oak:2.15,wall:2.86,lime:3.6,road:2.72,iron:1,brass:1}
 let count=0
 function beam(layer,from,to,w,h,mat='oak',tint=0xb8997a,up=vert,trim=null){
   if(!tables.has(layer))tables.set(layer,{})
   const A=tables.get(layer),{pos,uv,col,ix}=A[mat]??={pos:[],uv:[],col:[],ix:[]}
   const p=v(from),q=v(to),d=q.distanceTo(p);if(d<.0001||w<=.001||h<=.001)return
   const local=q.clone().sub(p).normalize(),right=new T.Vector3().crossVectors(local,Math.abs(local.dot(up))>.998?v([0,0,1]):up).normalize()
   const high=new T.Vector3().crossVectors(right,local).normalize()
   const c=new T.Color(tint),f=pitch[mat],a=(count++*.127)%1,b=count*.282%1
   const k=[p,q].flatMap(t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>t.clone().addScaledVector(right,w*x/2).addScaledVector(high,h*y/2)))
   // Keep the same closed six faces and wood grain for skew-cut treads.
   if(trim)for(let i=0;i<8;i++){
     const [x,z]=trim[[0,1,1,0,2,3,3,2][i]]
     k[i].x=x;k[i].z=z
   }
   function panel(i,j,l,m,u,z,ao){
    const n=pos.length/3
    for(let e of [i,j,l,m]){
      pos.push(k[e].x,k[e].y,k[e].z)
      let shading=ao*(mat==='wall'||mat==='lime'? .79+.32*noise(k[e].x+k[e].z,k[e].y):1)
      col.push(c.r*shading,c.g*shading,c.b*shading)
    }
    uv.push(a,b,a+u/f,b,a+u/f,b+z/f,a,b+z/f)
    ix.push(n,n+1,n+2,n,n+2,n+3)
   }
   for(let j=0;j<4;j++)panel(j,j+4,(j+1)%4+4,(j+1)%4,d,j%2?h:w,[.6,.96,1.08,.96][j])
   panel(0,1,2,3,w,h,.82);panel(7,6,5,4,w,h,.82)
 }
 const post=(layer,p,height,s,m,c)=>beam(layer,p,[p[0],p[1]+height,p[2]],s,s,m,c)
 function flush(){
  for(let [parent,parts]of tables)for(let [key,a]of Object.entries(parts)){
   if(!a.ix.length)continue
   const g=new T.BufferGeometry()
   for(let [name,array,n]of [['position',a.pos,3],['color',a.col,3],['uv',a.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,n))
   g.setIndex(a.ix);g.computeVertexNormals()
   if(key==='oak'){
    // Distances to each beam edge, in model metres. Interpolate per face.
    const edge=new Float32Array(a.uv.length*2)
    for(let j=0;j<a.uv.length;j+=8){
     const w=(a.uv[j+2]-a.uv[j])*pitch.oak,h=(a.uv[j+5]-a.uv[j+1])*pitch.oak
     edge.set([0,0,w,h,w,0,0,h,w,h,0,0,0,h,w,0],j*2)
    }
    g.setAttribute('beamEdge',new T.BufferAttribute(edge,4))
    materials.oak.userData.roughSawn=true
   }
   const mesh=new T.Mesh(g,materials[key]);mesh.name=parent.name+' · '+key;mesh.castShadow=mesh.receiveShadow=true
   parent.add(mesh)
  }
  tables.clear()
 }
 return {beam,post,flush}
}
export function group(layer,x,y,z,angle=0,label=''){
 let o=root(layer,label);o.position.set(x,y,z);o.rotation.y=angle;return o
}
export function bounded(x,z,w,d,a,y,y2,tag){obstructions.push({x,z,w,d,a,y,y2,tag})}

