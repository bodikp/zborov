// Apply residential construction to an authored shell. The painter records
// component frames before flattening them into the village's daylight atlas.
// Only the draw list changes. No new parcels, templates or survey evidence.
import * as T from 'three'
import {attachDaylight,projectDaylight} from '../renderer/daylight.js'
import {construction} from '../../assets/architecture/batch.js'
import {frame,facade,balustrade} from '../../assets/architecture/components.js'
import {span} from '../../assets/materials/catalog.js'
import {residentialFinish} from '../../assets/materials/residential.js'
import {gardenShrub} from '../../assets/vegetation/garden.js'
import {grid,at,k} from './atlas.js'
import {nearest} from './streetRoute.js'
import {properties,lotPoint} from './duklianska2026.js'
import {sample} from '../../assets/architecture/resolve.js'
import {obstructs} from './streetAccess.js'
import {station} from './roads.js'
import {H} from './land.js'
import {varyFinish} from './streetFinish.js'

// Keep the original pigment. Use the residential tile pitch and a common
// origin so courses meet on two triangles of a hip and across paving strips.
const metre=1000/span
export function surface(type,part,p,n,color,i){
 let key
 if(part?.kind==='plinth')key=type==='stone'?'ashlar':'mosaic'
 else if(type==='wall')key='render'
 else if(type==='ceramic')key=color.getX(i)>1.6*color.getZ(i)?'clay':'concreteTile'
 else if(type==='paving')key='crossing'
 else if(type==='gridStone')key='grid'
 else if(type==='metal'&&part?.kind==='gate')key='enamel'
 else if(type==='metal'&&Math.abs(n.y)>.4&&p[0].distanceTo(p[1])*p[0].distanceTo(p[3])>1)key='zinc'
 else if(type==='oak')key='joinery'
 else return
 if(type==='gridStone'||type==='paving')return {key,project:q=>[q.x*metre,-q.z*metre]}
 const u=new T.Vector3(n.z,0,-n.x)
 if(u.lengthSq()<1e-8)u.set(1,0,0)
 u.normalize()
 const v=new T.Vector3().crossVectors(n,u)
 if(part?.wood&&type==='oak')return {key,project:q=>[q.dot(v)*metre,-q.dot(u)*metre]}
 return {key,project:q=>[q.dot(u)*metre,q.dot(v)*metre]}
}

export const replacePart=p=>p&&(p.kind==='bedSoil'||p.kind==='legacyWalk'||p.kind==='window'||p.kind==='door'||p.kind==='plant'||p.kind==='bed'||p.kind==='guard'||p.kind==='infill'&&p.design===2)

// The reference shell is opaque. Fit a shallow reveal to it, keeping the
// lining behind the glazing and the outside edge within the old sill depth.
// Scale only the unobserved space behind the glass, never the frame or wall.
function local(batch,{center:[x,y,z],right:[u,,v]}){
 const a=u-x,b=v-z
 return frame(batch,(i,j,k)=>[x+i*a-k*b,y+j,z+i*b+k*a])
}
function opening(p,x,y,depth){
 const {w,h,div,color,trim,id}=p
 const sash=residentialFinish('frame',color>0x999999?'white':'painted',{color})
 const divisions=Array.from({length:div-1},(_,i)=>(i+1)/div)
 const seed=[id,...p.center.map(n=>n.toFixed(3))].join('/')
 return {x,y,w,h,kind:p.kind,depth,seed,trim,sash,frame:p.kind==='door'?0x67402c:color,divisions,detail:true}
}

