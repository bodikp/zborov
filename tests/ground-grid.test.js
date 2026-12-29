import assert from 'node:assert/strict'
import {test} from 'node:test'
import {at,dmrGrid,dmrHeight,dx,nx,nz,x0,z0} from '../packages/world/atlas.js'
import {elevation} from '../packages/world/terrain.mjs'
import buildings from '../places/sk/localities/zborov/geo/buildings.json' with {type:'json'}

function samples(name){
 const bytes=elevation(name)
 return new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
}
const data=samples('dmr')
test('the extended survey encloses the entire register and clips at its last sample',()=>{
 const {x,z,width,height,step}=dmrGrid
 assert.equal(data.length,width*height)
 const end=x+(width-1)*step,bottom=z+(height-1)*step
 assert.equal(dmrHeight(data,end,bottom),data.at(-1)*.01)
 assert.equal(dmrHeight(data,x-.01,z),undefined)
 assert.equal(dmrHeight(data,end,bottom+.01),undefined)
 for(const [id,[ring]] of Object.entries(buildings)){
   for(const p of ring)assert(Number.isFinite(dmrHeight(data,...at(...p))),id)
 }
})
test('both triangles share the NW to SE diagonal',()=>{
 const {x,z,width}=dmrGrid
 const d=new Int16Array(data.length)
 d[1]=400
 d[width]=800
 d[width+1]=1200
 assert.equal(dmrHeight(d,x+2,z+2),6)
 assert.equal(dmrHeight(d,x+3,z+1),5)
 assert.equal(dmrHeight(d,x+1,z+3),7)
})
test('the two terrain surveys share the horizontal and vertical registration',()=>{
 const earlier=samples('valley'),errors=[]
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const alt=dmrHeight(data,x0+i*dx,z0+j*dx)
   errors.push(Math.abs(alt-earlier[j*nx+i]*.01))
 }
 errors.sort((a,b)=>a-b)
 assert(errors[errors.length>>1]<.1)
 assert(errors[Math.floor(errors.length*.95)]<.65)
})
