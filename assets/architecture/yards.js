// Inferred working yards, in the same planar frame as settleSites. A routed
// opening can share a lane with its neighbour. A wall cannot cross either.
import {lotPoint,overlaps,spatial} from './sites.js'
import {sample} from './resolve.js'
const {hypot,cos,sin,min,max}=Math
const length=([x,z],[u,v])=>hypot(x-u,z-v)
function segment([x,z],[u,v],d){
  return {x:(x+u)/2,z:(z+v)/2,w:hypot(x-u,z-v),d,a:Math.atan2(z-v,u-x)}
}
function nearest([x,z],r){
  const t=(x-r.x)*cos(r.a)-(z-r.z)*sin(r.a)
  return lotPoint(r,max(-r.w/2,min(r.w/2,t)),0)
}

// Keep the inferred ridge alignment. If a neighbour or the channel
// closes the entry side, compare the opposite face before building steps.
export function entrySide(lots,reserved){
  const fixed=spatial([...lots,...reserved])
  return (p,id,yaw,house)=>{
    const side=house.parts.entry==='side'
    const a=p.a+yaw+(side?Math.PI/2:0)
    const span=side?house.depth:house.width,depth=side?house.width:house.depth
    function space(sign){
      const [x,z]=lotPoint({...p,a},0,sign*(depth/2+1.3))
      return !fixed.hit({x,z,a,w:span-.45,d:2.55},(s,q)=>q.id!==id&&overlaps(s,q))
    }
    return space(1)?yaw:space(-1)?yaw+Math.PI:null
  }
}

// A mapped boundary describes the direction of growth. The individual
// bushes are inferred. Sample along the line so an opening in one part
// of a long hedge cannot remove the whole run or reseed the other end.
export function boundaryBeds(lines,blocked){
  const beds=[]
  for(const {id,path,height,depth} of lines){
    if(!(height>=.4&&height<=5&&depth>=.4&&depth<=4&&path.length>1))
      throw RangeError('Invalid planting envelope '+id)
    for(let i=1;i<path.length;i++){
      const line=segment(path[i-1],path[i],depth)
      const n=Math.ceil(line.w/3.6)
      if(line.w<.5)continue
      const step=line.w/n
      for(let j=0;j<n;j++){
        const key='boundary/'+id+'/'+i+'/'+j
        // Overlap the side shoots inside the line, keeping both ends
        // within the traced segment. Each entire envelope needs clearance.
        const spread=step*(.06+.14*sample(key,'spread'))
        const start=j*step-(j?spread:0),end=(j+1)*step+(j<n-1?spread:0)
        const [x,z]=lotPoint(line,(start+end-line.w)/2,depth*.22*(sample(key,'offset')-.5))
        const bed={id:key,x,z,a:line.a,w:end-start,
          d:depth*(.72+.28*sample(key,'depth')),height:height*(.56+.65*sample(key,'rise')),form:'loose'}
        if(!blocked(bed))beds.push(bed)
      }
    }
  }
  return beds
}

