import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {submit} from '../apps/explore/server/worker.js'
import {historyRequest} from '../apps/explore/history.js'

const catalogue={revision:'abc',worlds:[{id:'kosice',era:2026,stations:['stop']}],profiles:['light']}
function run(){
  return {runId:crypto.randomUUID(),schema:1,revision:'abc',world:'kosice',era:2026,station:'stop',
    valid:true,mode:'fixed',profile:'light',settings:{profile:'light',software:false},device:'Tablet',
    day:true,software:false,viewport:[840,640],buffer:[840,640],dpr:1,estimatedMiB:10,
    browser:'private',link:'private',summary:{fps:1234},
    samples:Array.from({length:500},(_,i)=>({at:(i+1)*20,ms:20,calls:10,triangles:30,cpuMs:5}))}
}
function database(){
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync('apps/explore/server/drizzle/0000_benchmark_runs.sql','utf8'))
  return {db,prepare:sql=>({bind:(...args)=>({
    all:()=>({results:db.prepare(sql).all(...args)}),
    run:()=>({success:true,meta:db.prepare(sql).run(...args)})
  })}),batch:statements=>statements.map(s=>s.run())}
}
const req=(key,body,origin='https://example.org')=>new Request('https://example.org/api/benchmarks',{
  method:body?'POST':'GET',headers:{origin,'X-Benchmark-Key':key,'Content-Type':'application/json'},
  body:JSON.stringify(body)})
test('server keeps five per browser, deduplicates retries and derives performance from raw samples',async()=>{
  const db=database(),a=crypto.randomUUID(),b=crypto.randomUUID()
  const post=(key,r)=>submit(req(key,r),db,catalogue)
  const get=async key=>(await (await post(key)).json()).results
  const runs=Array.from({length:6},run)
  for(const r of runs)assert.equal((await post(a,r)).status,201)
  assert.equal((await post(a,runs[5])).status,200)
  assert.equal((await post(b,runs[0])).status,201)
  assert.deepEqual((await get(a)).map(r=>r.run_id),runs.slice(1).reverse().map(r=>r.runId))
  assert.equal((await get(b)).length,1)
  const rows=db.db.prepare('SELECT * FROM benchmark_runs').all()
  assert.equal(rows.length,6)
  assert.equal(rows[0].fps,50)
  assert(!JSON.stringify(rows).includes('private'))
  assert(!JSON.stringify(rows).includes(a))
})
test('invalid and interrupted tests cannot evict history',async()=>{
  const db=database(),key=crypto.randomUUID()
  for(const input of [{valid:false},{revision:'old'},{station:'unknown'},{samples:[]},{samples:run().samples.slice(1)}]){
    assert.equal((await submit(req(key,{...run(),...input}),db,catalogue)).status,422)
  }
  assert.equal((await submit(req(key,run(),'https://elsewhere.test'),db,catalogue)).status,403)
  assert.equal((await submit(req(''),db,catalogue)).status,401)
  assert.equal((await submit(req(key,run()),null,catalogue)).status,503)
})
test('browser sends only measurements and reads back saved summary',async t=>{
  const db=database()
  const saved=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem(){}}})
  t.after(()=>saved?Object.defineProperty(globalThis,'localStorage',saved):delete globalThis.localStorage)
  t.mock.method(globalThis,'fetch',(path,init)=>{
    if(init.body)assert(!init.body.includes('private'))
    return submit(new Request('https://example.org'+path,init),db,catalogue)
  })
  const report=run()
  await historyRequest(report)
  assert.equal((await historyRequest())[0].run_id,report.runId)
})
