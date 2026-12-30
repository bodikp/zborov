// Check matched views and summarise the software benchmark. Draw durations
// exclude transport. Intervals include the round trip back to the browser.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const [source,bench=source,follow]=process.argv.slice(2)
const read=(dir,id,file)=>readFileSync(join(dir,id,file+'.jsonl'),'utf8').trim().split('\n').map(JSON.parse)
const shot=(id,light)=>read(source,id+'-'+light,'shots').find(r=>r.id==='w231')
function same(a,b){
  for(const k of ['id','view','exposure','sky','direction','sun','fill','charts','charted','houses','field','window','grass']){
    assert.deepEqual(a[k],b[k],k)
  }
}
for(const light of ['sun','diffuse']){
  const a=shot('A',light)
  for(const id of ['A','B','C','D']){
    const r=shot(id,light)
    same(a,r)
    assert(r.ready&&!r.pending&&r.trees===a.trees&&r.charts>0&&r.charted>0)
    console.log(id,light,r.triangles,'triangles',r.leaf,'leaf triangles',r.calls,'calls')
  }
}
const walk=id=>read(source,id+'-sun','walk').filter(r=>r.mode==='walk')
const control=walk('A')
for(const id of ['A','A1','B']){
  const frames=walk(id)
  assert.equal(frames.length,65)
  frames.forEach((frame,i)=>{
    same(control[i],frame)
    assert.deepEqual(frame.view,frames[64-i].view)
  })
  console.log(id,'walk, frames with pending work',frames.filter(f=>f.pending).length)
}
const stats=values=>{
  const ordered=values.slice().sort((a,b)=>a-b)
  return [.5,.95,1].map(q=>Math.round(ordered[Math.ceil(q*ordered.length)-1]))
}
for(const id of ['A','B']){
  const [first,settled,...frames]=read(bench,id+'-sun','timings')
  assert(first.mode==='cold'&&settled.mode==='settle'&&settled.ready&&!settled.pending)
  assert.equal(frames.length,25)
  const intervals=frames.map((r,i)=>{
    assert(r.mode==='measure'&&r.id==='w'+(237-12*Math.abs(1-(i/4)%2)))
    return r.sinceInit-(frames[i-1]??settled).sinceInit
  })
  console.log(id,'first/settled ms',Math.round(first.sinceInit),Math.round(settled.sinceInit),
    'draw p50/p95/max ms',stats(frames.map(r=>r.ms)),'interval p50/p95/max ms',stats(intervals),
    'pass medians', [1,9,17].map(i=>stats(intervals.slice(i,i+8))[0]),
    'peak bytes',Math.max(...frames.map(r=>r.bytes)))
}

// The nearer, continuous paint edge in this specific 768 × 480 view.
// Local deviations pick up teeth without penalising a changing road slope.
if(follow){
  for(const [base,trial] of [[follow,'A-sun'],[source,'B-refined'],[follow,'L-sun']]){
    const img=await loadImage(join(base,trial,'w231.jpg'))
    assert(img.width===768&&img.height===480)
    const ctx=createCanvas(768,480).getContext('2d')
    ctx.drawImage(img,0,0)
    const rgba=ctx.getImageData(0,0,768,480).data
    function brightness(x,y){
      const i=4*(y*768+x)
      return (rgba[i]+rgba[i+1]+rgba[i+2])/3
    }
    const edge=[]
    for(let x=320;x<720;x++){
      const c=Math.round(527-.18*x)
      let y=c+8
      while(y>=c-8&&brightness(x,y)<=162)y--
      assert(y>=c-8&&brightness(x,y+1)<=162,'Paint edge outside search region')
      const b=brightness(x,y)
      edge.push(y+(b-162)/(b-brightness(x,y+1)))
    }
    const squared=edge.slice(8,-8).map((y,i)=>{
      const mean=edge.slice(i,i+17).reduce((a,b)=>a+b)/17
      return (y-mean)**2
    })
    console.log(trial,'paint edge RMS px',Math.sqrt(squared.reduce((a,b)=>a+b)/squared.length).toFixed(3))
  }
}
