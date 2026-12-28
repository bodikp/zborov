import {readFileSync} from 'node:fs';
import {MeshBVH} from 'three-mesh-bvh';
import {equipment,setVehiclePose} from '../assets/vehicles/options.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Raycaster,Vector3} from 'three';
import {vehicle} from '../assets/vehicles/transport.js';
import {course,pose,duration,tests} from '../assets/vehicles/course.js';
import {rig} from '../assets/vehicles/rig.js';
import {scaleFor,types} from '../assets/vehicles/types.js';

const near=(a,b,epsilon=1e-6)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
test('trajectory closes, holds and changes gear only at rest',()=>{
  const t=course();
  for(const k of ['x','z','a','speed'])near(pose(t,0)[k],pose(t,duration)[k]);
  for(const [,start] of tests.slice(1)){
    for(const k of ['x','z','a','speed'])near(pose(t,start-.00001)[k],pose(t,start)[k],.001);
  }
  for(let i=0;i<=720;i++){
    const p=pose(t,i/10);
    assert.ok(Math.abs(p.k)<.115);
    assert.ok(Math.abs(p.x)<60&&Math.abs(p.z)<27);
    if([5,7,10].includes(p.phase))near(p.speed,0);
    else if(p.phase===6)assert.ok(p.speed<=0);
    else assert.ok(p.speed>=0);
  }
  assert.ok(pose(t,27).acceleration<-1.8);
});
for(const [key,scale] of Object.entries({ro:1,rto:1,tr14:1,c734:1,s1203:.68,wagon:.48,roadster:.36,handcart:.19})){
  test(key+' steers, rolls, reverses, parks and seeks deterministically',()=>{
    const t=course(scale),car=rig(key,t);
    assert.equal(car.wheels.length,key==='roadster'||key==='handcart'?2:4);
    const angles=time=>{car.drive(time);return car.wheels.map(w=>w.joint.rotation.z)};
    const before=angles(30),park=angles(40);
    assert.deepEqual(park,angles(42));
    assert.ok(park.every((v,i)=>v>before[i]));
    assert.deepEqual(angles(30),before);
    const turn=car.drive(17.5);
    if(key!=='handcart')assert.ok(turn.steer>0&&car.drive(62).steer<0);
    else assert.ok(turn.k>0&&car.drive(62).k<0);
    if(key==='roadster')assert.ok(car.root.rotation.x<0&&car.joints.crank.rotation.z<0);
    else if(key==='wagon')assert.ok(car.joints.axle.rotation.y>0);
    else if(key!=='handcart'){
      const front=car.wheels.filter(w=>w.b);
      assert.equal(front.length,2);
      assert.ok(front.every(w=>w.joint.rotation.y>0));
      assert.notEqual(front[0].joint.rotation.y,front[1].joint.rotation.y);
    }
    for(let i=0;i<=duration*4;i++){
      car.drive(i/4);
      for(const w of car.wheels){
        const centre=w.joint.getWorldPosition(new Vector3());
        const normal=w.joint.getWorldDirection(new Vector3());
        const support=key==='roadster'?.33*Math.sqrt(1-normal.y**2)+.02:w.r;
        near(centre.y,support,.0001);
      }
    }
    const end=angles(duration);
    car.drive(0,1);
    car.wheels.forEach((w,i)=>near(w.joint.rotation.z,end[i]));
  });
}

test('carriage shafts and front wheels follow the same steering pivot',()=>{
  const c=rig('carriage',course(.42));
  const steer=c.joints.axle;
  assert.ok(steer.children.some(m=>m.material?.name==='ash'&&m.userData.joint==='axle'));
  for(const t of [0,17.5,40,62.5,72]){
    const p=c.drive(t);
    near(steer.rotation.y,-p.steer);
    for(const {joint,b} of c.wheels){
      assert.equal(joint.parent,b?steer:c.body);
      near(joint.rotation.y,0);
    }
  }
});

