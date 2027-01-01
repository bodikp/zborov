import {tile,candidates} from './aprons.js'
import * as T from 'three'
import {init} from '../../../packages/world/engine.js'
import {at} from '../../../packages/world/atlas.js'
import {H} from '../../../packages/world/land.js'
import {station} from '../../../packages/world/roads.js'
import {walkPose,panorama,entrancePose} from '../../../packages/world/streetRoute.js'
import {aimStreet} from '../../../packages/world/streetTour.js'
import {transferView,exportScene} from '../../../packages/renderer/cycles-scene.js'

import {centrePose} from '../../../packages/world/propertyNetwork.js'
import {estates} from '../../../packages/world/valley.js'
import {visit} from '../../../packages/world/villageStops.js'
import {cameraShot} from '../../../apps/asset-lab/photo-fit.js'
import cameras from '../../../places/sk/localities/zborov/worlds/2026/cameras.json' with {type:'json'}

const state={},errors=[]
let E,gl,views,loading=false,start
const pixel=new Uint8Array(4)

// Test whether the steps in the paint survive interpolation in the shader.
// Use exactly the same 8-bit field, addressing and road layout in both cases.
function paintTest(m){
 const original=m.onBeforeCompile,key=m.customProgramCacheKey
 const replace='vec4 roadData=texture2D(roadField,tc);'
 const sample=`
   ivec2 pixelBounds=textureSize(roadField,0)-1;
   vec2 pixelSt=tc*vec2(pixelBounds+1)-.5;
   ivec2 pixelA=clamp(ivec2(floor(pixelSt)),ivec2(0),pixelBounds);
   ivec2 pixelB=clamp(ivec2(floor(pixelSt))+1,ivec2(0),pixelBounds);
   vec2 pixelF=fract(pixelSt);
   vec4 roadData=mix(
     mix(texelFetch(roadField,pixelA,0),texelFetch(roadField,ivec2(pixelB.x,pixelA.y),0),pixelF.x),
     mix(texelFetch(roadField,ivec2(pixelA.x,pixelB.y),0),texelFetch(roadField,pixelB,0),pixelF.x),pixelF.y);`
 function precise(shader,renderer){
   original.call(this,shader,renderer)
   if(!shader.fragmentShader.includes(replace))throw Error('Missing road field')
   shader.fragmentShader=shader.fragmentShader.replace(replace,sample)
 }
 return enabled=>{
   if(enabled===(m.onBeforeCompile===precise))return
   m.onBeforeCompile=enabled?precise:original
   m.customProgramCacheKey=enabled?()=>key.call(m)+'-interpolate':key
   m.needsUpdate=true
 }
}
globalThis.prepare=async (register,trial,generated,scanned)=>{
 start=performance.now()
 views=register
 const m=T.DefaultLoadingManager
 m.onStart=()=>{loading=true}
 m.onLoad=()=>{loading=false}
 m.onError=u=>errors.push(u.slice(0,60))
 E=await init({capture:s=>Object.assign(state,s),aimSpot:document.createElement('i')})
 E.era(2026)
 E.quality('still',false)
 E.settings.force=true
 E.street.options.mode=['C','D'].includes(trial)?'full':'clusters'
 const maps=generated?await tile():null
 const scan=scanned?await tile(true):null
 const update=E.street.update
 let desired=trial,current='A',choose
 E.street.update=(...args)=>{
   update(...args)
   const variant=desired==='C'?'A':desired==='D'?'B':desired
   if(current!==variant&&E.street.data?.materials.ready){
     choose??=candidates(E.street,maps,scan)
     choose(variant)
     current=variant
     update(...args)
   }
 }
 const sun=state.ctx.sun.intensity,paint=paintTest(state.ctx.land.material)
 globalThis.select=(trial,light)=>{
   paint(trial==='L')
   desired=trial==='L'?'A':trial
   E.street.options.mode=['C','D'].includes(trial)?'full':'clusters'
   state.ctx.sun.intensity=light==='diffuse'?0:sun
   E.settings.still=light==='refined'
 }
 const d=E.street.daylight
 await d.ready
 if(d.status!=='ready'||!d.charts)throw Error(d.error||d.status)
 gl=E.R.getContext()
 return {driver:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),size:[gl.drawingBufferWidth,gl.drawingBufferHeight],charts:d.charts,meshes:d.chartedMeshes,
   mode:E.street.options.mode,revision:T.REVISION,init:performance.now()-start}
}

