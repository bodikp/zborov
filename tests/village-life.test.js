import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {Group,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {hen} from '../assets/life/hens.js'
import {person} from '../assets/life/people.js'
import {seating} from '../assets/life/settings.js'
import {studies,seconds,readStudy} from '../assets/life/studies.js'

test('Life links resolve to the correct scene, camera and moment',()=>{
 for(const [id,{year,views,frames,fps}] of Object.entries(studies)){
  assert.equal(seconds(id)*fps,frames)
  for(const [view,[label,eye,target]] of Object.entries(views)){
   assert.ok(label&&eye.concat(target).every(Number.isFinite))
   assert.ok(new Vector3(...eye).distanceTo(new Vector3(...target))>.14)
   assert.deepEqual(readStudy('#'+[year,id,view,frames-1,'solo'].join('/')),
     {year,id,view,frame:frames-1,solo:true})
  }
 }
 assert.deepEqual(readStudy('#1950'),{year:1950,id:''})
 assert.equal(readStudy('#1950/guest').id,'')
 assert.equal(readStudy('#2026/__proto__').id,'')
 assert.equal(readStudy('#2026/guest/bad/900').frame,483)
 assert.equal(readStudy('#1950/hen/portrait').frame,null)
})

const folder=process.env.LIFE_RIGS||'exports/life/people'
// A source-only checkout has no licensed media. check:life requires every rig.
for(const id of ['host','guest','neighbour','pedestrian','farmer','hen-brown','hen-white']){
 const path=folder+'/'+id+'.glb'
 test('Village life · '+id,{skip:!process.env.LIFE_RIGS&&!existsSync(path)},async t=>{
  const bytes=readFileSync(path)
  globalThis.self=globalThis
  globalThis.createImageBitmap=async()=>({width:1,height:1})
  t.after(()=>{delete globalThis.self;delete globalThis.createImageBitmap})
  const asset=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const bird=id.startsWith('hen-')
  if(id==='farmer')asset.strokes=JSON.parse(readFileSync(folder+'/rake.json'))
  const {root,update}=bird?hen(new Group(),asset):person(new Group(),id,asset)
  const meshes=root.getObjectsByProperty('isSkinnedMesh',true)
  assert.ok(meshes.length>=(bird?1:2)&&meshes.every(o=>o.material.map))
  assert.ok(meshes.some(o=>o.material.normalMap))
  const body=bird?meshes[0]:meshes.find(o=>o.material.name.endsWith('body'))
  if(id==='guest'||id==='host'){
   root.rotation.y=Math.PI/2
   root.position.set(seating.forward-seating.offset,seating[id],0)
  }else if(!bird){
   root.rotation.y=.73
   root.position.set(-.52,0,.12)
  }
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
  const p=new Vector3()
  if(bird){
   sample(0)
   const planted=body.localToWorld(body.getVertexPosition(758,p)).clone()
   const hits=[]
   // Both exports have the same topology. Probe the actual beak tip and toe.
   for(let i=0;i<studies.hen.frames;i++){
    sample(i/studies.hen.fps)
    body.localToWorld(body.getVertexPosition(758,p))
    assert.ok(p.distanceTo(planted)<.0001)
    body.localToWorld(body.getVertexPosition(656,p))
    assert.ok(p.y>=0)
    if(p.distanceTo(new Vector3(0,.0017,.237))<.003)hits.push(i)
   }
   assert.deepEqual(hits,[30,51])
   t.diagnostic('Grain contact on frames '+hits.join(' and '))
  }
  if(id==='farmer'){
   const shaft=root.getObjectByName('Hay rake')
   const boots=['L_Foot','R_Foot'].map(world)
   assert.equal(asset.strokes.length-10,studies.farmer.frames)
   let min=Infinity,max=-Infinity,worst=0
   for(let i=0;i<seconds(id)*120;i++){
    sample(i/120)
    for(const [j,s,y] of [[0,'L',1.165],[1,'R',1.42]]){
     const grip=shaft.worldToLocal(world(s+'_Hand'))
     const target=new Vector3(j?-.074:.074,y,.028).applyAxisAngle(new Vector3(0,1,0),j?-.88:0)
     worst=Math.max(worst,grip.distanceTo(target))
     assert.ok(world(s+'_Foot').distanceTo(boots[j])<.0001)
     // Each fingertip wraps around the shaft in its own plane.
     for(let k=1;k<=4;k++){
      const name=s+'_Finger'+k
      const knuckle=shaft.worldToLocal(world(name))
      const tip=shaft.worldToLocal(world(name+'2'))
      assert.ok(Math.abs(tip.y-knuckle.y)<.002)
      assert.ok(Math.hypot(tip.x,tip.z)>.017)
     }
    }
    let low=Infinity
    for(const tooth of shaft.children.slice(2)){
     const a=tooth.geometry.attributes.position
     for(let k=0;k<a.count;k++)low=Math.min(low,p.fromBufferAttribute(a,k).applyMatrix4(tooth.matrixWorld).y)
    }
    min=Math.min(low,min);max=Math.max(low,max)
   }
   t.diagnostic('Lowest tooth range (m) '+[min,max].join(' to ')+', worst wrist error (m) '+worst)
   assert.ok(worst<.002&&min>=0&&min<.003&&max>.12)
  }
  if(id==='guest'||id==='host'){
   const {radius,offset,top,base}=seating
   let low=Infinity,high=-Infinity,table=Infinity,seatMin=Infinity,seatMax=-Infinity,clear=Infinity
   for(let i=0;i<(id==='guest'?studies.guest.frames:114);i++){
    update(i/30);root.updateMatrixWorld(true)
    const soles=[Infinity,Infinity]
    // Lowest heel and ball vertices on the two crossed pumps.
    if(id==='guest')for(const vertex of [2974,2897,2723,2645]){
     body.localToWorld(body.getVertexPosition(vertex,p))
     assert.ok(p.y>=0&&p.y<.002,'heel or ball at '+p.y+' on frame '+i)
    }
    let seat=Infinity
    for(let j=0;j<body.geometry.attributes.position.count;j++){
     body.localToWorld(body.getVertexPosition(j,p))
     const r=Math.hypot(p.x,p.z)
     if(p.y<.03)clear=Math.min(clear,r-base)
     if(p.y>.60&&r<radius)table=Math.min(table,p.y-top)
     if(Math.abs(p.x+offset)<.206&&Math.abs(p.z)<.225)seat=Math.min(seat,p.y)
     const foot=p.z>0?1:0
     soles[foot]=Math.min(soles[foot],p.y)
    }
    low=Math.min(low,...soles);high=Math.max(high,...soles)
    seatMin=Math.min(seatMin,seat);seatMax=Math.max(seatMax,seat)
   }
   t.diagnostic('Shoe range, base clearance, table clearance, seat range (m) '+[low,high,clear,table,seatMin,seatMax].join(', '))
   assert.ok(low>=0&&high<.008&&table>=0&&clear>0&&seatMin>.427&&seatMax<.487)
  }
 })
}