test('early urban RO entrance pairs fold outward and stay hinged',()=>{
  const c=rig('ro',course());
  const leaves=new Map();
  for(const mesh of c.body.children){
    const id=mesh.userData.joint;
    if(id?.startsWith('Doors:'))leaves.set(id,mesh);
  }
  const ordered=[...leaves.entries()].map(([id,mesh])=>{
    const [,,angle,x,,z,fold]=id.split(':');
    return {mesh,x:+x,z:+z,mid:+x-(+fold)/2,angle:+angle};
  }).sort((a,b)=>a.mid-b.mid||b.angle-a.angle);
  assert.equal(ordered.length,8);
  for(const t of Array.from({length:21},(_,i)=>i/20)){
    c.kit.set('Doors',t);
    for(let i=0;i<ordered.length;i+=2){
      const [a,b]=ordered.slice(i,i+2);
      const hinge=new Vector3((a.x+b.x)/2,1,a.z);
      const at=(p,v)=>v.clone().applyQuaternion(p.mesh.quaternion).add(p.mesh.position);
      near(at(a,hinge).distanceTo(at(b,hinge)),0);
      near(at(a,hinge).z,a.z+Math.abs(a.x-b.x)*.5*Math.sin(1.41*t));
    }
  }
  c.root.updateMatrixWorld(true);
  // At full opening the three belt mouldings must end at each jamb.
  for(const x of [2.09,-3.135])for(const y of [1.55,1.588,1.618]){
    const origin=c.body.localToWorld(new Vector3(x,y,1.95));
    const ray=new Raycaster(origin,new Vector3(0,0,-1),0,1.1);
    assert.equal(ray.intersectObjects(c.body.children).length,0);
  }
});

test('Octavia rim and tyre remain concentric during a full revolution',()=>{
  const car=rig('octavia',course(scaleFor(types.octavia)));
  assert.equal(car.wheels.length,4);
  const rear=car.wheels.filter(w=>!w.b);
  assert.equal(rear.length,2);
  near(Math.abs(rear[0].z-rear[1].z),1.52);
  const size=new Box3().setFromObject(car.body,true).getSize(new Vector3());
  near(size.x,4.659,.005);
  near(size.y,1.465,.01);
  for(const {joint,r} of car.wheels){
    const axle=joint.getWorldPosition(new Vector3());
    for(const name of ['chrome','tyres']){
      const mesh=joint.children.find(o=>o.material?.name===name);
      assert.ok(mesh,name);
      const bounds=new Box3(),point=new Vector3();
      for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
        joint.rotation.z=angle;
        bounds.setFromObject(mesh,true);
        bounds.getCenter(point);
        near(point.x,axle.x,.001);
        near(point.y,axle.y,.001);
        const radius=name==='tyres'?r:.204;
        near(bounds.max.y-axle.y,radius,.001);
      }
      joint.rotation.z=0;
    }
  }
});

test('Octavia retains posts, sills and loading lip with panels open',()=>{
  const c=rig('octavia',course(scaleFor(types.octavia)));
  for(const name of ['Front doors','Rear doors','Hatch'])c.kit.set(name,1);
  c.root.updateMatrixWorld(true);
  const fixed=c.body.children.filter(m=>m.isMesh&&!m.userData.joint);
  function solid(p,d,depth){
    const ray=new Raycaster(c.body.localToWorld(new Vector3(...p)),new Vector3(...d),0,depth);
    return ray.intersectObjects(fixed).length>0;
  }
  for(const s of [-1,1]){
    assert.ok(solid([-.17,.73,s*.66],[0,0,s],.17),'centre post');
    assert.ok(solid([.34,.42,s*.76],[0,-1,0],.17),'sill');
    for(const x of [-.56,.32])assert.ok(!solid([x,.76,s*.68],[0,0,s],.32),'clear doorway');
  }
  assert.ok(solid([-2.48,.49,0],[1,0,0],.38),'cargo well');
  assert.ok(!solid([-2.48,.85,0],[1,0,0],.55),'clear boot opening');
});

