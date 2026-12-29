import {pavingLayout} from '../assets/materials/paving-layout.js'
import {strip} from '../assets/scenes/exterior.js'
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

test('a sloping and clipped path keeps one metric course at any bearing',()=>{
 const layout=pavingLayout([3,1,5],[6,1.5,9])
 const start=layout([3,1,5]),end=layout([6,1.5,9])
 assert.deepEqual(start,[0,0])
 assert(Math.abs(end[0]-5)<1e-10&&Math.abs(end[1])<1e-10)
 const cut=layout([8.5,1.8,4])
 assert.deepEqual(cut,layout([8.5,1.2,4]))
 assert(Math.abs(cut[0]-2.5)<1e-10&&Math.abs(cut[1]-5)<1e-10)
 assert.throws(()=>pavingLayout([1,2,3],[1,5,3]),RangeError)
})

test('Lab paving on successive grades shares joints at the gate',()=>{
 const faces=[]
 strip({quad:(...args)=>faces.push(args.at(-1))},'paving',0xffffff,
   [[0,0,0,1],[.5,.2,2,1],[.5,.1,4,1.5]])
 const [a,b]=faces
 assert.deepEqual(a[1],b[0])
 assert.deepEqual(a[2],b[3])
 assert.deepEqual(b[1],[.25,-4])
 assert.deepEqual(b[2],[1.75,-4])
})
