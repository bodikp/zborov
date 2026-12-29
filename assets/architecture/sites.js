// Site metres, clockwise yaw from the local Z axis. Resolve a street
// approach separately, since the shortest edge need not face a road.
const {hypot,cos,sin,min,max,abs}=Math
export function lotPoint({x,z,a},u,v){
 return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
}
export function fitRing(ring){
 let best
 for(const [i,[u,v]] of ring.entries()){
   const [b,c]=ring[(i+1)%ring.length]
   if(Math.hypot(b-u,c-v)<.5)continue
   const a=Math.atan2(v-c,b-u)
   const xs=ring.map(([x,z])=>x*cos(a)-z*sin(a)),zs=ring.map(([x,z])=>x*sin(a)+z*cos(a))
   const w=max(...xs)-min(...xs),d=max(...zs)-min(...zs)
   if(best&&best.w*best.d<=w*d)continue
   const [x,z]=lotPoint({x:0,z:0,a},min(...xs)+w/2,min(...zs)+d/2)
   best={x,z,w,d,a}
 }
 if(!best)throw Error("No usable edge in footprint")
 return best
}
export function spatial(items=[]){
 const cells=new Map(),key=(u,v)=>u+v*8192
 function walk(p,cb){
  const r=hypot(p.w,p.d)*.5+.6
  for(let i=Math.floor((p.x-r)/20);i<=Math.floor((p.x+r)/20);i++)
   for(let j=Math.floor((p.z-r)/20);j<=Math.floor((p.z+r)/20);j++)if(cb(key(i,j)))return true
  return false
 }
 const add=q=>walk(q,k=>{if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q)})
 for(let p of items)add(p)
 return {add,hit:(p,f)=>walk(p,k=>cells.get(k)?.some(o=>f(p,o)))}
}

const axes=o=>[[cos(o.a),-sin(o.a)],[sin(o.a),cos(o.a)]]
export function overlaps(p,q){return intersects(p,q,.37)}
function intersects(p,q,clearance){
  let x=q.x-p.x,z=q.z-p.z
  if(abs(x)+abs(z)>p.w+p.d+q.w+q.d)return false
  const ext=(t,u,v)=>(t.w*abs(u*cos(t.a)-v*sin(t.a))+t.d*abs(u*sin(t.a)+v*cos(t.a)))/2
  for(let [u,v] of [...axes(p),...axes(q)])if(abs(u*x+v*z)>ext(p,u,v)+ext(q,u,v)+clearance)return false
  return true
}
export function roadSegments(lines){
  const roads=[]
  for(let [w,path,widths]of lines)for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[x,z]=path[i]
   roads.push({x:(x+a)/2,z:(z+b)/2,a:Math.atan2(b-z,x-a),w:hypot(x-a,z-b),d:(widths?.[i-1]??w)*.85})
  }
  return roads
}