test('carriage raised hood and footboard retain the wheel-relative profile',()=>{
  const body=vehicle('carriage',true);
  const extent=name=>{
    const bounds=new Box3();
    body.traverse(o=>{
      if(!o.userData.joint&&o.material?.name===name)bounds.expandByObject(o,true);
    });
    return bounds.max;
  };
  near(extent('hood leather').y,types.carriage.H,.012);
  const board=extent('ash');
  near(board.x,1.527,.015);
  near(board.z,.606,.015);
  near(board.y,1.535,.015);
});

test('Octavia wipers sweep over the inclined glass and park reproducibly',()=>{
  const car=rig('octavia',course(.48)),body=car.body;
  const blades=body.children.filter(m=>m.userData.joint?.startsWith('Wipers:'));
  const glass=body.children.filter(m=>m.material?.name==='safety glass');
  const normal=new Vector3(.447,.832,0).normalize();
  assert.equal(blades.length,2);
  const parked=blades.map(m=>m.geometry.attributes.position.array.slice());
  for(const t of [...Array.from({length:21},(_,i)=>i/20),.35,.85,0]){
    car.kit.set('Wipers',t);
    body.updateWorldMatrix(true,true);
    for(const blade of blades){
      const positions=blade.geometry.attributes.position;
      for(let i=0;i<positions.count;i+=37){
        const p=new Vector3().fromBufferAttribute(positions,i).applyMatrix4(blade.matrixWorld);
        const origin=p.clone().addScaledVector(normal,.12);
        const hit=new Raycaster(origin,normal.clone().negate(),0,.18).intersectObjects(glass)[0];
        assert.ok(hit&&hit.distance>=.119&&hit.distance<.148,'blade follows glass at '+t);
      }
      if(!t){
        near(blade.position.length(),0);
        assert.deepEqual(positions.array,parked[blades.indexOf(blade)]);
      }
      else assert.ok(blade.quaternion.angleTo(body.quaternion)>t);
    }
  }
});

test('Octavia hatch clears the fixed rear lamps and bumper reflectors through its arc',()=>{
  const body=vehicle('octavia',true),kit=equipment(body);
  const hatch=body.children.filter(m=>m.userData.joint?.startsWith('Hatch:'));
  const lamps=body.children.filter(m=>!m.userData.joint&&
    ['stop light','rear reflector ribs','reversing optic','ruby prisms','tail lamp backing','tail lamp guide','clear lens flutes'].includes(m.material.name));
  assert.ok(hatch.some(m=>m.material.name==='enamel'));
  assert.equal(new Set(lamps.map(m=>m.material.name)).size,7);
  // The registered point must follow the actual lenses after changes.
  const cameras=JSON.parse(readFileSync(new URL('../assets/object/vehicle/octavia/cameras.json',import.meta.url)));
  // The fog reflector centre on either side must still correspond to
  // the camera check after shaping the outer bumper.
  for(const key of ['front-high','front-low','front-left']){
    const target=new Vector3(...cameras[key].checks[2]);
    const point=new Vector3();
    let error=Infinity;
    for(const m of body.children){
      if(m.userData.joint||m.material.name!=='steel')continue;
      const p=m.geometry.attributes.position;
      for(let i=0;i<p.count;i++)error=Math.min(error,point.fromBufferAttribute(p,i).distanceTo(target));
    }
    assert.ok(error<.0001,key+' fog reflector drifted by '+error);
  }
  const optics=lamps.filter(m=>m.material.name==='reversing optic').map(m=>m.geometry.attributes.position);
  for(const [side,mark] of [[-1,cameras['rear-left'].checks[2]],[1,cameras['rear-right'].checks[1]]]){
    const bounds=new Box3();
    for(const points of optics)
      for(let i=0;i<points.count;i++)if(side*points.getZ(i)>0)
        bounds.expandByPoint(new Vector3().fromBufferAttribute(points,i));
    assert.ok(bounds.getCenter(new Vector3()).distanceTo(new Vector3(...mark))<.00015);
  }
  // The dark valance ends inside the reflector. The corners return
  // to body colour before the bumper turns into the wheel arch.
  body.updateMatrixWorld(true);
  for(const [z,material] of [[0,'seals'],[-.7,'enamel'],[.7,'enamel']]){
    const ray=new Raycaster(new Vector3(-2.7,.36,z),new Vector3(1,0,0),0,.88);
    assert.equal(ray.intersectObjects(body.children)[0]?.object.material.name,material);
  }
  // Right-hand fixed quarter. Recheck the camera marks if the flap moves.
  const flap=new Box3();
  for(const m of body.children){
    if(m.userData.joint||m.material.name!=='seals')continue;
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      if(p.getZ(i)>.82&&p.getY(i)>.74&&p.getY(i)<.998&&p.getX(i)>-1.62&&p.getX(i)<-1.31)
        flap.expandByPoint(new Vector3().fromBufferAttribute(p,i));
    }
  }
  assert.ok(!flap.isEmpty());
  assert.ok(flap.getCenter(new Vector3()).distanceTo(new Vector3(-1.429,.924,.887))<.001);
  const trees=new Map([...hatch,...lamps].map(m=>[m,new MeshBVH(m.geometry)]));
  for(let i=0;i<=40;i++){
    kit.set('Hatch',i/40);
    body.updateMatrixWorld(true);
    for(const fixed of lamps)for(const door of hatch){
      const relative=fixed.matrixWorld.clone().invert().multiply(door.matrixWorld);
      const hit=trees.get(fixed).bvhcast(trees.get(door),relative,{
        intersectsTriangles:(a,b)=>a.intersectsTriangle(b)
      });
      assert.equal(hit,false,door.material.name+' touches '+fixed.material.name+' at '+i+'/40');
    }
  }
});

