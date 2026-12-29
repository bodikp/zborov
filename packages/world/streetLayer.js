import * as T from 'three'
import {panelDraw,panelSource} from '../renderer/streetPanels.js'
import {varyFinish} from './streetFinish.js'
import {streetTrees} from './streetTrees.js'
import {finishLibrary} from '../../assets/materials/architecture.js'
import {buildFronts,replacePart,surface,fitFacades} from './streetFronts.js'
import {grid} from './atlas.js'
import {pilot,rangeAt,nearest} from './streetRoute.js'
import {accessRecords,accessZone} from './streetAccess.js'

// Preserve original parent indices for collision, roof queries and daylight.
// The only things switched here are render-only indices after spatial binning.
export function selectFaces(meshes,accept,residential=false){
 const components=new Set()
 const records=[],swaps=[],numbers=new Set()
 let access=false
 for(const mesh of meshes){
   const tags=mesh.userData.street,parts=residential?mesh.userData.parts:null
   if(!tags)continue
   const ids=new Set(),replaced=[],geometry=mesh.geometry
   for(let j=0;j<tags.length;j+=2){
     const number=tags[j+1],part=parts?.get(tags[j])
     if(number===100||number===accessZone){
       const p=geometry.attributes.position,k=tags[j],{s,d}=nearest(...grid(p.getX(k),p.getZ(k)))
       const anchor=part?.center?nearest(...grid(part.center[0],part.center[2])):null
       if((anchor?.d??d)>39||!accept(100,part?.s??anchor?.s??s))continue
     }else{
       if(!accept(number))continue
       numbers.add(number)
     }
     ids.add(tags[j])
     if(number===accessZone)access=true
     if(part)components.add(part)
     if(number===accessZone||replacePart(part))replaced.push(tags[j])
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
   // Remove replaced parts from the adaptive stream too. One opening
   // may span many material bins, but it is built only once.
   for(const i of replaced)ids.delete(i)
   if(ids.size)records.push({key:mesh.name.split(' · ')[1],geometry,quads:ids,parts})
 }
 if(access)records.push(...accessRecords(accept,true))
 return {records,numbers,components,toggle(on){for(const fn of swaps)fn(on)}}
}

const mapped=new Set(['wall','sheet','ceramic','glass','stone','metal','oak','wood','pavers'])
// Share decoded and uploaded images across extents and editions. Keep
// readiness and memory counters scoped to the maps that edition references.
function streetMaps(refresh){
 const loader=new T.TextureLoader(),textures=new Map()
 return (file,color)=>{
   if(!textures.has(file)){
     const item={ready:false,bytes:0}
     const finish=()=>{item.ready=true;refresh()}
     const tex=item.texture=loader.load('street/'+file+'.webp',t=>{
       item.bytes=Math.ceil(t.image.width*t.image.height*4*4/3)
       finish()
     },undefined,finish)
     tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
     if(color)tex.colorSpace=T.SRGBColorSpace
     textures.set(file,item)
   }
   return textures.get(file)
 }
}
function materialSet(keys,upgrade,maps,library){
 const used=new Set(),pbr={},plain={}
 function load(file,color){
   const item=maps(file,color)
   used.add(item)
   return item.texture
 }
 const weather=library?load('wall-rgb',true):null
 for(const key of keys){
   const m=plain[key]=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.87})
   m.userData.village=true
   const n=pbr[key]=m.clone()
   if(mapped.has(key)){
     n.map=load(key+'-rgb',true);n.normalMap=load(key+'-normal')
     n.roughnessMap=load(key+'-ormh');n.roughness=1
     n.metalness={sheet:.38,glass:.19,metal:.42}[key]||0
     n.normalScale.setScalar(.67);varyFinish(n,key)
   }else if(library&&['render','ashlar','mosaic','clay','concreteTile','crossing','grid','joinery','enamel','zinc'].includes(key)){
     // Cluster buffers are streamed every frame with metric UVs already set.
     const settings=key==='crossing'?{gain:.79,wear:.46}:
       key==='clay'||key==='concreteTile'?{roughnessFloor:.82,bump:.53,roughness:1}: {}
     library.apply({material:n,geometry:{userData:{metric:true}}},key,settings)
     varyFinish(n,key,key==='render'?weather:null)
   }
   upgrade({material:m});upgrade({material:n})
 }
 const images=[...used]
 return {pbr,plain,weather,get ready(){return images.every(m=>m.ready)},get bytes(){return images.reduce((n,m)=>n+m.bytes,0)}}
}

