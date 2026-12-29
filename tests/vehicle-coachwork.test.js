import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three';
import {golfPanelFit} from '../assets/vehicles/golf-panel-fit.js';
import {bodyFit} from '../assets/vehicles/body-fit.js';
import {bodyOffsets} from '../assets/vehicles/body-offsets.js';
import {vehicle} from '../assets/vehicles/transport.js';
import {types} from '../assets/vehicles/types.js';
import {equipment} from '../assets/vehicles/options.js';

for(const [name,fit] of [
  ['coachwork',bodyFit(types.golf,bodyOffsets.golf)],
  ['Golf panels',golfPanelFit()]
])test(name+' grid preserves vehicle datums, mirrors offsets and transports normals',()=>{
  const {L,O,r,H}=types.golf;
  const points=[[L/2-O,r+(name==='coachwork'?.35:.315),.88],[0,H,0],[0,.1,.72],[1.9,.77,.58],[1.9,.77,-.58]];
  const geometry=new BufferGeometry();
  const p=new Float32BufferAttribute(points.flat(),3);
  const n=new Float32BufferAttribute(points.flatMap(()=>[0,1,0]),3);
  geometry.setAttribute('position',p);
  geometry.setAttribute('normal',n);
  const before=p.array.slice();
  assert.equal(bodyOffsets.golf.length,40);
  fit(geometry);
  // The crown constrains height. It can still slide longitudinally.
  assert.deepEqual(before.slice(0,3),p.array.slice(0,3));
  assert.equal(p.getY(1),before[4]);
  assert.equal(p.getZ(1),0);
  assert.equal(p.getY(2),before[7]);
  if(name==='coachwork')assert.deepEqual(before.slice(6,9),p.array.slice(6,9));
  assert.equal(p.getX(3),p.getX(4));
  assert.equal(p.getY(3),p.getY(4));
  assert.equal(p.getZ(3),-p.getZ(4));
  assert.notEqual(p.getZ(3),before[11]);
  for(let i=0;i<n.count;i++)assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-5);
});

for(const key of ['golf','octavia'])test(key+' body paint, trim and reversible fittings',()=>{
  const root=vehicle(key,true),kit=equipment(root);
  const color=name=>root.children.find(m=>m.material.name===name).material.color.getHex();
  const factory=[color('enamel'),color('upholstery')];
  kit.finish(0,0,{paint:'#155474',trim:'#9a561a'});
  assert.deepEqual([color('enamel'),color('upholstery')],[0x155474,0x9a561a]);
  kit.finish();
  assert.deepEqual([color('enamel'),color('upholstery')],factory);
  if(key!=='golf')return;
  // The painted rocker between the arches must stay on the shell.
  root.updateMatrixWorld(true);
  const fixedSides=new Set(),doors=new Set(),point=new Vector3();
  for(const mesh of root.children){
    if(mesh.material.name!=='enamel')continue;
    const {position}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
      if(Math.abs(point.x)>.76||Math.abs(point.z)<.79)continue;
      if(point.y<.27){
        assert.ok(!mesh.userData.joint,'sill attached to moving panel');
        fixedSides.add(Math.sign(point.z));
      }
      if(point.y<.34&&mesh.userData.joint?.includes('doors:'))doors.add(mesh.userData.joint);
    }
  }
  assert.equal(fixedSides.size,2);
  assert.equal(doors.size,4);
  const pose=()=>{
    root.updateMatrixWorld(true);
    return root.children.flatMap(m=>[...m.matrixWorld.elements,...m.material.emissive.toArray()]);
  };
  for(const name of ['Front doors','Rear doors','Hatch','Bonnet','Wipers','Brake lights','Indicators','Headlights']){
    const closed=pose();
    kit.set(name,.5);
    const partial=pose();
    assert.notDeepEqual(partial,closed,name);
    kit.set(name,1);
    assert.notDeepEqual(pose(),partial,name);
    kit.set(name,0);
    assert.deepEqual(pose(),closed,name);
  }
});

test('Golf split alloys retain the axle rig and lamps use local lens UVs',()=>{
  const root=vehicle('golf',true,{wheels:'split-five'});
  const wheels=root.children.filter(m=>m.material.name==='split alloy');
  assert.equal(new Set(wheels.map(m=>m.userData.joint)).size,4);
  assert.ok(wheels.every(m=>m.userData.joint));
  const optics=root.children.filter(m=>m.material.map?.isDataTexture&&
    ['headlamp lens','stop light','prismatic lens','indicator'].includes(m.material.name));
  assert.equal(new Set(optics.map(m=>m.material.name)).size,4);
  for(const mesh of optics){
    const {uv,position}=mesh.geometry.attributes;
    assert.equal(uv.count,position.count);
    assert.ok(uv.array.every(t=>t>=0&&t<=1));
    assert.equal(mesh.material.map.image.data.length,256*96*4);
    // Adjacent faces may bend, but the skin must not double back at a
    // rail tip. The switched indicator is a separate radial fan.
    if(mesh.material.name==='indicator')continue;
    const {index}=mesh.geometry,edges=new Map();
    assert.ok(index);
    const point=i=>new Vector3().fromBufferAttribute(position,i);
    for(let i=0;i<index.count;i+=3){
      const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)];
      const [a,b,c]=ids.map(point);
      const normal=b.sub(a).cross(c.sub(a));
      assert.ok(normal.lengthSq()>0,mesh.material.name+' collapsed face');
      normal.normalize();
      for(let j=0;j<3;j++){
        const u=ids[j],v=ids[(j+1)%3];
        const edge=Math.min(u,v)*position.count+Math.max(u,v);
        if(edges.has(edge))assert.ok(edges.get(edge).dot(normal)>0,mesh.material.name+' folded edge '+edge);
        edges.set(edge,normal);
      }
    }
  }
});

