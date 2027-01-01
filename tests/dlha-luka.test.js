import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveWorld} from '../tools/reconstruction.mjs';
import {visitorPlan} from '../tools/visitor-plan.mjs';
import {walker,route,grade,support,deckHeight,bridge,distance} from '../packages/world/dlha-luka.js';
import {compose,property,properties,plotPlans} from '../assets/scenes/dlha-luka.js';
import {intersects,segment} from '../assets/architecture/site-plan.js';
import {spatial} from '../assets/architecture/sites.js';
import frontage from '../places/sk/localities/dlha-luka/frontage.json' with {type:'json'};
import survey from '../places/sk/localities/dlha-luka/survey.json' with {type:'json'};
import {MeshBVH} from 'three-mesh-bvh';
import {Ray,DoubleSide,Raycaster,Vector3,PerspectiveCamera} from 'three';

const world=resolveWorld('sk.dlha-luka@2026');
test('Dlhá Lúka keeps one independent walk and one dedicated church',()=>{
  assert.deepEqual(visitorPlan(world.id).start,{year:2026,place:'panska'});
  assert.equal(world.routes.length,1);
  assert.deepEqual(world.parts.flatMap(s=>s.instances.map(i=>i.asset)),['landmark.sk.dlha-luka.anna.2026']);
  assert.equal(survey.lots.length,1031);
  assert.equal(new Set(survey.lots.map(l=>l.id)).size,1031);
  for(const l of survey.lots)assert(Number.isFinite(property(l).eave));
  assert(Math.abs(grade(0,4)-1.82)<.25);
  assert(deckHeight(158)>grade(158,18)+1.4);
  assert.equal(support(158,21),undefined);
  assert.equal(support(-55,-90),undefined);
});

