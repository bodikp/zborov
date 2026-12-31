// Reuse G8's four pinned corners in the actual visitor coordinate system.
// Keep only the parent in memory. Generate child rings from the parent when
// their projected error warrants them, without fetching a second model.
import * as T from 'three'
import {attachDaylight} from './daylight.js'
import {panel,partition,clusters,PageCache,topology} from './g8-clusters.js'
const {min,max,abs}=Math
const V=T.Vector3
const span={sheet:1.52,ceramic:2.4,stone:1.8,wall:3.6,oak:1.65,pavers:1.2}
const gain={wall:3.35,stone:1.62,oak:1.65,ceramic:2.68,metal:2.05,wood:1.25,slate:1.52}
const rings=topology(2)
const bytes=2*panel*4
function profile(key,w,h){
 const glass=key==='glass',roof=key==='ceramic'||key==='sheet'||key==='clay'||key==='concreteTile'
 const depth=min(w*.14,h*.14,glass?.004:roof?.023:key==='wall'?.004:.005)
 const inset=min(w*.19,h*.19,glass?.044:roof?.055:.027)
 return {inset,depth:glass?-depth:depth,error:Math.hypot(inset*1.45,depth)}
}
function child(data,i,key,out,start){
 const length=(a,b)=>Math.hypot(data[a]-data[b],data[a+1]-data[b+1],data[a+2]-data[b+2])
 const {inset,depth}=profile(key,length(i,i+8),length(i,i+24))
 const n=new V().fromArray(data,i+8).sub(new V().fromArray(data,i))
   .cross(new V().fromArray(data,i+24).sub(new V().fromArray(data,i))).normalize()
 if(n.y<-.55)n.negate()
 for(let k=0;k<2;k++)for(let j=0;j<4;j++){
   const a=i+j*8,b=i+(j^1)*8,c=i+(3-j)*8,o=start+k*panel+j*8
   const f=inset*(k?1:.53),u=min(.22,f/max(.0001,length(a,b))),v=min(.22,f/max(.0001,length(a,c)))
   const z=depth*(k?1:key==='glass'?.26:.79)
   for(let m=0;m<8;m++){
     const t=data[a+m]
     out[o+m]=m>=5?t*(k?1:1.035):t+(data[b+m]-t)*u+(data[c+m]-t)*v+(m<3?n.getComponent(m)*z:0)
   }
 }
}
export function panelSource(records,finish){
 const patches=[]
 for(const {geometry,key:type,quads,parts} of records){
   const {position,color}=geometry.attributes
   for(const i of quads){
     const p=[0,1,2,3].map(j=>new V().fromBufferAttribute(position,i+j))
     const w=p[0].distanceTo(p[1]),h=p[0].distanceTo(p[3]),top=p[2].distanceTo(p[3])
     const normal=p[1].clone().sub(p[0]).cross(p[3].clone().sub(p[0])).normalize()
     const treatment=finish?.(type,parts?.get(i),p,normal,color,i)
     const key=treatment?.key??(type==='metal'&&w*h>1&&abs(normal.y)>.4||type==='slate'?'sheet':
       type==='gridStone'?'stone':type==='paving'?'pavers':type)
     const size=span[key]||1
     const data=new Float32Array(panel)
     for(let j=0;j<4;j++){
       const {x,y,z}=p[j],rgb=[...color.array.subarray(3*(i+j),3*(i+j+1))]
       const uv=treatment?treatment.project(p[j]):key==='glass'?[[0,0],[1,0],[1,1],[0,1]][j]:key==='pavers'?[(x+z)*.5893,(x-z)*.5893]:
         [[0,0],[w/size,0],[(w+top)*.5/size,h/size],[(w-top)*.5/size,h/size]][j]
       data.set([x,y,z,...uv,...rgb.map(v=>key==='glass'?v*2.7+.044:v/(gain[type]||1))],j*8)
     }
     patches.push({key,data,geometry,i,center:p[0].clone().lerp(p[2],.5).toArray(),error:profile(key,w,h).error})
   }
 }
 const origins=[]
 const {base,pages}=partition(patches,192,({geometry,i})=>origins.push(geometry,i))
 for(const p of pages)delete p.detail
 function page(id){
   const p=pages[id],out=new Float32Array(p.length*panel*2)
   for(const n of p.nodes)if(n.keys)n.keys.forEach((key,j)=>child(base,(n.first+j)*panel,key,out,(n.first+j-p.first)*panel*2))
   return out
 }
 return {base,pages,page,origins,count:patches.length}
}

