import {mkdir,writeFile} from 'node:fs/promises'
import {Vector3} from 'three'
import {views} from './g8-street.mjs'
import {materials} from './g8-materials.mjs'
const dir=process.argv[2]||'dist/street'
await mkdir(dir,{recursive:true})
const ids=Array.from({length:35},(_,i)=>i+1).filter(id=>id!==24)
const route=views((...p)=>new Vector3(...p),ids).map(({id,eye:[x,z],pitch,heading,horizontal,house,url})=>
 ({id,x,z,pitch,heading,horizontal,house,url}))
if(!route.every(c=>[c.x,c.z,c.pitch,c.heading,c.horizontal].every(Number.isFinite)))throw Error('Missing 2026 camera')
await writeFile(dir+'/views.json',JSON.stringify(route))
await materials(dir)

// Linear masks, lossless channels. Don't import the WebP colour transform
// into a packed material. One fetch supplies asphalt, lawn and gravel.
import {createCanvas} from '@napi-rs/canvas'
import {makeTile} from '../assets/materials/tile.js'
const n=512,canvas=createCanvas(n,n),ctx=canvas.getContext('2d'),texture=ctx.createImageData(n,n)
for(const [c,k] of ['road','lawn','grit'].entries()){
 const {rgb}=makeTile(k,{n,seed:127,wear:.73})
 for(let i=0;i<n*n;i++){texture.data[i*4+c]=rgb[i*4+1];texture.data[i*4+3]=255}
}
ctx.putImageData(texture,0,0)
await writeFile(dir+'/grain.png',canvas.toBuffer('image/png'))

import {treeMaps} from './tree-maps.mjs'
await treeMaps(dir)
import {build} from 'esbuild'
await build({entryPoints:['packages/renderer/meshlets.js'],bundle:true,minify:true,format:'esm',
 target:'es2022',outfile:dir+'/webgpu.js',legalComments:'none'})
