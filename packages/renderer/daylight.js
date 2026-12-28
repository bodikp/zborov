import * as T from 'three'
// Fast layout guard for the browser. The bake cache also keys on the full
// source buffers, occluding terrain, bake recipe and Blender version.
export function receiverLayout(meshes){
 let hash=2166136261
 const add=x=>hash=Math.imul(hash^x,16777619)
 for(const mesh of meshes){
   const g=mesh.geometry,p=g.attributes.position
   if(p.count%4||!g.index)throw Error('Daylight requires indexed quad batches')
   for(const c of mesh.name)add(c.charCodeAt(0))
   add(p.count);add(g.index.count)
   for(const i of g.index.array)add(i)
 }
 return hash>>>0
}
// Each face samples its own inset rectangle. Unmapped details use live light.
export function applyDaylight(meshes,data,mode={value:1},loaded){
 if(data.byteLength<20)throw Error('Truncated daylight header')
 const [magic,D,n,count,layout]=new Uint32Array(data,0,5)
 const quads=meshes.reduce((a,o)=>a+o.geometry.attributes.position.count/4,0)
 if(layout!==receiverLayout(meshes))throw Error('Stale daylight topology')
 if(magic!==0x5a424f32||!D||!n||count!==quads||data.byteLength!==20+68*n+D*D*4)
   throw Error('Invalid daylight table or village build mismatch ('+count+' vs '+quads+' quads)')
 // Reject corrupt pages before changing a single material or buffer.
 const packed=new Uint32Array(data,20,n*5),scale=65535/D
 for(let k=0;k<packed.length;k+=5){
   if(packed[k]>=count||(k&&packed[k]<=packed[k-5])||packed[k+3]<2||packed[k+4]<2||
      packed[k+1]+packed[k+3]>D||packed[k+2]+packed[k+4]>D)throw Error('Invalid daylight chart '+k/5)
 }
 // Trig functions vary slightly across JS engines. Compare each chart's
 // four corners within 2 mm instead of hashing rounded floats across a bin edge.
 const corners=new Float32Array(data,20+20*n,n*12)
 let start=0,row=0
 for(const mesh of meshes){
   const p=mesh.geometry.attributes.position
   while(row<n&&packed[row*5]<start+p.count/4){
     const offset=(packed[row*5]-start)*12
     for(let k=0;k<12;k++){
       if(!(Math.abs(p.array[offset+k]-corners[row*12+k])<.002))
         throw Error('Stale daylight surface '+mesh.name+' at chart '+row)
     }
     row++
   }
   start+=p.count/4
 }
 const atlas=new T.DataTexture(new Uint8Array(data,20+68*n),D,D)
 atlas.magFilter=atlas.minFilter=T.LinearFilter;atlas.needsUpdate=true
 let floor=0,j=0
 for(const m of meshes){
  let g=m.geometry,N=g.attributes.position.count/4
  if(j<n&&packed[5*j]<floor+N){
   let u=new Uint16Array(N*8)
   while(j<n&&packed[j*5]<floor+N){
    let k=5*j++,i=packed[k]-floor,x=packed[k+1],y=packed[k+2],w=packed[k+3],h=packed[k+4]
    let l=(x+.525)*scale,r=(x+w-.525)*scale,b=(y+.525)*scale,t=(y+h-.525)*scale
    u.set([l,b,r,b,r,t,l,t],i*8)
   }
   const attr=new T.BufferAttribute(u,2,true)
   g.setAttribute('chart',attr)
   for(let c of m.children)if(c.isMesh)c.geometry.setAttribute('chart',attr)
   attachDaylight(m.material,atlas,mode)
  }
  floor+=N
 }
 loaded?.(atlas)
 return j
}
const bound=new WeakMap()
export function attachDaylight(mat,atlas,mode){
   if(bound.get(mat)===atlas)return
   bound.set(mat,atlas)
   const old=mat.onBeforeCompile,tag=mat.customProgramCacheKey()
   mat.onBeforeCompile=function(s,r){
    old.call(this,s,r)
    s.uniforms.lightingPage={value:atlas}
    s.uniforms.chartMode=mode
    s.vertexShader='attribute vec2 chart; varying vec2 transferUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transferUV=chart;')
    s.fragmentShader='varying vec2 transferUV; uniform sampler2D lightingPage; uniform float chartMode;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
     #include <lights_fragment_end>
     if(chartMode>0. && transferUV.x>0.) {
       vec3 gain=texture2D(lightingPage,transferUV).rgb*1.479;
       float daylight=dot(gain,vec3(.24,.6,.16));
       reflectedLight.indirectDiffuse*=mix(vec3(1.),clamp(vec3(.49)+.68*gain,vec3(.46),vec3(1.23)),.91);
       reflectedLight.indirectSpecular*=clamp(.62+.54*daylight,.54,1.1);
     }`).replace('#include <opaque_fragment>',`
      if(chartMode>1.5 && transferUV.x>0.)outgoingLight=vec3(0.,3.,2.);
      #include <opaque_fragment>`)
   }
   mat.customProgramCacheKey=()=>tag+'-daylight-2'
   mat.needsUpdate=true
}

