import test from 'node:test'
import assert from 'node:assert/strict'
import {surveyIntrusion,surveySurface} from '../packages/world/land.js'

test('a paving edge can hit a survey diagonal even with three clear corners',()=>{
 const crest=(x,z)=>x===z?1:0
 const vertices=[[1,.95,2],[2,.95,1],[2.5,.95,1]]
 for(const [x,y,z] of vertices)assert(y>surveySurface(x,z,crest))
 for(const tri of [vertices,vertices.toReversed()]){
   const lift=surveyIntrusion(...tri,crest)
   assert(Math.abs(lift-.05)<1e-10)
   const raised=tri.map(([x,y,z])=>[x,y+lift+.004,z])
   assert.equal(surveyIntrusion(...raised,crest),0)
 }
})

test('a peak inside a triangle is checked independently of both boundary directions',()=>{
 const peak=(x,z)=>x===-4&&z===4?2:0
 const tri=[[-5,1.95,3],[-3,1.95,3],[-4,1.95,5]]
 assert(Math.abs(surveyIntrusion(...tri,peak)-.05)<1e-10)
 assert.equal(surveyIntrusion(...tri,()=>1),0)
})
