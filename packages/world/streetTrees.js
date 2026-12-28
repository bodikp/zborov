import * as T from 'three'
import {frame} from '../../assets/architecture/components.js'
import {construction} from '../../assets/architecture/batch.js'
import {gardenShrub} from '../../assets/vegetation/garden.js'
import {createField} from '../../assets/ground/field.js'
import {packCrown} from '../../assets/vegetation/crown.js'
import {canopy} from '../../assets/vegetation/canopy.js'
import {specimen} from '../../assets/vegetation/catalog.js'
import {blockSize,selectLevel} from '../../assets/vegetation/leaf-clusters.js'
import {grid,at} from './atlas.js'
import {hash,H} from './land.js'
import {nearest} from './streetRoute.js'
import {station} from './roads.js'
import {obstructs} from './streetAccess.js'

// Species are interpretations. Root coordinates and heights come directly
// from the collision-filtered 2026 register, including the two lines at 027.
export function planting(roots,scope){
 const list=[]
 roots.forEach((trees,layer)=>trees.forEach(([x,,z,h],i)=>{
   const [u,v]=grid(x,z),{s,d,side}=nearest(u,v)
   if(scope==='pilot'&&(d>67||s<132||s>365))return
   const seed=hash(Math.round(100*u),Math.round(100*v))
   const hedge=side<0&&d<9&&s>264&&s<284
   // Resolve the inferred species once at the surveyed root. Both crown
   // representations use the same specimen, including at the edge of town.
   const kind=h>5.7?(seed<.48?'lime':'birch'):hedge&&h<2.3?'apple':['pear','apple','cherry'][Math.floor(seed*3)]
   const width=hedge?.68+.18*seed:.78+.27*seed
   list.push({x,y:H(x,z)-.045,z,h,kind,seed,turn:seed*6.283,width,layer,i,hedge,s,d})
 }))
 return list
}

