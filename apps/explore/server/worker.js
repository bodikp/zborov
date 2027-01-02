import {summarizeFrames} from '../../../packages/renderer/diagnostics.js'

const limit=512*1024
const reply=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const bounded=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max
const integer=(n,max)=>Number.isInteger(n)&&bounded(n,max)
const size=a=>Array.isArray(a)&&a.length===2&&a.every(n=>integer(n,65536)&&n>0)
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

// Keep only measurement data. Never persist account IDs, user agents or arbitrary URLs.
export function normalize(input,catalogue){
  if(!input||input.schema!==1||input.valid!==true||input.reason!=null)return
  const {runId,world,era,station,mode,profile,revision,device,software,
    buffer,viewport,dpr,estimatedMiB,settings,samples,day}=input
  const town=catalogue.worlds.find(w=>w.id===world&&w.era===era)
  if(typeof runId!=='string'||!uuid.test(runId)||revision!==catalogue.revision||
     !town?.stations.includes(station)||!catalogue.profiles.includes(profile)||
     !['fixed','sweep'].includes(mode)||typeof software!=='boolean'||typeof day!=='boolean'||
     typeof device!=='string'||device.length>48||/[\x00-\x1f\x7f]/.test(device)||
     !size(buffer)||!size(viewport)||!bounded(dpr,32)||!dpr||!integer(estimatedMiB,1e7)||
     settings?.profile!==profile||settings.software!==software||
     !Array.isArray(samples)||!samples.length||samples.length>5000)return
  let elapsed=0
  const frames=[]
  for(const row of samples){
    if(!row)return
    const {at,ms,cpuMs,calls,triangles}=row
    if(!bounded(at,90000)||!bounded(ms,90000)||ms===0||!bounded(cpuMs,90000)||
       !integer(calls,1e8)||!integer(triangles,1e11)||Math.abs(at-(elapsed+ms))>0.1)return
    frames.push({at,ms,cpuMs,calls,triangles})
    elapsed=at
  }
  if(elapsed<10000||elapsed-samples.at(-1).ms>=10000)return
  const options={day}
  for(const k of ['lite','original','post','contact','cascade','detail','woodland','reflections','sky','bounce','still','force','supported']){
    if(typeof settings[k]==='boolean')options[k]=settings[k]
  }
  const s=summarizeFrames(frames)
  return {run_id:runId,world,era,station,revision,device:device.trim(),mode,profile,
    software:Number(software),fps:s.fps,p50_ms:s.p50,p95_ms:s.p95,p99_ms:s.p99,
    frames:s.frames,duration_ms:s.durationMs,buffer:buffer.join('x'),viewport:viewport.join('x'),
    dpr,estimated_mib:estimatedMiB,summary:JSON.stringify(s),settings:JSON.stringify(options),
    samples:JSON.stringify(frames)}
}

// The restricted Site authenticates visitors and service requests at the edge.
// Each browser holds a random capability. Only the digest is retained by D1.
export async function submit(request,db,catalogue){
  if(!['GET','POST'].includes(request.method))return reply(405,{error:'method'})
  const origin=request.headers.get('Origin')
  if((origin&&origin!==new URL(request.url).origin)||request.headers.get('Sec-Fetch-Site')==='cross-site')
    return reply(403,{error:'origin'})
  const key=request.headers.get('X-Benchmark-Key')
  if(!key||!uuid.test(key))return reply(401,{error:'key'})
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))
  const history=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
  if(request.method==='GET'){
    try{
      const {results}=await db.prepare(`SELECT run_id,submitted_at,device,world,station,mode,profile,
        fps,p95_ms,buffer,revision FROM benchmark_runs WHERE history=? ORDER BY seq DESC LIMIT 5`).bind(history).all()
      return reply(200,{results})
    }catch{return reply(503,{error:'storage'})}
  }
  if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return reply(415,{error:'type'})
  const length=request.headers.get('Content-Length')
  if(Number(length)>limit)return reply(413,{error:'size'})
  let input
  try{
    const reader=request.body.getReader()
    const decoder=new TextDecoder()
    let size=0,text=''
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      size+=value.byteLength
      if(size>limit){await reader.cancel();return reply(413,{error:'size'})}
      text+=decoder.decode(value,{stream:true})
    }
    input=JSON.parse(text+decoder.decode())
  }catch{return reply(400,{error:'json'})}
  const row=normalize(input,catalogue)
  if(!row)return reply(422,{error:'invalid'})
  try{
    row.history=history
    const columns=Object.keys(row)
    const [result]=await db.batch([
      db.prepare('INSERT INTO benchmark_runs ('+columns.join(',')+') VALUES ('+
      columns.map(()=>'?').join(',')+') ON CONFLICT(history,run_id) DO NOTHING').bind(...Object.values(row)),
      db.prepare(`DELETE FROM benchmark_runs WHERE history=? AND seq NOT IN
        (SELECT seq FROM benchmark_runs WHERE history=? ORDER BY seq DESC LIMIT 5)`).bind(history,history)
    ])
    if(!result.success)throw Error('write failed')
    return reply(result.meta.changes?201:200,{runId:row.run_id})
  }catch{return reply(503,{error:'storage'})}
}
