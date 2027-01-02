import {build} from 'esbuild'
import {cpSync,readFileSync,mkdirSync} from 'node:fs'
const site=JSON.parse(readFileSync('exports/slovakia/site.json'))
const catalogue={revision:site.revision,profiles:site.profiles,
  worlds:site.worlds.map(({id,era,stops})=>({id,era,stations:stops.map(s=>s.id)}))}
const out='exports/explore-worker'
mkdirSync(out,{recursive:true})
await build({entryPoints:['apps/explore/server/entry.js'],outfile:out+'/server/index.js',
  bundle:true,format:'esm',loader:{'.html':'text'},plugins:[{name:'benchmark-stations',setup(b){
    b.onResolve({filter:/^\.\/catalogue\.json$/},()=>({path:'catalogue',namespace:'data'}))
    b.onLoad({filter:/.*/,namespace:'data'},()=>({contents:JSON.stringify(catalogue),loader:'json'}))
  }}]})
cpSync('apps/explore/server/drizzle',out+'/drizzle',{recursive:true})
cpSync('exports/slovakia',out+'/client',{recursive:true})
