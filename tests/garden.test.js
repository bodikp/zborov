import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group} from 'three';
import {gardenForms,gardenShrub,entranceBeds} from '../assets/vegetation/garden.js';
import {frame} from '../assets/architecture/components.js';
import {construction} from '../assets/architecture/batch.js';

test('entrance planting respects reserved ground and keeps the path open',()=>{
  const site={id:'front',door:[0,0],normal:[0,1],w:1.24,line:[[0,1],[0,10]]};
  const place=accept=>{
    const chosen=[];
    entranceBeds(site,plant=>{
      if(!accept(plant))return false;
      chosen.push(plant);
      return true;
    });
    return chosen;
  };
  assert.deepEqual(place(()=>false),[]);
  const plants=place(()=>true);
  assert.deepEqual(place(()=>true),plants);
  assert(plants.length>=4&&plants.length<=6);
  assert.equal(new Set(plants.map(p=>p.id)).size,plants.length);
  for(const {at:[x,z],axis:[ux,uz],width,depth} of plants){
    assert(Math.abs(x)-(Math.abs(ux)*width+Math.abs(uz)*depth)/2>site.w/2);
    assert(z-(Math.abs(uz)*width+Math.abs(ux)*depth)/2>0);
  }
});

function specimen(form,options,id='plot/left'){
  const batch=construction(),plant=gardenShrub(frame(batch),id,form,options);
  const group=batch.finish(new Group());
  const box=new Box3().setFromObject(group);
  const geometry=kind=>group.children.find(m=>m.name.endsWith(' · '+kind))?.geometry;
  return {plant,box,leaf:geometry('leaf'),wood:geometry('joinery')};
}

test('six garden forms stay rooted and within their reserved space',()=>{
  assert.deepEqual(gardenForms.map(f=>f.id),['hedge','bank','screen','loose','round','spread']);
  for(const {id,name,sk} of gardenForms){
    assert(name&&sk);
    const {plant,box,leaf,wood}=specimen(id);
    assert.equal(plant.triangles,(leaf.index.count+wood.index.count)/3);
    assert(plant.triangles<6000&&plant.triangles>2000);
    assert(leaf.attributes.position.array.every(Number.isFinite));
    assert(wood.attributes.position.array.every(Number.isFinite));
    assert(plant.roots.every(([x,y,z])=>Math.abs(x)<plant.width/2&&y===0&&z===0));
    assert.equal(box.min.y,0);
    assert(box.max.y<=plant.height&&box.max.y>plant.height*.6);
    assert(box.min.x>=-plant.width/2&&box.max.x<=plant.width/2);
    assert(box.min.z>=-plant.depth/2&&box.max.z<=plant.depth/2);
  }
});

test('gate break and perpendicular return use independent planting intervals',()=>{
  const batch=construction(),frame0=frame(batch);
  const half=1.6;
  for(const [x,w,id] of [[-1.5-half,3,'west'],[2+half,4,'east']]){
    const plant=gardenShrub(frame0.at(x,0,0),id,'hedge',{width:w});
    assert(plant.roots.length>1);
    assert(plant.triangles<=2000*w);
  }
  const turn=gardenShrub(frame0.at(5,0,-2.62,Math.PI/2),'return','loose',{width:4});
  assert(turn.roots.every(([x,y,z])=>x===5&&y===0&&z<-.62));
  assert(turn.triangles<=8000);
  for(const m of batch.finish(new Group()).children){
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++)assert(Math.abs(p.getX(i))>=half);
  }
});

test('instance identity and flower stream are independent',()=>{
  const a=specimen('bank'),b=specimen('bank'),c=specimen('bank',{flowers:false}),d=specimen('bank',{},'plot/right');
  assert.deepEqual(a.leaf.attributes.position.array,b.leaf.attributes.position.array);
  assert.notDeepEqual(a.leaf.attributes.position.array,d.leaf.attributes.position.array);
  assert.deepEqual(a.wood.attributes.position.array,c.wood.attributes.position.array);
  assert(a.plant.blooms>0);
  assert.equal(c.plant.blooms,0);
  assert.equal(a.plant.triangles-c.plant.triangles,5*a.plant.blooms);
  // Blooms are triangles. After excluding those, every four-vertex spray
  // and crown patch should land in its original position.
  const plain=[],p=a.leaf.attributes.position.array;
  for(let i=0;i<p.length;i+=12){
    if(p[i+6]===p[i+9]&&p[i+7]===p[i+10]&&p[i+8]===p[i+11])continue;
    plain.push(...p.subarray(i,i+12));
  }
  assert.deepEqual(new Float32Array(plain),c.leaf.attributes.position.array);
});

