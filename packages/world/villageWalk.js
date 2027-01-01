import {lane} from './sariska.js'
import {old} from './rooftops.js'
import {station} from './roads.js'
import {at} from './atlas.js'
import earlier from '../../places/sk/localities/zborov/worlds/1955/parts/river-walk/part.json' with {type:'json'}
import current from '../../places/sk/localities/zborov/worlds/2026/parts/river-walk/part.json' with {type:'json'}
// The same dated stations drive the Lab and visitor walks.
export function walkLine(year){
 return (year===1955?earlier:current).views[0].path.map(point=>point.slice())
}
// Trim to the stops on the current centreline so edits to the road
// cannot send a guided visitor straight across an intervening property.
function betweenStops(line,start,end){
 function nearest([x,z]){
  let best=Infinity,hit
  for(let i=1;i<line.length;i++){
   const [u,v]=line[i-1],dx=line[i][0]-u,dz=line[i][1]-v
   const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
   const point=[u+t*dx,v+t*dz],distance=Math.hypot(x-point[0],z-point[1])
   if(distance<best){best=distance;hit={point,index:i-1+t}}
  }
  return hit
 }
 const a=nearest(start),b=nearest(end)
 return [a.point,...line.slice(Math.floor(a.index)+1,Math.ceil(b.index)),b.point]
}
export function streetLine(year){
 return year===1955
   ?betweenStops(old.r[0][1],[187,133],[370,9.8])
   :Array.from({length:366},(_,i)=>station(8+i*2,i<335?4.34:4.7))
}
export function passage(year,duk=false){
 const points=duk==='sar'?lane:duk?streetLine(year):walkLine(year)
 const route=points.map(p=>at(...p)),sum=[0]
 for(let i=1;i<route.length;i++)sum.push(sum.at(-1)+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]))
 const length=sum.at(-1)
 function sample(d){
  let i=1
  while(i<sum.length-1&&d>sum[i])i++
  const q=Math.max(0,Math.min(1,(d-sum[i-1])/(sum[i]-sum[i-1])))
  return route[i].map((v,k)=>route[i-1][k]*(1-q)+v*q)
 }
 return {duk,length,sample,church:duk?0:sum[walkLine(year).findIndex(([x,z])=>x===43&&z===34)]}
}
