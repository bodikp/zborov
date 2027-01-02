import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {duration,sample} from '../apps/explore/path.js'
import {approachPath} from '../packages/renderer/navigation.js'

const read=path=>JSON.parse(readFileSync('apps/explore/'+path))
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
for(const world of read('site.json').worlds){
  test(world.name+' has continuous seekable overview and landmark paths',()=>{
    const routes=read('tours/'+world.tourFile)
    assert.deepEqual(routes.map(t=>t.id),['town','landmark'])
    for(const t of routes){
      assert(duration(t)>=100&&duration(t)<=150)
      let previous
      for(let n=0;n<=duration(t)*30;n++){
        const {shot:{eye,target,fov},i,fade}=sample(t,n/30)
        assert(t.keys[i].en&&t.keys[i].sk)
        assert.equal(fov,t.fov)
        const length=distance(target,eye)
        assert(length>.5)
        const direction=eye.map((x,i)=>(target[i]-x)/length)
        if(previous&&fade<.95){
          assert(distance(eye,previous.eye)<2.5)
          assert(distance(direction,previous.direction)<.014)
        }
        previous={eye,direction}
      }
      for(const k of t.keys){
        const {shot}=sample(t,k.time)
        assert(distance(shot.eye,k.eye)<1e-6)
        assert(distance(shot.target,k.target)<1e-6)
      }
      assert.deepEqual(sample(t,999).shot.eye,t.keys.at(-1).eye)
      assert.deepEqual(sample(t,-1),sample(t,0))
    }
  })
}

test('walk around a short wall, stop on the reachable side of a closed one',()=>{
  const body={eye:[0,1.62,0],support:(x,z)=>x===1&&Math.abs(z)<1?null:0}
  const path=approachPath(body,[3,0,0])
  assert.deepEqual(path.at(-1),[3,0])
  assert(path.some(([x,z])=>x===1&&Math.abs(z)>=1))
  body.support=x=>x>=1?null:0
  assert.deepEqual(approachPath(body,[3,0,0]).at(-1),[.5,0])
})
