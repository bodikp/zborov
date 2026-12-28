// Prepare only static surfaces. Invisible reservations in a quad stream have
// no indices and must neither receive light nor cast a second shadow.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,openSync,closeSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createCanvas} from '@napi-rs/canvas'
const stage=process.argv[2],base=pathToFileURL(stage+'/packages/world/')
const {scene,hill}=await import(new URL('setup.mjs',base))
const {settlement}=await import(new URL('valley.js',base))
const {receiverLayout}=await import(new URL('studio/light.js',base))
globalThis.window={}
globalThis.document={createElement(){return createCanvas(4,4)}}
const town=settlement(scene,{}, {clear(){},paint(){}})
town.select(2026)
const {receivers}=town.street
const layout=receiverLayout(receivers)
const hash=createHash('sha256')
const raw=openSync(stage+'/daylight.bin','w')
function stream(arr){
 const bytes=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)
 hash.update(bytes);writeFileSync(raw,bytes)
}
const meshes=receivers.map(mesh=>{
 const {attributes:{position,color},index}=mesh.geometry
 const count=position.count/4
 const active=new Uint8Array(count)
 for(const i of index.array)active[i>>2]=1
 stream(position.array);stream(active);stream(color.array)
 return {name:mesh.name,count,normalized:color.normalized}
})
const {attributes:{position},index}=hill.geometry
stream(position.array);stream(Uint32Array.from(index.array))
closeSync(raw)
const info={layout,meshes,ground:[position.count,index.count]}
hash.update(JSON.stringify(info))
writeFileSync(stage+'/daylight.json',JSON.stringify(info))
console.log('Static receivers',receivers.length,meshes.reduce((n,m)=>n+m.count,0),'quads, layout',layout)
writeFileSync(stage+'/daylight.key',hash.digest('hex'))
