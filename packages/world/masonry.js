// Build a closed masonry shell from the sorted sections of one wall run.
// A section has one set of vertical samples shared by both neighbours.
// That avoids T junctions at windows and cracks at changes of height.
export function masonry({at,marks,holes,depth,op,salt,f,pointNoise,sm,clamp,emit,decorate,baseDepth,batter,wear}){
 const eps=1e-6
 const sections=marks.filter((t,i)=>!i||t-marks[i-1]>eps).map(at)
 // Snap nearly coincident stations to the actual ends.
 sections[sections.length-1]=at(marks[marks.length-1])
 for(const p of sections){
  p.low=p.foot??Math.min(p.ground-baseDepth,p.top-.1)
  let H=[p.low,p.top]
  for(let y=Math.ceil(p.low/1.25)*1.25;y<p.top;y+=1.25)H.push(y)
  p.sides=new Map()
  for(const o of holes)if(p.t>=o.lo-eps&&p.t<=o.hi+eps){
   let g=2*(p.t-o.lo)/o.width-1
   let lower=clamp(p.y0+o.base,p.low,p.top)
   let upper=clamp(p.y0+o.base+o.height-o.r+o.r*Math.sqrt(Math.max(0,1-g*g)),lower,p.top)
   H.push(lower,upper);p.sides.set(o,[lower,upper])
  }
  H.sort((a,b)=>a-b)
  p.heights=H.filter((h,i)=>i===0||h-H[i-1]>eps)
  p.pairs=p.heights.map(y=>{
   const thick=depth*.5+(op.batter??batter)*Math.max(0,(p.reference??p.top)-y)
   const dis=(pointNoise(p.t*1.58,y*1.38)-.5)*.16+(pointNoise(p.t*.48,y*.39)-.5)*.11
   const e=Math.max(.43*depth,thick+dis*wear)*p.offset
   const dx=Math.sin(p.ang)*e,dz=Math.cos(p.ang)*e
   const dy=y-p.ground,dt=p.top-y,v=sm(.2,4,dy)*sm(0,1,dt)
   const sh=(.61+.39*sm(-.1,1.7,dy))*(.82+.24*pointNoise(p.t*.2,y*.21))
   const lime=clamp((op.plaster??.32)*(.36+.64*v)+.13*(f-.5))
   return [1,-1].map(side=>{
    let x=p.x-side*dx,z=p.z+side*dz
    return {x,y,z,sh,f:lime,t:clamp(.67*(1-v)+.22*(pointNoise(x*.43,z*.52)-.55)),u:p.t/4.2+f,v:y/4.2}
   })
  })
  p.left=new Uint8Array(p.pairs.length-1);p.right=p.left.slice()
 }
 // Emit only nonempty bands. A tapered band may end at a single point.
 function indices(p,openings){
   const locate=v=>p.heights.findIndex(h=>Math.abs(v-h)<=eps)
   const rows=[0]
   for(let o of openings){
     const gap=p.sides.get(o)
     const a=locate(gap[0]),b=locate(gap[1])
     if(a<0||b<0)throw new Error('Unresolved opening edge')
     rows.push(Math.max(rows.at(-1),a),Math.max(rows.at(-1),b))
   }
   rows.push(p.heights.length-1);return rows
 }
 function horizontal(a,b,sign){
   const u=a[0].u,v=b[0].u,w=depth/4.2
   emit([a[0],b[0],b[1],a[1]],[u,0,v,0,v,w,u,w],sign<0,sign>0?.84:.56)
 }
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i],m=at((a.t+b.t)/2)
  if(m.top<m.ground-.7&&m.foot===undefined)continue
  const cuts=holes.filter(o=>m.t>=o.lo&&m.t<=o.hi).sort((x,z)=>x.base-z.base)
  const A=indices(a,cuts),B=indices(b,cuts)
  for(let j=0;j<A.length;j+=2){
   let l=A[j],r=B[j],e=A[j+1],g=B[j+1]
   if(l===e&&r===g)continue
   a.right.fill(1,l,e);b.left.fill(1,r,g)
   horizontal(a.pairs[l],b.pairs[r],-1)
   horizontal(a.pairs[e],b.pairs[g],1)
   while(l<e||r<g){
    const dl=l===e?Infinity:a.heights[l+1],dr=r===g?Infinity:b.heights[r+1]
    const takeL=dl<=dr+.36,takeR=dr<=dl+.36
    for(let s=0;s<2;s++){
     const strip=[a.pairs[l][s],b.pairs[r][s]]
     if(takeR)strip.push(b.pairs[r+1][s])
     if(takeL)strip.push(a.pairs[l+1][s])
     emit(strip,null,s===1,1)
    }
    if(takeL)l++;if(takeR)r++
   }
  }
  decorate(m,cuts)
 }
 // Seal starts, ends, reveals, and breaks where masonry drops below ground.
 for(let p of sections)for(let j=0;j<p.left.length;j++)if(p.left[j]!==p.right[j]){
   const a=p.pairs[j],b=p.pairs[j+1],v=a[0].v,q=b[0].v,w=depth/4.2
   emit([a[0],a[1],b[1],b[0]],[0,v,w,v,w,q,0,q],!!p.right[j],.81)
 }
}
