// Fill the gap between a numeric street plan and the actual emitted doors.
// Fitted plots, signed routes, existing gates and surveyed planting win.
import {residentialFronts} from './residential.js';
import {segment,segmentSearch,distance} from '../architecture/site-plan.js';

export function completeYards({sites,entrances,batch,height,roads,protectedIds,
  existing=[],obstacles=[],trees=[],reserved=()=>false}){
  const walls=[],targets={},parking={},doors=[];
  for(const {id,ring,model,level,children} of sites.values()){
    for(let i=0;i<ring.length;i++)walls.push(segment(ring[i],ring[(i+1)%ring.length],.06,id));
    const entry=entrances.get(id);
    if(level!=='L1'||protectedIds.has(id)||!entry||!model.gate||model.rear)continue;
    // An independently mapped garage has its own door. Don't add another
    // vehicle strip simply because there is room beside the main building.
    if(model.type==='service'&&!entry.drive)continue;
    const pad=model.parking;
    const target=model.shared&&pad?pad.drive[0]:model.gate;
    if(reserved(target)||Math.hypot(target[0]-entry.toe[0],target[1]-entry.toe[2])>36)continue;
    targets[id]=target;
    if(pad&&!pad.tracks&&!model.shared&&!entry.garage&&!entry.drive&&
       !children.some(key=>sites.get(key).model.tag==='garage'))parking[id]=pad;
    doors.push([id,entry]);
  }
  for(const old of existing)walls.push(...old.paths,...old.borders);
  for(const {a,b,r} of obstacles)walls.push(segment(a,b,r));
  const trunks=segmentSearch(trees.map(({x,z})=>segment([x,z],[x,z],.3)));
  const network=residentialFronts({batch,sites,roads,walls,pavedHeight:height,parking,targets,identifyFronts:true,
    obstructs:(p,r)=>reserved(p)||trunks(p,r+.4).some(t=>distance(p,t.a,t.b)<r+t.r)});
  for(const [id,entry] of doors)network.opening({id},entry,false);
  network.assemble();
  return network;
}