test('Both directions stay on the public path. Each stop stands on its rendered support.',()=>{
  const model=compose({textured:false}),body=walker(model.walkingHeight);
  const camera=new PerspectiveCamera();
  const ids=()=>new Set(model.group.children.filter(o=>o.isGroup).flatMap(g=>
    g.children.flatMap(o=>o.geometry.userData.parts?.map(p=>p.id)??[])));
  const outer=[...properties()].find(p=>p.house&&Math.abs(p.lot.at[1])>850).lot;
  for(const [x,z] of [outer.at,[0,0],outer.at,[0,0]]){
    camera.position.set(x,grade(x,z)+2,z);
    assert(model.detail.update(camera,400));
    assert.equal(ids().has(outer.id),x===outer.at[0]);
  }
  model.group.updateMatrixWorld();
  for(const {at:[x,z],id} of world.routes[0].stops){
    assert(body.place(x,z),id);
    const y=model.walkingHeight(x,z);
    const ray=new Raycaster(new Vector3(x,y+.42,z),new Vector3(0,-1,0),0,.6);
    const hit=ray.intersectObject(model.group)[0];
    assert(hit&&Math.abs(hit.point.y-y)<.002,id+' '+hit?.point.y+' vs '+y);
  }
  // Compare against the actual terrain and street meshes independently
  // of the grid interpolation and the visitor's spatial index.
  const down=new Ray(new Vector3(),new Vector3(0,-1,0));
  const tree=o=>new MeshBVH(o.geometry,{indirect:true});
  const ground=tree(model.group.children[0]);
  assert.equal(model.margins.length,135);
  const trunks=model.trees.map(({x,z})=>segment([x,z],[x,z],.35));
  const gates=model.margins.flatMap(({plan,point})=>plan.roads.map(({path,width})=>{
    const at=section=>{const [x,,z]=point(...section);return [x,z]};
    return segment(at(path[0]),at(path.at(-1)),width/2);
  }));
  const beds=model.margins.flatMap(m=>m.low);
  assert(beds.length);
  for(const bed of beds){
    assert(!trunks.some(q=>intersects(q,bed.run)),bed.id+' overlaps a tree');
    assert(!gates.some(q=>intersects(q,bed.run)),bed.id+' blocks a gate');
  }
  // Check the final triangles, independently of the routing algorithm.
  // A straight connection to a side door used to go through the house.
  // Re-entrant walls can leave a valid path inside the bounding box.
  // Check each rendered triangle against the actual selected wall ring.
  const lots=spatial(survey.lots.map(({id,at:[x,z],width:w,depth:d})=>
    ({x,z,w,d,ring:model.sites.get(id).ring})));
  const built=new Set();
  for(const {geometry:g} of model.group.children){
    const parts=g?.userData.parts;
    if(!parts)continue;
    const p=g.attributes.position;
    for(const [j,{first,id}] of parts.entries()){
      if(!id.endsWith('.path')&&!id.endsWith('.drive')&&!id.endsWith('/parking'))continue;
      const end=parts[j+1]?.first??g.index.count/3;
      for(let i=3*first;i<3*end;i+=3){
        const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2);
        const area=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a));
        if(Math.abs(area)<1e-5)continue; // Vertical bedding
        assert(area>0,id+' faces down');
        const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
        assert(!lots.hit({x,z,w:0,d:0},(_,l)=>{
          if(Math.hypot(x-l.x,z-l.z)>Math.hypot(l.w,l.d)/2+.5)return false;
          let inside=false;
          for(let k=0;k<l.ring.length;k++){
            const a=l.ring[k],b=l.ring[(k+1)%l.ring.length];
            if(distance(x,z,a,b)<.03)return false;
            if((a[1]>z)!==(b[1]>z)&&x<a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]))inside=!inside;
          }
          return inside;
        }),id+' inside a building');
        built.add(id);
      }
    }
  }
  assert.deepEqual(model.access.filter(e=>!e.drive).map(e=>e.id),model.margins.map(p=>p.id));
  assert(model.access.some(e=>e.drive&&e.line));
  assert(built.size>100);
  // An obstructed flight must not silently move a raised door down to the lawn.
  const raised=model.access.find(e=>e.id==='70825150'&&!e.drive);
  assert(raised.steps>0&&raised.sill-raised.ground>.5);
  for(const e of model.access){
    assert.equal(built.has(e.id+(e.drive?'.drive':'.path')),!!e.line,e.id);
    if(e.line&&!e.drive){
      down.origin.set(e.toe[0],e.ground+3,e.toe[1]);
      const y=ground.raycastFirst(down,DoubleSide).point.y;
      assert(Math.abs(e.ground-y-.048)<.01,e.id+' stair misses the graded approach');
    }
    if(e.line)assert.deepEqual(e.line.at(-1),e.gate.end);
    else assert(e.reason,e.id);
  }
  for(const {id,point} of model.margins){
    const [x,y,z]=point(0,0,0);
    down.origin.set(x,y+2,z);
    assert(Math.abs(ground.raycastFirst(down,DoubleSide)?.point.y-y)<.001,id);
  }
  const ways=new Set(survey.ways.map(w=>w.id).concat('church-court'));
  const roads=model.group.children.filter(o=>/ · (asphalt|paving|court|stripe|plain)$/.test(o.name)
    &&o.geometry.userData.parts?.some(p=>ways.has(p.id))).map(tree);
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[c,d]=route[i],n=Math.ceil(Math.hypot(c-a,d-b)*4);
    for(let j=0;j<n;j++){
      const x=a+(c-a)*j/n,z=b+(d-b)*j/n,y=model.walkingHeight(x,z);
      down.origin.set(x,y+1,z);
      const top=Math.max(...roads.map(r=>r.raycastFirst(down,DoubleSide)?.point.y??-Infinity));
      assert(Math.abs(top-y)<.002,'street support '+[x,z,y,top]);
    }
  }
  // Sample joins and both sides of the navigable deck, including
  // the first paving slab beyond each abutment.
  const [[east,ez],[west,wz]]=bridge;
  const underfoot=model.group.children.filter(o=>o.name.endsWith(' · paving'));
  for(const x of [west-1.6,west-.18,west+.08,157.4,east-.08,east+.18,east+1.6]){
    for(const offset of [-.6,0,.6]){
      const i=route.findIndex(([u])=>u<x);
      const [a,b]=route[i-1],[c,d]=route[i];
      const z=b+(x-a)*(d-b)/(c-a)+offset;
      const y=model.walkingHeight(x,z);
      const ray=new Raycaster(new Vector3(x,y+.2,z),new Vector3(0,-1,0),0,.4);
      const hit=ray.intersectObjects(underfoot)[0];
      assert(hit&&Math.abs(hit.point.y-y)<.002,'bridge step '+[x,z,y,hit?.point.y]);
    }
  }
  for(const [x,z] of bridge)assert(Math.abs(support(x-.01,z)-support(x+.01,z))<.005);
  const water=model.group.children.find(o=>o.name.endsWith(' · basinWater'));
  const level=(x,z)=>new Raycaster(new Vector3(x,0,z),new Vector3(0,-1,0)).intersectObject(water)[0].point.y;
  assert(Math.abs(level(154,18)-level(161,18))<.005);
  assert(level(157,33)-level(157,39)>.55);
  assert(body.place(157.4,18.1));
  const old=body.eye;
  assert.equal(body.place(157.4,20),false);
  assert.deepEqual(body.eye,old);

  // Check each sight line independently of the movement corridor. A visitor
  // must never walk through a wall, gate post or rail on the centreline.
  const solids=[];
  model.group.traverse(o=>{if(o.name.startsWith('Dlhá Lúka ·'))solids.push(o)});
  assert(solids.length);
  for(let i=1;i<route.length;i++)for(const height of [.4,1.55]){
    const point=([x,z])=>new Vector3(x,model.walkingHeight(x,z)+height,z);
    const start=point(route[i-1]),end=point(route[i]);
    const ray=new Raycaster(start,end.clone().sub(start).normalize(),0,start.distanceTo(end));
    assert.equal(ray.intersectObjects(solids).length,0,'blocked segment '+i);
  }
  assert(body.place(...route[0]));
  for(const [x,z] of [...route,...route.slice().reverse()]){
    const [a,,b]=body.eye;
    const steps=Math.ceil(Math.hypot(x-a,z-b)/.15);
    for(let i=0;i<steps;i++){
      const y=body.eye[1];
      body.move((x-a)/steps,(z-b)/steps);
      const [u,h,v]=body.eye;
      assert(Math.abs(h-y)<.16,'step at '+[u,v]+' of '+(h-y));
      assert.equal(h,model.walkingHeight(u,v)+1.62);
    }
    assert(Math.hypot(body.eye[0]-x,body.eye[2]-z)<.001,'obstruction at '+[x,z]);
  }
  model.dispose();
});

