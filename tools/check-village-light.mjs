// Offline visitor check. Invoked inside the temporary archive build.
import {execFileSync} from 'node:child_process'
import {build} from 'esbuild'
import {appendFileSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const stage=resolve(process.argv[2]),site=join(stage,'output')
const planting=process.argv.includes('--planting')
const quick=process.argv.includes('--quick')
const selected=process.argv.find(arg=>arg.startsWith('--pose='))?.split('=')[1]
const output=join('exports/village-light',planting?'planting':quick?'smoke':selected?'single':'')
mkdirSync(output,{recursive:true})
const manifest=readFileSync(join(site,'model.js'),'utf8').split('\n',1)[0]
assert(manifest.startsWith('const assets='))
const compiled=await build({stdin:{resolveDir:join(stage,'packages/world'),
 contents:readFileSync('tools/village-cameras.js','utf8')},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:quick?{width:480,height:300}:{width:1024,height:640}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,600))}})
 await page.route('**/*',route=>{
   const {origin,pathname}=new URL(route.request().url())
   if(origin!=='http://visitor.test')return route.abort()
   if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<style>*{margin:0}#viewport{height:100vh}</style><div id="viewport"></div>'})
   if(!/^\/(media|street)\/[\w.-]+$/.test(pathname))return route.abort()
   return route.fulfill({path:join(site,pathname)})
 })
 await page.goto('http://visitor.test/')
 await page.addScriptTag({content:manifest+'\n'+compiled.outputFiles[0].text})
 const report=await page.evaluate(()=>prepare())
 console.log(report)
 assert.equal(report.status,'ready',report.error)
 assert(report.charts>0&&report.chartedMeshes>0)
 assert(report.regionalCharts>0,'Missing regional daylight')
 const transfer=join(stage,'transfer')
 mkdirSync(transfer,{recursive:true})
 await page.exposeFunction('storeMesh',(name,b64)=>{
   if(!/^(scene[.]bin|[0-9]+[.]png)$/.test(name))throw Error('Unknown mesh stream')
   const store=name==='scene.bin'?appendFileSync:writeFileSync
   store(join(transfer,name),Buffer.from(b64,'base64'))
 })
 const poses=[]
 const views=selected?[Number(selected)]:quick?[1]:[0,1,2,3,4,5]
 for(const i of views){
   assert(Number.isInteger(i)&&i>=0&&i<6)
   const pose=await page.evaluate(i=>position(i),i)
   console.log(i,pose.eye,pose.field,pose.adaptive)
   if(i===0)assert(pose.adaptive?.panels>0,'No light on adaptive surfaces')
   if(planting)console.log('Vegetation',pose.vegetation)
   for(const [mode,key] of planting?[[1,'visitor']]:[[0,'live'],[2,'coverage'],[1,'visitor']]){
     const {png,...metrics}=await page.evaluate(([mode,full])=>picture(mode,full),[mode,!quick&&!planting&&mode===1])
     assert(!metrics.issue&&metrics.triangles>0,metrics.issue)
     assert.equal(metrics.exposure,pose.exposure)
     writeFileSync(join(output,i+'-'+key+'.png'),Buffer.from(png,'base64'))
     pose[key]=metrics
   }
   if(!planting)console.log('Matched pixels',pose.coverage.changed,pose.visitor.changed)
   const record=()=>writeFileSync(join(output,i+'-view.json'),JSON.stringify(pose,null,2))
   record()
   if(process.argv.includes('--cycles')){
     writeFileSync(join(transfer,'scene.bin'),'')
     const job=await page.evaluate(()=>physical())
     const dest=resolve(output,i+'-cycles.png')
     const description={...job,size:[page.viewportSize().width,page.viewportSize().height]}
     writeFileSync(join(transfer,'scene.json'),JSON.stringify(description))
     console.log('Physical material transfer',job.groups.length,job.skipped)
     execFileSync(process.env.BLENDER||'blender',['-b','--factory-startup','--python-exit-code','1',
       '-P','tools/render-transfer.py','--',transfer,dest],{stdio:'inherit'})
     pose.cycles=JSON.parse(readFileSync(join(transfer,'checks.json')))
   }
   record()
   poses.push(pose)
   if(!selected)writeFileSync(join(output,quick?'smoke.json':'report.json'),JSON.stringify({report,poses},null,2))
 }
 if(planting)assert(poses.some(p=>p.vegetation.midTrees>0),'No intermediate trees')
 else assert(poses.some(p=>p.coverage.changed>0&&p.visitor.changed>0),'No visible response to the atlas')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