let originalSize
// Distance from the steps along the clear entrance path. Use the actual
// collision surface, in both directions, without changing the fitted lots.
function gatePose(id){
 const [lot,metres,turn]=id.split('-')
 const n=estates[2026].network
 const {line}=n.access.find(e=>e.id===lot.slice(1)&&!e.drive&&e.line)
 if(line.length!==2)throw Error('Expected a straight gate approach')
 const [a,b]=line.map(p=>at(...p))
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
 if(+metres>len)throw Error('Outside entrance path')
 const x=a[0]+dx*metres/len,z=a[1]+dz*metres/len
 const y=n.walkingHeight(x,z)
 if(!Number.isFinite(y))throw Error('No support under '+id)
 const angle=Math.atan2(-dz,-dx)+Number(turn??0)*Math.PI/180
 return {eye:[x,y+1.62,z],target:[x+Math.cos(angle),y+1.47,z+Math.sin(angle)],fov:62}
}
function pose(id){
 if(id.startsWith('g'))return gatePose(id)
 if(id.startsWith('a'))return centrePose(estates[2026],id.slice(1))
 if(id.startsWith('v')){const [eye,target,fov]=visit(+id.slice(1),1.6,2026);return {eye,target,fov}}
 if(id==='lip'){
   const [x,z]=at(...station(229,-2.95)),[u,v]=at(...station(230,-5.08))
   return {eye:[x,H(x,z)+1.42,z],target:[u,H(u,v),v],fov:53}
 }
 if(id==='px'){
   // PX-4c3e6028. Same survey transform as tools/g8-street.mjs.
   // Only the location and bearing are recorded. Treat this as context.
   const g=Math.atan2(5.105,111.104)
   const north=(49.3686672-49.3685857)*111221,east=(21.3126612-21.3125559)*72625
   const x=370.846+east*Math.cos(g)+north*Math.sin(g)
   const z=-6.957+east*Math.sin(g)-north*Math.cos(g)
   const p=panorama({x,z,heading:234,pitch:0,horizontal:81})
   p.eye[1]-=.98
   p.target[1]-=.98
   return p
 }
 if(id==='entry')return entrancePose()
 if(id.startsWith('w'))return walkPose(Number(id.slice(1)),-1)
 if(id.startsWith('r')){
   const [x,z]=at(...station(Number(id.slice(1)),4.27)),[u,v]=at(...station(233.5,-6.5))
   return {eye:[x,H(x,z)+1.62,z],target:[u,H(u,v)+1.45,v],fov:54}
 }
 return panorama(views.find(v=>v.id===Number(id)))
}
globalThis.capture=async (id,mode)=>{
 const motion=['measure','walk'].includes(mode)
 originalSize??=[gl.drawingBufferWidth,gl.drawingBufferHeight]
 const photo=Object.hasOwn(cameras,id)&&cameras[id],p=photo?cameraShot(photo):pose(id)
 if(photo){
   document.getElementById('viewport').style.height=Math.round(originalSize[0]/photo.aspect)+'px'
   E.register(p)
   E.resize()
 }else{
   aimStreet(E,p)
   if(gl.drawingBufferHeight!==originalSize[1]){
     document.getElementById('viewport').style.height=originalSize[1]+'px'
     E.resize()
   }
 }
 const t=performance.now()
 let ms
 for(let i=0;i<24;i++){
   const before=performance.now()
   E.draw(false,motion)
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   ms=performance.now()-before
   if(errors.length||gl.isContextLost())throw Error('Capture error '+errors)
   console.info(id,i,Math.round(ms),E.street.stats.pending)
   const settled=!loading&&(!E.street.stats.active||(!E.street.stats.pending&&!E.street.stats.morphing&&E.street.data?.materials.ready))
   if(motion||mode==='cold'||settled)break
   if(i===23)throw Error('Street did not settle')
   await new Promise(r=>setTimeout(r,60))
 }
 const {R,street,settings}=E,{stats:s,data,daylight:d}=street
 const village=/^[agv]/.test(id)
 if((!village&&(!s.active||s.edition!=='g36'))||!R.info.render.calls||d.mode.value!==1)throw Error('Inactive street or daylight')
 if(settings.still){
   for(let n=1;n<6;n++)E.draw(true)
   if(state.pipeline.samples!==6)throw Error('Unexpected still resolve')
 }
 const {sun,hemi}=state.ctx
 const image=['still','walk'].includes(mode)?R.domElement.toDataURL('image/jpeg',.95).split(',')[1]:null
 return {image,ms,elapsed:performance.now()-t,sinceInit:performance.now()-start,
   size:[gl.drawingBufferWidth,gl.drawingBufferHeight],
   view:transferView(state.camera),exposure:R.toneMappingExposure,sky:state.scene.environmentRotation.y,
   sun:sun.intensity,direction:sun.position.clone().sub(sun.target.position).normalize().toArray(),
   fill:hemi.intensity,pose:p,active:s.active,charted:data?.daylight?.panels,charts:d.charts,houses:s.houses,
   field:settings.field,window:settings.windowProbe,ready:!loading&&(!s.active||data?.materials.ready),pending:s.pending,
   samples:state.pipeline.samples,trees:s.trees,grass:s.grass,leaf:s.leafTriangles,calls:R.info.render.calls,triangles:R.info.render.triangles,
   bytes:s.allocated+s.reserved+s.textures+(s.detail?.detailBytes||0)}
}
globalThis.transfer=async()=>{
 const {scene,camera,ctx}=state
 const each=scene.traverseVisible.bind(scene)
 const region={environmentRotation:scene.environmentRotation,traverseVisible:visit=>each(o=>{
   if(o.isMesh&&o.frustumCulled&&!o.geometry.attributes.blockBase){
     if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
     if(!o.isInstancedMesh&&o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld).distanceToPoint(camera.position)>80)return
   }
   visit(o)
 })}
 return exportScene({scene:region,camera,groundSpan:48,renderer:E.R,land:ctx.land,sky:ctx.maps.sky},globalThis.saveChunk)
}