test('urban RO has 24 passenger places, two crew places and clear landings',()=>{
  const body=vehicle('ro',true);
  body.updateMatrixWorld(true);
  const seats=body.children.filter(m=>m.material?.name==='urban passenger squab');
  const crew=body.children.filter(m=>m.material?.name==='upholstery');
  const occupied=(x,z,meshes)=>new Raycaster(new Vector3(x,1.76,z),new Vector3(0,-1,0),0,.38)
    .intersectObjects(meshes).length>0;
  // Count the continuous runs of actual cushions rather than generator rows.
  function count(z,meshes){
    let runs=0,last=false;
    for(let j=-100;j<=100;j++){
      const hit=occupied(j/20,z,meshes);
      if(hit&&!last)runs++;
      last=hit;
    }
    return runs;
  }
  assert.deepEqual([-.95,-.51,.93].map(z=>count(z,seats)),[9,9,6]);
  assert.deepEqual([-.69,.92].map(z=>count(z,crew)),[1,1]);
  const fittings=body.children.filter(m=>['urban passenger squab','upholstery','padded backrest','interior tubing','saloon lining'].includes(m.material?.name));
  for(const x of [2.09,-3.135])for(const h of [1.37,1.58,1.84]){
    for(const dx of [-.43,0,.43]){
      const ray=new Raycaster(new Vector3(x+dx,h,1.3),new Vector3(0,0,-1),0,1.29);
      assert.equal(ray.intersectObjects(fittings).length,0);
    }
  }
});

test('the RO boarding comparison opens eight leaves and leaves the street pose alone',()=>{
  const cameras=JSON.parse(readFileSync(new URL('../assets/object/vehicle/ro/cameras.json',import.meta.url)));
  const bus=vehicle('ro',true);
  const leaves=bus.children.filter(m=>m.userData.joint?.startsWith('Doors:'));
  assert.equal(new Set(leaves.map(m=>m.userData.joint)).size,8);
  setVehiclePose(bus,cameras.street.actions);
  assert.ok(leaves.every(m=>m.rotation.y===0));
  setVehiclePose(bus,cameras.boarding.actions);
  for(const m of leaves)near(Math.abs(m.rotation.y),1.41);
  assert.throws(()=>setVehiclePose(bus,{Doors:2}),/Invalid vehicle pose/);
  assert.throws(()=>setVehiclePose(bus,{Bonnet:1}),/Invalid vehicle pose/);
});
