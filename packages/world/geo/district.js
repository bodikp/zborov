// Local source registers. Construction is shared by surveyed settlements.
import data from '../../../places/sk/localities/zborov/geo/buildings.json' with {type:'json'}
import boxes from '../../../places/sk/localities/zborov/geo/boxes.json' with {type:'json'}
import roads from '../../../places/sk/localities/zborov/geo/roads.json' with {type:'json'}
import spans from '../../../places/sk/localities/zborov/geo/bridges.json' with {type:'json'}
export {data,spans,boxes}
export function solved(layout){
 let ids=new Set(layout.b.map(q=>q[0]))
 for(const row of layout.b)if(boxes[row[0]])row.splice(1,6,...boxes[row[0]])
 for(const [id,values]of Object.entries(boxes))if(!ids.has(id))layout.b.push([id,...values])
 layout.r=roads.map(([w,q,v])=>[w,q,v])
}
