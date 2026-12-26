import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {Group,Matrix4,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {hen} from '../assets/life/hens.js'
import {person} from '../assets/life/people.js'
import {cushion,hayfield} from '../assets/life/contact.js'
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
  const {root,update,face}=bird?hen(new Group(),asset):person(new Group(),id,asset)
  const meshes=root.getObjectsByProperty('isSkinnedMesh',true)
  assert.ok(meshes.length>=(bird?1:2)&&meshes.every(o=>o.material.map))
  assert.ok(meshes.some(o=>o.material.normalMap))
  const body=bird?meshes[0]:meshes.find(o=>o.material.name.endsWith('body'))
  if(id==='guest'||id==='host'){
   root.rotation.y=Math.PI/2
   root.position.set(seating.forward-seating.offset,seating[id],0)
   if(id==='guest')assert.ok(root.getObjectByName('Hair strands').geometry.attributes.position.count>1000)
  }else if(bird){
   root.rotation.y=-1
   root.position.set(1.25,0,.15)
  }else{
   root.rotation.y=.73
   root.position.set(-.52,0,.12)
  }
  const world=n=>root.getObjectByName('Bip01_'+n).getWorldPosition(new Vector3())
  function sample(time){
   update(time);root.updateMatrixWorld(true)
   const transforms=[]
   root.traverse(o=>transforms.push(...o.matrixWorld.elements,...(o.morphTargetInfluences||[])))
   assert.ok(transforms.every(Number.isFinite))
   return transforms
  }
  const first=sample(.34)
  assert.notDeepEqual(first,sample(1.44))
  const again=sample(.34)
  assert.ok(again.every((x,i)=>Math.abs(x-first[i])<.00001))
  const p=new Vector3()
  // Compare the deformed surfaces as well as the underlying bone transforms.
  function driven(mesh,start,end){
   sample(start)
   const a=mesh.morphTargetInfluences.slice()
   sample(end)
   assert.ok(mesh.morphTargetInfluences.some((w,i)=>Math.abs(w-a[i])>.001),mesh.name+' changes shape')
   sample(start)
   assert.ok(mesh.morphTargetInfluences.every((w,i)=>Math.abs(w-a[i])<.00001))
   for(const attr of mesh.geometry.morphAttributes.position){
    assert.ok(attr.array.every(Number.isFinite)&&attr.array.some(x=>Math.abs(x)>.0001))
   }
  }
  if(bird){
   assert.ok(root.getObjectByName('Wing coverts').geometry.index.count>1000)
   const flank=root.getObjectByName('Flank feathers')
   assert.ok(flank.isSkinnedMesh&&flank.skeleton===body.skeleton)
   assert.ok(flank.geometry.attributes.position.count>8000)
   driven(root.getObjectByName('Tail feathers'),0,1)
   sample(0)
   const joint=n=>root.getObjectByName('chicken_'+n).getWorldPosition(new Vector3())
   const hip=root.worldToLocal(joint('Pelvis'))
   const legs=['L_','R_'].map(s=>({
    s,anchor:joint(s+'Foot'),
    length:joint(s+'Calf').distanceTo(joint(s+'Foot'))
   }))
   const planted=body.localToWorld(body.getVertexPosition(758,p)).clone()
   const grains=[0,1].map(i=>root.getObjectByName('Grain '+i))
   const targets=grains.map(k=>k.position.clone())
   assert.ok(targets[0].distanceTo(targets[1])>.015)
   const hits=[]
   // Both exports have the same topology. Probe the actual beak tip and toe.
   for(let i=0;i<studies.hen.frames;i++){
    sample(i/studies.hen.fps)
    const pelvis=root.worldToLocal(joint('Pelvis'))
    if(i===21)assert.ok(pelvis.x-hip.x>.005)
    if(i===30||i===51)assert.ok(hip.y-pelvis.y>.02)
    for(const {s,anchor,length} of legs){
     assert.ok(joint(s+'Foot').distanceTo(anchor)<.0001)
     assert.ok(Math.abs(joint(s+'Calf').distanceTo(anchor)-length)<.0001)
    }
    body.localToWorld(body.getVertexPosition(758,p))
    assert.ok(p.distanceTo(planted)<.0001)
    root.worldToLocal(body.localToWorld(body.getVertexPosition(656,p)))
    assert.ok(p.y>=0)
    for(const [j,target] of targets.entries()){
     if(p.distanceTo(target)<.003)hits.push([i,j])
     const dt=i-[30,51][j]
     if(dt>0&&dt<4)assert.ok(grains[j].visible&&grains[j].position.distanceTo(p)<.00001)
     if(dt===5)assert.equal(grains[j].visible,false)
    }
   }
   assert.deepEqual(hits,[[30,0],[51,1]])
   sample(0)
   grains.forEach((g,i)=>assert.ok(g.visible&&g.position.equals(targets[i])&&g.scale.y===.0017))
   t.diagnostic('Distinct grain contacts on frames 30 and 51')
  }
  const surfaces=bird?[body,root.getObjectByName('Flank feathers')]:[body]
  for(const skin of surfaces){
   const weights=skin.geometry.attributes.skinWeight
   for(let i=0;i<weights.count;i++){
    const sum=weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)
    assert.ok(Math.abs(1-sum)<.001,'Skin weight at vertex '+i)
   }
  }
  if(id==='farmer'||id==='guest'){
   driven(body,0,id==='farmer'?76/27:1.8)
   const head=meshes.find(o=>o.material.name.endsWith('_head'))
   const moisture=head.geometry.attributes.moisture
   assert.ok(moisture.array.some(x=>x>.9)&&moisture.array.some(x=>x===0))
   sample(0)
   const gaze=root.getObjectByName('Bip01_REye')
   const axis=()=>new Vector3(1,0,0).transformDirection(gaze.matrixWorld)
   face.pose(0)
   root.updateMatrixWorld(true)
   const forward=axis()
   const target=forward.clone().applyAxisAngle(new Vector3(0,1,0),.14)
   face.pose(0,world('REye').add(target))
   root.updateMatrixWorld(true)
   // At a metre the café guest can shift fixation by up to 29 mm.
   assert.ok(axis().distanceTo(target)<(id==='guest'?.03:.001),'Iris follows a nearby gaze target')
   const eye=side=>world(side+'EyeBlinkTop').distanceTo(world(side+'EyeBlinkBottom'))
   for(const side of ['L','R']){
    sample(0)
    const open=eye(side)
    sample((id==='farmer'?70:34)/studies[id].fps)
    assert.ok(eye(side)<.05*open)
    sample(0)
    assert.ok(Math.abs(eye(side)-open)<.00001)
   }
  }
  if(id==='farmer'){
   const shaft=root.getObjectByName('Hay rake')
   // The last finger joint stops short of the tip. Check the actual skin
   // around the shaft at the draw and lift, including the opposed thumbs.
   for(const frame of [16,76]){
    sample(frame/27)
    const near=new Map(),indices=body.geometry.attributes.skinIndex
    const matrix=new Matrix4().copy(shaft.matrixWorld).invert().multiply(body.matrixWorld)
    for(let i=0;i<indices.count;i++){
     const name=body.skeleton.bones[indices.getX(i)].name
     if(!/_[LR]_Finger[0-4]2$/.test(name))continue
     body.getVertexPosition(i,p).applyMatrix4(matrix)
     near.set(name,Math.min(near.get(name)??Infinity,Math.hypot(p.x,p.z)))
    }
    assert.equal(near.size,10)
    for(const [name,r] of near)assert.ok(r>.012&&r<.0205,name+' at '+r+' m on frame '+frame)
    t.diagnostic('Nearest skin radius per fingertip, f'+frame+' (mm) '+Array.from(near.values(),r=>Math.round(r*1000)))
   }
   const boots=['L_Foot','R_Foot','L_Toe0','R_Toe0'].map(world)
   const stage=root.parent,straw=hayfield(stage,{root},asset.strokes)
   const stems=stage.getObjectByName('Hay').instanceMatrix.array
   sample(16/27);straw(16/27)
   const reach=stems.slice()
   sample(25/27);straw(25/27)
   let displacement=0
   for(let k=12;k<stems.length;k+=16){
    displacement=Math.max(displacement,Math.hypot(reach[k]-stems[k],reach[k+2]-stems[k+2]))
   }
   t.diagnostic('Maximum straw transport between f16 and f25 (m) '+displacement)
   assert.ok(displacement>.065&&displacement<.35)
   // The lifted tufts should rise and fall. Check the same stems on
   // both sides of the lift, including after a backwards seek.
   straw(72/27)
   const low=stems.slice()
   straw(76/27)
   const high=stems.slice()
   straw(84/27)
   let tufts=0
   for(let k=13;k<stems.length;k+=16){
    if(high[k]-Math.max(low[k],stems[k])>.06)tufts++
   }
   t.diagnostic('Stems raised at least 60 mm at f76 above both f72 and f84: '+tufts)
   assert.ok(tufts>=6)
   straw(76/27)
   assert.deepEqual(stems,high)
   straw(0)
   const start=stems.slice()
   straw(seconds(id)-.00001)
   assert.ok(stems.every((x,i)=>Math.abs(start[i]-x)<.0001))
   sample(16/27);straw(16/27)
   assert.deepEqual(stems,reach)
   const pelvis=world('Pelvis').y
   sample(28/27)
   assert.ok(world('Pelvis').y-pelvis>.04)
   assert.equal(asset.strokes.length-10,studies.farmer.frames)
   const face=meshes.find(o=>o.material.name.endsWith('_head'))
   const hat=root.getObjectByName('Felt hat')
   const relative=new Matrix4()
   function gap(mesh){
    relative.copy(shaft.matrixWorld).invert().multiply(mesh.matrixWorld)
    const a=mesh.geometry.attributes.position
    let nearest=Infinity
    for(let i=0;i<a.count;i++){
     if(mesh.isSkinnedMesh)mesh.getVertexPosition(i,p)
     else p.fromBufferAttribute(a,i)
     p.applyMatrix4(relative)
     const end=Math.max(0,p.y-1.72)
     nearest=Math.min(nearest,p.x*p.x+p.z*p.z+end*end)
    }
    return Math.sqrt(nearest)-.018
   }
   let min=Infinity,max=-Infinity,worst=0,brimGap=Infinity,faceGap=Infinity
   for(let i=0;i<seconds(id)*120;i++){
    sample(i/120)
    for(const [j,s,y] of [[0,'L',1.165],[1,'R',1.42]]){
     const grip=shaft.worldToLocal(world(s+'_Hand'))
     const target=new Vector3(j?-.074:.074,y,.028).applyAxisAngle(new Vector3(0,1,0),j?-.88:0)
     worst=Math.max(worst,grip.distanceTo(target))
     assert.ok(world(s+'_Foot').distanceTo(boots[j])<.0001)
     assert.ok(world(s+'_Toe0').distanceTo(boots[j+2])<.0001)
     // Each fingertip wraps around the shaft in its own plane.
     for(let k=1;k<=4;k++){
      const name=s+'_Finger'+k
      const knuckle=shaft.worldToLocal(world(name))
      const tip=shaft.worldToLocal(world(name+'2'))
      assert.ok(Math.abs(tip.y-knuckle.y)<.002)
      assert.ok(Math.hypot(tip.x,tip.z)>.017)
     }
    }
    brimGap=Math.min(brimGap,...hat.children.map(gap))
    faceGap=Math.min(faceGap,gap(face))
    let low=Infinity
    for(const tooth of shaft.children.slice(2)){
     const a=tooth.geometry.attributes.position
     for(let k=0;k<a.count;k++)low=Math.min(low,p.fromBufferAttribute(a,k).applyMatrix4(tooth.matrixWorld).y)
    }
    min=Math.min(low,min);max=Math.max(low,max)
   }
   t.diagnostic('Lowest tooth range (m) '+[min,max].join(' to ')+', worst wrist error (m) '+worst)
   t.diagnostic('Minimum shaft clearance at head and hat vertices (m) '+[faceGap,brimGap])
   assert.ok(faceGap>.01&&brimGap>.02)
   assert.ok(worst<.002&&min>=0&&min<.003&&max>.12)
  }
  if(id==='guest'||id==='host'){
   const {radius,offset,top,base}=seating
   if(id==='guest'){
    driven(root.getObjectByName('Hair strands'),0,1.8)
    function wrist(frame){
     sample(frame/30)
     return root.worldToLocal(world('R_Hand'))
    }
    const chin=wrist(240),first=wrist(278),second=wrist(306)
    assert.ok(first.z-chin.z>.08&&first.y<chin.y-.05)
    assert.ok(second.z-wrist(340).z>.05)
    assert.ok(wrist(278).distanceTo(first)<.00001)
    // Sample the bottom of the lower hand against nearby trouser vertices.
    // The wrist alone cannot reveal a hand suspended above the thigh.
    const indices=body.geometry.attributes.skinIndex
    const palm=[],lap=[]
    for(let i=0;i<indices.count;i++){
     const name=body.skeleton.bones[indices.getX(i)].name
     if(/_R_(Hand|Finger)/.test(name))palm.push(i)
     if(/_Thigh/.test(name))lap.push(i)
    }
    for(const frame of [0,389,483]){
     sample(frame/30)
     const height=root.worldToLocal(world('R_Hand')).y
     assert.ok(height>.64&&height<.67,'Resting wrist at '+height+' m')
     const local=i=>root.worldToLocal(body.localToWorld(body.getVertexPosition(i,new Vector3())))
     const thigh=lap.map(local).filter(q=>q.z>.08&&q.y>.42)
     let gap=Infinity
     for(const hand of palm.map(local))for(const q of thigh){
      if((hand.x-q.x)**2+(hand.z-q.z)**2<.012**2)gap=Math.min(gap,hand.y-q.y)
     }
     assert.ok(gap>=0&&gap<.015,'Hand to lap distance '+gap+' m on frame '+frame)
     t.diagnostic('Hand to lap at f'+frame+' (mm) '+(1000*gap).toFixed(1))
    }
   }
   sample(0)
   const chair=new Group()
   chair.position.x=-offset;chair.rotation.y=Math.PI/2
   // Reparent in the same world pose as the actual scene. A stale skin
   // inverse on the first frame would otherwise produce an empty seat.
   chair.add(root)
   root.position.set(0,seating[id],seating.forward)
   root.rotation.y=0
   const compress=cushion(chair,{root})
   const pad=chair.getObjectByName('Seat cushion')
   const topGrid=pad.geometry.attributes.position
   function pressure(frame){
    sample(frame/30);compress()
    let low=.487
    for(let j=0;j<topGrid.count;j++){
     if(pad.geometry.attributes.normal.getY(j)>.9)low=Math.min(low,topGrid.getY(j)+pad.position.y)
    }
    return low
   }
   const rest=pressure(0),lean=pressure(54)
   assert.ok(rest>.44&&rest<.456)
   if(id==='guest')assert.ok(lean-rest>.01&&lean<.47)
   assert.equal(pressure(0),rest)
   t.diagnostic('Pad surface in the seated area at f0 and f54 (m) '+[rest,lean])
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
