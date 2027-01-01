// Offline renderer fixture. Use the actual village engine, public terrain and
// street maps from the Lab build. No server, panorama requests or live URLs.
import {build} from 'esbuild'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {summarize} from '../assets/scenes/g8-path.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const visitFile=process.argv.find(v=>v.startsWith('--visit='))?.slice(8)
const visit=visitFile&&JSON.parse(readFileSync(visitFile))
if(visit){
  // A village stop number, {tour: exterior castle stop name}, or [eye U,V, target U,V, optional eye and target
  // heights over terrain, optional vertical lens angle in degrees].
  assert([1955,2026].includes(visit.year))
  assert(Object.keys(visit.views).length)
  for(const [name,v] of Object.entries(visit.views)){
    assert(/^[a-z0-9-]+$/.test(name))
    if(typeof v?.tour==='string'&&v.tour.trim()&&Object.keys(v).length===1)continue
    assert(Number.isInteger(v)&&v>=0&&v<=8||Array.isArray(v)&&[4,6,7].includes(v.length)&&v.every(Number.isFinite)&&(v.length<7||v[6]>0&&v[6]<180))
  }
}
const physical=!!visit||process.argv.includes('--physical')
// The Three loading manager only intercepts texture loads. The village
// atlas uses fetch directly and its revisioned URL needs an offline source.
const daylightArg=process.argv.find(v=>v==='--daylight'||v.startsWith('--daylight='))
const atlasPath=daylightArg==='--daylight'?'dist/street/valley-gi.lut':daylightArg?.slice(11)
if(daylightArg)assert(physical&&atlasPath,'Use --physical --daylight[=path/to/valley-gi.lut]')
const shadows=physical||process.argv.includes('--shadows')
const highlights=process.argv.includes('--highlights')
const sampleFile=process.argv.find(x=>x.startsWith('--buildings='))?.slice(12)
const sampleIds=sampleFile&&JSON.parse(readFileSync(sampleFile))
if(sampleFile)assert(Array.isArray(sampleIds)&&sampleIds.length&&sampleIds.every(id=>typeof id==='string'&&/^\d+$/.test(id)))
const approach=process.argv.includes('--approach')
const steps=Number(process.argv.find(x=>x.startsWith('--steps='))?.slice(8)??24)
assert(Number.isInteger(steps)&&steps>=2&&steps<=240)
if(approach)assert(sampleIds?.length,'Choose building IDs with --buildings')
const compareDaylight=process.argv.includes('--compare-daylight')
if(compareDaylight)assert(atlasPath&&sampleFile,'For a daylight pair specify --daylight and --buildings')
const village=sampleFile||process.argv.includes('--village')
const centre=village||process.argv.includes('--centre')
const dir=visit?(process.env.VISIT_OUT||'exports/visit-'+visit.year):sampleFile?sampleFile+(approach?'.approach':'.live'):village?'exports/village-live':centre?'exports/centre-live':shadows?'exports/street-sun':'exports/street-live'
mkdirSync(dir,{recursive:true})
const timed=process.argv.includes('--measure')
assert(!(timed&&(highlights||shadows)),'Use default software effects and all stations for measurement')
if(visit)assert(!sampleFile&&!timed&&!atlasPath&&!centre&&!highlights,'Use the dated visit as its own capture set')
const viewport=visit&&!process.argv.includes('--review')?{width:640,height:400}:approach?{width:768,height:480}:sampleFile&&process.argv.includes('--review')?{width:1152,height:720}:centre?{width:448,height:280}:timed?{width:640,height:400}:{width:960,height:600}
const maps={}
for(const path of readdirSync('dist/street')){
  const type={webp:'webp',jpg:'jpeg',png:'png'}[path.split('.').at(-1)]
  if(type)maps['street/'+path]='data:image/'+type+';base64,'+readFileSync('dist/street/'+path,'base64')
}
const atlas=atlasPath?'data:application/octet-stream;base64,'+readFileSync(atlasPath,'base64'):null
const data=readFileSync('dist/inspection.js','utf8').split('\n',1)[0]
assert(data.startsWith('const assets='))
// Lab-only builds carry null texture slots. For an offline visitor review
// require the corresponding media, without executing any archived scripts.
const textures={}
if(visit){
 const bundle=JSON.parse(data.slice('const assets='.length).replace(/;$/,''))
 for(const [name,url] of Object.entries(bundle)){
   if(!/^[\w-]+\.(webp|png)$/.test(name)||url?.startsWith('data:'))continue
   textures[name]='data:image/'+name.split('.').at(-1)+';base64,'+
     readFileSync('exports/site-zborov/media/'+name,'base64')
 }
}
const fixture=await build({stdin:{resolveDir:process.cwd(),contents:`
 import {DefaultLoadingManager as manager} from 'three'
 import {at} from './packages/world/atlas.js'
 import {visit} from './packages/world/villageStops.js'
 import {H,pavedHeight} from './packages/world/land.js'
 import {centrePose} from './packages/world/propertyNetwork.js'
 import {estates} from './packages/world/valley.js'
 import {init,tours} from './packages/world/engine.js'
 import {walkPose,entrancePose,panorama} from './packages/world/streetRoute.js'
 import {aimStreet} from './packages/world/streetTour.js'
 globalThis.prepare=async (maps,views,shadows,physical,atlas,dated,media)=>{
   Object.assign(assets,media)
   assets['valley-gi.lut']=atlas
   const failures=[]
   // Dated visits can load new bark and leaf maps on a camera jump,
   // outside the modern street material tracker. Discard that first
   // frame even if the images finish decoding before the retry.
   let loading=false
   if(dated){
     manager.onStart=()=>{loading=true}
     manager.onLoad=()=>{loading=false}
   }
   manager.setURLModifier(path=>maps[path]||path)
   manager.onError=url=>failures.push(url.slice(0,30))
   // The fixture drives the engine explicitly, once per sample.
   if(!dated)window.requestAnimationFrame=()=>1
   const E=await init({capture:physical?()=>{}:undefined,aimSpot:document.createElement('i')})
   E.era(dated?.year??2026)
   const daylight=E.street?.daylight??{status:"absent",mode:{value:0}}
   if(atlas){
     await daylight.ready
     if(daylight.status!=='ready'||!daylight.charts)
       throw Error('Village daylight: '+(daylight.error||daylight.status))
   }
   if(physical)E.quality('still',false)
   if(shadows)for(const k of ['cascade','detail','reflections'])E.quality(k,true)
   const gl=E.R.getContext(),pixel=new Uint8Array(4)
   const station=name=>{
     const v=dated.views[name]
     if(v.tour){
       const tour=tours.findIndex(([label,,,,room])=>!room&&label===v.tour)
       if(tour<0)throw Error('Unknown exterior tour stop '+v.tour)
       return {tour}
     }
     if(Number.isInteger(v)){
       const [eye,target,fov]=visit(v,1.6,dated.year)
       return {eye,target,fov}
     }
     const [a,b,c,d,h=1.67,t=2.2,fov=53]=v
     const point=(u,v,h)=>{const [x,z]=at(u,v);return [x,H(x,z)+h,z]}
     return {eye:point(a,b,h),target:point(c,d,t),fov}
   }
   const pose=([s,side])=>dated?station(s):side==='centre'?centrePose(estates[2026],s):s==='entry'?entrancePose():side?walkPose(s,side):panorama(views.find(v=>v.id===s))
   globalThis.capture=async ({edition,view,still,live})=>{
     E.settings.chartView=live?0:1
     if(!dated)E.street.options.edition=edition
     const p=pose(view)
     if(view[2]!=null){
       // Travel the mapped foot approach from the street end toward the
       // steps at constant arc length. Do not extrapolate through a door.
       const entry=estates[2026].network.access.find(a=>a.id===view[0]&&!a.drive&&a.line)
       if(!entry)throw Error('No foot approach for '+view[0])
       const path=entry.line.map(q=>at(...q))
       const lengths=path.slice(1).map(([x,z],i)=>Math.hypot(x-path[i][0],z-path[i][1]))
       const length=lengths.reduce((a,b)=>a+b,0)
       if(!(length>1))throw Error('Short approach '+view[0])
       let remaining=length-(length-1)*view[2]/${steps-1}
       for(const [i,d] of lengths.entries()){
         if(remaining>d+1e-6){remaining-=d;continue}
         const [x,z]=path[i].map((v,k)=>v+(path[i+1][k]-v)*remaining/d)
         p.eye=[x,pavedHeight(x,z)+1.62,z]
         const [u,v]=at(...entry.door)
         p.target=[u,entry.sill+1.35,v]
         break
       }
     }
     if(p.tour!=null)E.look(p.tour,true)
     else aimStreet(E,p)
     const start=performance.now()
     E.draw()
     // Force completion for timing. Do not include JPEG encoding or IPC.
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     const ms=performance.now()-start
     const {calls,triangles}=E.R.info.render
     const {stats:s,data}=E.street??{stats:{}}
     if(!dated&&view[1]!=='centre'&&(!s.active||s.edition!==edition)||!calls||gl.isContextLost()||failures.length)throw Error('Incomplete draw '+failures)
     // A context can fail during readback even after reporting draw calls.
     // Reject empty review frames before they enter a comparison sheet.
     if(still){
       const thumb=document.createElement('canvas')
       thumb.width=thumb.height=16
       const ctx=thumb.getContext('2d')
       ctx.drawImage(E.R.domElement,0,0,16,16)
       if(!ctx.getImageData(0,0,16,16).data.some((v,i)=>i%4!==3&&v>0))
         throw Error('Black street capture '+view)
     }
     const bytes=(s.allocated??0)+(s.reserved??0)+(s.textures??0)+(s.detail?.detailBytes||0)
     return {edition,view,ms,calls,triangles,bytes,windowProbe:E.settings.windowProbe,
       daylight:daylight.status,charts:daylight.charts,chartMode:daylight.mode.value,ready:!loading&&(!s.active||data.materials.ready),pending:s.pending,
       jpeg:still?E.R.domElement.toDataURL('image/jpeg',.95).split(',')[1]:undefined}
   }
   return [gl.drawingBufferWidth,gl.drawingBufferHeight,E.settings.software]
 }`},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({offline:true,viewport})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,600));errors.push(m.text())}})
 await page.setContent('<style>*{margin:0}#viewport{height:100vh}</style><div id="viewport"></div>')
 await page.addScriptTag({content:data+'\n'+fixture.outputFiles[0].text})
 const views=visit?[]:JSON.parse(readFileSync('dist/street/views.json'))
 const profile=await page.evaluate(args=>prepare(...args),[maps,views,shadows,physical,atlas,visit,textures])
 console.log('Framebuffer width, height, simplified surfaces',profile)
 if(physical)assert.equal(profile[2],false)
 const capture=(edition,view,still=false,live=false)=>page.evaluate(args=>capture(args),{edition,view,still,live})
 const editions=visit?[String(visit.year)]:centre?['g36']:['g13','g36']
 for(const edition of editions){
   const warmup=visit?[Object.keys(visit.views)[0]]:physical&&sampleIds?[sampleIds[0],'centre']:highlights?['entry']:[27]
   const cold=await capture(edition,warmup)
   console.log('Cold',cold)
   assert.equal(cold.daylight,atlas?'ready':'absent')
   if(visit)continue
   for(let i=0;i<12;i++){
     const row=await capture(edition,warmup)
     if(row.ready&&!row.pending)break
     assert(i<11,'Street did not settle')
   }
 }
 const rows=[]
 const {centreLots,villageLots}=await import('../packages/world/propertyNetwork.js')
 // Sample the middle and both ends of each named street in address order.
 const streets=Map.groupBy(villageLots,q=>q.street)
 const picks=[...streets.values()].flatMap(rows=>[...new Set(
   (highlights?[.5]:[0,.5,1]).map(t=>rows[Math.floor(t*(rows.length-1))]))])
 if(sampleIds)assert(sampleIds.every(id=>villageLots.some(l=>l.id===id)),'Unknown building in review list')
 const samples=visit?Object.keys(visit.views).map(name=>[name]):approach?sampleIds.flatMap(id=>Array.from({length:steps},(_,i)=>[id,'centre',i])):sampleIds?sampleIds.map(id=>[id,'centre']):centre?(village?picks:centreLots).map(({id})=>[id,'centre']):
   highlights?[['entry'],[236,-1],[180,-1],[449,-1],[517,1],[617,1],[654,1]]:timed?Array.from({length:12},(_,i)=>[7+61*i,-1]).flatMap(([s])=>[[s,-1],[s,1]]):
   [['entry'],[27],[180,-1],[236,-1],[449,-1],[517,1],[617,1],[654,1],[626,1],[171,-1],[440,-1]]
 for(const [i,view] of samples.entries())for(const edition of i%2?[...editions].reverse():editions){
   if(!visit&&!timed&&!centre)await capture(edition,view)
   let shot=await capture(edition,view,!timed)
   // A jump into the street study can start a second set of texture
   // requests after the initial camera has settled. Never save a partial
   // frame. Keep the timing path strict so slow samples stay observable.
   for(let retry=0;!timed&&(!shot.ready||shot.pending)&&retry<12;retry++)
     shot=await capture(edition,view,true)
   const {jpeg,...row}=shot
   assert(row.ready&& (timed||!row.pending),'Unsettled street '+view)
   if(jpeg)writeFileSync(dir+'/'+edition+'-'+view.join('_')+'.jpg',Buffer.from(jpeg,'base64'))
   if(compareDaylight){
     assert.equal(row.chartMode,1)
     // Keep the same pose, sun and reflection probe. Change only the
     // diffuse transfer and ambient specular occlusion on the receivers.
     const {jpeg:control,...live}=await capture(edition,view,true,true)
     assert.equal(live.chartMode,0)
     assert(live.ready)
     writeFileSync(dir+'/'+edition+'-'+view.join('_')+'-live.jpg',Buffer.from(control,'base64'))
     row.control=live
   }
   rows.push(row)
   console.log(edition,view,Math.round(row.ms),row.calls,row.triangles)
 }
 assert.equal(errors.length,0)
 for(const edition of editions){
   const records=rows.filter(r=>r.edition===edition)
   const median=k=>{const v=records.map(r=>r[k]).sort((a,b)=>a-b);return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2}
   console.log(edition,{...summarize(records.map(r=>r.ms)),median:median('ms'),calls:median('calls'),
    triangles:median('triangles'),peak:Math.max(...records.map(r=>r.bytes))})
 }
 writeFileSync(dir+'/'+(timed?'measure':'stills')+'.json',JSON.stringify({profile,rows},null,2))
}finally{await browser.close()}
