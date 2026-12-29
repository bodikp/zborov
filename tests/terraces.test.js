import {test} from 'node:test'
import assert from 'node:assert/strict'
import {partyGables} from '../packages/world/geo/terraces.js'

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
