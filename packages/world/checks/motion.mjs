// CPU regression for signed terrain, identical render grid and stable shadow maps.
// Run in src. Actual GPU feature support must be inspected in the browser.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {hill} from '../setup.mjs'
import {H} from '../land.js'
import {pixelRatio,profiles,supportedSamples,shadowCenter} from '../display.js'
import {resolve} from '../resolve.js'
import {lighting} from '../radiance.js'
import {elevation} from '../terrain.mjs'
const raw=elevation('relief')
const positions=hill.geometry.attributes.position
let oldMax=-Infinity,newMax=-Infinity,affected=0,min=Infinity
for(let j=0;j<561;j++)for(let i=0;i<561;i++){
 const off=2*(j*561+i)
 const signed=raw.readInt16LE(off)
 const x=(i-280)*25,z=(j-280)*25
 const y=H(x,z)
 if(signed<0){
   affected++
   assert(Math.abs(y-(signed*.25-235))<2.6)
   oldMax=Math.max(oldMax,y+(raw.readUInt16LE(off)-signed)*.25)
 }
}
assert.equal(affected,1070)
for(let i=0;i<positions.count;i++){
 let h=positions.getY(i)
 assert(Number.isFinite(h)&&h>-250&&h<450)
 newMax=Math.max(newMax,h);min=Math.min(min,h)
}
console.log('negative DEM samples',affected,'former peak at affected samples',oldMax,'new mesh min/max',min,newMax)
const camera=new T.PerspectiveCamera(84,393/676,.072,17000)
const scene=new T.Scene()
const gl={RENDERBUFFER:1,DEPTH_COMPONENT24:2,RGBA16F:3,FRAMEBUFFER:4,FRAMEBUFFER_COMPLETE:5,
 getInternalformatParameter:(t,k)=>k===2?[2,4]:[4],getExtension:()=>true,checkFramebufferStatus:()=>5}
assert.equal(supportedSamples(gl),4)
assert.equal(supportedSamples({...gl,getInternalformatParameter:()=>[]}),0)
let output=null,passes=0
const R={domElement:{width:0,height:0},shadowMap:{needsUpdate:true},getContext:()=>gl,setRenderTarget:t=>output=t,render:(s,c)=>{
 if(s===scene){
  assert(output&&output.samples===4)
  assert.equal(output.width,R.domElement.width);assert.equal(output.height,R.domElement.height)
  passes++
 }
}}
const opts={post:true,contact:true,still:true,cascade:true,samples:0,sky:true,reflections:false}
const pipeline=resolve(R,scene,camera,true,false,opts)
const projection=camera.projectionMatrix.clone()
for(const profile of profiles){
 const dpr=pixelRatio(393,676,3,profile)
 assert(dpr>=1)
 R.domElement.width=Math.floor(dpr*393)
 R.domElement.height=Math.floor(dpr*676)
 for(const slow of [true,false]){
  opts.lowRate=slow
  for(let i=0;i<120;i++){
    camera.rotation.y=i*.002
    opts.moving=true
    assert(!pipeline.draw(false))
    assert(output===null&&projection.equals(camera.projectionMatrix))
    opts.moving=false
    let next=pipeline.draw(false)
    while(next)next=pipeline.draw(true)
    assert.equal(pipeline.samples,6)
    assert(projection.equals(camera.projectionMatrix))
  }
 }
 console.log(profile,R.domElement.width,R.domElement.height)
}
globalThis.window={DecompressionStream:true}
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}})})}
const sun=new T.DirectionalLight(0xffffff,1)
sun.position.set(142,97,72)
const lights=lighting(R,scene,{sky:{image:{}}},sun,{},true,opts)
const near=scene.children.find(o=>o.isDirectionalLight)
camera.position.set(32.73,-20.22,107.24)
lights.render(camera,'',3.46,false)
const initial=near.target.position.clone()
for(let i=0;i<720;i++){
 R.shadowMap.needsUpdate=false;near.shadow.needsUpdate=false
 camera.rotation.set(.2*Math.sin(i*.01),Math.PI*i/360,0)
 lights.render(camera,'',3.46,false)
 assert(near.target.position.equals(initial)&&!R.shadowMap.needsUpdate&&!near.shadow.needsUpdate)
}
for(const light of [[142,97,72],[-127,104,-60],[-114,147,88]]){
 const dir=new T.Vector3(...light).normalize()
 const x=new T.Vector3(0,1,0).cross(dir).normalize(),y=dir.clone().cross(x)
 const step=23.36/1024
 for(let i=0;i<240;i++){
  const pos=new T.Vector3(i*.09,2,87-i*.15)
  const target=shadowCenter(pos,dir,23.36,1024)
  for(const axis of [x,y]){
    const px=target.dot(axis)/step
    assert(Math.abs(px-Math.round(px))<1e-7)
  }
 }
}
console.log(passes,'simulated scene submissions, 720 pan angles and 720 shadow grid positions passed')