test('survey canopies keep their library identity from the bridge to the outer terrain',async t=>{
  const T=await import('three');
  const {specimen}=await import('../assets/vegetation/catalog.js');
  const {clearance}=await import('../packages/world/dlha-luka.js');
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture({width:1,height:1}));
  const model=compose({textured:false});
  const layer=model.createTrees(()=>{});
  t.after(()=>{layer.dispose();model.dispose()});
  const candidates=survey.trees.filter(([x,z])=>clearance(x,z)>4&&Math.hypot(x+55,z+90)>19);
  candidates.push(...frontage.birches,...frontage.bankTrees);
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

test('Property selection and access follow the survey independently of camera or route',()=>{
  const all=[...properties()];
  assert.equal(all.length,1030);
  assert.equal(all.filter(p=>p.pavilion).length,1);
  // The southern industrial roof crosses the study limit. Its centre
  // alone would exclude it, and clipping would lose the rear wall.
  const edge=all.find(p=>p.lot.id==='1234309509');
  assert.equal(edge.lot.kind,'industrial');
  assert(!edge.house&&!edge.pavilion);
  assert.deepEqual([Math.min(...edge.lot.ring.map(p=>p[1])),Math.max(...edge.lot.ring.map(p=>p[1]))],[1215.1,1277.23]);
  const way=id=>survey.ways.find(w=>w.id===id).points;
  const joins=([x,z],line)=>line.some(([u,v])=>x===u&&z===v);
  assert(joins(way('1234309507')[0],way('1234309508')));
  assert(joins(way('1234309508')[0],way('368586939')));
  for(const {lot,house,pavilion} of all){
    if(pavilion){assert.equal(lot.id,'70825895');continue}
    assert.equal(house?.template,property(lot).house?.template,lot.id);
  }
  const plots=plotPlans();
  assert.equal(new Set(plots.map(p=>p.id)).size,plots.length);
  assert(plots.length>120);
  for(const {plan,point,planted} of plots){
    for(const r of plan.roads){
      assert(!plan.clear(r.x,plan.gateZ));
      assert(r.path.every(p=>point(...p).every(Number.isFinite)));
    }
    for(const plant of planted)assert(plan.clear(plant.p,-.96,plant.width/2));
  }
});

test('St Anne’s boundary stays off Hlavná, its pavement and the approach',()=>{
  const lines=['378311566','436930810'].map(id=>survey.ways.find(w=>w.id===id).points);
  const near=(x,z,path)=>Math.min(...path.slice(1).map((p,i)=>distance(x,z,path[i],p)));
  for(const line of frontage.churchyard.boundary){
    for(let i=1;i<line.length;i++)for(let j=0;j<=100;j++){
      const [x,z]=line[i].map((v,k)=>v+(line[i-1][k]-v)*j/100);
      assert(near(x,z,lines[0])>3.6+.28);
      assert(near(x,z,lines[1])>.85+.28);
      assert(near(x,z,frontage.churchyard.approach)>1.4+.28);
    }
  }
});
