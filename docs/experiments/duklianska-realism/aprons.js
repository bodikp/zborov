// Experiment only. Swap the render-only mouths between the road and each
// gate. The rest of each run, the atlas receivers and the gates are immutable.
import * as T from 'three'
import {pavingLayout} from '../../../assets/materials/paving-layout.js'
import {grid,at} from '../../../packages/world/atlas.js'
import {pavedHeight,surveySurface} from '../../../packages/world/land.js'
import {accessPlan,gates} from '../../../packages/world/streetAccess.js'
import {nearest} from '../../../packages/world/streetRoute.js'
import {panelSource,panelDraw} from '../../../packages/renderer/streetPanels.js'
import {surface} from '../../../packages/world/streetFronts.js'

const runs=()=>accessPlan(true).filter(r=>!r.link&&
  [gates.drive28,gates.walk28,gates.drive29,gates.walk29].includes(r.gate))
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const horizontal=([x,z])=>at(x,z)
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

// Use a whole, even number of observed courses to restart running bond.
export async function tile(scan=false){
 const loader=new T.TextureLoader()
 const names=scan?['brick_pavement_04','nor_gl','rough','disp']:['base','normal','roughness','height']
 const raw=await Promise.all(names.map(key=>loader.loadAsync('tile/'+key+(scan?'.jpg':'.png'))))
 const [map,normalMap,roughnessMap,height]=raw
 const side=map.image.width
 for(const t of raw){
   const {width,height:h}=t.image
   if(width!==h||width!==side)throw Error('Mismatched maps')
   const crop=document.createElement('canvas')
   crop.width=width
   crop.height=scan?h:Math.round(h*10/11)
   crop.getContext('2d').drawImage(t.image,0,0)
   t.image=crop
   t.needsUpdate=true
   t.wrapS=t.wrapT=T.RepeatWrapping
   t.anisotropy=4
 }
 map.colorSpace=T.SRGBColorSpace
 const c=document.createElement('canvas')
 c.width=height.image.width
 c.height=height.image.height
 const ctx=c.getContext('2d')
 ctx.drawImage(height.image,0,0)
 const n=c.width,pixels=ctx.getImageData(0,0,n,c.height).data
 const relief=(u,v)=>.006*(pixels[(Math.floor(T.MathUtils.euclideanModulo(-v,1)*c.height)*n+Math.floor(T.MathUtils.euclideanModulo(u,1)*n))*4]/255-.85)
 return {map,normalMap,roughnessMap,relief}
}

