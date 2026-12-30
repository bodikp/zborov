// Run from the repo root. Reuse the visitor engine and Cycles transfer, with
// local files only. All generated data go outside the tracked experiment.
import {build} from 'esbuild'
import {appendFileSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {join} from 'node:path'
import assert from 'node:assert/strict'
// Also allow a Playwright installation outside the project's dependencies.
const {chromium}=createRequire(import.meta.url)('playwright')
const {OUT='exports/duklianska',MEDIA='exports/site-zborov/media',ATLAS='dist/street/valley-gi.lut',
  WIDTH='768',TRIAL='A',LIGHT='sun',POSES='28,entry,26,29',TRANSFER='',WALK='',BENCH=''}=process.env
const width=Number(WIDTH),height=width*(BENCH?9/16:5/8)
assert(Number.isInteger(height))
assert(!(WALK&&BENCH))
const runs=process.env.RUNS?.split(';')??[[TRIAL,LIGHT,POSES,TRANSFER].join(':')]
for(const run of runs){
  const [id,light]=run.split(':')
  assert(['A','A1','B','C','D','P','W','G','H','H0','S','L'].includes(id),'Unknown trial '+id)
  assert(['sun','diffuse','refined'].includes(light),'Unknown light '+light)
  if(['G','H','H0','S'].includes(id))assert(process.env.MAPS,'Set MAPS to the tile directory')
}
const data=readFileSync('dist/production.js','utf8').split('\n')[0]
assert(data.startsWith('const assets='))
const manifest=JSON.parse(data.slice(13).replace(/;$/,''))
for(const k in manifest)if(/\.(webp|png)$/.test(k))manifest[k]='media/'+k
manifest['valley-gi.lut']='media/valley-gi.lut'
const views=JSON.parse(readFileSync('dist/street/views.json'))
const code=await build({entryPoints:[new URL('street.js',import.meta.url).pathname],bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
 ...(process.env.MESA?{env:{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',EGL_PLATFORM:'surfaceless'},
 args:['--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-webgl']}:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})})
try{
 const page=await browser.newPage({viewport:{width,height}}),errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='info')console.log(m.text());if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,300))}})
 await page.route('**/*',r=>{
   const {origin,pathname:p}=new URL(r.request().url())
   if(origin!=='http://visitor.test')return r.abort()
   if(p==='/')return r.fulfill({contentType:'text/html',body:'<style>*{margin:0}#viewport{height:100vh}</style><div id="viewport"></div>'})
   if(/^\/tile\/((base|normal|height|roughness)\.png|(brick_pavement_04|nor_gl|rough|disp)\.jpg)$/.test(p))return r.fulfill({path:join(process.env.MAPS,p.slice(6))})
   if(!/^\/(media|street)\/[\w.-]+$/.test(p))return r.abort()
   return r.fulfill({path:p==='/media/valley-gi.lut'?ATLAS:p.startsWith('/media/')?join(MEDIA,p.slice(7)):join('dist',p)})
 })
 await page.goto('http://visitor.test/')
 await page.addScriptTag({content:'const assets='+JSON.stringify(manifest)+';\n'+code.outputFiles[0].text})
 const init=await page.evaluate(args=>prepare(...args),[views,runs[0].split(':')[0],
   runs.some(r=>/^(G|H|H0):/.test(r)),runs.some(r=>r.startsWith('S:'))])
 console.log(init)
 assert.deepEqual(init.size,[width,height])
 let folder
 await page.exposeFunction('saveChunk',(name,bytes)=>{
   assert(/^(scene\.bin|\d+\.png)$/.test(name))
   const write=name==='scene.bin'?appendFileSync:writeFileSync
   write(join(folder,name),Buffer.from(bytes,'base64'))
 })
 for(const run of runs){
   const [trial,light,poses,transfer]=run.split(':')
   await page.evaluate(args=>select(...args),[trial,light])
   console.log(trial,light)
   const dir=join(OUT,trial+'-'+light)
   mkdirSync(dir,{recursive:true})
   const file=join(dir,BENCH?'timings.jsonl':WALK?'walk.jsonl':'shots.jsonl')
   if(BENCH||WALK)writeFileSync(file,'')
   async function shot(id,mode,index){
     const {image,...row}=await page.evaluate(args=>capture(...args),[id,mode])
     assert(!errors.length,errors[0])
     appendFileSync(file,JSON.stringify({id,mode,index,...row})+'\n')
     if(image)writeFileSync(join(dir,(index??id)+'.jpg'),Buffer.from(image,'base64'))
     console.log(id,index??'',Math.round(row.ms)+'ms',row.triangles,row.charted)
   }
   if(WALK||BENCH){
     const n=Number(WALK||BENCH)
     await shot('w225','cold')
     await shot('w225','settle')
     for(let i=0;i<=(BENCH?6:2)*n;i++){
       const s=237-12*Math.abs(1-(i/n)%2)
       await shot('w'+s,BENCH?'measure':'walk',String(i).padStart(4,'0'))
     }
   }else for(const id of poses.split(',')){
     // The first gate position can be a cold start. Let it settle once,
     // then sample the moving visitor through the turn and return.
     await shot(id,id.startsWith('g')&&id!==poses.split(',')[0]?'walk':'still')
     if(transfer&&transfer.split(',').includes(id)){
       folder=join(process.env.PACKET||OUT,trial+'-'+light,id)
       mkdirSync(folder,{recursive:true})
       writeFileSync(join(folder,'scene.bin'),'')
       const scene=await page.evaluate(()=>transfer())
       console.log('Transfer',scene.groups.length,scene.skipped,scene.lights)
       writeFileSync(join(folder,'scene.json'),JSON.stringify({...scene,size:[width,height],offCameraMargin:14}))
     }
   }
 }
}finally{await browser.close()}