export function workingYards(lots,doors,roads,reserved=[],walks=[],planting={}){
  const buildings=spatial([...lots,...reserved])
  const occupied=spatial([...lots,...reserved,...roads,...walks])
  const blocked=box=>occupied.hit(box,overlaps)
  const access=[],rails=[],beds=[],trees=[]
  // Secondary tracks can join an already connected approach. Try nearby
  // lots first so a remote farm can reach the street through its court.
  const byId=new Map(lots.map(p=>[p.id,p]))
  const ordered=doors.map(door=>{
    const ends=roads.map(r=>nearest(door.out,r)).sort((a,b)=>length(a,door.out)-length(b,door.out))
    return {...door,ends}
  }).sort((a,b)=>roads.length?length(a.ends[0],a.out)-length(b.ends[0],b.out):0)
  const links=[]
  for(const {id,toe,out,drive,ends} of ordered){
    const lot=byId.get(id)
    const width=drive?2.4:1.15
    const hit=(a,b,d,own=false)=>buildings.hit(segment(a,b,d),(s,q)=>(!own||q!==lot)&&overlaps(s,q))
    // Walk out perpendicular to the bottom tread before turning. Where
    // the street is around a corner, test the two routes around the house.
    // Prefer a full-width detour over narrowing the opening to a footpath.
    let best=Infinity,line
    const attempts=drive?[[width,false],[width,true],[2,true]]:[[width,false],[width,true],[.93,true]]
    for(const [d,detour] of attempts){
      if(!ends.length)break
      if(line&&line.width>d)break
      const nearby=detour?lots.filter(q=>hypot(q.x-lot.x,q.z-lot.z)<44):[lot]
      const start=toe.map((v,i)=>v+(out[i]-v)*(d/2+.58))
      if(hit(toe,start,d,true))continue
      const corners=nearby.flatMap(q=>[-1,1].flatMap(i=>[-1,1].map(j=>
        lotPoint(q,i*(q.w/2+d*.5+.65),j*(q.d/2+d*.5+.65)))))
      // A longer route can go around a neighbour. Test the same road
      // either side of an obstruction rather than crossing a wall.
      const joins=links.filter(r=>r.d>=d&&length([r.x,r.z],out)<r.w/2+42).map(r=>nearest(out,r))
      const goals=detour?roads.flatMap(r=>{
        const p=nearest(out,r)
        if(length(out,p)>145)return []
        return [p,...[-18,-6,6,18].map(s=>nearest(lotPoint({x:p[0],z:p[1],a:r.a},s,0),r))]
      }):ends.slice(0,8)
      goals.push(...joins)
      const queue=[{path:[toe,start],cost:0}]
      const visited=new Set()
      while(queue.length){
        queue.sort((a,b)=>a.cost-b.cost)
        const {path,cost}=queue.shift(),a=path.at(-1)
        if(visited.has(a)||cost>=best)continue
        visited.add(a)
        for(const b of goals){
          const total=cost+length(a,b)
          if(total>145||total>=best||hit(a,b,d))continue
          best=total
          line={id,drive,width:d,points:[...path,b]}
        }
        for(const b of corners)if(!visited.has(b)&&!hit(a,b,d))
          queue.push({path:[...path,b],cost:cost+length(a,b)})
      }
      if(line&&best<length(out,ends[0])+10)break
    }
    if(line)for(let i=1;i<line.points.length;i++)links.push(segment(line.points[i-1],line.points[i],line.width))
    // Keep the doorway clear even when no street connection is justified.
    access.push(line??{id,drive,width,points:[toe,out],unresolved:true})
  }
  for(const {points,width} of access)
    for(let i=1;i<points.length;i++)occupied.add(segment(points[i-1],points[i],width))
  // Follow the long sides of the range in short bays. Leave openings at
  // paths and stop at neighbours. Keep posts shared along continuous runs.
  for(const lot of lots){
    const {id,a,w,d}=lot,axis=w>=d?a:a+Math.PI/2
    const span=max(w,d),side=min(w,d)/2
    const point=(x,z)=>lotPoint({...lot,a:axis},x,z)
    for(const sign of [-1,1]){
      const key=id+'/'+sign,offset=side+2.7+3.4*sample(key,'boundary')
      const n=Math.ceil((span+4)/2.2),step=(span+4)/n
      const fence=sample(key,'rail')<.68
      // Reuse exact end points. Recomputing u + step can produce two
      // different floating-point keys for one shared post.
      const posts=Array.from({length:n+1},(_,j)=>point(j*step-span/2-2,sign*offset))
      const run=[]
      for(let j=0;j<n;j++){
        const l=posts[j],r=posts[j+1]
        const box=segment(l,r,.19)
        if(!fence||blocked(box))continue
        run.push({...box,id,l,r,j})
      }
      // A short piece can frame an opening opposite another run. Alone
      // it should describe most of the boundary or leave the yard open.
      const bays=run.filter(({j},i)=>run[i-1]?.j===j-1||run[i+1]?.j===j+1)
      const divided=bays.some(({j},i)=>i>0&&bays[i-1].j!==j-1)
      if(divided||bays.length>n/2)for(const q of bays){
        occupied.add(q);rails.push(q)
      }
      for(let j=0;j<n;j++){
        const name=key+'/'+j,place=sample(name,'yard')
        if(place>.63)continue
        const [x,z]=point((j+.5)*step-span/2-2,sign*(offset-1.25))
        const tree=place<.092&&offset-side>3.7
        const q={x,z,w:tree?2.7:1.52,d:tree?1.4:.97,a:axis}
        if(blocked(q))continue
        occupied.add(q)
        if(tree)trees.push({...q,id:name,height:3.9+3.8*sample(name,'height')})
        else beds.push({...q,id:name,form:place<.21?'kitchen':place<.37?'bank':'loose'})
      }
    }
  }
  if(planting.boundaries?.length){
    // Road segments hold the packed centre. Keep the soft edges clear too.
    const margins=spatial([...roads,...walks].map(q=>({...q,d:q.d/.85})))
    const trunks=spatial((planting.trees??[]).map(([x,z])=>({x,z,w:2,d:2,a:0})))
    const obstructed=q=>blocked(q)||margins.hit(q,overlaps)||trunks.hit(q,overlaps)
    for(const bed of boundaryBeds(planting.boundaries,obstructed)){
      beds.push(bed)
      occupied.add(bed)
    }
  }
  // Low cover can use the exposed part of the water reservation.
  const groundBlocked=box=>occupied.hit(box,(p,q)=>!q.water&&overlaps(p,q))
  return {access,rails,beds,trees,blocked,groundBlocked}
}
