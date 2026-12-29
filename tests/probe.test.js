import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {streetProbe} from '../packages/renderer/probe.js'

function fixture(){
 const scene=new T.Scene(),sky=new T.Mesh(new T.SphereGeometry(10800))
 const glass=new T.MeshPhysicalMaterial({envMapIntensity:.6}),window=new T.Mesh(undefined,glass)
 const hidden=window.clone(),eye=new T.Vector3(2,3,5)
 glass.userData.windowPane=true
 hidden.visible=false
 scene.add(sky,window,hidden)
 let draws=0
 const renderer={
   coordinateSystem:T.WebGLCoordinateSystem,xr:{enabled:true},shadowMap:{needsUpdate:true},
   getRenderTarget(){return this.target},getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,
   setRenderTarget(target){this.target=target},
   render(world,camera){
     assert.equal(world,scene)
     assert.equal(window.visible,false)
     assert.equal(hidden.visible,false)
     assert.ok(sky.scale.x*10800<camera.far)
     this.shadowMap.needsUpdate=false
     draws++
   }
 }
 const probe=streetProbe(renderer,scene,sky)
 const panes=[window,hidden]
 probe.register(panes)
 function restored(){
   assert.equal(renderer.xr.enabled,true)
   assert.equal(renderer.shadowMap.needsUpdate,true)
   assert.equal(renderer.target,undefined)
   assert.equal(window.visible,true)
   assert.equal(hidden.visible,false)
   assert.equal(sky.scale.x,1)
 }
 return {probe,glass,eye,panes,renderer,restored,count:()=>draws}
}

test('one cube shared by panes refreshes for travel and light, reverts for distant views',()=>{
 const {probe,glass,eye,panes,count,restored}=fixture()
 probe.register(panes)
 const shader={uniforms:{},fragmentShader:'#include <envmap_physical_pars_fragment>'}
 glass.onBeforeCompile(shader)
 assert.match(shader.fragmentShader,/captureCentre/)
 assert.equal(shader.uniforms.captureStrength.value,0)
 probe.update(eye,true,'sun')
 restored()
 assert.ok(glass.envMap.isCubeTexture)
 assert.equal(shader.uniforms.captureStrength.value,1)
 eye.x+=2
 probe.update(eye,true,'sun')
 assert.equal(count(),6)
 eye.x+=12
 probe.update(eye,true,'sun')
 probe.update(eye,true,'evening')
 assert.equal(count(),18)
 probe.update(eye,false,'evening')
 assert.equal(shader.uniforms.captureStrength.value,0)
 assert.equal(glass.envMap,null)
 assert.equal(glass.envMapIntensity,.6)
 probe.update(eye,true,'evening')
 assert.equal(count(),24)
 probe.dispose()
 assert.equal(glass.envMap,null)
})

test('a failed cube face restores the world and does not cache a partial capture',()=>{
 const {renderer,probe,eye,count,restored}=fixture()
 const draw=renderer.render
 renderer.render=()=>{throw Error('interrupted')}
 assert.throws(()=>probe.update(eye,true,1),/interrupted/)
 restored()
 renderer.render=draw
 probe.update(eye,true,1)
 assert.equal(count(),6)
 probe.dispose()
})
