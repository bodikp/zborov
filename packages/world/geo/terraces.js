// Identify row construction from opposing surveyed walls. A close gap,
// a shared corner or a partial shed return is not a party gable.
export function partyGables(rows){
 const edges=new Map(),links=new Map(),result=new Map()
 for(const {id,ring,shared,angle,depth} of rows){
   if(ring.length!==4)continue
   for(const i of shared){
     const a=ring[i],b=ring[(i+1)%4]
     const u=b[0]-a[0],v=b[1]-a[1],length=Math.hypot(u,v)
     // Require a full-depth wall within about three degrees of the
     // transverse direction. Keep the entire footprint on one side.
     if(length<1||Math.abs(length-depth)>.12||Math.abs(u*Math.cos(angle)-v*Math.sin(angle))>.05*length)continue
     const side=p=>u*(p[1]-a[1])-v*(p[0]-a[0])
     if(side(ring[(i+2)%4])*side(ring[(i+3)%4])<=0)continue
     const key=[a.join(','),b.join(',')].sort().join('/')
     if(!edges.has(key))edges.set(key,[])
     edges.get(key).push({id,i,inside:ring[(i+2)%4],side})
   }
 }
 for(const pair of edges.values()){
   if(pair.length!==2)continue
   const [a,b]=pair
   if(a.side(a.inside)*a.side(b.inside)>=0)continue
   for(const wall of pair){
     if(!links.has(wall.id))links.set(wall.id,[])
     links.get(wall.id).push(wall)
   }
 }
 // A pair alone may be a lower service wing or two unrelated houses.
 // Require an interior bay bounded by two opposite party gables.
 for(const pair of edges.values()){
   if(pair.length!==2||!pair.every(w=>links.get(w.id)?.includes(w)))continue
   if(!pair.some(w=>{
     const adjacent=links.get(w.id)
     return adjacent.length===2&&Math.abs(adjacent[0].i-adjacent[1].i)===2
   }))continue
   for(const {id,i} of pair){
     if(!result.has(id))result.set(id,[])
     result.get(id).push(i)
   }
 }
 return result
}
