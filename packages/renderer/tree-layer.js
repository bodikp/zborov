import * as T from 'three'

// Three crossed planes share the specimen projection. Each distant root is removed
// from this batch only while its own 3D branch and leaf hierarchy is drawn.
function silhouettes(trees,load,root){
 for(const asset of new Set(trees.map(t=>t.asset))){
   const list=trees.filter(t=>t.asset===asset)
   const {kind,size}=list[0],name=size==='small'?kind:asset
   const m=new T.MeshLambertMaterial({
     map:load(name+'-crown'),alphaTest:.32,side:T.DoubleSide
   })
   m.onBeforeCompile=s=>{
     s.vertexShader=s.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\ntransformedNormal=mat3(viewMatrix)*vec3(0.,1.,0.);')
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
   }
   const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,list.length*3)
   mesh.name=name;mesh.frustumCulled=false;mesh.castShadow=true;root.add(mesh)
   const p=new T.Object3D()
   const blank=new T.Matrix4().makeScale(0,0,0)
   for(const [i,t] of list.entries()){
     p.position.set(t.x,t.y+.51*t.h,t.z)
     p.scale.set(t.width*t.h*1.08,t.h*1.08,1)
     // Large projections integrate many more overlapping leaves. Compensate
     // for the upward plane normal so distant woods keep their shaded tone.
     const gain=size==='large'?.18:size==='medium'?.28:1
     const tint=new T.Color(1,.99,.84).multiplyScalar(gain*(.74+.35*t.seed))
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
function template({kind,size},load,uniforms,root,capacity,library){
 const {specimen,packCrown,canopy,bladeLevels,clusterCrown,thinLeaf}=library
 const info=specimen(kind,size),{packet:p}=packCrown(info)
 const solids=[]
 let crown,leaves,bark
 for(const part of p.parts){
   if(part.material==='foliage'){
     leaves=part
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
   if(part.material==='bark')bark=mesh
 }
 const {position,uv}=leaves.attributes
 const blade=bladeLevels(position.array,uv.array,leaves.index)[0]
 const coarse=clusterCrown(p.blocks,leaves,blade,Math.max(7,Math.ceil(p.blocks.count/1800)))
 const leafMat=new T.MeshStandardMaterial({vertexColors:true,color:info.color,side:T.DoubleSide,roughness:.78})
 leafMat.onBeforeCompile=thinLeaf
 const instances=[new T.InstancedMesh(bark.geometry,bark.material,capacity),new T.InstancedMesh(coarse,leafMat,capacity)]
 for(const m of instances){
   m.frustumCulled=false;m.count=0;m.castShadow=m.receiveShadow=true
   m.material.userData.village=true;m.name=info.id+' · instanced';root.add(m)
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 const transform=new T.Object3D()
 const place=t=>{
   const g=t.group??=new T.Group()
   g.name=t.asset;g.position.set(t.x,t.y,t.z);g.rotation.y=t.turn
   const scale=t.h/p.bounds[4]
   g.scale.set(scale*t.width,scale,scale*t.width);g.updateMatrix()
   t.scale=scale
   if(t.layers)return
   for(const o of solids)g.add(o.clone())
   t.layers=crown(g)
   for(const o of g.children)o.material.userData.village=true
   t.blocks=p.blocks
 }
 place.begin=()=>{for(const m of instances)m.count=0}
 place.add=t=>{
   const scale=t.h/p.bounds[4]
   transform.position.set(t.x,t.y,t.z);transform.rotation.y=t.turn
   transform.scale.set(scale*t.width,scale,scale*t.width);transform.updateMatrix()
   for(const m of instances)m.setMatrixAt(m.count++,transform.matrix)
 }
 place.end=()=>{
   for(const m of instances){
     m.visible=m.count>0
     if(m.visible)m.instanceMatrix.needsUpdate=true
   }
   return instances[1].count*coarse.index.count/3
 }
 return place
}
// Ordered by projected size with hysteresis. Bound both draw and upload work.
export function crownCut(candidates,software=false){
 const near=[],middle=[]
 // Budget relative to a small specimen. Medium and large canopies
 // contain roughly 5× and 12× as many leaf attachments respectively.
 let leafBudget=software?16:32,branchBudget=software?72:192
 for(const {t,priority} of candidates){
   const leafCost=t.size==='large'?12:t.size==='medium'?5:1
   if(priority>(software?88:65)&&leafBudget>=leafCost){
     near.push(t)
     leafBudget-=leafCost
   }else{
     if(branchBudget<=0)break
     middle.push(t)
     branchBudget-=t.size==='large'?4:t.size==='medium'?2:1
   }
 }
 return {near,middle}
}

export function createTreeLayer(list,refresh,library){
 const {blockSize,selectLevel}=library
 const root=new T.Group()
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
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere()
 // Bin roots once. Recycle per-species leaf buffers when a tree leaves
 // the camera budget, even after traversing the full settlement.
 const bins=new Map(),pool={},cell=x=>Math.floor(x/48)
 for(const t of list){
   const key=cell(t.x)+','+cell(t.z)
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(t)
 }
 const capacity=192
 const form=t=>forms[t.asset]??=template(t,load,uniforms,root,capacity,library)
 let active=new Set(),volume=new Set()
 function draw(camera,focal,opts={},software=false){
   const full=opts.mode==='full'
   uniforms.focal.value=focal/2;uniforms.reference.value=+full;uniforms.showDetail.value=Number(Boolean(opts.debug))
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   const {x,z}=camera.position,candidates=[]
   // Screen height governs both cuts. Only distant, small crowns use the atlas.
   const reach=Math.min(240,Math.max(88,focal*.21))
   for(let i=cell(x-reach);i<=cell(x+reach);i++)for(let j=cell(z-reach);j<=cell(z+reach);j++){
     for(const t of bins.get(i+','+j)??[]){
       sphere.center.set(t.x,t.y+t.h*.48,t.z);sphere.radius=t.h*.86
       const d=camera.position.distanceTo(sphere.center)
       if(d>reach||!frustum.intersectsSphere(sphere))continue
       const priority=(active.has(t)?1.15:volume.has(t)?1.09:1)*t.h*focal/Math.max(1,d)
       if(d<12||priority>(software?38:26))candidates.push({t,priority:priority+Math.max(0,16-d)*24})
     }
   }
   candidates.sort((a,b)=>b.priority-a.priority)
   const cut=crownCut(candidates,software)
   // A turn can reveal a new species before its leaf map has decoded.
   // Use its coloured clusters while the detailed material would sample
   // black. Keep the same root and respect the instance buffer capacity.
   const next=new Set()
   for(const t of cut.near){
     if(load(t.kind+'-blade').image)next.add(t)
     else if(cut.middle.length<capacity)cut.middle.push(t)
   }
   const visible=new Set([...next,...cut.middle])
   for(const t of volume)if(!visible.has(t))t.hide(false)
   for(const t of visible)if(!volume.has(t))t.hide(true)
   volume=visible
   for(const f of Object.values(forms))f.begin()
   for(const t of cut.middle)form(t).add(t)
   let midTriangles=0
   for(const f of Object.values(forms))midTriangles+=f.end()
   for(const t of active)if(!next.has(t)){
     t.active=false;root.remove(t.group)
     const spare=pool[t.asset]??=[]
     spare.push({group:t.group,layers:t.layers,blocks:t.blocks})
     t.group=t.blocks=t.layers=null
   }
   let trees=0,leaves=0,leafTriangles=0
   for(const t of next){
     if(!active.has(t)){
       Object.assign(t,pool[t.asset]?.pop())
       const place=form(t)
       place(t);root.add(t.group);t.active=true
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
   return {trees,leaves,leafTriangles,midTrees:cut.middle.length,midTriangles,roots:list.length}
 }
 function dispose(){
   const resources=new Set(Object.values(maps))
   function collect(o){
     if(o.geometry)resources.add(o.geometry)
     if(o.material)resources.add(o.material)
     if(o.customDepthMaterial)resources.add(o.customDepthMaterial)
     if(o.material?.userData.poses)resources.add(o.material.userData.poses)
     if(o.isInstancedMesh)resources.add(o)
   }
   root.traverse(collect)
   for(const entries of Object.values(pool))for(const t of entries)t.group.traverse(collect)
   for(const item of resources)item.dispose()
   root.removeFromParent()
 }
 return {draw,root,list,dispose}
}
