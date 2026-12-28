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

// Derive the distant crown from the same Lab specimen. Draw the branch
// triangles and the actual terminal leaf positions in orthographic projection.
import {orchardMaps} from './orchard-maps.mjs'
import {specimen} from '../assets/vegetation/catalog.js'
import {packTree} from '../assets/vegetation/transfer.js'
import {Color} from 'three'
await orchardMaps(dir)
for(const kind of ['apple','pear','birch','cherry','lime']){
 const {packet:p}=packTree(specimen(kind,'small'),true)
 const c=createCanvas(384,384),g=c.getContext('2d'),scale=355/p.bounds[4]
 g.translate(192,373);g.scale(scale,-scale)
 for(const part of p.parts){
   if(!['bark','wood'].includes(part.material))continue
   g.fillStyle=part.material==='bark'?'#675642':'#544332'
   const a=part.attributes.position.array
   for(let j=0;j<part.index.length;j+=3){
     g.beginPath()
     for(let k=0;k<3;k++){const i=part.index[j+k]*3;g.lineTo(a[i],a[i+1])}
     g.closePath();g.fill()
   }
 }
 const order=Array.from({length:p.colors.length/3},(_,i)=>i).sort((a,b)=>p.matrices[16*a+14]-p.matrices[16*b+14])
 for(const i of order){
   const m=p.matrices,t=i*16
   g.fillStyle=new Color().fromArray(p.colors,3*i).multiply(new Color(specimen(kind,'small').color)).multiplyScalar(.84+.42*m[t+14]+.27*m[t+13]).getStyle()
   g.beginPath();g.ellipse(m[t+12]+.43*m[t+4],m[t+13]+.43*m[t+5],.048,.022,Math.atan2(m[t+5],m[t+4]),0,2*Math.PI);g.fill()
 }
 await writeFile(dir+'/'+kind+'-crown.webp',c.toBuffer('image/webp',91))
}
import {build} from 'esbuild'
await build({entryPoints:['packages/renderer/meshlets.js'],bundle:true,minify:true,format:'esm',
 target:'es2022',outfile:dir+'/webgpu.js',legalComments:'none'})
