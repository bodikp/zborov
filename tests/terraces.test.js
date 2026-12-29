import {test} from 'node:test'
import assert from 'node:assert/strict'
import {partyGables} from '../packages/world/geo/terraces.js'

import stacks from '../places/sk/localities/zborov/geo/terraces25.json' with {type:'json'}
import boxes from '../places/sk/localities/zborov/geo/boxes.json' with {type:'json'}
import buildings from '../places/sk/localities/zborov/geo/buildings.json' with {type:'json'}

const bay=(x,shared)=>({id:String(x),ring:[[x,0],[x,6],[x+5,6],[x+5,0]],shared,depth:6,angle:0})
test('a terrace needs matching end walls and a full interior bay',()=>{
 const a=bay(0,[2]),b=bay(5,[0,2]),c=bay(10,[0])
 assert.equal(partyGables([a,b]).size,0)
 const wanted=new Map([['0',[2]],['5',[0,2]],['10',[0]]])
 for(const order of [[a,b,c],[c,b,a],[b,c,a]]){
   const actual=partyGables(order)
   for(const indices of actual.values())indices.sort()
   assert.deepEqual(actual,wanted)
 }
 for(const other of [{...c,shared:[]},{...c,angle:Math.PI/2},{...c,depth:8},bay(10.01,[0]),
                       {...b,id:'duplicate',shared:[2]}])
   assert.equal(partyGables([a,b,other]).size,0)
 assert.equal(partyGables([a,b,c,{...c,id:'duplicate'}]).size,0)
})

function inside(ring,x,z){
 const sides=ring.map(([u,v],i)=>{
   const [a,b]=ring[(i+1)%ring.length]
   return Math.sign((x-u)*(b-v)-(z-v)*(a-u))
 })
 return sides[0]!==0&&sides.every(side=>side===sides[0])
}

test('each inferred stack fits the supporting bay with its entire flashing',()=>{
 const marked=[]
 for(const [id,points] of Object.entries(stacks)){
   const [ring]=buildings[id],a=boxes[id][4],c=Math.cos(a),s=Math.sin(a)
   for(const [x,z] of points){
     for(const u of [-.42,.42])for(const v of [-.49,.49]){
       assert(inside(ring,x+c*u+s*v,z-s*u+c*v),id+' has unsupported flashing')
     }
     for(const [u,v] of marked)assert(Math.hypot(u-x,v-z)>1,id+' duplicate stack')
     marked.push([x,z])
   }
 }
 assert.equal(marked.length,69)
})