// Cut the shared facade into a principal wall only when the aperture is
// coplanar, inside the clear span and entirely above the existing plinth.
// Leave dormers, applied bays and inset entries on their authored planes.
export function fitFacades(records,parts){
 const unit=1/Math.sqrt(k),fitted=new Set(),walls=[]
 const holes=[...parts].filter(p=>p.kind==='window'||p.kind==='door')
 for(const {geometry,quads,parts:tags} of records){
   if(!tags)continue
   const a=geometry.attributes.position
   for(const i of quads){
     const wall=tags.get(i)
     if(wall?.kind!=='shell'||a.getY(i+3)<=a.getY(i))continue
     const dx=a.getX(i+1)-a.getX(i),dz=a.getZ(i+1)-a.getZ(i)
     const length=Math.hypot(dx,dz)/unit
     const t={id:wall.id,color:wall.color,length,height:a.getY(i+3)-wall.plinth,holes:[],
       center:[a.getX(i)+dx/2,wall.plinth,a.getZ(i)+dz/2]}
     const [x,y,z]=t.center,bx=dx/length,bz=dz/length
     t.right=[x+bx,y,z+bz]
     for(const p of holes){
       if(fitted.has(p)||p.id!==wall.id)continue
       const u=p.center[0]-x,v=p.center[2]-z
       const along=(u*bx+v*bz)*k,up=p.center[1]-y
       if(Math.abs((v*bx-u*bz)*k)>.012||Math.abs((p.right[0]-p.center[0])*bx*k+
         (p.right[2]-p.center[2])*bz*k-1)>.001)continue
       if(Math.abs(along)+p.w/2+.06>length/2||up-p.h/2<.046||up+p.h/2>t.height-.035)continue
       if(t.holes.some(o=>Math.abs(o.x-along)<(o.w+p.w)/2+.002&&Math.abs(o.y-up)<(o.h+p.h)/2+.002))continue
       t.holes.push(opening(p,along,up,.14))
       fitted.add(p)
     }
     if(!t.holes.length)continue
     quads.delete(i)
     walls.push({...t,parent:geometry,offset:i})
   }
 }
 return {walls,fitted}
}
function insert(batch,p){
 const {w,h,trim}=p
 const t=local(batch,p),depth=.076,front=.153
 const recess=frame(batch,(u,y,z)=>t.point(u,y,front+(z< -depth?-depth+(z+depth)*.23:z)))
 const door=p.kind==='door'
 for(const s of [-1,1]){
   t.box('render',trim,s*(w/2+.046),0,.068,.09,h+.14,.15)
   if(!door||s>0)t.box('render',trim,0,s*(h/2+.041),.068,w,.082,.15)
 }
 // The opening occupies the full aperture. No second wall or plinth.
 facade(recess,w,-h/2,h/2,[opening(p,0,0,depth)],{base:-h/2})
}

// Keep the unverified space behind a porch closed and dark. Give the
// springing line, soffit and threshold the same depth as a window reveal.
function arch(batch,p){
 const t=local(batch,p),{color,spring:h}=p,r=p.width/2,depth=.14,rim=.087
 for(const sign of [-1,1])t.box('render',color,sign*(r+rim/2),h/2,depth/2,rim,h,depth)
 t.box('enamel',0x948575,0,.043,.106,2*r+.2,.112,.26)
 const at=(i,R,z)=>[R*Math.cos(i*Math.PI/15),h+R*Math.sin(i*Math.PI/15),z]
 for(let i=0;i<15;i++){
   const j=i+1
   t.quad('render',color,at(i,r,depth),at(i,r+rim,depth),at(j,r+rim,depth),at(j,r,depth))
   t.quad('render',color,at(i,r,0),at(i,r,depth),at(j,r,depth),at(j,r,0),.54)
   t.quad('render',color,at(i,r+rim,0),at(i,r+rim,depth),at(j,r+rim,depth),at(j,r+rim,0))
 }
}
function guard(batch,p){
 const t=local(batch,p),{width:w,height:h,depth:d,color}=p
 balustrade(t,0,0,0,w,h,color)
 for(const side of [-1,1])balustrade(t.at(side*w/2,0,-d/2,Math.PI/2),0,0,0,d,h,color)
}
function fence(batch,p,starts){
 const t=local(batch,p),{width:w,height:h,color,design}=p
 if(design===2){
   for(const y of [.5,h-.18])t.box('enamel',color,0,y,0,w,.047,.05)
   for(let i=-4;i<=4;i++)t.pipe('enamel',color,[0,.49,0],[i*.1075*w,h-.18,0],.018,5)
 }
 if(design===0)for(const s of [-1,1])t.box('enamel',color,s*(w-.33)/2,.88,0,.051,.89,.07)
 if(p.j!==p.cnt-1)return
 const [x,,z]=t.point(w/2,0,0)
 if(!starts.some(([a,,b])=>Math.hypot(a-x,b-z)<.12)){
   t.box('enamel',color,w/2,h*.47,0,.079,h*1.11,.094)
 }
}
function hardware(batch,p){
 const t=local(batch,p),{width:w,height:h,color,j,cnt}=p
 const steel=residentialFinish('metal','enamel',{color})
 for(const s of [-1,1]){
   const x=s*(w/2-.042)
   t.box(steel.key,color,x,h*.5,0,.046,h-.053,.068)
   // Hinge at the outer jamb, meeting stiles at the centre of a double leaf.
   if(s<0?j===0:j===cnt-1)for(const y of [.27,h-.24]){
     t.box('enamel',color,s*(w/2-.135),y,0,.21,.054,.083)
     t.pipe('enamel',0x74706a,[x,y-.074,.05],[x,y+.074,.05],.023,6)
   }
 }
 if(j===0){
   const x=w/2-.106
   t.box('enamel',color,x,.88,0,.133,.26,.088)
   for(const s of [-1,1])t.box('enamel',0xa99f87,x-.039,.923,s*.068,.16,.026,.043)
 }
}

