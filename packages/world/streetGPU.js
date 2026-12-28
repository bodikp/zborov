// Backend-independent view controls live in the visitor engine. This optional
// renderer owns its own canvas and keeps pointer input on the visitor canvas.
import {fullMeshes} from '../renderer/streetPanels.js'
import {grid,a,b} from './atlas.js'

function extract(geometry,scope,gain=1){
 const a=geometry.attributes.position,ids=geometry.index.array
 const map=new Map(),index=[],out={attributes:{}}
 for(let i=0;i<ids.length;i+=3){
   const [x,z]=grid(a.getX(ids[i]),a.getZ(ids[i]))
   if(scope==='pilot'&&(x<185||x>525||z< -177||z>172))continue
   if(x<65||x>990||Math.abs(x<415?x*.698+z*.716-254:x*.46+z*.888-156)>135)continue
   for(let k=i;k<i+3;k++){
     if(!map.has(ids[k]))map.set(ids[k],map.size)
     index.push(map.get(ids[k]))
   }
 }
 if(!index.length)return
 for(const name of ['position','normal','color','uv']){
   const v=geometry.attributes[name]
   if(!v)continue
   const size=v.itemSize,array=new Float32Array(size*map.size)
   for(const [from,to] of map)for(let i=0;i<size;i++)
     array[to*size+i]=v.getComponent(from,i)/(name==='color'?gain:1)
   out.attributes[name]={array,itemSize:size}
 }
 out.index={array:Uint32Array.from(index)}
 return out
}
function surroundings(street){
 const result=[]
 for(const mesh of [...street.meshes,...street.regionalMeshes]){
   const [group,key]=mesh.name.split(' · ')
   if(!['Duklianska','Farmsteads','Joinery','Crossings','Regional'].includes(group))continue
   const gain={wall:3.35,stone:1.62,oak:1.65,ceramic:2.68,metal:2.05,wood:1.25,slate:1.52}[key]||1
   const children=mesh.children.filter(o=>o.isMesh)
   for(const m of children.length?children:[mesh]){
     const g=extract(m.geometry,street.data.scope,gain)
     if(g)result.push(g)
   }
 }
 return result
}
const native=mode=>mode==='meshlets'||mode==='gpu'
export function backend(R,ctx,refresh){
 const canvas=R.domElement
 let active=null
 function reset(){
   const last=active
   active=null
   if(last){last.study?.dispose();last.canvas.remove();last.street.gpu=null}
 }
 function fail(session,message){
   if(session!==active)return
   const street=session.street
   console.warn('WebGPU comparison',message)
   reset();street.options.mode='clusters';street.error='WebGPU unavailable · WebGL clusters restored'
   refresh()
 }
 async function start(session,camera){
   try{
     if(!navigator.gpu)throw Error('Browser has no WebGPU')
     const url='./street/webgpu.js'
     const {createStudy}=await import(url)
     if(active!==session)return
     const study=await createStudy(session.canvas,message=>fail(session,message))
     if(active!==session){study.dispose();return}
     session.study=study
     const {street}=session,{source,materials,scope,trees}=street.data
     const land=extract(ctx.land.geometry,scope)
     await study.start({details:fullMeshes(source,materials.pbr),land,mask:ctx.road,
       survey:{a,b,offset:grid(0,0),origin:[-1000,-900],extent:[2000,2304]},
       grain:ctx.maps.streetPack,skyMap:ctx.maps.streetSky||ctx.maps.sky,trees,surroundings:surroundings(street)},
       camera,canvas.width,canvas.height)
     if(active!==session)return
     session.ready=true;refresh()
   }catch(e){fail(session,e.message)}
 }
 return function draw(camera){
   const street=ctx.street
   if(!street?.stats.active||!native(street.options.mode)){if(street)street.gpu=null;reset();return false}
   if(active&&active.data!==street.data)reset()
   if(!active&&(!ctx.maps.streetReady||!street.data.materials.ready)){
     street.gpu={preparing:true}
     return false
   }
   if(!active){
     const next=document.createElement('canvas')
     next.hidden=true;next.setAttribute('aria-hidden','true')
     next.style.pointerEvents='none';next.style.zIndex=canvas.style.zIndex||getComputedStyle(canvas).zIndex
     canvas.after(next)
     active={canvas:next,street,data:street.data,warm:0}
     street.error='';street.gpu={preparing:true}
     start(active,camera)
   }
   if(!active.ready)return false
   const {study}=active
   try{
     study.draw(camera,canvas.width,canvas.height,street.options,{
       sun:ctx.sun,hemi:ctx.hemi,exposure:R.toneMappingExposure})
     active.canvas.hidden=false
     street.gpu={info:study.info,render:study.render}
     if(street.options.mode==='meshlets'&&study.info.clusters===0&&active.warm++<45)queueMicrotask(refresh)
     return true
   }catch(e){fail(active,e.message);return false}
 }
}