// Three views are shared by each species. Each distant root is removed
// from this batch only while its own 3D branch and leaf hierarchy is drawn.
function silhouettes(trees,load,root){
 for(const kind of new Set(trees.map(t=>t.kind))){
   const list=trees.filter(t=>t.kind===kind),m=new T.MeshLambertMaterial({
     map:load(kind+'-crown'),alphaTest:.32,side:T.DoubleSide
   })
   m.onBeforeCompile=s=>{
     s.vertexShader=s.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\ntransformedNormal=mat3(viewMatrix)*vec3(0.,1.,0.);')
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
   }
   const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,list.length*3)
   mesh.name=kind;mesh.frustumCulled=false;mesh.castShadow=true;root.add(mesh)
   const p=new T.Object3D()
   const blank=new T.Matrix4().makeScale(0,0,0)
   for(const [i,t] of list.entries()){
     p.position.set(t.x,t.y+.51*t.h,t.z)
     p.scale.set(t.width*t.h*1.08,t.h*1.08,1)
     const tint=new T.Color(1,.99,.84).multiplyScalar(.74+.35*t.seed)
     for(let k=0;k<3;k++){
       p.rotation.y=t.turn+k*Math.PI/3;p.updateMatrix()
       mesh.setMatrixAt(i*3+k,p.matrix);mesh.setColorAt(i*3+k,tint)
     }
   }
   const base=mesh.instanceMatrix.array.slice()
   for(const [i,t] of list.entries())t.hide=hidden=>{
     if(hidden)for(let k=0;k<3;k++)mesh.setMatrixAt(i*3+k,blank)
     else mesh.instanceMatrix.array.set(base.subarray(i*48,i*48+48),i*48)
     mesh.instanceMatrix.addUpdateRange(i*48,48);mesh.instanceMatrix.needsUpdate=true
   }
 }
}
function template(kind,load,uniforms){
 const info=specimen(kind,'small'),{packet:p}=packCrown(info)
 const solids=[]
 let crown
 for(const part of p.parts){
   if(part.material==='foliage'){
     crown=canopy(kind,p.blocks,part,load(kind+'-blade'),uniforms)
     continue
   }
   if(part.material==='fruit')continue
   const g=new T.BufferGeometry()
   for(const [key,a] of Object.entries(part.attributes))g.setAttribute(key,new T.BufferAttribute(a.array,a.size,a.normalized))
   g.setIndex(new T.BufferAttribute(part.index,1))
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,
     map:part.material==='bark'?load(kind+'-bark'):null,color:part.material==='bark'?0xffffff:0xd6c5a3}))
   mesh.castShadow=mesh.receiveShadow=true;mesh.name=part.material;solids.push(mesh)
 }
 return t=>{
   const g=t.group??=new T.Group()
   g.name=kind;g.position.set(t.x,t.y,t.z);g.rotation.y=t.turn
   const scale=t.h/p.bounds[4]
   g.scale.set(scale*t.width,scale,scale*t.width);g.updateMatrix()
   if(t.layers)return
   for(const o of solids)g.add(o.clone())
   t.layers=crown(g)
   for(const o of g.children)o.material.userData.village=true
   t.blocks=p.blocks
   t.scale=scale
 }
}
function verge(scope){
 const vertices=[],colors=[],ids=[]
 const start=scope==='pilot'?168:7,end=scope==='pilot'?320:678
 // The negative shoulder is opposite the raised sidewalk. Leave clear
 // gaps at entrances. Keep both bends of each blade in the same mesh.
 for(let i=start*22;i<end*22;i++){
   const s=i/22
   if(hash(i,3)<.35||hash(Math.floor(s/4),122)<.28)continue
   const [u,v]=station(s,-4.18-hash(i,10)*1.4),[x,z]=at(u,v)
   if(obstructs([u,v],.26))continue
   const y=H(x,z)-.032
   for(let j=0;j<6;j++){
     const a=6.28*hash(i,j+11),h=.086+.135*hash(j,i),r=.014+.09*hash(i+j,8)
     const dx=Math.sin(a),dz=Math.cos(a),first=vertices.length/3
     for(const k of [0,.55,1])for(const sign of [-1,1]){
       const t=sign*(.012-.011*k),l=r+h*k*k*.61
       vertices.push(x+dx*l+dz*t,y+h*k,z+dz*l-dx*t)
       const light=(.48+.6*k)*(.72+.44*hash(j,i))
       colors.push(.139*light,.185*light,.033*light)
     }
     for(const p of [first,first+2])ids.push(p,p+1,p+2,p+1,p+3,p+2)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ids);g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 m.receiveShadow=true
 return m
}

// Retain the compact plants in the static village. Cache additional shoots
// in bounded cells. Their surface, seed and ground transform stay unchanged.
function gardenDetail(root,{sample,beds}){
 const field=createField({sample,samples:[156,54,10]}),cells=new Map(),active=new Map()
 root.add(field.root)
 const size=16,cell=x=>Math.floor(x/size),key=(x,z)=>x+','+z
 for(const bed of beds){
   const id=key(cell(bed.x),cell(bed.z))
   if(!cells.has(id))cells.set(id,[])
   cells.get(id).push(bed)
 }
 return camera=>{
   field.update(camera,0,0,1)
   const {x,y,z}=camera.position,visible=new Set()
   for(let i=cell(x)-3;i<=cell(x)+3;i++)for(let j=cell(z)-3;j<=cell(z)+3;j++){
     const id=key(i,j),items=cells.get(id)
     if(!items||!items.some(b=>Math.hypot(b.x-x,b.y-y,b.z-z)<(active.has(id)?47:39)))continue
     visible.add(id)
     if(active.has(id))continue
     const batch=construction()
     for(const b of items)gardenShrub(frame(batch,b.point),b.id,b.form,{...b.options,shootsOnly:true})
     const group=batch.finish(new T.Group(),null,{label:'Garden shoots'})
     active.set(id,group);root.add(group)
   }
   for(const [id,g] of active)if(!visible.has(id)){
     g.removeFromParent()
     for(const mesh of g.children){mesh.geometry.dispose();mesh.material.dispose()}
     active.delete(id)
   }
   return field.stats.blades
 }
}

export function streetTrees(gardens,roots,scope,refresh,groundCover){
 const list=planting(roots,scope),originals=gardens.children.filter(o=>o.isInstancedMesh).slice(0,3)
 const root=new T.Group();gardens.add(root);root.visible=false
 const loader=new T.TextureLoader(),maps={},forms={},uniforms={}
 for(const k of ['focal','reference','showDetail','clock','windPower'])uniforms[k]={value:0}
 function load(name){
   if(!maps[name]){
     const t=loader.load('street/'+name+'.webp',refresh)
     t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;maps[name]=t
   }
   return maps[name]
 }
 silhouettes(list,load,root)
 root.add(verge(scope))
 const detail=groundCover&&scope==='street'?gardenDetail(root,groundCover):null
 const orig=originals.map(o=>o.instanceMatrix.array.slice())
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere()
 // Bin roots once. Recycle per-species leaf buffers when a tree leaves
 // the camera budget, even after traversing the full settlement.
 const bins=new Map(),pool={},cell=x=>Math.floor(x/48)
 for(const t of list){
   const key=cell(t.x)+','+cell(t.z)
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(t)
 }
 let active=new Set()
 function toggle(on){
   if(root.visible===on)return
   root.visible=on
   for(const t of list){
     const i=t.i*48,arr=originals[t.layer].instanceMatrix.array
     if(on)arr.fill(0,i,i+48)
     else arr.set(orig[t.layer].subarray(i,i+48),i)
   }
   for(const o of originals)o.instanceMatrix.needsUpdate=true
 }
 function draw(camera,focal,opts,software){
   const grass=detail?.(camera)??0
   const full=opts.mode==='full'
   uniforms.focal.value=focal/2;uniforms.reference.value=+full;uniforms.showDetail.value=+opts.debug
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   const {x,z}=camera.position,candidates=[]
   for(let i=cell(x-48);i<=cell(x+48);i++)for(let j=cell(z-48);j<=cell(z+48);j++){
     for(const t of bins.get(i+','+j)??[]){
       sphere.center.set(t.x,t.y+t.h*.48,t.z);sphere.radius=t.h*.86
       const d=camera.position.distanceTo(sphere.center)
       if(d>48||d>16&&!frustum.intersectsSphere(sphere))continue
       const priority=(active.has(t)?1.15:1)*t.h*focal/Math.max(1,d)
       if(d<12||priority>(software?56:42))candidates.push({t,priority:priority+Math.max(0,16-d)*24})
     }
   }
   candidates.sort((a,b)=>b.priority-a.priority)
   const next=new Set(candidates.slice(0,software?16:32).map(q=>q.t))
   for(const t of active)if(!next.has(t)){
     t.active=false;t.hide(false);root.remove(t.group)
     const spare=pool[t.kind]??=[]
     spare.push({group:t.group,layers:t.layers,blocks:t.blocks})
     t.group=t.blocks=t.layers=null
   }
   let trees=0,leaves=0,leafTriangles=0
   for(const t of next){
     if(!active.has(t)){
       Object.assign(t,pool[t.kind]?.pop())
       const place=forms[t.kind]??=template(t.kind,load,uniforms)
       place(t);root.add(t.group);t.hide(true);t.active=true
     }
     trees++
     const {spheres,length}=t.blocks
     for(const l of t.layers)l.used=0
     for(let j=0;j<spheres.length;j+=4){
       sphere.center.fromArray(spheres,j).applyMatrix4(t.group.matrix)
       sphere.radius=spheres[j+3]*t.scale*1.06
       if(!frustum.intersectsSphere(sphere))continue
       const tier=full?2:selectLevel(camera.position.distanceTo(sphere.center),sphere.radius,length*t.scale,focal/2)
       const l=t.layers[tier]
       l.ids.array[l.used++]=(j/4)*blockSize
       leaves+=Math.min(blockSize,t.blocks.count-j/4*blockSize)
       leafTriangles+=l.tris*blockSize
     }
     for(const l of t.layers){
       l.mesh.geometry.instanceCount=l.used*blockSize
       l.mesh.visible=l.mesh.castShadow||!!l.used
       if(l.used)l.ids.needsUpdate=true
     }
   }
   active=next
   return {trees,leaves,leafTriangles,roots:list.length,grass}
 }
 return {toggle,draw,root,list}
}
