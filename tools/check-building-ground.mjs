// Run against a fresh geo/project.mjs --village export. Coverage refers
// to the valley grid at the centre, before local grading or corrections.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {at,x0,z0,z1,surveyEnd} from '../packages/world/atlas.js'
import {fb} from '../packages/world/land.js'
import boxes from '../places/sk/localities/zborov/geo/boxes.json' with {type:'json'}
import buildings from '../places/sk/localities/zborov/geo/buildings.json' with {type:'json'}

const read=name=>JSON.parse(readFileSync(join(process.argv[2],name+'.json')))
const {poses}=read('emitted'),parties=read('parties')
function centre(id){
 const [ring]=buildings[id]
 const xy=boxes[id]??[0,1].map(i=>ring.reduce((sum,p)=>sum+p[i],0)/ring.length)
 return at(...xy)
}
function coverage(id){
 const [x,z]=centre(id)
 const f=Math.min(x-x0,surveyEnd-x,z-z0,z1-z)
 return f<=0?'outside':f<120?'blend':'inside'
}
for(const [name,ids] of [
 ['outlines',Object.keys(buildings)],['approaches',read('centre').map(q=>q.id)],['terrace bays',Object.keys(parties)]
]){
 const groups=Object.groupBy(ids,coverage)
 console.log(name,ids.length,Object.fromEntries(Object.entries(groups).map(([key,values])=>[key,values.length])))
}

// Isolate the synthetic component of the coarse fallback. The resulting
// heights hold entry fits fixed. They are neither a refit nor survey data.
const walls=new Map()
for(const [id,indices] of Object.entries(parties)){
 const [ring]=buildings[id]
 for(const i of indices){
   const key=[ring[i].join(','),ring[(i+1)%ring.length].join(',')].sort().join('/')
   if(!walls.has(key))walls.set(key,[])
   walls.get(key).push(id)
 }
}
function peak(id){
 const value=Math.max(...poses[id].faces.filter(([m])=>['metal','ceramic','slate','tile'].includes(m)).map(f=>f[2]))
 if(!Number.isFinite(value))throw Error('No roof for '+id)
 return value
}
function residual(id){
 const [u,v]=centre(id)
 return peak(id)-5*(fb(.074*u,.074*v)-.5)
}
const pairs=[...walls.values()].filter(ids=>ids.length===2&&ids.every(id=>coverage(id)==='outside'))
for(const fn of [peak,residual]){
 const gaps=pairs.map(([a,b])=>Math.abs(fn(a)-fn(b))).sort((a,b)=>a-b)
 if(!gaps.length)continue
 const n=gaps.length
 console.log(fn.name,{pairs:n,median:(gaps[(n-1)>>1]+gaps[n>>1])/2,max:gaps.at(-1),overHalfMetre:gaps.filter(h=>h>.5).length})
}
