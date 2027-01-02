import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {duration,sample} from '../apps/explore/path.js'

const read=path=>JSON.parse(readFileSync('apps/explore/'+path))
for(const world of read('site.json').worlds){
  test(world.name+' has a timed overview and landmark path with seekable cuts',()=>{
    const routes=read('tours/'+world.tourFile)
    assert.deepEqual(routes.map(t=>t.id),['town','landmark'])
    for(const t of routes){
      assert(duration(t)>=60&&duration(t)<=90)
      let start=0
      for(const [i,s] of t.shots.entries()){
        assert.equal(sample(t,start).i,i)
        assert.deepEqual(sample(t,start).shot.eye,s.fromEye)
        assert(s.sk&&s.en)
        for(let n=0;n<s.seconds*30;n++){
          const {eye,target,fov}=sample(t,start+n/30).shot
          assert(fov>0&&fov<120)
          assert(Math.hypot(...eye.map((x,j)=>x-target[j]))>1)
        }
        start+=s.seconds
      }
      assert.deepEqual(sample(t,999).shot.eye,t.shots.at(-1).toEye)
      assert.deepEqual(sample(t,-1),sample(t,0))
    }
  })
}