// The flare grows only in the last part of the crossing. Its inside seam
// retains both gate vertices and the original subdivisions of the threshold.
export function approach({sections},kind,relief){
 const [road,gate]=sections.map(r=>r.map(horizontal))
 const width=distance(...gate),length=distance(lerp(...gate,.5),lerp(...road,.5))
 const drive=width>2,detail=kind==='H'||kind==='H0'
 const pos=[],uv=[],rgb=[],idx=[]
 const xSteps=Math.ceil(distance(...sections[0])/.76)
 const nx=detail?xSteps*76:xSteps*6,nz=detail?Math.ceil(length*100):20
 const generated=kind==='G'||detail
 const project=pavingLayout(...road.map(([x,z])=>[x,0,z]))
 const tint=new T.Color(kind==='S'?0xffffff:generated?0xfaf9f5:0xb4afa4)
 for(let j=0;j<=nz;j++){
   const t=j/nz,along=t*length
   const flare=(drive?.32:.09)*Math.max(0,1-along/.94)**2
   for(let i=0;i<=nx;i++){
     const u=i/nx,offset=(u-.5)*(width+2*flare)
     const [x,z]=lerp(lerp(...road,.5+offset/width),lerp(...gate,.5+offset/width),t)
     let y=T.MathUtils.lerp(surveySurface(x,z)+.004,pavedHeight(x,z)+.036,Math.min(1,along/.52))
     const coord=project([x,y,z])
     const stone=kind==='A1'?[x/1.2,-z/1.2]:coord.map(v=>v/(kind==='S'?2:1.2))
     if(generated){
       // Use the first ten of eleven courses. Explicit UV wrapping keeps
       // all four maps registered. Crop once at a joint, before mipmapping.
       stone[0]=coord[0]/.8
       stone[1]=coord[1]
       if(kind==='H')y+=relief(...stone)*Math.min(1,(1-t)*20)
     }
     let gain=1
     if(['B','W'].includes(kind)){
       const edge=Math.min(u,1-u)*(width+2*flare)
       const wheel=drive?Math.exp(-(((Math.abs(offset)-.78)/.22)**2)):0
       gain=1-.24*Math.exp(-edge*12)-.19*Math.exp(-along*7)-.12*wheel
     }
     pos.push(x,y,z)
     uv.push(...stone)
     rgb.push(tint.r*gain,tint.g*gain,tint.b*gain)
     if(i&&j){
       const k=j*(nx+1)+i
       idx.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
     }
   }
 }
 // Return the thin reveal to the actual terrain, including the road end.
 for(const [count,first,step] of [[nz,0,nx+1],[nz,nx,nx+1],[nx,0,1]]){
   for(let i=0;i<=count;i++){
     const k=first+i*step,h=pos.length/3,x=pos[3*k],z=pos[3*k+2]
     pos.push(x,surveySurface(x,z)-.025,z)
     uv.push(uv[k*2],uv[k*2+1]-.04)
     rgb.push(...rgb.slice(3*k,3*k+3).map(c=>c*.48))
     if(i)idx.push(k-step,h-1,h,k-step,h,k)
   }
 }
 const g=new T.BufferGeometry()
 for(const [key,a,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(a,n))
 g.setAttribute('chart',new T.Uint16BufferAttribute(new Uint16Array(pos.length/3*2),2,true))
 g.setIndex(idx)
 g.computeVertexNormals()
 return g
}

export function candidates(street,maps,scan){
 const data=street.data,original=data.cut,parent=original.root.parent
 const targets=runs()
 const faces=data.faces.records.map(r=>{
   if(r.key!=='paving'||r.geometry.index)return r
   const p=r.geometry.attributes.position,removed=new Set()
   const quads=r.quads.filter(i=>{
     const {s,side}=nearest(...grid((p.getX(i)+p.getX(i+2))/2,(p.getZ(i)+p.getZ(i+2))/2))
     const hit=targets.find(a=>side>a.gate[2]&&side< -3.5&&Math.abs(s-a.s)<distance(...a.sections[0])/2)
     if(hit)removed.add(hit.s)
     return !hit
   })
   if(removed.size!==targets.length)throw Error('Unresolved gate surfaces')
   return {...r,quads}
 })
 const {materials}=data
 const source=panelSource(faces,surface)
 const cut=panelDraw(source,materials.pbr,()=>{})
 const panels=cut.light(street.daylight,materials.plain)
 if(panels!==data.daylight.panels)throw Error('Changed chart binding')
 parent.add(cut.root)
 let patch
 return kind=>{
   const change=!['A','C'].includes(kind)
   original.root.visible=!change
   cut.root.visible=change
   data.cut=change?cut:original
   if(patch){
     parent.remove(patch)
     patch.children.forEach(child=>child.geometry.dispose())
   }
   if(!change)return
   patch=new T.Group()
   parent.add(patch)
   let m=materials.pbr.crossing
   if(kind==='B'){
     const soft=m.clone()
     soft.onBeforeCompile=m.onBeforeCompile
     soft.customProgramCacheKey=m.customProgramCacheKey
     soft.normalScale.setScalar(.22)
     m=soft
   }
   if(['G','H','H0','S'].includes(kind)){
     const custom=m.clone()
     for(const key of ['map','normalMap','roughnessMap'])custom[key]=(kind==='S'?scan:maps)[key]
     custom.aoMap=null
     custom.normalScale.setScalar(kind.startsWith('H')?.12:.68)
     custom.roughness=1
     custom.color.setScalar(1)
     m=custom
   }
   for(const r of targets){
     const o=new T.Mesh(approach(r,kind,maps?.relief),m)
     o.name='Gate '+r.s
     o.receiveShadow=o.castShadow=true
     patch.add(o)
   }
 }
}