test('invalid plant requests fail before geometry emission',()=>{
  const empty=frame({quad:()=>assert.fail('Unexpected geometry')});
  for(const opts of [{width:Infinity},{height:NaN},{depth:0},{width:61},{flowers:'no'}])
    assert.throws(()=>gardenShrub(empty,'plant','bank',opts),/garden dimensions|flowering state/);
  assert.throws(()=>gardenShrub(empty,'plant','screen',{flowers:true}),/bloom/);
  assert.throws(()=>gardenShrub(empty,'plant','other'),/garden form/);
  assert.throws(()=>gardenShrub(empty,'','loose'),/garden ID/);
});

test('village crowns keep their roots and attach additional shoots on the same surface',()=>{
  for(const {id} of gardenForms){
    const base=specimen(id,{compact:true}),near=specimen(id,{compact:true,shootsOnly:true});
    assert.deepEqual(base.plant.roots,near.plant.roots);
    assert(near.plant.triangles>base.plant.triangles);
    const c=base.leaf.attributes.position, p=near.leaf.attributes.position;
    assert.equal(near.plant.triangles,near.leaf.index.count/3);
    assert(p.array.every(Number.isFinite));
    assert.equal(near.wood,undefined);
    const {width,height,depth}=base.plant;
    for(const geo of [c,p])for(let i=0;i<geo.count;i++){
      assert(Math.abs(geo.getX(i))<=width/2);
      assert(Math.abs(geo.getZ(i))<=depth/2);
      assert(geo.getY(i)>=0 && geo.getY(i)<=height);
    }
  }
});

for(const form of ['loose','round','spread'])test('broad '+form+' shrubs retain the shoulder of the crown in the static mesh',()=>{
  const options={compact:true,width:2.3,height:1.52,depth:2.1};
  const base=specimen(form,options),near=specimen(form,{...options,shootsOnly:true});
  assert.deepEqual(base.plant.roots,near.plant.roots);
  const {index,attributes:{position:p}}=base.leaf;
  for(let i=0;i<index.count;i+=3){
    const ys=[0,1,2].map(j=>p.getY(index.getX(i+j)));
    assert(Math.max(...ys)-Math.min(...ys)<options.height*.32);
  }
  for(const {box} of [base,near]){
    assert(box.min.y>=0&&box.max.y<=options.height);
    assert(box.min.x>=-options.width/2&&box.max.x<=options.width/2);
    assert(box.min.z>=-options.depth/2&&box.max.z<=options.depth/2);
  }
});

test('a wide rounded crown fills its envelope without changing the centre of the plant',()=>{
  const options={compact:true,width:5.25,depth:2.65,height:2.58};
  const core=specimen('round',options);
  const shoots=specimen('round',{...options,shootsOnly:true});
  assert.deepEqual(core.plant.roots,[[0,0,0]]);
  assert.deepEqual(core.plant.roots,shoots.plant.roots);
  for(const {box} of [core,shoots]){
    assert(box.min.x>=-options.width/2&&box.max.x<=options.width/2);
    assert(box.min.z>=-options.depth/2&&box.max.z<=options.depth/2);
    assert(box.min.y>=0&&box.max.y<=options.height);
  }
  const {index,attributes:{position:p}}=core.leaf;
  for(let i=0;i<index.count;i+=3){
    const xs=[0,1,2].map(j=>p.getX(index.getX(i+j)));
    assert(Math.max(...xs)-Math.min(...xs)<options.width/3);
  }
});

test('loose shrubs fork from one root with stable leaders in the study and village',()=>{
  function axes(compact,id){
    const stems=[];
    const sink={
      point:(...v)=>v,
      at(x,y,z){assert.deepEqual([x,y,z],[0,0,0]);return this},
      pipe(m,c,a,b,r,n){if(n===5)stems.push({a,b})},
      quad(){}
    };
    const plant=gardenShrub(sink,id,'loose',{width:1.25,height:1.1,depth:1.5,compact});
    assert.deepEqual(plant.roots,[[0,0,0]]);
    const [base,...forks]=stems;
    assert.deepEqual(base.a,plant.roots[0]);
    assert.equal(forks.length,3);
    for(const {a,b} of forks){
      assert(a[0]===0&&a[2]===0&&a[1]>0&&a[1]<base.b[1]);
      assert(Math.hypot(b[0],b[2])>.1);
    }
    assert(forks[0].b[1]>forks[1].b[1]&&forks[0].b[1]>forks[2].b[1]);
    return stems;
  }
  const a=axes(true,'margin-a');
  assert.deepEqual(a,axes(false,'margin-a'));
  assert.notDeepEqual(a,axes(true,'margin-b'));
});
