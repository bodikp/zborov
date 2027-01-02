// Local source registers. Construction is shared by surveyed settlements.
import data from '../../../places/sk/localities/zborov/geo/buildings.json' with {type:'json'}
import rowStacks from '../../../places/sk/localities/zborov/geo/terraces25.json' with {type:'json'}
import boxes from '../../../places/sk/localities/zborov/geo/boxes.json' with {type:'json'}
import roads from '../../../places/sk/localities/zborov/geo/roads.json' with {type:'json'}
import spans from '../../../places/sk/localities/zborov/geo/bridges.json' with {type:'json'}
import {parish} from '../precincts.js'
import {streetNetwork} from '../../../assets/ground/streets.js'
export {data,spans,boxes,rowStacks}
// The surveyed footway ended at the old tower centre. Keep its measured
// street end, gate and widths. Only the final run crosses the churchyard.
function parishWalk(points){
 const [start,end]=parish.approach.slice(-2)
 const i=points.findIndex(([x,z])=>x===start[0]&&z===start[1])
 if(i<0)throw Error('Missing parish approach')
 return points.map((p,j)=>j<=i?p:start.map((x,k)=>x+(end[k]-x)*(j-i)/(points.length-1-i)))
}
export function solved(layout){
 let ids=new Set(layout.b.map(q=>q[0]))
 for(const row of layout.b)if(boxes[row[0]])row.splice(1,6,...boxes[row[0]])
 for(const [id,values]of Object.entries(boxes))if(!ids.has(id))layout.b.push([id,...values])
 layout.streetPlan=streetNetwork(roads.map(([width,points,widths,id,kind,name])=>({
   width,points:id==='1116218253'?parishWalk(points):points,widths,id,kind,name,material:width<3?'gravel':'asphalt'
 })))
 layout.r=layout.streetPlan.streets.map(({width,points,widths})=>[width,points,widths])
}
