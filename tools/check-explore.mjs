import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const dir='exports/slovakia/'
const data=name=>JSON.parse(readFileSync(dir+name+'.json'))
const site=data('site')
const main=readFileSync('apps/explore/main.js','utf8')
const html=readFileSync(dir+'index.html','utf8')
const inventory=readdirSync(dir)
for(const file of inventory)assert(!/^(media|archive|model\.js|compare\.html|atlas\.html)$/.test(file),file)
for(const w of site.worlds){
  assert(!main.includes("'"+w.id+"'")&&!main.includes('"'+w.id+'"'))
  assert(!main.includes(String(w.era)))
  assert.equal(html,readFileSync(dir+w.id+'-visit.html','utf8'))
  const record=data(w.id)
  assert.equal(record.revision,site.revision)
  assert.equal(record.camera,w.cover)
  assert.deepEqual(record.settings,site.capture)
  assert.deepEqual(record.stats.buffer,[site.capture.width,site.capture.height])
  assert.equal(record.stats.issue,null)
  assert.deepEqual(record.blocked,[])
  assert.equal(record.clearance.length,w.tours.length)
  assert(record.clearance.every(r=>r.min>2))
  assert.equal(record.sha256,createHash('sha256').update(readFileSync(dir+w.id+'.jpg')).digest('hex'))
}
console.log('Checked',site.worlds.length,'catalogue entries and',site.worlds.reduce((n,w)=>n+w.stops.length,0),'stations at',site.revision)
