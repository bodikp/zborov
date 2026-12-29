// This entry is bundled next to the staged visitor modules for local checks only.
import {exportScene} from '../renderer/cycles-scene.js'
import {init} from './engine.js'
import {visit} from './villageStops.js'
import {centrePose} from './propertyNetwork.js'
import {estates} from './valley.js'
import {at} from './atlas.js'
import {H} from './land.js'
import * as T from 'three'
const state={},failed=[]
let engine,base,loading=0
const pause=()=>new Promise(done=>setTimeout(done,100))
globalThis.prepare=async()=>{
 T.DefaultLoadingManager.onStart=()=>loading++
 T.DefaultLoadingManager.onLoad=()=>loading--
 T.DefaultLoadingManager.onError=url=>failed.push(url.slice(0,60))
 engine=await init({aimSpot:document.createElement('i'),capture:v=>Object.assign(state,v)})
 engine.era(2026)
 engine.quality('profile','crisp')
 engine.quality('still',true)
 const {daylight,regionalMeshes}=engine.street
 await daylight.ready
 const {ready,mode,atlas,...result}=daylight
 return {...result,regionalMeshes:regionalMeshes.length,regionalCharts:regionalMeshes.filter(m=>m.geometry.hasAttribute('chart')).length,
   software:T.REVISION+' / SwiftShader (full path)',lexical:!globalThis.assets}
}
function view(i){
 if(i===0){
   const [x,z]=at(328,38),y=H(x,z),[u,v]=at(309,37)
   return {eye:[x,y+1.7,z],target:[u,y+3.35,v],fov:49}
 }
 if(i===1||i===3)return centrePose(estates[2026],i===1?'51103006':'51103520')
 const [eye,target,fov]=visit([,,5,,4,3][i],1.6,2026)
 return {eye,target,fov}
}
globalThis.position=async i=>{
 const {eye,target,fov}=view(i)
 engine.direct(eye,target,fov)
 for(let step=0;step<60;step++){
   engine.draw()
   await pause()
   const {stats,data}=engine.street
   if(failed.length)throw Error('Missing textures '+failed)
   if(!loading&&engine.settings.volume==='Ready'&&(!stats.active||(!stats.pending&&data.materials.ready))){
     if(step>0)return {eye,target,fov,
       vegetation:Object.fromEntries(['trees','midTrees','midTriangles','leaves','leafTriangles','grass','roots'].map(k=>[k,stats[k]??0])),
       adaptive:engine.street.data?.daylight,exposure:engine.R.toneMappingExposure,field:engine.settings.field,settings:{...engine.settings}}
   }
 }
 throw Error('Visitor resources did not settle')
}
globalThis.picture=(mode,full)=>{
 const {R,settings}=engine,gl=R.getContext()
 settings.chartView=mode
 engine.draw()
 const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
 gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 if(!mode||!base)base=pixels
 let changed=0
 for(let i=0;i<pixels.length;i+=4)
   if(Math.max(...[0,1,2].map(j=>Math.abs(pixels[i+j]-base[i+j])))>3)changed++
 if(full){
   for(let j=1;j<12;j++)engine.draw(true)
   if(state.pipeline.samples!==12)throw Error('Incomplete still refinement')
 }
 return {changed,exposure:R.toneMappingExposure,triangles:R.info.render.triangles,
   issue:engine.stats().issue,samples:state.pipeline.samples,png:R.domElement.toDataURL().split(',')[1]}
}

globalThis.physical=()=>exportScene({...state,renderer:engine.R,land:state.ctx.land,sky:state.ctx.maps.sky},globalThis.storeMesh)
