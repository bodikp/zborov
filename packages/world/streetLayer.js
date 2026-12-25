import * as T from 'three'
import {panelDraw,panelSource} from '../renderer/streetPanels.js'
import {varyFinish} from './streetFinish.js'
import {streetTrees} from './streetTrees.js'
import {grid} from './atlas.js'
import {pilot,rangeAt,nearest} from './streetRoute.js'
import {accessRecords,accessZone} from './streetAccess.js'

// Preserve original parent indices for collision, roof queries and daylight.
// The only things switched here are render-only indices after spatial binning.
export function selectFaces(meshes,accept){
 const records=[],swaps=[],numbers=new Set()
 let access=false
 for(const mesh of meshes){
   const tags=mesh.userData.street
   if(!tags)continue
   const ids=new Set(),replaced=[],geometry=mesh.geometry
   for(let j=0;j<tags.length;j+=2){
     const number=tags[j+1]
     if(number===100||number===accessZone){
       const p=geometry.attributes.position,k=tags[j],{s,d}=nearest(...grid(p.getX(k),p.getZ(k)))
       if(d>39||!accept(100,s))continue
     }else{
       if(!accept(number))continue
       numbers.add(number)
     }
     ids.add(tags[j])
     if(number===accessZone)replaced.push(tags[j])
   }
   if(!ids.size)continue
   let draws=mesh.children.filter(o=>o.isMesh)
   if(!draws.length){
     const g=new T.BufferGeometry()
     for(const [k,v] of Object.entries(geometry.attributes))g.setAttribute(k,v)
     g.setIndex(geometry.index)
     const proxy=new T.Mesh(g,mesh.material)
     proxy.name=mesh.name+' · draw';proxy.castShadow=proxy.receiveShadow=true
     mesh.add(proxy);mesh.layers.disable(0);draws=[proxy]
   }
   for(const o of draws){
     const g=o.geometry,original=g.index,arr=original.array,keep=[]
     for(let j=0;j<arr.length;j+=3)if(!ids.has(arr[j]&~3))keep.push(arr[j],arr[j+1],arr[j+2])
     if(keep.length!==arr.length){
       const index=new T.BufferAttribute(new arr.constructor(keep),1)
       swaps.push(on=>g.setIndex(on?index:original))
     }
   }
   // The index filter subtracts the original paving. Only the new runs
   // belong in the adaptive panel stream and the full WebGPU geometry.
   if(replaced.length)access=true
   for(const i of replaced)ids.delete(i)
   if(ids.size)records.push({key:mesh.name.split(' · ')[1],geometry,quads:ids})
 }
 if(access)records.push(...accessRecords(accept))
 return {records,numbers,toggle(on){for(const fn of swaps)fn(on)}}
}

const mapped=new Set(['wall','sheet','ceramic','glass','stone','metal','oak','wood','pavers'])
function materialSet(keys,upgrade,refresh){
 const loader=new T.TextureLoader(),textures=new Map(),pbr={},plain={}
 let bytes=0,pending=0
 function load(file,color){
   if(!textures.has(file)){
     pending++
     const tex=loader.load('street/'+file+'.webp',t=>{
       pending--;bytes+=Math.ceil(t.image.width*t.image.height*4*4/3);refresh()
     },undefined,()=>{pending--;refresh()})
     tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
     if(color)tex.colorSpace=T.SRGBColorSpace
     textures.set(file,tex)
   }
   return textures.get(file)
 }
 for(const key of keys){
   const m=plain[key]=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.87})
   m.userData.village=true
   const n=pbr[key]=m.clone()
   if(mapped.has(key)){
     n.map=load(key+'-rgb',true);n.normalMap=load(key+'-normal')
     n.roughnessMap=load(key+'-ormh');n.roughness=1
     n.metalness={sheet:.38,glass:.19,metal:.42}[key]||0
     n.normalScale.setScalar(.67);varyFinish(n,key)
   }
   upgrade({material:m});upgrade({material:n})
 }
 return {pbr,plain,get ready(){return !pending},get bytes(){return bytes}}
}

export function streetLayer(local,meshes,gardens,roots,refresh){
 const options={enabled:true,scope:'street',materials:true,planting:true,lighting:true,mode:'clusters',pixels:1,debug:false}
 const stats={active:false}
 const variants={}
 let data
 function prepare(upgrade){
   const scope=options.scope
   const faces=selectFaces(meshes,(n,s)=>scope==='street'||(n===100?s>=169&&s<=321:pilot(n)))
   const source=panelSource(faces.records)
   const materials=materialSet(new Set(source.pages.flatMap(p=>p.nodes.flatMap(n=>n.keys||[]))),upgrade,refresh)
   const cut=panelDraw(source,materials.pbr,refresh)
   local.add(cut.root)
   return {scope,faces,source,cut,materials}
 }
 function update(camera,settings,upgrade,R,plate){
   const range=options.enabled&&!plate?rangeAt(camera.position,options.scope):0
   const on=range>0
   stats.lightRange=options.lighting?range:0
   if(on&&(!data||data.scope!==options.scope)){
     if(data){
       data.faces.toggle(false);data.cut.root.visible=false;data.trees?.toggle(false)
     }
     stats.active=false
     data=variants[options.scope]??=prepare(upgrade)
   }
   if(on!==stats.active){
     stats.active=on
     data.faces.toggle(on);data.cut.root.visible=on;R.shadowMap.needsUpdate=true
   }
   const plant=on&&options.planting&&gardens.visible
   if(plant)data.trees??=streetTrees(gardens,roots,options.scope,refresh)
   data?.trees?.toggle(plant)
   if(!on)return
   // Avoid paying for a WebGL cut during a native WebGPU timing pass.
   if(api.gpu?.info&&(options.mode==='meshlets'||options.mode==='gpu')){
     stats.uploaded=0;return
   }
   camera.updateMatrixWorld()
   const {cut,materials,faces}=data
   for(const o of cut.root.children)o.material=(options.materials&&materials.ready?materials.pbr:materials.plain)[o.name]
   const focal=(settings.pixelsHigh||720)*camera.projectionMatrix.elements[5]/2
   const foliage=plant?data.trees.draw(camera,focal,options,settings.software):{trees:0,leafTriangles:0,leaves:0}
   Object.assign(stats,foliage,cut.update(camera,{focal,pixels:options.pixels,debug:options.debug,shadowRadius:settings.cascade?19:0,full:options.mode==='full'}),
     {houses:faces.numbers.size,textures:materials.bytes})
 }
 const api={options,stats,update,meshes,get data(){return data}}
 return api
}
