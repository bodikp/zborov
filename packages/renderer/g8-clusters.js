// G8. Each surveyed panel owns its four boundary vertices forever. The inner
// rings collapse onto their parents, including UVs and colours. No cracks,
// stochastic coverage changes or view-dependent omission of small features.
import * as T from 'three';
export const stride = 8; // xyz, uv, linear RGB
export const panel = stride * 4;
const clamp = x => Math.min(1, Math.max(0, x));
const fade = x => (x=clamp(x),x*x*(3-2*x));
export function refinement(error, distance, focal, pixels, ready=1, full=false) {
  const size = full ? 4 : error*focal/(Math.max(.06,distance)*pixels);
  // Never start ring two until the first is entirely open, even after a cache miss.
  const t = Math.min(4*ready, size);
  return [fade((t-.48)/.72), fade((t-1.2)/2.5)];
}

export function topology(level) {
  const ids=[];
  for(let k=0;k<level;k++)for(let i=0;i<4;i++){
    const a=4*k+i,b=4*k+(i+1)%4;
    ids.push(a,b,b+4,a,b+4,a+4);
  }
  const a=4*level;
  ids.push(a,a+1,a+2,a,a+2,a+3);
  return ids;
}
const faces=[0,1,2].map(topology);

// Binary spatial hierarchy. Each refinement page carries only the missing
// child vertices, never a second model. The coarse cut is always available.
export function partition(patches, capacity=240, onPanel) {
  const pages=[],base=[];
  function split(list,page){
    const box=new T.Box3(),v=new T.Vector3();
    let error=0;
    for(const p of list){
      for(let j=0;j<panel;j+=stride)box.expandByPoint(v.fromArray(p.data,j));
      error=Math.max(error,p.error);
    }
    box.expandByScalar(error);
    const bounds=[...box.min,...box.max];
    if(!page && list.length<=capacity){
      page={bounds,error,first:base.length/panel,length:list.length,detail:[],nodes:[]};
      pages.push(page);
    }
    const start=page?.nodes.length;
    const node={bounds,error};
    if(page)page.nodes.push(node);
    if(list.length<=8){
      node.first=base.length/panel;
      node.keys=list.map(p=>p.key);
      for(const p of list){
        onPanel?.(p,base.length/panel);
        base.push(...p.data.subarray(0,panel));
        page.detail.push(...p.data.subarray(panel));
      }
    }else{
      const size=box.getSize(v),axis=size.x>size.z?0:2;
      list.sort((a,b)=>a.center[axis]-b.center[axis]);
      const half=list.length>>1;
      split(list.slice(0,half),page);
      split(list.slice(half),page);
    }
    if(page)page.nodes[start].end=page.nodes.length;
  }
  if(patches.length)split(patches);
  return {base:Float32Array.from(base),pages};
}

export class PageCache {
  constructor(load, limit=12, parallel=4, notify){
    this.load=load;this.limit=limit;this.parallel=parallel;
    this.notify=notify;
    this.items=new Map();this.pending=new Map();this.failed=new Set();this.frame=0;
  }
  update(wanted, now){
    this.frame++;
    const active=new Set(wanted);
    for(const i of wanted){
      const item=this.items.get(i);
      if(item){item.last=this.frame; item.start??=now;continue}
      if(this.pending.size>=this.parallel||this.pending.has(i)||this.failed.has(i))continue;
      const job=this.load(i).then(data=>this.items.set(i,{data,last:this.frame}))
        .catch(e=>{this.failed.add(i);console.warn('G8 detail page',i,e)})
        .finally(()=>{this.pending.delete(i);this.notify?.()});
      this.pending.set(i,job);
    }
    // Visible cuts are pinned even under pressure. Limit applies to cold pages.
    const stale=[...this.items].filter(([id])=>!active.has(id)).sort((a,b)=>a[1].last-b[1].last);
    for(const [i] of stale.slice(0,Math.max(0,stale.length-this.limit)))this.items.delete(i);
  }
  get bytes(){let n=0;for(const p of this.items.values())n+=p.data.byteLength;return n}
}

const palette=[[.075,.28,.88],[1,.36,.05],[.02,.88,.48]];
function batch(key,count,material){
  const g=new T.BufferGeometry(),data=new Float32Array(count*3*panel);
  const buffer=new T.InterleavedBuffer(data,stride).setUsage(T.DynamicDrawUsage);
  for(const [name,size,offset] of [['position',3,0],['uv',2,3],['color',3,5]])
    g.setAttribute(name,new T.InterleavedBufferAttribute(buffer,size,offset));
  const index=new T.BufferAttribute(new Uint32Array(count*54),1).setUsage(T.DynamicDrawUsage);
  g.setIndex(index);
  const mesh=new T.Mesh(g,material);
  mesh.name=key;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
  return {mesh,buffer,index,data,verts:0,indices:0};
}