// Limit includes pinned and pending pages. Nearby pages win, a missed request
// retains its parent, and one visible root is never dependent on its neighbour.
export function panelDraw(source,materials,notify,limit=6*1024*1024){
 const {base,pages,page}=source
 const cut=clusters(base,pages,materials,{shadowNormals:true})
 const cache=new PageCache(async i=>page(i),0,6,notify)
 const update=cache.update.bind(cache)
 let reserved=0
 cache.update=(wanted,now)=>{
   const keep=new Set(cache.pending.keys())
   reserved=[...keep].reduce((a,i)=>a+pages[i].length*bytes,0)
   for(const id of [...wanted,...Array.from(cache.items.keys()).reverse()]){
     const size=pages[id].length*bytes
     if(!keep.has(id)&&reserved+size<=limit){reserved+=size;keep.add(id)}
   }
   update([...keep],now)
 }
 let allocation=cut.root.children.reduce((a,m)=>a+m.geometry.attributes.position.data.array.byteLength+
   m.geometry.attributes.normal.array.byteLength+m.geometry.index.array.byteLength,base.byteLength)
 let last='',report
 function light({atlas,mode},plain){
   const coordinates=new Uint16Array(source.count*8)
   let count=0
   for(let j=0;j<source.origins.length;j+=2){
     const chart=source.origins[j].attributes.chart,i=source.origins[j+1]
     if(!chart?.getX(i))continue
     coordinates.set(chart.array.subarray(i*2,i*2+8),4*j);count++
   }
   if(count){
     cut.setCharts(coordinates)
     allocation+=coordinates.byteLength
     for(const mesh of cut.root.children){
       allocation+=mesh.geometry.attributes.chart.array.byteLength
       for(const material of [materials[mesh.name],plain[mesh.name]])attachDaylight(material,atlas,mode)
     }
     last=''
   }
   return count
 }
 function draw(camera,opts){
   const key=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements,opts.pixels,opts.debug,opts.full,opts.shadowRadius,opts.focal].join(',')
   if(key===last&&!report.morphing&&!report.pending&&report.items===cache.items.size)return {...report,uploaded:0}
   last=key
   const stats=cut.update(camera,{...opts,cache:opts.full?null:cache,referencePage:opts.full?page:null,now:performance.now(),all:false})
   const uploaded=cut.root.children.reduce((a,m)=>{
     if(!m.visible)return a
     const {position,normal,chart}=m.geometry.attributes
     return a+position.data.updateRanges[0].count*4+normal.updateRanges[0].count+
       (chart?.updateRanges[0].count??0)*2+m.geometry.drawRange.count*4
   },0)
   report={...stats,uploaded,allocated:allocation,reserved,items:cache.items.size,pending:cache.pending.size,pages:pages.length}
   if(stats.morphing)queueMicrotask(notify)
   return report
 }
 // A full draw generates only the visible pages, without pinning them.
 return {root:cut.root,update:draw,cache,light}
}

// Stable indexed geometry for Three's WebGPU drawing pipeline. Changing
// BufferAttribute versions every frame would invalidate its meshlet DAG.
export function fullMeshes(source,materials){
 const root=new T.Group(),{base,pages,page}=source
 const groups=new Map()
 const fields=[['position',3,0],['uv',2,3],['color',3,5]]
 for(const p of pages)for(const n of p.nodes)for(const k of n.keys||[]){
   if(!groups.has(k))groups.set(k,{count:0,used:0})
   groups.get(k).count++
 }
 for(const [key,b] of groups){
   const g=b.geometry=new T.BufferGeometry()
   for(const [name,n] of fields)g.setAttribute(name,new T.BufferAttribute(new Float32Array(12*b.count*n),n))
   g.setIndex(new T.BufferAttribute(new Uint32Array(54*b.count),1))
   const mesh=new T.Mesh(g,materials[key]);mesh.name=key;root.add(mesh)
 }
 for(let i=0;i<pages.length;i++){
   const p=pages[i],detail=page(i)
   for(const node of p.nodes)if(node.keys)node.keys.forEach((key,j)=>{
     const id=node.first+j,off=(id-p.first)*2*panel
     const b=groups.get(key),g=b.geometry,k=b.used++
     for(let v=0;v<54;v++)g.index.array[k*54+v]=12*k+rings[v]
     for(const [name,n,offset] of fields){
       const a=g.attributes[name].array
       for(let v=0;v<12;v++){
         const src=v<4?base:detail,start=(v<4?id*panel:off-panel)+8*v+offset
         for(let q=0;q<n;q++)a[(12*k+v)*n+q]=src[start+q]
       }
     }
   })
 }
 for(const {geometry} of root.children)geometry.computeVertexNormals()
 return root
}
