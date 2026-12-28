import {createRenderer} from './runtime.js'
// Optional entry point. The visitor and Lab only load this chunk at the
// user's request. No WebGL shader hooks or Three objects cross the backend
// boundary. Both native and ordinary draws use these exact same meshes.
import * as G from 'three/webgpu'
import {attribute,texture,vec2,vec3,positionWorld,mix,smoothstep} from 'three/tsl'
import {MeshletDrawingPipeline} from 'three/addons/pipelines/MeshletDrawingPipeline.js'
import {ready} from 'three/addons/utils/MeshletGeometryUtils.js'

function geometry(src){
 const g=new G.BufferGeometry()
 for(const k of ['position','normal','uv','color']){
   const a=src.attributes[k]
   if(a)g.setAttribute(k,new G.BufferAttribute(a.array,a.itemSize,a.normalized))
 }
 if(src.index)g.setIndex(new G.BufferAttribute(src.index.array,1))
 return g
}
function terrain(mask,grain,{a,b,offset,origin,extent}){
 const m=new G.MeshStandardNodeMaterial({roughness:.96,side:G.DoubleSide})
 const x=positionWorld.x,z=positionWorld.z
 const grid=vec2(x.mul(a).sub(z.mul(b)),x.mul(b).add(z.mul(a))).add(vec2(...offset))
 const field=texture(mask,grid.sub(vec2(...origin)).div(vec2(...extent)))
 const detail=texture(grain,grid.div(2.75))
 const edge=field.r.mul(6.7105263).sub(2)
 const line=smoothstep(.034,.095,edge.sub(.205).abs()).oneMinus().mul(smoothstep(.75,.89,field.a))
 const lateral=field.g.mul(255).sub(128).div(19).abs()
 const dash=smoothstep(.34,.51,field.b).mul(smoothstep(.05,.1,lateral).oneMinus())
 const tar=mix(vec3(.128,.135,.143).mul(detail.r.add(.55)),vec3(.56,.56,.51),line.max(dash))
 const lawn=vec3(.14,.19,.048).mul(detail.g.mul(1.54).add(.26))
 m.colorNode=mix(lawn,mix(vec3(.28,.22,.17),tar,smoothstep(.45,.6,field.a)),smoothstep(-.07,.07,edge))
 return m
}
export async function createStudy(canvas,fail){
 if(!navigator.gpu||!await navigator.gpu.requestAdapter())throw Error('A WebGPU adapter is required')
 const renderer=createRenderer(G,'meshlets',{canvas})
 await renderer.init()
 if(!renderer.backend.isWebGPUBackend){renderer.dispose();throw Error('The WebGPU backend is unavailable')}
 const device=renderer.backend.device
 let disposed=false
 device.lost.then(()=>{if(!disposed)fail('WebGPU device lost')})
 device.addEventListener('uncapturederror',e=>{if(!disposed)fail(e.error.message)})
 const regular=renderer.drawingPipeline
 const pipeline=new MeshletDrawingPipeline({dag:true,lodThreshold:1,lodTransition:.16,occlusionCulling:true})
 renderer.drawingPipeline=pipeline
 const camera=new G.PerspectiveCamera(),scene=new G.Scene()
 const sky=new G.HemisphereLight(),sun=new G.DirectionalLight()
 scene.add(sky,sun,sun.target)
 scene.fog=new G.FogExp2(0xcad8e2,.0031)
 scene.background=new G.Color(0xb5d7f0)
 const textures=new Map(),architectures=new Map(),forest=new G.Group()
 scene.add(forest)
 let built,plain
 const tex=t=>{
   if(!t)return null
   if(textures.has(t))return textures.get(t)
   const a=new G.Texture(t.image)
   a.wrapS=t.wrapS;a.wrapT=t.wrapT;a.colorSpace=t.colorSpace
   a.anisotropy=4;a.needsUpdate=true;textures.set(t,a)
   return a
 }
 function finish(key,source){
   const mat=new G.MeshStandardNodeMaterial({side:G.DoubleSide,roughness:source.roughness,metalness:source.metalness})
   // Stock vertexColors and flat shading cause this pipeline to bypass the
   // meshlets. The same linear tint is an explicit TSL attribute instead.
   const rgb=attribute('color','vec3')
   mat.colorNode=source.map?texture(tex(source.map)).rgb.mul(rgb):rgb
   mat.normalMap=tex(source.normalMap);mat.roughnessMap=tex(source.roughnessMap)
   mat.normalScale.setScalar(.67)
   mat.name=key
   return mat
 }
 function syncCamera(c,w,h){
   camera.position.copy(c.position);camera.quaternion.copy(c.quaternion)
   camera.near=c.near;camera.far=c.far;camera.aspect=c.aspect;camera.fov=c.fov;camera.zoom=c.zoom
   camera.view=c.view?{...c.view}:null
   camera.coordinateSystem=G.WebGPUCoordinateSystem;camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
 }
 function contextMesh(g,m,parent=scene){
   // Context and foliage take the conventional path in both arms. This
   // keeps the counters attributable to the street architecture alone.
   const o=new G.Mesh(g,m);o.onBeforeRender=()=>{}
   parent.add(o);return o
 }
 async function prepare(input){
   await ready
   const {details,surroundings,land,mask,grain,skyMap,trees}=input
   if(disposed)return
   const road=new G.DataTexture(mask.image.data,mask.image.width,mask.image.height)
   road.minFilter=road.magFilter=G.LinearFilter;road.needsUpdate=true
   const floor=geometry(land)
   contextMesh(floor,terrain(road,tex(grain),input.survey))
   if(skyMap?.image){
     const s=tex(skyMap);s.mapping=G.EquirectangularReflectionMapping;scene.background=s
   }
   for(const {geometry:g,material:m,name} of details.children){
     const mesh=new G.Mesh(geometry(g),finish(name,m))
     mesh.name=name
     architectures.set(mesh,[mesh.material,finish(name,{roughness:.85,metalness:0})])
     scene.add(mesh)
   }
   for(const item of surroundings)contextMesh(geometry(item),new G.MeshLambertMaterial({side:G.DoubleSide,vertexColors:true}))
   if(trees){
     for(const o of trees.root.children){
       if(!o.isInstancedMesh)continue
       // Fixed positions from the same Lab growth, independent of the
       // direction and independent of CPU leaf culling in the WebGL view.
       const m=new G.MeshLambertMaterial({side:G.DoubleSide,map:tex(o.material.map),alphaTest:.32})
       const g=geometry(o.geometry),group=trees.list.filter(t=>t.kind===o.name)
       if(!group.length)continue
       const mesh=new G.InstancedMesh(g,m,group.length*3)
       const p=new G.Object3D()
       let n=0
       for(const t of group)for(let k=0;k<3;k++){
         p.position.set(t.x,t.y+.51*t.h,t.z)
         p.scale.set(t.width*t.h*1.08,t.h*1.08,1);p.rotation.y=t.turn+k*Math.PI/3
         p.updateMatrix();mesh.setMatrixAt(n++,p.matrix)
       }
       mesh.onBeforeRender=()=>{};forest.add(mesh)
     }
   }
   await pipeline.prepareAsync(scene,camera)
   built=true
 }
 async function start(input,c,w,h){
   syncCamera(c,w,h)
   await prepare(input)
 }
 function draw(c,w,h,opts,lighting){
   if(disposed||!built)return
   syncCamera(c,w,h)
   const {sun:key,hemi,exposure}=lighting
   sun.position.copy(key.position).sub(key.target.position)
   sun.color.copy(key.color);sun.intensity=key.intensity
   sky.color.copy(hemi.color);sky.groundColor.copy(hemi.groundColor)
   sky.intensity=hemi.intensity
   renderer.toneMappingExposure=exposure
   forest.visible=opts.planting
   if(plain===opts.materials||plain===undefined){
     plain=!opts.materials
     for(const [m,materials] of architectures)m.material=materials[+plain]
   }
   pipeline.debug=opts.debug;pipeline.lodThreshold=opts.pixels
   renderer.drawingPipeline=opts.mode==='meshlets'?pipeline:regular
   renderer.render(scene,camera)
 }
 function dispose(){
   if(disposed)return
   disposed=true
   scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   textures.forEach(t=>t.dispose())
   renderer.dispose()
 }
 return {start,draw,dispose,info:pipeline.info,render:renderer.info.render}
}
