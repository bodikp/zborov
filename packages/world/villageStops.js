// The open viewer uses the core village cameras with no reference media.
import {villageOrigins,villageView} from './waypoints.js'
import {at} from './atlas.js'
import {H} from './land.js'
import {villageStep} from './ford.js'
export const destinations=villageOrigins
export function visit(i,aspect,n){
 const [,p,q,f]=villageView(destinations,i,n)
 const point=([a,b,h])=>{
  const [x,z]=at(a,b)
  return [x,(villageStep(x,z,n)??H(x,z))+h,z]
 }
 return [point(p),i===8?[0,2,0]:point(q),aspect<1?Math.min(91,2*Math.atan(Math.tan(f*Math.PI/360)*.98/aspect)*180/Math.PI):f]
}
