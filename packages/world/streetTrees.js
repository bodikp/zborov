import {treePlacement} from '../../assets/vegetation/tree-placement.js'
import {treeLayer} from '../../assets/vegetation/tree-layer.js'
export {crownCut} from '../renderer/tree-layer.js'
import * as T from 'three'
import {frame} from '../../assets/architecture/components.js'
import {construction} from '../../assets/architecture/batch.js'
import {gardenShrub} from '../../assets/vegetation/garden.js'
import {createGroundCover} from '../../assets/ground/field.js'
import {grid} from './atlas.js'
import {hash,H,hillSurface} from './land.js'
import {nearest} from './streetRoute.js'
// Species are interpretations. Keep each period's collision-filtered roots.
// Only the modern street uses its surveyed hedge and station distances.
export function planting(roots,scope){
 const list=[]
 roots.forEach((trees,layer)=>trees.forEach(([x,,z,h,form],i)=>{
   const [u,v]=grid(x,z),{s,d}=scope==='historic'?{s:0,d:Infinity}:nearest(u,v)
   if(scope==='pilot'&&(d>67||s<132||s>365))return
   const seed=hash(Math.round(100*u),Math.round(100*v))
   const hedge=h<2.3&&d<9
   const tree=treePlacement((scope==='historic'?'zborov/1955/':'zborov/')+layer+'/'+i,x,H(x,z)-.045,z,h,seed,{hedge,size:form?.size??'small',kind:form?.kind})
   list.push({...tree,layer,i,hedge,s,d})
 }))
 return list
}

// Inferred broadleaf regeneration uses the same specimen library as the
// settlement. Short trees here are saplings, not orchard placements.
export function woodlandPlacement(x,z,h){
 const u=Math.round(100*x),v=Math.round(100*z),seed=hash(u,v)
 return treePlacement('zborov/1955/woodland/'+u+'/'+v,x,hillSurface(x,z)-.045,z,h,seed,
   {kind:seed<.5?'birch':'lime'})
}

// Retain the compact plants in the static village. Cache additional shoots
// in bounded cells. Their surface, seed and ground transform stay unchanged.
function gardenDetail(root,{sample,beds}){
 const field=createGroundCover({sample}),cells=new Map(),active=new Map()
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

// The historic settlement and castle use the same screen-space cut.
export function drawTrees(layer,camera,settings){
 camera.updateMatrixWorld()
 const focal=(settings.pixelsHigh||720)*camera.projectionMatrix.elements[5]/2
 return layer.draw(camera,focal,{},settings.software)
}

export function streetTrees(gardens,roots,scope,refresh,groundCover){
 const list=planting(roots,scope),originals=gardens.children.filter(o=>o.isInstancedMesh).slice(0,3)
 const layer=treeLayer(list,refresh),{root}=layer
 gardens.add(root);root.visible=false
 const detail=groundCover&&scope!=='pilot'?gardenDetail(root,groundCover):null
 const orig=originals.map(o=>o.instanceMatrix.array.slice())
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
 function draw(camera,...args){
   const grass=detail?.(camera)??0
   return {...layer.draw(camera,...args),grass}
 }
 return {toggle,draw,root,list}
}