test('Golf front badge slopes back above the grille and stays on the fixed body',()=>{
  const root=vehicle('golf',true);
  root.updateMatrixWorld(true);
  const trim=root.children.filter(m=>['badge surround','badge chrome','upper grille'].includes(m.material.name));
  assert.equal(new Set(trim.map(m=>m.material.name)).size,3);
  assert.ok(trim.every(m=>!m.userData.joint));
  const point=new Vector3();
  let upper=-Infinity,lower=Infinity;
  for(const mesh of trim.filter(m=>m.material.name==='badge chrome')){
    const {position}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
      if(point.y>.765)upper=Math.max(upper,point.x);
      if(point.y<.675)lower=Math.min(lower,point.x);
    }
  }
  assert.ok(Number.isFinite(lower-upper)&&lower>upper,'lower chrome edge should project forward');
});

test('Golf clear indicator is independently switched within the headlamp',()=>{
  const root=vehicle('golf',true);
  const find=name=>root.children.find(m=>m.material.name===name).material;
  const lens=find('headlamp lens'),indicator=find('indicator');
  assert.equal(indicator.map,lens.map);
  assert.ok(lens.color.equals(indicator.color));
  const kit=equipment(root);
  kit.set('Indicators',1);
  assert.ok(indicator.emissive.r>0);
  assert.equal(lens.emissive.r,0);
  kit.set('Indicators',0);
  assert.equal(indicator.emissive.r,0);
});

test('Australian Golf uses right-side controls and a local plate on the registered views',async()=>{
  const {subjects}=await import('../apps/asset-lab/photo-subjects.js');
  const white=subjects['LS-GOLF-5K-01'];
  assert.equal(white.rightHandDrive,true);
  assert.equal(white.rightHandDrive,subjects['LS-GOLF-5K-02'].rightHandDrive);
  for(const options of [undefined,subjects['LS-GOLF-ROME'],white]){
    const car=vehicle('golf',false,options);
    const hasMaterial=name=>car.children.some(m=>m.material.name===name);
    assert.equal(hasMaterial('registration ink'),options===white);
    assert.equal(hasMaterial('plate band'),options!==white);
    assert.equal(hasMaterial('smoked quarter glass'),options===subjects['LS-GOLF-ROME']);
    assert.equal(hasMaterial('black window surround'),options===subjects['LS-GOLF-ROME']);
    const dials=car.children.find(m=>m.material.name==='instrument face');
    dials.geometry.computeBoundingBox();
    const {min,max}=dials.geometry.boundingBox;
    assert.ok(options===white?max.z>.39&&min.z>-.1:min.z<-.39&&max.z<.1);
  }
});

test('Golf wheel covers and their slots follow the four wheel joints',()=>{
  const root=vehicle('golf',true);
  const covers=root.children.filter(m=>m.material.name==='satin wheel cover');
  const joints=new Set(covers.map(m=>m.userData.joint));
  assert.equal(joints.size,4);
  for(const joint of joints){
    assert.ok(joint);
    const wheel=root.children.filter(m=>m.userData.joint===joint);
    assert.ok(wheel.some(m=>m.material.name==='tyres'));
    for(const mesh of wheel)assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  }
});

test('Golf split wheel parts move together on all four corners',async()=>{
  const {rig}=await import('../assets/vehicles/rig.js');
  const {course}=await import('../assets/vehicles/course.js');
  const car=rig('golf',course(1),{wheels:'split-five'});
  assert.equal(car.wheels.length,4);
  const rotations=[];
  for(const time of [0,17.5,45,62.5,0]){
    car.drive(time);
    car.root.updateMatrixWorld(true);
    rotations.push(car.wheels.map(({joint})=>joint.rotation.z));
    for(const {joint} of car.wheels){
      for(const name of ['tyres','split alloy','alloy barrel','brake rotor']){
        const part=joint.children.find(child=>child.material?.name===name);
        assert.ok(part,name+' missing from '+joint.uuid);
        assert.ok(part.matrixWorld.elements.every(Number.isFinite));
      }
    }
  }
  assert.deepEqual(rotations.at(-1),rotations[0]);
  assert.ok(rotations[1].every((angle,i)=>angle!==rotations[0][i]));
  assert.ok(new Set(rotations[1]).size>1);
});
