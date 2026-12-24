import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {assembly, createAsset, defaults, disposeAsset, study, walkLayout} from '../assets/household/catalog.js';

function limits(id, index) {
  return Object.fromEntries(Object.entries(study(id).params).map(([key,s])=>[key,s[index]]))
}
const close=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`)
const overlap=([x,z,r,t],[u,v,a,b])=>Math.max(x,u)<Math.min(r,a) && Math.max(z,v)<Math.min(t,b)
const bounds=o=>new T.Box3().setFromObject(o,true)
function meshes(root,predicate=()=>true) {
  const result=[]
  root.traverse(o=>{if(o.isMesh && predicate(o))result.push(o)})
  return result
}

// A conservative independent oracle for low-speed clearances, using actual
// transforms and oriented mesh bounds in the generated house.
function obstacles(root,floor,h) {
  return meshes(root).map(o=>[o,bounds(o)]).filter(([,b])=>b.min.y<floor+h && b.max.y>floor+.08)
}
function passage(blockers,start,end,r) {
  const [x,z]=start,[u,v]=end
  const path=[Math.min(x,u)-r, Math.min(z,v)-r, Math.max(x,u)+r, Math.max(z,v)+r]
  for(const [o,b] of blockers) {
    assert(!overlap(path,[b.min.x,b.min.z,b.max.x,b.max.z]),'Blocked by '+o.name)
  }
}
function checkWalk(model) {
  const {root, house}=model
  const {entry,inside,room,floor,walk}=house
  const reach=walkLayout(model)
  const blockers=obstacles(root,floor,1.81)
  for(const p of [entry,inside,room])assert(reach.clear(...p))
  // Walk the doorstep, then turn into the living room through a real opening.
  const turn=[inside[0],room[1]]
  for(const [a,b] of [[entry,inside],[inside,turn],[turn,room]]) {
    passage(blockers,a,b,.25)
    const dir=new T.Vector3(b[0]-a[0],0,b[1]-a[1])
    const pos=new T.Vector3(a[0],0,a[1]), distance=dir.length()
    reach.step(pos,dir.normalize(),distance)
    close(pos.x,b[0]);close(pos.z,b[1])
  }
  // All navigation rectangles, including the second stable entrance,
  // must be reachable from the same connected component.
  const seen=new Set([walk[0]])
  for(const r of seen) for(const other of walk) if(overlap(r,other)) seen.add(other)
  assert.equal(seen.size,walk.length)
}

test('House walk endpoints, room access and clear door apertures',()=>{
  for(const id of ['H1','H2','H3'])for(const v of [0,1,2]) {
    const config=defaults(id,v)
    const model=assembly(id,config,(part,variant)=>defaults(part,variant??v),true)
    checkWalk(model)
    assert(model.root.getObjectByName('roof'))
    disposeAsset(model.root)
  }
})

test('H1 can grow the stable without stretching windows, logs or room furniture',()=>{
  const dims=[]
  for(const stable of [3.2,6]) {
    const p={...defaults('H1'), stable}
    const model=assembly('H1',p,part=>({...defaults(part,2), ...limits(part,4)}),true)
    const {root,house,items}=model
    checkWalk(model)
    // The second front door, pantry and rear passage are independent routes.
    const split=(p.room-p.hall-stable)/2, end=split+p.hall
    const back=-p.span/2, hall=house.room[1]
    const doors=[
      [house.entry[0]-p.gate/2-.695,-back+.5],
      [(split+end-1.55)/2,back+1],
      [end-.775,back-.5]
    ]
    const blocking=obstacles(root,house.floor,1.81), walk=walkLayout(model)
    for(const [x,z] of doors) {
      passage(blocking,[x,hall],[x,z],.25)
      for(let i=0;i<=20;i++) assert(walk.clear(x,hall+(z-hall)*i/20))
    }
    const boxes=items.map(bounds)
    for(let i=0;i<items.length;i++) {
      const surface=items[i].userData.support==='01'?boxes[items.findIndex(o=>o.userData.asset==='01')].max.y+.0002:house.floor;
      close(boxes[i].min.y,surface)
      for(const other of boxes.slice(i+1))assert(!boxes[i].intersectsBox(other))
    }
    const openings=meshes(root,o=>o.material.name==='glass')
    assert.equal(openings.length,3)
    dims.push([house.rooms.living,openings.map(o=>o.geometry.parameters.width),
      root.getObjectByName('hewn course').geometry.parameters.depth,
      ...items.map(o=>o.position.x+stable/2)])
    disposeAsset(root)
  }
  assert.equal(JSON.stringify(dims[0],(_,v)=>typeof v==='number'?v.toFixed(6):v),
    JSON.stringify(dims[1],(_,v)=>typeof v==='number'?v.toFixed(6):v))
})

test('H2 swept cart turn, straight clearance and roof continuity on either side',()=>{
  for(const side of [0,1])for(const size of [3,4]){
    const p={...defaults('H2',side),...limits('H2',size),side,gate:2.4}
    const root=createAsset('H2',p)
    const {floor,cart}=root.userData.house
    const boxes=obstacles(root,floor,1.8)
    // A 1.6 × 2.8 m cart enters along the lane, takes a 90° turn on a 3 m
    // radius in the open yard and rolls all the way inside the wagon shed.
    const d=side?-1:1
    for(let j=0;j<=36;j++) {
      const angle=j*Math.PI/72, s=Math.sin(angle),c=Math.cos(angle)
      const x=cart.axis-d*3*(1-s),z=cart.position+2.8+3*c
      const dx=1.4*c+.8*s,dz=1.4*s+.8*c
      for(const [o,b] of boxes) assert(!overlap([x-dx,z-dz,x+dx,z+dz],[b.min.x,b.min.z,b.max.x,b.max.z]),o.name)
    }
    passage(boxes,[cart.axis,cart.position+4.2],[cart.axis,cart.position-2.95],.8)
    assert(cart.depth>3.1)
    // Sample both sides of the roof valley, including the elbow vertex.
    const cover=meshes(root,o=>o.name.startsWith('roof covering'))
    const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
    for(const t of [.001,.1,.25,.5,.75,.9,.999])for(const offset of [-.001,.001]) {
      const radius=p.span/2+.43
      const run=radius*t
      ray.ray.origin.set(cart.axis-d*run+offset,14,-p.wing/2+run)
      assert(ray.intersectObjects(cover,false).length,'Open roof valley')
    }
    disposeAsset(root)
  }
})

test('H3 through-wall duct meets both appliance sockets without a blocked wall',()=>{
  for(const size of [3,4])for(const side of [0,1]){
    const p={...defaults('H3'),...limits('H3',size),side}
    const m=assembly('H3',p,(part,v)=>({...defaults(part,v), ...limits(part,size)}),true)
    checkWalk(m)
    const duct=m.root.getObjectByName('heat duct')
    const axis=new T.Vector3(...m.house.heat.axis)
    const [a,b]=m.items.map(item=>{
      const {position,diameter}=item.userData.port
      close(diameter,m.house.heat.bore)
      return item.localToWorld(new T.Vector3(...position))
    })
    const body=bounds(duct)
    close(a.y,b.y);close(a.z,b.z)
    close(a.distanceTo(b),body.max.x-body.min.x)
    close(a.clone().lerp(b,.5).distanceTo(axis),0)
    close(body.getCenter(new T.Vector3()).distanceTo(axis),0)
    for(const o of meshes(m.root,o=>o.name.startsWith('wall core'))) assert(!bounds(o).intersectsBox(body))
    const channel=meshes(m.root,o=>/^(heat duct|duct collar|wall core)/.test(o.name))
    for(const radius of [0,.059,.064]) {
      const start=axis.clone().add(new T.Vector3(-.2,radius,0))
      const ray=new T.Raycaster(start,new T.Vector3(1,0,0),0,.4)
      assert.equal(ray.intersectObjects(channel,false).length>0,radius>.06)
    }
    disposeAsset(m.root)
  }
})