// Estimate entrance direction from the closest point of a road segment.
// A registered frontage takes precedence. Never attach to a party wall.
export function entranceBearing(p,roads){
  let least=Infinity,t=0;
  for(const road of roads){
    const x=road.x-p.x,z=road.z-p.z;
    if(hypot(x,z)-road.w*.5>=least)continue;
    const u=cos(road.a),v=-sin(road.a);
    const shift=max(-road.w/2,min(road.w/2,-x*u-z*v));
    const dx=x+shift*u,dz=z+shift*v,d=hypot(dx,dz);
    if(d<least){least=d;t=Math.atan2(dx,dz)-p.a}
  }
  return t;
}
// Surveyed outlines stay fixed. For inferred settlements test each parcel
// against previously accepted buildings and protected corridors. The
// unmodified plan remains the clearance limit for porches and garden rails.
export function settleSites(rows,{reserved=[],surveyed=true,include,omitted,shrink=[.76,.78],fitEdges=false,overhang=0,margins=[]}={}){
 const index=spatial(reserved)
 const original=rows.map(([id,x,z,w,d,a,peak])=>({id,x,z,w,d,a,peak}))
 const collides=p=>index.hit(p,overlaps)
 const free=(p,id)=>!index.hit(p,(q,o)=>o.id!==id&&overlaps(q,o))&&
   (surveyed||!original.some(o=>o.id!==id&&overlaps(p,o)))
 if(surveyed)for(const lot of original)index.add(lot)
 let reduced=0
 const lots=[],deferred=[]
 for(const source of original){
   // Keep source clearance for later review, even if a road or neighbour
   // moves and the candidate could now fit. A null decision is pending.
   if(omitted&&Object.hasOwn(omitted,source.id))continue
   if(include&&!include(source.x,source.z))continue
   let lot=source
   if(!surveyed&&collides(lot)){
     lot={...source,w:source.w*shrink[0],d:source.d*shrink[1]}
     if(collides(lot)){if(fitEdges)deferred.push(source);continue}
     reduced++
   }
   if(!surveyed)index.add(lot)
   lots.push(lot)
 }
 // A roof mark may include a lean-to or shadow on just one edge.
 // Keep the reduced box wholly within the observed envelope. Fit these
 // last so a hypothesis can never displace a previously accepted site.
 for(const p of deferred){
   const w=p.w*shrink[0],d=p.d*shrink[1]
   const offsets=[]
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     const u=i*(p.w-w)/4,v=j*(p.d-d)/4
     offsets.push({u,v,r:hypot(u,v)})
   }
   for(const {u,v} of offsets.sort((a,b)=>a.r-b.r)){
     const [x,z]=lotPoint(p,u,v),lot={...p,x,z,w,d}
     if(collides(lot))continue
     lots.push(lot);index.add(lot);reduced++;break
   }
 }
 // Once every accepted site has a place, restore each unconstrained
 // dimension from its source. A restored box contains the previous fit
 // and stays within the original, even when that fit was off-centre.
 if(fitEdges&&reduced){
   const roof=q=>({...q,w:q.w+2*overhang,d:q.d+2*overhang})
   const marks=new Map(original.map(p=>[p.id,p]))
   for(const lot of lots){
     const mark=marks.get(lot.id)
     if(mark===lot)continue
     const [u,v]=lotPoint({x:0,z:0,a:-mark.a},lot.x-mark.x,lot.z-mark.z)
     const box=(w,d)=>{
       const [x,z]=lotPoint(mark,w===mark.w?0:u,d===mark.d?0:v)
       return {...lot,x,z,w,d}
     }
     const choices=[box(mark.w,lot.d),box(lot.w,mark.d)].sort((a,b)=>b.w*b.d-a.w*a.d)
     for(const p of choices){
       if(index.hit(p,(q,o)=>o!==lot&&overlaps(q,o)))continue
       // Two roof projections can meet above otherwise clear walls.
       const outline=roof(p)
       if(margins.some(m=>intersects(outline,m,0)))continue
       if(overhang&&lots.some(o=>o!==lot&&intersects(outline,roof(o),0)))continue
       Object.assign(lot,p)
       index.add(lot) // The wider box can enter additional spatial cells.
       break
     }
   }
 }
 return {lots,collides,free,reduced}
}

// Solve eaves and ridge separately. A measured roof height can override
// inferred pitch, while a surveyed gutter moves only the wall/roof split.
export function roofProfile({depth,peak,storeys,flat,gutter,observed,wall},record){
 let e=Math.min(12,Math.max(2.65,peak-.23*depth)),rise=min(depth*.38,peak*.42)
 if(storeys){
   e=gutter??(storeys===2?6.36:3.58)
   rise=flat?.15:Math.min(3.9,depth*.38)
 }
 if(peak<3.1){e=2.3;rise=min(.68,depth*.27)}
 if(observed!=null){
   const limit=observed-e
   if(!storeys&&limit>=.3&&limit<rise){
     record?.(e,rise,limit)
     rise=limit
   }
   const measured=storeys&&!flat&&limit>=.3
   if(measured||(!storeys&&observed>e+rise&&rise===peak*.42)){
     record?.(e,rise,limit,measured?'frontage':'deep')
     rise=limit
   }
 }
 if(wall!=null){rise+=e-wall;e=wall}
 return {e,rise}
}
