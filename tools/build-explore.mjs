import {copyChurchPanels} from './lab-files.mjs';
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs'
import {execSync} from 'node:child_process'
import {elevation} from '../packages/world/terrain.mjs'
import {streetGrain} from './street-grain.mjs'
import {treeMaps} from './tree-maps.mjs'
import assert from 'node:assert/strict'
const out='exports/slovakia/',src='apps/explore/'
const read=f=>JSON.parse(readFileSync(f))
const site=read(src+'site.json')
site.locale=read(src+'locale.json')
site.revision=execSync('git rev-parse HEAD').toString().trim()
const unique=a=>assert.equal(new Set(a).size,a.length)
const bilingual=x=>assert(x.sk?.trim()&&x.en?.trim(),JSON.stringify(x))
const vector=(a,n)=>assert(a?.length===n&&a.every(Number.isFinite))
Object.values(site.locale).forEach(bilingual)
bilingual(site.brand)
unique(site.worlds.map(w=>w.id))
for(const key of [...site.profiles,...site.features])bilingual(site.locale[key])
for(const [,key] of readFileSync(src+'main.js','utf8').matchAll(/\bt\('([a-z]+)'\)/g))bilingual(site.locale[key])
assert(['sk','en'].includes(site.defaultLanguage))
assert(site.profiles.includes(site.capture.profile))
copyChurchPanels(out)
mkdirSync(out+'assets/scenes',{recursive:true})
copyFileSync('assets/scenes/kloofendal-sky.webp',out+'assets/scenes/kloofendal-sky.webp')
if(!existsSync(out+'street/apple-large-crown.webp'))await treeMaps(out+'street')
await streetGrain(out+'street')
const entries=[src+'main.js']
for(const w of site.worlds){
  assert(/^[a-z0-9-]+$/.test(w.id)&&Number.isInteger(w.era))
  assert(/^[a-z0-9-]+$/.test(w.locality??w.id))
  const root='places/sk/localities/'+(w.locality??w.id)+'/worlds/'+w.era+'/'
  const source=read(root+'world.json')
  assert.equal(Number(source.era),w.era)
  assert(w.bindings.factory||((w.bindings.compose||w.bindings.study)&&(w.bindings.walker||w.bindings.ground)))
  for(const key of w.disabled??[])assert(site.features.includes(key))
  for(const file of [w.properties,w.stations,w.route].filter(Boolean))assert(/^[a-z0-9-]+\.json$/.test(file))
  bilingual(w.description)
  w.stops=w.stations?read(src+w.stations):source.routes[0].stops
  w.stops.push(...(w.views??[]))
  if(w.route){
    w.path=read(src+w.route)
    for(const p of w.path)vector(p,2)
  }
  const ids=w.stops.map(s=>s.id)
  unique(ids);unique(w.landmarks)
  for(const id of [w.start,w.cover,...w.landmarks,...Object.values(w.aliases??{})])assert(ids.includes(id),id)
  for(const s of w.stops){
    bilingual(s);vector(s.at,2)
    if(s.shot){vector(s.shot.eye,3);vector(s.shot.target,3);assert(s.shot.fov>0&&s.shot.fov<150)}
    else vector(s.look,3)
  }
  assert(/^[a-z0-9-]+\.json$/.test(w.tourFile))
  w.tours=read(src+'tours/'+w.tourFile)
  unique(w.tours.map(t=>t.id))
  for(const tour of w.tours){
    bilingual(tour)
    assert(tour.keys.length>1&&tour.version>0&&/^[a-z0-9-]+$/.test(tour.id))
    assert(tour.keys[0].time===0&&tour.fov>20&&tour.fov<105)
    let previous
    for(const k of tour.keys){
      if(!previous||k.sk||k.en)bilingual(k)
      vector(k.eye,3);vector(k.target,3)
      assert(Number.isFinite(k.time)&&(!previous||k.time>previous.time))
      assert(Math.hypot(...k.eye.map((x,j)=>x-k.target[j]))>.5)
      assert(!previous||Boolean(k.inside)===Boolean(previous.inside)||k.fade)
      previous=k
    }
  }
  w.stats={area:null,buildings:w.properties?Object.keys(read(root+w.properties)).length:null,landmarks:w.landmarks.length,interiors:null,streets:null,tours:w.tours.length}
  for(const file of w.grids??[]){
    assert(/^[a-z]+\.bin$/.test(file))
    writeFileSync(out+file,elevation(file.split('.')[0]))
  }
  const imports=Object.entries(w.bindings).map(([key,value])=>{
    assert(/^(packages\/world|assets\/scenes)\/[\w-]+#\w+$/.test(value)&&/^\w+$/.test(key))
    const [path,name]=value.split('#')
    return 'export {'+name+' as '+key+'} from "../../'+path+'.js"'
  })
  delete w.bindings
  const file='exports/providers/'+w.id+'.js'
  mkdirSync('exports/providers',{recursive:true})
  writeFileSync(file,imports.join('\n'))
  entries.push(file)
}
const manifest={name:'manifest',setup(builder){
  builder.onResolve({filter:/^\.\/manifest\.json$/},()=>({path:'site.json',namespace:'catalogue'}))
  builder.onLoad({filter:/.*/,namespace:'catalogue'},()=>({contents:JSON.stringify(site),loader:'json'}))
}}
const result=await build({plugins:[manifest],entryPoints:entries,outdir:out,entryNames:'[name]',chunkNames:'modules/[hash]',bundle:true,format:'esm',splitting:true,minify:true,metafile:true})
for(const path of Object.keys(result.metafile.inputs))assert(!/^apps\/(visitor|asset-lab)\//.test(path),path)
for(const file of ['index.html','style.css'])copyFileSync(src+file,out+file)
for(const w of site.worlds)copyFileSync(src+'index.html',out+w.id+'-visit.html')
writeFileSync(out+'site.json',JSON.stringify(site))
writeFileSync(out+'revision.json',JSON.stringify({revision:site.revision,archive:false,worlds:site.worlds.map(w=>w.id)}))
const font='node_modules/@fontsource-variable/dm-sans/'
copyFileSync(font+'LICENSE',out+'font-license.txt')
for(const [set,name] of [['latin','dm'],['latin-ext','ext']])copyFileSync(font+'files/dm-sans-'+set+'-wght-normal.woff2',out+name+'.woff2')
