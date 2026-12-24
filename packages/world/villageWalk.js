import {lane} from './sariska.js'
import {old} from './rooftops.js'
import {station} from './roads.js'
import {at} from './atlas.js'
// A proposed visit in each street network. Coordinates are independent of camera
// animation. Movement always passes through the same body as the joystick.
export function walkLine(year){
 return [[-7,141],[0,140],...(year===1955
   ?[[0,122],[-3,94],[0,83],[15,68],[28,46],[43,34],[60,53],[77,76],[116,68],[118,48]]
   :[[18,133],[28,117],[39,97],[40,93],[39,64],[41,51],[43,34],[51,23],[68,23],[91,18],[97,38],[103,53],[116,54]]),
   ...(year===1955?[[125,52],[154,48]]:[[125.08,52.6],[154.08,48.6]]),[159,47]]
}
export function streetLine(year){
 return year===1955
   ?[[187,133],...old.r[0][1].slice(-4,-2),[370,9.8]]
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