export function streetLayer(local,meshes,gardens,roots,refresh,streetNumbers,regionalMeshes,receivers,groundCover){
 const options={enabled:true,scope:'street',edition:'g36',materials:true,planting:true,lighting:true,mode:'clusters',pixels:1,debug:false}
 const emptyPlanting={trees:0,leafTriangles:0,leaves:0,midTrees:0,midTriangles:0,roots:0,grass:0}
 const stats={active:false,...emptyPlanting}
 const variants={},plantings={},maps=streetMaps(refresh)
 let data,finishes
 function prepare(upgrade,edition){
   const scope=options.scope,residential=edition==='g36'
   const library=residential?(finishes??=finishLibrary()):null
   const faces=selectFaces(meshes,(n,s)=>scope==='street'||(n===100?s>=169&&s<=321:pilot(n)),residential)
   for(const n of streetNumbers)if(scope==='street'||pilot(n))faces.numbers.add(n)
   const facades=residential?fitFacades(faces.records,faces.components):null
   const source=panelSource(faces.records,residential?surface:null)
   const materials=materialSet(new Set(source.pages.flatMap(p=>p.nodes.flatMap(n=>n.keys||[]))),upgrade,maps,library)
   const cut=panelDraw(source,materials.pbr,refresh)
   local.add(cut.root)
   const fronts=residential?buildFronts(faces.components,facades,library,upgrade,materials.weather):null
   if(fronts)local.add(fronts.root)
   const textures=new Set()
   function count(m){
     for(const t of [m.map,m.normalMap,m.roughnessMap])if(t?.isDataTexture)textures.add(t)
   }
   for(const m of Object.values(materials.pbr))count(m)
   fronts?.root.traverse(o=>{if(o.isMesh)count(o.material)})
   const finishBytes=[...textures].reduce((n,t)=>n+Math.ceil(t.image.data.byteLength*4/3),0)
   return {scope,edition,faces,source,cut,materials,fronts,finishBytes}
 }
 let vegetation
 function update(camera,settings,upgrade,R,plate){
   const range=streetNumbers&&options.enabled&&!plate?rangeAt(camera.position,options.scope):0
   const on=range>0
   stats.lightRange=options.lighting?range:0
   const edition=['gpu','meshlets'].includes(options.mode)?'g13':options.edition
   if(on&&(!data||data.scope!==options.scope||data.edition!==edition)){
     if(data){
       data.faces.toggle(false);data.cut.root.visible=false;data.trees?.toggle(false)
       if(data.fronts)data.fronts.root.visible=false
     }
     stats.active=false
     data=variants[options.scope+edition]??=prepare(upgrade,edition)
   }
   if(on!==stats.active){
     stats.active=on
     data.faces.toggle(on);data.cut.root.visible=on;R.shadowMap.needsUpdate=true
     if(data.fronts)data.fronts.root.visible=on
   }
   const plant=options.enabled&&!plate&&options.planting&&gardens.visible&&(on||options.scope==='street')
   const focal=(settings.pixelsHigh||720)*camera.projectionMatrix.elements[5]/2
   if(!plant||vegetation!==plantings[options.scope])vegetation?.toggle(false)
   if(plant){
     vegetation=plantings[options.scope]??=streetTrees(gardens,roots,options.scope,refresh,groundCover)
     vegetation.toggle(true)
     if(on)data.trees=vegetation
     camera.updateMatrixWorld()
   }
   if(!plant)Object.assign(stats,emptyPlanting)
   if(!on){
     if(plant)Object.assign(stats,vegetation.draw(camera,focal,options,settings.software))
     return
   }
   // Avoid paying for a WebGL cut during a native WebGPU timing pass.
   if(api.gpu?.info&&(options.mode==='meshlets'||options.mode==='gpu')){
     stats.uploaded=0;return
   }
   camera.updateMatrixWorld()
   const {cut,materials,faces,fronts}=data
   // The page can finish loading before or after a stream becomes visible.
   // Bind once per compilation, from the same parent indices in both cases.
   if(api.daylight?.atlas&&!data.daylight){
     data.daylight={panels:cut.light(api.daylight,materials.plain)}
   }
   fronts?.update(plant,options.materials&&materials.ready)
   for(const o of cut.root.children)o.material=(options.materials&&materials.ready?materials.pbr:materials.plain)[o.name]
   const foliage=plant?data.trees.draw(camera,focal,options,settings.software):emptyPlanting
   Object.assign(stats,foliage,cut.update(camera,{focal,pixels:options.pixels,debug:options.debug,shadowRadius:settings.cascade?19:0,full:options.mode==='full'}),
     {edition,detail:fronts?.summary,houses:faces.numbers.size,textures:materials.bytes+data.finishBytes})
 }
 const api={options,stats,update,meshes:receivers,regionalMeshes:[...regionalMeshes,...meshes.filter(m=>m.userData.dynamicBoundary)],get data(){return data}}
 return api
}
