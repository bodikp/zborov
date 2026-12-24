import * as T from 'three'
import {cameraRig} from '../camera.js'
import {level} from './ground.mjs'
import {branches,planTrip,guide} from '../journey.js'
import {path,rooms} from '../passage.js'
import {roomViews} from '../fortress.js'
import {gate} from '../geography.js'
import {floorY} from '../land.js'
import {player} from '../walker.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
let body=player(level),result={arrivals:0,runs:[],failed:[]}
function walk(from,dest){
 const course=planTrip(level,body,dest)
 if(!course){result.failed.push([from,dest,'join',body.pos.toArray()]);return false}
 const run=guide(course,body)
 for(let j=0;j<25000;j++){
  const state=run.advance([.530,.026,.113,.858][j%4])
  if(state==='moving')continue
  if(state==='arrived'){
   const [x,z,y]=(dest==='gate'?path[0]:branches[dest].at(-1))
   assert.ok(Math.hypot(body.pos.x-x,body.pos.z-z)<.01&&Math.abs(body.pos.y-y)<.4)
   result.arrivals++
   return true
  }
  result.failed.push([from,dest,run.index,body.pos.toArray(),course[run.index]]);return false
 }
 throw Error('guide stalled')
}
const [x,z]=gate(0,15.8)
assert.ok(body.place(x,floorY(x,z),z,0))
let last='gate'
for(let k of ['guard','cellar','kitchen','bakery','passage','vinegar','watch','treasury','chamber','hall','gate']){
 if(!walk(last,k))break
 result.runs.push(k);last=k
}
const cam=new T.PerspectiveCamera(84,.58,.048,17000)
const controller=cameraRig(level,cam,body)
for(const [_,[x,y,z],aim,,k]of roomViews){
 cam.position.set(x,y,z);cam.lookAt(...aim);controller.reset()
 assert.ok(controller.land(1)&&controller.land(22))
 walk(k,'gate')
}
console.log(JSON.stringify(result))
fs.writeFileSync('checks/trips.json',JSON.stringify(result,null,2))
assert.equal(result.failed.length,0)
assert.equal(result.arrivals,21)
