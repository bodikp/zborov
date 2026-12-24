// Run the actual walker across each surveyed entrance in both directions.
// Probe the centre and both shoulders. The same test catches inverted gates.
import assert from 'node:assert/strict'
import {parish,sophia,edgePoint} from '../precincts.js'
import {at,grid} from '../atlas.js'
import {scene,hill} from '../setup.mjs'
import {castle} from '../fortress.js'
import {settlement,estates} from '../valley.js'
import {buildWorld} from '../collision.js'
import {player,support} from '../walker.js'
import {roomPoint} from '../insideVillage.js'
castle({});scene.updateMatrixWorld(true)
const t=settlement(scene,{},{clear(){},paint(){}}),world=buildWorld(hill),body=player(world)
t.select(2026);world.setup(2026)
const e=estates[2026]
for(let id of ['50952069','1574826700','50952380','51103427','51103428']){
 const b=e.accepted.find(o=>o.id===id)
 assert(b,id)
 const a=e.layout.b.find(q=>q[0]===id)
 assert.deepEqual([b.x,b.z,b.w,b.d,b.a],a.slice(1,6),'An automatic collision reduction changed '+id)
}
for(const [site,i,end]of [[parish,2,1.8],[sophia,1,10]]){
 let count=0
 assert.deepEqual(site.approach[1],site.centre)
 for(const offset of [0,-.39,.39])for(const reverse of [false,true]){
   const line=[...site.approach,roomPoint(i,0,end)].map(([x,z],index)=>at(x,z+(index<3?offset:0)))
   if(reverse)line.reverse()
   const [x,z]=line[0]
   assert(body.place(x,support(x,z,0,2026),z,0))
   for(let j=1;j<line.length;j++){
     const [a,b]=line[j-1],[u,v]=line[j],n=Math.ceil(Math.hypot(u-a,v-b)/.071)
     for(let k=1;k<=n;k++){
       let X=a+(u-a)*k/n,Z=b+(v-b)*k/n
       body.move(X-body.pos.x,Z-body.pos.z);count++
       assert(Math.hypot(body.pos.x-X,body.pos.z-Z)<.02,'Blocked at '+grid(X,Z))
     }
   }
 }
 console.log('Church',i,'six traversals',count,'steps')
}