export function clusters(base,pages,materials,{shadowNormals=false}={}){
  const root=new T.Group(),batches={},frustum=new T.Frustum(),matrix=new T.Matrix4(),counts={};
  for(const page of pages){
    for(const node of [page,...page.nodes]){
      const b=node.bounds;
      node.box=new T.Box3(new T.Vector3(...b.slice(0,3)),new T.Vector3(...b.slice(3)));
      for(const k of node.keys??[])counts[k]=(counts[k]??0)+1;
    }
  }
  for(const [key,n] of Object.entries(counts)){
    const b=batch(key,n,materials[key]);
    if(shadowNormals){
      b.normal=new T.Int8BufferAttribute(3*b.buffer.count,3,true).setUsage(T.DynamicDrawUsage);
      b.mesh.geometry.setAttribute('normal',b.normal);
    }
    batches[key]=b;root.add(b.mesh);
  }
  // Optional source UVs are ordered once during partitioning. Both child
  // rings remain inside the same light chart as their parent while morphing.
  let charts;
  function setCharts(data){
    charts=data;
    for(const b of Object.values(batches)){
      b.chart=new T.BufferAttribute(new Uint16Array(b.buffer.count*2),2,true).setUsage(T.DynamicDrawUsage);
      b.mesh.geometry.setAttribute('chart',b.chart);
    }
  }
  const anchor=new T.Vector3(),along=new T.Vector3(),normal=new T.Vector3();
  function emit(b,id,local,detail,a,c,debug){
    const level=c>0?2:a>0?1:0,first=b.verts,d=b.data;
    let o=first*stride;
    for(let j=0;j<panel;j++)d[o+j]=base[id*panel+j];
    for(let ring=0;ring<level;ring++){
      const t=ring?c:a,offset=(2*local+ring)*panel;
      for(let j=0;j<panel;j++)d[o+panel+j]=d[o+j]+t*(detail[offset+j]-d[o+j]);
      o+=panel;
    }
    if(charts){
      const uv=b.chart.array;
      const src=id*8;
      for(let ring=0;ring<=level;ring++){
        const k=first*2+ring*8;
        for(let j=0;j<8;j++)uv[k+j]=charts[src+j];
      }
    }
    b.verts+=4*(1+level);
    // Flat shading supplies a fragment normal, but the shadow pass offsets
    // receivers in the vertex shader. Keep the same face normal as the
    // parent when detail rings appear. No extra bytes in the page format.
    if(b.normal){
      const p=id*panel;
      anchor.fromArray(base,p);
      along.fromArray(base,p+stride).sub(anchor);
      normal.fromArray(base,p+3*stride).sub(anchor);
      normal.crossVectors(along,normal).normalize();
      if(normal.y<-.55)normal.negate();
      const x=Math.round(127*normal.x),y=Math.round(127*normal.y),z=Math.round(127*normal.z);
      for(let v=first*3;v<b.verts*3;v+=3){
        b.normal.array[v]=x;b.normal.array[v+1]=y;b.normal.array[v+2]=z;
      }
    }
    if(debug)for(let i=first;i<b.verts;i++)d.set(palette[level],i*stride+5);
    for(const v of faces[level])b.index.array[b.indices++]=first+v;
  }
  function update(camera,{focal,pixels=1,full=false,debug=false,cache,now=0,all=false,coarse=false,inspect,shadowRadius=0,referencePage}){
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const visible=[],wanted=[],tiers=[0,0,0];
    let clusters=0,total=0,triangles=0,missing=0,morphing=false;
    for(const b of Object.values(batches))b.verts=b.indices=0;
    for(const [i,p] of pages.entries()){
      if(!all&&!frustum.intersectsBox(p.box)&&(!shadowRadius||p.box.distanceToPoint(camera.position)>shadowRadius))continue;
      const dist=p.box.distanceToPoint(camera.position);
      visible.push(i);
      if(!coarse&&(full||p.error*focal>dist*.34*pixels))wanted.push(i);
    }
    wanted.sort((i,j)=>pages[i].box.distanceToPoint(camera.position)-pages[j].box.distanceToPoint(camera.position));
    cache?.update(wanted,now);
    for(const i of visible){
      const p=pages[i],item=cache?.items.get(i),detail=item?.data??p.detail??referencePage?.(i);
      const ready=coarse||!detail?0:item?clamp((now-(item.start??now))/220):1;
      if(ready<1&&wanted.includes(i)){
        missing++;
        if(item)morphing=true;
      }
      for(let k=0;k<p.nodes.length;){
        const node=p.nodes[k++];
        if(!all&&!frustum.intersectsBox(node.box)&&(!shadowRadius||node.box.distanceToPoint(camera.position)>shadowRadius)){k=node.end;continue}
        if(!node.keys)continue;
        const d=node.box.distanceToPoint(camera.position);
        const [a,c]=refinement(node.error,d,focal,pixels,ready,full);
        clusters++;tiers[c?2:a?1:0]++;
        total+=node.keys.length*18;
        for(let j=0;j<node.keys.length;j++){
          const id=node.first+j;
          inspect?.(id);
          emit(batches[node.keys[j]],id,id-p.first,detail,a,c,debug);
        }
      }
    }
    for(const {buffer,index,mesh,indices,verts,chart,normal} of Object.values(batches)){
      mesh.visible=!!indices;
      mesh.geometry.setDrawRange(0,indices);
      triangles+=indices/3;
      if(!indices)continue;
      buffer.clearUpdateRanges();buffer.addUpdateRange(0,verts*stride);buffer.needsUpdate=true;
      if(chart){chart.clearUpdateRanges();chart.addUpdateRange(0,verts*2);chart.needsUpdate=true}
      if(normal){normal.clearUpdateRanges();normal.addUpdateRange(0,verts*3);normal.needsUpdate=true}
      index.clearUpdateRanges();index.addUpdateRange(0,indices);index.needsUpdate=true;
    }
    return {clusters,tiers,triangles,total,missing,morphing,visible:visible.length,wanted:wanted.length};
  }
  return {root,update,setCharts};
}
