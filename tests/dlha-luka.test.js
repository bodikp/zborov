import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveWorld} from '../tools/reconstruction.mjs';
import {visitorPlan} from '../tools/visitor-plan.mjs';
import {walker,route,grade,support,deckHeight} from '../packages/world/dlha-luka.js';
import {compose,property} from '../assets/scenes/dlha-luka.js';
import survey from '../places/sk/localities/dlha-luka/survey.json' with {type:'json'};
import {Raycaster,Vector3} from 'three';

const world=resolveWorld('sk.dlha-luka@2026');
test('Dlhá Lúka keeps one independent walk and one dedicated church',()=>{
  assert.deepEqual(visitorPlan(world.id).start,{year:2026,place:'panska'});
  assert.equal(world.routes.length,1);
  assert.deepEqual(world.scenes.flatMap(s=>s.instances.map(i=>i.asset)),['landmark.sk.dlha-luka.anna.2026']);
  assert.equal(survey.lots.length,1030);
  assert.equal(new Set(survey.lots.map(l=>l.id)).size,1030);
  for(const l of survey.lots)assert(Number.isFinite(property(l).eave));
  assert(Math.abs(grade(0,4)-1.82)<.25);
  assert(deckHeight(158)>grade(158,18)+1.4);
  assert.equal(support(158,21),undefined);
  assert.equal(support(-55,-90),undefined);
});

test('Both directions stay on the public path. Each stop stands on its rendered support.',()=>{
  const body=walker(),model=compose({textured:false});
  model.group.updateMatrixWorld();
  for(const {at:[x,z],id} of world.routes[0].stops){
    assert(body.place(x,z),id);
    const y=support(x,z);
    const ray=new Raycaster(new Vector3(x,y+.42,z),new Vector3(0,-1,0),0,.6);
    const hit=ray.intersectObject(model.group)[0];
    assert(hit&&Math.abs(hit.point.y-y)<.115,id+' '+hit?.point.y+' vs '+y);
  }
  // Check each sight line independently of the movement corridor. A visitor
  // must never walk through a wall, gate post or rail on the centreline.
  const solids=model.group.children.filter(o=>o.name.startsWith('Dlhá Lúka ·'));
  assert(solids.length);
  for(let i=1;i<route.length;i++)for(const height of [.4,1.55]){
    const point=([x,z])=>new Vector3(x,support(x,z)+height,z);
    const start=point(route[i-1]),end=point(route[i]);
    const ray=new Raycaster(start,end.clone().sub(start).normalize(),0,start.distanceTo(end));
    assert.equal(ray.intersectObjects(solids).length,0,'blocked segment '+i);
  }
  assert(body.place(...route[0]));
  for(const [x,z] of [...route,...route.slice().reverse()]){
    const [a,,b]=body.eye;
    body.move(x-a,z-b);
    assert(Math.hypot(body.eye[0]-x,body.eye[2]-z)<.001,'obstruction at '+[x,z]);
  }
  model.dispose();
});

test('survey canopies keep their library identity from the bridge to the outer terrain',async t=>{
  const T=await import('three');
  const {specimen}=await import('../assets/vegetation/catalog.js');
  const {clearance}=await import('../packages/world/dlha-luka.js');
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture());
  const model=compose({textured:false});
  const layer=model.createTrees(()=>{});
  t.after(()=>{layer.dispose();model.dispose()});
  const candidates=survey.trees.filter(([x,z])=>clearance(x,z)>4&&Math.hypot(x+55,z+90)>19);
  assert.equal(layer.list.length,candidates.length);
  assert.equal(new Set(layer.list.map(r=>r.id)).size,candidates.length);
  for(const [i,r] of layer.list.entries()){
    assert.deepEqual([r.x,r.z,r.h],candidates[i]);
    assert.ok(Number.isFinite(r.y));
    assert.equal(r.asset,specimen(r.kind,r.size).id);
  }
  const camera=new T.PerspectiveCamera(50,1,.1,800);
  for(const tree of [layer.list.find(r=>clearance(r.x,r.z)<9),layer.list[0]]){
    const {x,y,z,h,asset}=tree;
    const surface=new Raycaster(new Vector3(x,y+5,z),new Vector3(0,-1,0)).intersectObject(model.group.children[0])[0];
    assert.ok(Math.abs(surface.point.y-y-.045)<.005,tree.id);
    for(const d of [300,2,300,2]){
      camera.position.set(x,y+h*.48,z+d);
      camera.updateMatrixWorld();
      layer.draw(camera,450,{},true);
      assert.equal(!!tree.active,d===2);
      assert.equal(tree.asset,asset);
      if(tree.active){
        assert.equal(tree.group.name,asset);
        assert.deepEqual(tree.group.position.toArray(),[x,y,z]);
        assert.ok(tree.layers.some(l=>l.used));
      }
    }
  }
});
