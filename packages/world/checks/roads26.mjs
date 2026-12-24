// Exercise the production visitor in both directions on every rendered path,
// including the two walkway axes on the sides of the same Hlavná deck.
import {scene,hill} from '../setup.mjs'
import {castle} from '../fortress.js'
import {settlement,estates} from '../valley.js'
import {player,support} from '../walker.js'
import {buildWorld} from '../collision.js'
import {at,grid} from '../atlas.js'
import {bridges} from '../ford.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
castle({});scene.updateMatrixWorld(true)
const town=settlement(scene,{},{paint(){},clear(){}});town.select(2026)
const world=buildWorld(hill);world.setup(2026)
const routes=estates[2026].layout.r
assert.equal(routes.length,244)
const failed=[],records=[]
function test(id,path,reverse){
 const body=player(world)
 const coords=path.map(p=>at(...p))
 if(reverse)coords.reverse()
 let count=0,length=0,climb=0,miss=0
 function fail(what,x,z){
  const problem=[id,reverse,what,grid(x,z),world.contact(x,support(x,z,0,2026),z,.3)?.name,count]
  console.log('blocked',JSON.stringify(problem))
  failed.push(problem)
 }
 let [x,z]=coords[0]
 if(!body.place(x,support(x,z,0,2026),z,0))return fail('start',x,z)
 for(let i=1;i<coords.length;i++){
  const [u,v]=coords[i-1],[a,b]=coords[i],l=Math.hypot(u-a,v-b),n=Math.ceil(l/.121)
  length+=l
  for(let j=1;j<=n;j++){
   let X=u+(a-u)*j/n,Z=v+(b-v)*j/n,H=body.pos.y
   body.move(X-body.pos.x,Z-body.pos.z)
   const d=Math.hypot(body.pos.x-X,body.pos.z-Z)
   if(d>.018)return fail('movement',X,Z)
   miss=Math.max(miss,d);climb=Math.max(climb,Math.abs(H-body.pos.y));count++
  }
 }
 records.push({id,reverse,length,count,climb,miss})
}
for(const b of bridges.filter(o=>o.year===2026)){
 for(let offset of [0,(b.w*.5-.59),-(b.w*.5-.59)]){
  const p=[-1,1].map(s=>grid(b.x+b.cos*s*(b.len/2+.85)+b.sin*offset,b.z-b.sin*s*(b.len/2+.85)+b.cos*offset))
  for(const rev of [false,true])test('bridge-'+b.id+'-'+offset.toFixed(2),p,rev)
 }
}
console.log('deck lines',records.length,failed.length)
for(const [i,[w,q]] of routes.entries()){
 for(const rev of [false,true])test(i,q,rev)
 if(i%20===19)console.log('routes through',i,records.length,failed.length)
}
console.log({passed:records.length,blocked:failed.length,checks:records.reduce((a,r)=>a+r.count,0)})
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({records,failed}))
assert.equal(failed.length,0)
