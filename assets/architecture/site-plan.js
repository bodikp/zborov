// Horizontal plan geometry in local metres. Segment w and d are half extents.
import {spatial} from './sites.js'
const {min,max,abs,hypot}=Math
export const sub=([x,z],[a,b])=>[x-a,z-b]
export const add=([x,z],[u,v],s=1)=>[x+s*u,z+s*v]
export const dot=([x,z],[u,v])=>x*u+z*v
export const perp=([x,z])=>[-z,x]
export const mag=v=>hypot(...v)
export const unit=v=>v.map(x=>x/(mag(v)||1))
export const mix=(a,b,t)=>add(a,sub(b,a),t)
export const project=(p,a,b)=>{
 const d=sub(b,a)
 return add(a,d,max(0,min(1,dot(sub(p,a),d)/(dot(d,d)||1))))
}
export const distance=(p,a,b)=>mag(sub(p,project(p,a,b)))
export function clearance(a,b,c,d){
 const side=(u,v,p)=>dot(perp(sub(v,u)),sub(p,u))
 if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return 0
 return min(distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b))
}
export function segment(a,b,r=0,id){
 return {a,b,r,id,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,w:abs(a[0]-b[0])/2+r,d:abs(a[1]-b[1])/2+r}
}
export function intersects(p,q){
 return abs(p.x-q.x)<=p.w+q.w&&abs(p.z-q.z)<=p.d+q.d&&clearance(p.a,p.b,q.a,q.b)<p.r+q.r
}
export const nearby=(p,list,r)=>list.filter(q=>abs(p[0]-q.x)<r+q.w&&abs(p[1]-q.z)<r+q.d)

// Index fixed walls and lanes once per settlement. Report candidates in
// survey order so equal-cost choices are stable across spatial cell edges.
export function segmentSearch(list){
 const index=spatial(list.map(({x,z,w,d},i)=>({x,z,w:2*w,d:2*d,i})))
 return ([x,z],r)=>{
   const hits=new Set()
   index.hit({x,z,w:2*r,d:2*r},(_,{i})=>{
     const q=list[i]
     if(abs(x-q.x)<r+q.w&&abs(z-q.z)<r+q.d)hits.add(i)
     return false
   })
   return [...hits].sort((a,b)=>a-b).map(i=>list[i])
 }
}

// Intersect the outward rays of an entire plot with the near edge of the
// carriageway. Fit one straight kerb only when all stations agree. Avoid
// extending a corner lot across a turn, footpath, stream or second road.
export function streetEdges(roads,barriers=[]){
 const lanes=segmentSearch(roads),obstacles=segmentSearch(barriers)
 return (centre,along,width)=>{
   const out=perp(along),radius=width/2+7
   const local=lanes(centre,radius),blocked=obstacles(centre,radius)
   const samples=[]
   let way
   for(let i=-2;i<=2;i++){
     const p=add(centre,along,width*i/4)
     let depth=Infinity,hit
     for(const lane of local){
       const axis=unit(sub(lane.b,lane.a)),normal=perp(axis),rate=dot(out,normal)
       if(abs(rate)<.95)continue
       const z=dot(sub(lane.a,p),normal)/rate-lane.r/abs(rate)
       if(z<0||z>=depth)continue
       const station=dot(sub(add(p,out,z),lane.a),axis)
       if(station<-.1||station>mag(sub(lane.b,lane.a))+.1)continue
       depth=z
       hit=lane
     }
     if(depth<1.25||depth>6.25||i>-2&&way!==hit.id)return
     way=hit.id
     const ray=segment(p,add(p,out,depth),.05)
     if(blocked.some(q=>intersects(q,ray))||local.some(q=>q.id!==way&&intersects(q,ray)))return
     samples.push(depth)
   }
   const mid=(samples[0]+samples[4])/2,slope=(samples[4]-samples[0])/width
   if(samples.some((d,i)=>abs(d-mid-slope*width*(i-2)/4)>.10))return
   return {way,mid,slope}
 }
}
