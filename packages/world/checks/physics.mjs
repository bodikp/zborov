// A second implementation independently sweeps the route against the wall and obstacle triangle soups.
import R from '@dimforge/rapier3d-compat'
import {level} from './ground.mjs'
import {path} from '../passage.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await R.init()
const w=new R.World({x:0,y:0,z:0}), names=new Map()
for(const item of [...level.structure,...level.objects]){
 const g=item.geometry
 const idx=g.index?new Uint32Array(g.index.array):Uint32Array.from({length:g.attributes.position.count},(_,i)=>i)
 const collider=w.createCollider(R.ColliderDesc.trimesh(g.attributes.position.array,idx))
 names.set(collider.handle,item.name)
}
w.step()
const shape=new R.Capsule(.61,.28),orient={x:0,y:0,z:0,w:1}
const branches=JSON.parse(fs.readFileSync('checks/branches.json'))
const result={sweeps:0,hits:[]}
for(const [key,points] of Object.entries({main:path,...branches})){
 for(let j=1;j<points.length;j++){
  const [x,z,y]=points[j-1],[a,b,h]=points[j]
  const hit=w.castShape({x,y:y+.89,z},orient,{x:a-x,y:h-y,z:b-z},shape,0,1,true)
  result.sweeps++
  if(hit)result.hits.push({key,j,wall:names.get(hit.collider.handle),fraction:hit.time_of_impact})
 }
}
console.log(result)
fs.writeFileSync('checks/physics.json',JSON.stringify(result,null,2))
w.free()
assert.equal(result.hits.length,0)