// Keep the original station, side, and plant envelope. Resolve both basis
// vectors through the same survey transform as the wall and the sidewalk.
function garden(batch,p){
 const {s,d,form,height,width}=p
 const [x,z]=at(...station(s,d)),[u,v]=at(...station(s+1,d))
 const y=H(x,z)-.029,a=u-x,b=v-z
 const t=frame(batch,(i,j,k)=>[x+i*a-k*b,y+j,z+i*b+k*a])
 const id=['garden',form,s,d].join('/')
 return gardenShrub(t,id,form,{width,height,depth:p.depth??width})
}

export function buildFronts(parts,{walls,fitted},library,upgrade,weather){
 const root=new T.Group(),plants=new T.Group(),cells=new Map(),bindings=[]
 root.name='Residential components';root.add(plants)
 const summary={facades:walls.length,recesses:fitted.size,windows:0,doors:0,gates:0,shrubs:0,detailTriangles:0,detailBytes:0}
 const addresses=new Set(),ids=new Set()
 // Keep high-density garden geometry in smaller cells on its own side
 // of the road. Standard Three frustum tests work for every shadow pass.
 function cell(s,d){
   const vegetation=d!==undefined
   const key=vegetation?Math.floor(s/24)+'/garden/'+Math.sign(d):Math.floor(s/64)+'/built'
   if(!cells.has(key))cells.set(key,{batch:construction(),parent:vegetation?plants:root})
   return cells.get(key).batch
 }
 // Keep interpreted shrubs clear of paved entrances, including bends.
 function plant(p){
   const [x,z]=station(p.s,p.d)
   const radius=Math.min(p.width,p.depth??p.width)*.44
   if(obstructs([x,z],radius))return
   const record=garden(cell(p.s,p.d),p)
   if(ids.has(record.id))throw Error('Repeated garden position '+record.id)
   ids.add(record.id)
   summary.shrubs+=record.roots.length
 }
 // Low planting under windows, never across an entrance or pavement.
 for(const p of properties.values()){
   if(!p.house||p.layout)continue
   for(const side of [-1,1]){
     if(sample(p.id,'border'+side)<.27)continue
     const {s,side:d}=nearest(...lotPoint(p,side*p.w*.23,p.d/2+1.03))
     if(d<6.38&&d>-4.7)continue
     plant({s,d,form:'bank',height:.34+.28*sample(p.id,'flower'),width:1.46,depth:.78})
   }
 }
 for(const [index,wall] of walls.entries()){
   const batch=cell(nearest(...grid(wall.center[0],wall.center[2])).s)
   batch.part(index+1)
   facade(local(batch,wall),wall.length,0,wall.height,wall.holes,{
     color:wall.color,base:0,detail:true,seed:wall.id})
   batch.part(-1)
 }
 const starts=[...parts].filter(p=>p.j===0).map(p=>local(null,p).point(-p.width/2,0,0))
 for(const p of parts){
   if(p.kind==='plant')plant(p)
   else if(p.kind==='bed'){
     // Fit short flowering groups to the existing bed, following the grade.
     const n=Math.ceil((p.t-p.s)/1.8),step=(p.t-p.s)/n
     for(let i=0;i<n;i++)plant({s:p.s+(i+.5)*step,d:p.d,form:'bank',
       width:step*.93,depth:Math.min(p.width*.7,1.04),height:.43})
   }else if(p.center){
     const batch=cell(nearest(...grid(p.center[0],p.center[2])).s)
     if(p.kind==='arch')arch(batch,p)
     else if(p.kind==='guard')guard(batch,p)
     else if(p.kind==='fence'||p.kind==='infill'){
       fence(batch,p,starts)
     }
     else if(p.kind==='gate'){
       hardware(batch,p)
       if(!p.j)summary.gates++
     }else{
       if(!fitted.has(p))insert(batch,p)
       addresses.add(p.id)
       if(p.kind==='door')summary.doors++
       else summary.windows++
     }
   }
 }
 const surfaces=new Map()
 for(const {batch,parent} of cells.values()){
   const group=batch.finish(new T.Group())
   for(const mesh of group.children){
     const {geometry:g,name}=mesh,key=name.split(' · ')[1]
     // The construction batch emits unit normals on flat faces. Store
     // normalized signed bytes, retaining float positions at survey scale.
     const normals=Int8Array.from(g.attributes.normal.array,v=>Math.round(v*127))
     g.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true))
     summary.detailTriangles+=g.index.count/3
     for(const a of [g.index,...Object.values(g.attributes)])summary.detailBytes+=a.array.byteLength
     if(!surfaces.has(key)){
       const plain=mesh.material,pbr=plain.clone()
       mesh.material=pbr
       if(!['leaf','plain','glazing'].includes(key))library.apply(mesh,key)
       if(key==='render')varyFinish(pbr,key,weather)
       if(key==='glazing')pbr.opacity=.32
       if(key==='leaf')pbr.color.multiplyScalar(1.54)
       for(const material of [plain,pbr]){material.userData.village=true;upgrade({material})}
       surfaces.set(key,{plain,pbr})
     }
     const surface=surfaces.get(key)
     mesh.material=surface.pbr
     bindings.push([mesh,surface])
   }
   parent.add(group)
 }
 let finished=true
 function light({atlas,mode}){
   let count=0
   for(const [mesh,surface] of bindings){
     const g=mesh.geometry,runs=g.userData.parts
     if(!runs||!runs.some(r=>r.id>0))continue
     const uv=new Uint16Array(g.attributes.position.count*2)
     let mapped=0
     for(const [i,run] of runs.entries()){
       const wall=walls[run.id-1]
       if(!wall)continue
       const first=g.index.getX(3*run.first)
       const end=runs[i+1]?g.index.getX(3*runs[i+1].first):g.attributes.position.count
       mapped+=projectDaylight(g,first,end,wall.parent,wall.offset,uv)
     }
     if(!mapped)continue
     g.setAttribute('chart',new T.BufferAttribute(uv,2,true))
     for(const mat of Object.values(surface))attachDaylight(mat,atlas,mode)
     summary.detailBytes+=uv.byteLength
     count+=mapped
   }
   return count
 }
 return {root,summary,addresses,ids,light,update(planting,materials){
   plants.visible=planting
   if(finished===materials)return
   finished=materials
   for(const [mesh,surface] of bindings)mesh.material=finished?surface.pbr:surface.plain
 }}
}
