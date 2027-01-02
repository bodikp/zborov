import test from 'node:test'
import assert from 'node:assert/strict'
import {summarizeFrames,estimate,frameStats} from '../packages/renderer/diagnostics.js'

test('benchmark uses elapsed sample time and strict frame thresholds',()=>{
 const rows=[10,20,50,120].map((ms,i)=>({ms,at:[10,30,80,200][i],triangles:i,calls:4-i}))
 const s=summarizeFrames(rows)
 assert.equal(s.fps,20)
 assert.equal(s.worstAtMs,200)
 assert.deepEqual(s.overMs,[2,1,1])
 assert.deepEqual([s.p50,s.p95,s.peakTriangles,s.peakCalls],[20,120,3,4])
 assert.equal(summarizeFrames([]),null)
 assert.equal(frameStats({domElement:{},info:{}},{frames:rows.map(r=>r.ms)}).fps,20)
})
test('estimates shared material maps only once',()=>{
 const map={isTexture:true,image:{width:512,height:512}}
 const mesh={geometry:{attributes:{}},material:[{map},{map}]}
 assert.equal(estimate({traverse:f=>{f(mesh);f(mesh)}}),1)
})
