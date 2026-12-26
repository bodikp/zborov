import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {inhabitant,hen} from '../assets/life/actors.js'

for(const action of ['rake','sit','walk','hen'])test('Lab motion · '+action,()=>{
 const parent=new Group()
 const {root,update}=action==='hen'?hen(parent,.6,0xaa6622):inhabitant(parent,action,{woman:action==='sit'})
 const sample=t=>{
  update(t);parent.updateMatrixWorld(true)
  const transforms=[]
  root.traverse(o=>transforms.push(...o.matrixWorld.elements))
  assert.ok(transforms.every(Number.isFinite))
  return transforms
 }
 const first=sample(0)
 assert.notDeepEqual(first,sample(.5))
 assert.deepEqual(first,sample(0))
 if(action==='rake'){
  const shaft=root.children[1]
  for(let i=0;i<32;i++){
   sample(i/5)
   const hands=root.getObjectsByProperty('name','grip')
   assert.equal(hands.length,2)
   for(const h of hands){
    const grip=shaft.worldToLocal(h.getWorldPosition(new Vector3()))
    assert.ok(Math.hypot(grip.x,grip.z)<1e-6)
   }
  }
 }
})