// A replacement can inherit light only from its actual parent surface.
// Reproject coplanar cuts into the parent quad. Leave reveals, glass and
// surfaces projecting in front of it uncharted.
export function projectDaylight(target,first,end,source,offset,uv){
 const {position,chart}=source.attributes
 if(!chart||!chart.getX(offset))return 0
 const point=i=>new T.Vector3().fromBufferAttribute(position,offset+i)
 const origin=point(0),u=point(1).sub(origin),v=point(3).sub(origin)
 const normal=u.clone().cross(v)
 const area=normal.lengthSq()
 if(area<1e-12)return 0
 // Dual basis also handles non-orthogonal construction frames.
 const x=v.clone().cross(normal).divideScalar(area)
 const y=normal.clone().cross(u).divideScalar(area)
 normal.normalize()
 const start=chart.getX(offset),bottom=chart.getY(offset)
 const w=chart.getX(offset+1)-start,h=chart.getY(offset+3)-bottom
 const q=new T.Vector3(),coords=new Uint16Array(8)
 let count=0
 for(let i=first;i<end;i+=4){
   let valid=true
   for(let j=0;j<4;j++){
     q.fromBufferAttribute(target.attributes.position,i+j).sub(origin)
     const a=q.dot(x),b=q.dot(y)
     if(Math.abs(q.dot(normal))>.002||a<-.001||a>1.001||b<-.001||b>1.001){valid=false;break}
     coords[j*2]=65535*(start+T.MathUtils.clamp(a,0,1)*w)
     coords[j*2+1]=65535*(bottom+T.MathUtils.clamp(b,0,1)*h)
   }
   if(valid){uv.set(coords,2*i);count++}
 }
 return count
}

export function illuminate(meshes,url,done){
 const report={mode:{value:1},status:'absent',label:'Live light',charts:0,chartedMeshes:0,
   meshes:meshes.length,quads:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/4,0)}
 if(!url||typeof window==='undefined'||!window.fetch)return report
 report.status='loading'
 report.label='Loading village daylight'
 report.ready=fetch(url).then(async res=>{
  if(!res.ok)throw Error('Daylight unavailable')
  const raw=await res.arrayBuffer()
  // A static host may already have decoded the wire representation.
  const data=new Uint8Array(raw)[0]===31?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():raw
  report.charts=applyDaylight(meshes,data,report.mode,atlas=>{report.atlas=atlas})
  report.chartedMeshes=meshes.filter(m=>m.geometry.hasAttribute('chart')).length
  report.status='ready'
  report.label='Village daylight · partial'
 }).catch(e=>{
   report.status='fallback'
   report.label='Ambient fallback'
   report.error=e.message
   console.warn('Ambient daylight retained',e)
 }).then(done)
 return report
}
