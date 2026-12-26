import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {Group,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {hen} from '../assets/life/actors.js'
import {person} from '../assets/life/people.js'

const folder='exports/life/people/'
test('pecking hen changes pose',()=>{
 const {root,update}=hen(new Group(),.6,0xaa6622)
 const neck=root.children[0]
 update(0)
 const initial=neck.rotation.x
 update(.5)
 assert.notEqual(neck.rotation.x,initial)
})
// Only the release cache contains the licensed meshes. Browser tests exercise
// image decoding. Here we load the real skin, joint transforms and clips.
for(const id of ['host','guest','neighbour','pedestrian','farmer']){
 test('Village life · '+id,{skip:!existsSync(folder+id+'.glb')},async t=>{
  const bytes=readFileSync(folder+id+'.glb')
  globalThis.self=globalThis
  globalThis.createImageBitmap=async()=>({width:1,height:1})
  t.after(()=>{delete globalThis.self;delete globalThis.createImageBitmap})
  const asset=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const meshes=asset.scene.getObjectsByProperty('isSkinnedMesh',true)
  assert.ok(meshes.length>=2 && meshes.every(o=>o.material.map))
  assert.ok(meshes.some(o=>o.material.normalMap))
  if(id==='farmer')asset.strokes=JSON.parse(readFileSync(folder+'rake.json'))
  const {root,update}=person(new Group(),id,asset)
  root.rotation.y=.73
  root.position.set(-.52,0,.12)
  const world=n=>root.getObjectByName('Bip01_'+n).getWorldPosition(new Vector3())
  function sample(time){
   update(time);root.updateMatrixWorld(true)
   const transforms=[]
   root.traverse(o=>transforms.push(...o.matrixWorld.elements))
   assert.ok(transforms.every(Number.isFinite))
   return transforms
  }
  const first=sample(.34)
  assert.notDeepEqual(first,sample(1.44))
  const again=sample(.34)
  assert.ok(again.every((x,i)=>Math.abs(x-first[i])<.00001))
  if(id==='farmer'){
   const shaft=root.getObjectByName('Hay rake')
   for(let i=0;i<150;i++){
    sample(i/30)
    for(const [s,y] of [['L',1.145],['R',1.42]]){
     const grip=world(s+'_Hand').lerp(world(s+'_Finger2'),.69)
     assert.ok(shaft.worldToLocal(grip).distanceTo(new Vector3(0,y,0))<.002)
    }
   }
  }
 })
}
