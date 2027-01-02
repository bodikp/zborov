// 2026 only. Horizontal metres relative to the two BARDEJOV sheets.
// North is negative v. The source is a 0.5 m/px resampling of the 2025 ortho.
// The gate posts and obscured boundaries are estimates, not cadastral lines.
import {at} from './atlas.js'
import {H} from './land.js'
import {places,roomPoint} from './insideVillage.js'
const {sin,cos,atan2,hypot}=Math
const portal=(i,d)=>{let [x,z,,t]=places[i];return [x+sin(t)*d,z+cos(t)*d]}
export const parish={
 centre:[65.04,-327.06],yaw:-Math.atan2(1,.123),half:1.66,
 street:[[49.45,-369],[51.28,-358],[52.97,-349],[54.58,-340],[57.17,-325.7],[59.73,-312],[61.42,-302],[63.2,-291]],
 approach:[[60.03,-326.46],[65.04,-327.06],[69.9,-327.65],roomPoint(2,0,4.48)],
 width:6.04
}
export const sophia={
 centre:[46.44,-1.97],yaw:-Math.atan2(1,-.12),half:1.97,
 street:[[45.6,-49.4],[48.31,-38],[50.55,-28],[52.22,-20],[53.63,-13.43],[54.06,-9.24]],
 pavement:[[44.2,21.2],[46.05,12.3],[49.28,-1.97],[50.58,-6.5],[49.45,-13.35],[47.91,-20],[46.1,-28],[43.92,-38],[41.5,-49.4]],
 approach:[[49.28,-1.97],[46.44,-1.97],[39.14,-1.51],[25.1,-.65],[19.65,-.18],portal(1,12.45)],
 width:5.8
}
export function edgePoint(site,t){
 const {centre:[x,z],yaw}=site
 return [x+cos(yaw)*t,z-sin(yaw)*t]
}
export const sideRoad=[[72.8,-17.4],[62,-15.04],[53.63,-13.43]]
export const parishReturns=[
  [edgePoint(parish,17.66),[86.15,-309.41],[96.17,-310.29],[107.4,-310.81]],
  [edgePoint(parish,-17.66),[68.47,-344.73],[76.69,-345.39],[84.22,-347.26],[95.14,-350.97]]
]
export const sophiaReturn=[edgePoint(sophia,-7.95),[39.34,-9.33],[28.42,-9.82],[18.21,-10.29]]
export function registerSites(layout){
 function route(x,z){
   const q=layout.r.find(([,v])=>v.some(([a,b])=>a===x&&b===z))
   if(!q)throw Error('Missing map segment '+x+','+z)
   return q
 }
 const trunk=route(44,-412.3)[1]
 // Preserve the widths and alignment outside this stretch of SNP.
 const begin=trunk.findIndex(([x,z])=>x===44&&z===-412.3)
 const south=trunk.splice(begin+1)
 layout.r.push([5,[trunk.at(-1),parish.street[0]]],[parish.width,parish.street],[5,[parish.street.at(-1),...south.slice(1)]])
 route(78.9,-327.7)[1]=parish.approach
 const back=route(53.4,-13.2)
 back[1]=back[1].slice(2)
 layout.r.push([sophia.width,sophia.street],[5.9,sideRoad])
 const walk=route(51,-6.6)[1]
 if(walk[0][0]!==82.1)throw Error('Wrong crosswalk')
 walk.splice(0,2,[82.1,-15.36],[57.42,-9.57],[50.58,-6.5])
 const west=route(44.2,21.2)[1]
 west.splice(west.findIndex(a=>a[0]===44.2),2,...sophia.pavement)
 route(15.9,.3)[1]=sophia.approach
 // Fit the eaves (0.43 m beyond the wall), not the original contracted boxes.
 for(const [id,...fit] of [
  ['50952069',33.73,-25.37,10.22,9.73,1.666],
  ['1574826700',42.72,-13.12,5.65,5.25,.093],
  ['50952380',69.52,-3.12,25.85,13.04,-2.901],
  ['51103428',72.35,-347.09,6.09,3.49,.20],
  ['51103427',79.08,-351.3,7.52,6.09,.219]
 ]){
  const lot=layout.b.find(a=>a[0]===id)
  if(!lot)throw Error('Missing lot '+id)
  lot.splice(1,5,...fit)
 }
}
// Cross sections of the paved area, from one edge to the other. Sample the
// terrain under each vertex. No continuous flat slab across a sloping site.
export const parishPaving=[
 [[59.75,-328.04],[60.28,-324.86]],[[64.88,-328.39],[65.2,-325.73]],
 [[69.18,-329.04],[69.65,-326.45]],[[74.42,-332.79],[75.83,-325.04]],
 [[78.97,-336.15],[81.58,-324.03]]
]
export const sophiaPaving=[
 [[49.2,-3.31],[49.39,-.54]],[[46.29,-3.31],[46.59,-.52]],
 [[40.12,-3.02],[40.35,.01]],[[33.88,-3.45],[34.1,1.34]],
 [[26.35,-4.46],[26.65,3.6]],[[21.05,-5.15],[21.52,4.98]],
 [[13.19,-3.18],[13.87,3.48]]
]
export const walkSides=([[x,z],[u,v]],r)=>{
 const s=r/Math.hypot(u-x,v-z)
 return [[x-(v-z)*s,z+(u-x)*s],[x+(v-z)*s,z-(u-x)*s]]
}
export function strip(pts,r){
 return pts.map((p,i)=>{
   const a=pts[Math.max(i-1,0)],b=pts[Math.min(pts.length-1,i+1)]
   return walkSides([p,[p[0]+b[0]-a[0],p[1]+b[1]-a[1]]],r)
 })
}
export function forecourts(p){
 const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
 const dist=([x,z],[a,b])=>hypot(x-a,z-b)
 const vertex=([x,z],dy)=>{let [X,Z]=at(x,z);return [X,H(X,Z)+dy,Z]}
 function surface(sections,dy,cols,scale=.61){
  for(let i=1;i<sections.length;i++){
   const [a,b]=sections[i-1],[c,d]=sections[i],n=Math.ceil(Math.max(dist(a,c),dist(b,d))/scale),m=Math.ceil(Math.max(dist(a,b),dist(c,d))/scale)
   const V=(j,k)=>vertex(lerp(lerp(a,c,j/n),lerp(b,d,j/n),k/m),dy)
   for(let j=0;j<n;j++)for(let k=0;k<m;k++){
     const A=V(j,k),B=V(j+1,k),C=V(j+1,k+1),D=V(j,k+1)
     const color=cols[(j*37+k*17+i*11)%cols.length]
     p.quad('paving',color,A,B,C,D,[.976,.992,1,.984])
   }
  }
 }
 for(const run of parishReturns)for(let i=1;i<run.length;i++){
   const [u,v]=run[i-1],[x,z]=run[i],l=hypot(x-u,z-v),n=Math.ceil(l/1.42),a=atan2(v-z,x-u)
   for(let j=0;j<n;j++){
    const t=(j+.5)/n
    p.frame(u+(x-u)*t,v+(z-v)*t,a)
    p.block('stone',0xa29a85,0,.45,0,l/n+.01,1.57,.385,0,true)
    p.block('plain',0xa4987b,0,1.25,0,l/n+.009,.095,.45)
   }
 }
 const light=[0xbab19e,0xbab09f,0xc2baa9,0xbeb6a5,0xb3ac9b]
 surface(parishPaving,.062,light)
 // Branch towards St Anne and the return on the southern side of the nave.
 surface(strip([[76.1,-325.7],[73.91,-324.36],[71.82,-321.51],[71.53,-318.73],[72.27,-316.94]],.52),.043,light)
 surface([[[80.86,-325.35],[81.39,-322.99]],[[89.28,-325.13],[89.39,-322.98]],[[104.1,-327.29],[104.38,-324.92]]],.036,light)
 surface(sophiaPaving,.069,light)
 surface(strip(sophia.pavement,.98),.055,light)
 // Off-street standing area east of the access lane, bounded by two planted islands.
 const grey=[0x76787b,0x747678,0x77797b]
 surface([[[47.94,-44.4],[53.48,-45.42]],[[49.24,-38.33],[55.91,-39.71]],[[50.4,-32.75],[57.34,-34.23]],[[51.64,-26.08],[59.24,-27.52]],[[52.68,-21.31],[59.91,-22.77]]],.027,grey,1.24)
 surface([[[52.51,-19.32],[55.46,-19.91]],[[53.69,-13.34],[57.02,-14.02]],[[54.18,-8.55],[57.69,-10.66]],[[52.1,-4.74],[54.42,-6.18]]],.033,grey,1.1)
 surface([[[59.98,-20.94],[61.49,-14.77]],[[68.39,-22.98],[69.81,-16.44]],[[74.12,-23.7],[74.95,-18.1]]],.037,grey,1.1)
 // Paved drive between the two roofs north of the garden.
 surface([[[27.44,-22],[27.02,-21.4]],[[32.29,-20.13],[32.69,-15.59]],[[39.22,-20.54],[39.27,-16.28]],[[44.31,-20.98],[44.88,-16.48]]],.041,light,.87)
}
