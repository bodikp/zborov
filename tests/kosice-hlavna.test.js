import {construction} from '../assets/architecture/batch.js';
import {stream,flowingWater} from '../assets/scenes/kosice-stream.js';
import {observed} from '../places/sk/localities/kosice/hlavna-fronts.js';
import evidence from '../places/sk/localities/kosice/worlds/2026/evidence.json' with {type:'json'};
import {buildStreetGround,pedestrian} from '../packages/renderer/street-ground.js';
import {kosiceGround} from '../assets/scenes/kosice-ground.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3,Triangle,Group,PerspectiveCamera,ShaderLib} from 'three';
import {resolveWorld} from '../tools/reconstruction.mjs';
import {compose} from '../assets/scenes/kosice.js';
import {extendHlavna,streetLevel,streetSpec} from '../assets/scenes/kosice-hlavna.js';
import {arrivalPose,streetPose,stops,streetViews,walkLength} from '../assets/scenes/hlavna-walk.js';
import plan from '../places/sk/localities/kosice/worlds/2026/placements.json' with {type:'json'};

test('one 2026 world adopts the square and both frontage rows',()=>{
  const world=resolveWorld('sk.kosice@2026');
  assert.deepEqual(world.parts.map(s=>s.id),['sk.kosice.cathedral-square','sk.kosice.hlavna']);
  assert.equal(new Set(plan.fronts.map(row=>row.way)).size,94);
  const photos=plan.fronts.filter(row=>row.refs.length);
  assert.equal(photos.length,82);
  const sources=new Set(evidence.sources.map(source=>source.id));
  for(const row of photos){
    if(row.address)assert.ok(observed[row.address],row.address);
    else assert.ok(streetSpec(row).church);
    assert.ok(row.refs.some(id=>sources.has(id)),row.address);
  }
  for(const n of ['7','85','105','115']){
    const row=photos.find(r=>r.address===n);
    assert.equal(streetSpec(row).levels,2);
  }
  for(const z of [-109,0,91])assert.equal(Math.abs(streetLevel(z)),0);
});

test('route returns on the opposite side, reverses in place and clears mapped trees',()=>{
  assert(walkLength>2100&&walkLength<2200);
  assert(stops.some(s=>s.name==='Námestie Maratónu mieru'&&streetPose(s.metres).eye[2]<-743));
  assert(streetPose(0).eye[2]>255&&streetPose(walkLength).eye[2]>255);
  for(let m=0;m<walkLength;m+=.25){
    const {eye,target}=streetPose(m),back=streetPose(m,true);
    assert.deepEqual(eye,back.eye);
    for(const k of [0,2])assert(Math.abs(target[k]+back.target[k]-2*eye[k])<1e-6);
    assert(Math.abs(eye[1]-streetLevel(eye[2])-1.66)<1e-6);
    for(const [x,z] of plan.lamps)assert(Math.hypot(eye[0]-x,eye[2]-z)>.7,'lamp at '+m);
    for(const [x,z] of plan.trees)assert(Math.hypot(eye[0]-x,eye[2]-z)>.8,'tree at '+m);
  }
});

test('a sampled body clears built façades, church fittings and street furniture',()=>{
  const uses=[],scene=compose({materials:false,extend:extendHlavna,placed:p=>uses.push(p)});
  const points=new Map();
  for(let m=0;m<walkLength;m+=.25){
    const [x,y,z]=streetPose(m).eye,k=Math.floor(z);
    if(!points.has(k))points.set(k,[]);
    points.get(k).push({m,x,y,z});
  }
  const tri=new Triangle(),body=new Vector3(),nearest=new Vector3();
  const hits=new Map();
  try{
    assert.equal(uses.filter(u=>u.id.startsWith('ke-hlavna-')).length,94);
    assert.equal(scene.parts.Divadlo.userData.assetId,'landmark.sk.kosice.ke-theatre');
    const gardens=uses.filter(u=>u.id.startsWith('ke-garden-'));
    assert.deepEqual(new Set(gardens.map(u=>u.key)),new Set(['bank','hedge']));
    for(const [label,part] of Object.entries(scene.parts)){
      if(label==='Trees')continue;
      for(const mesh of part.children){
        const {index,attributes:{position}}=mesh.geometry;
        for(let i=0;i<index.count;i+=3){
          const {a,b,c}=tri;
          a.fromBufferAttribute(position,index.getX(i));
          b.fromBufferAttribute(position,index.getX(i+1));
          c.fromBufferAttribute(position,index.getX(i+2));
          if(Math.min(a.y,b.y,c.y)>5||Math.max(a.y,b.y,c.y)<-1)continue;
          const left=Math.min(a.x,b.x,c.x)-.4,right=Math.max(a.x,b.x,c.x)+.4;
          for(let k=Math.floor(Math.min(a.z,b.z,c.z)-.4);k<=Math.max(a.z,b.z,c.z)+.4;k++){
            for(const {m,x,y,z} of points.get(k)??[]){
              if(x<left||x>right)continue;
              for(const drop of [0,.52,1.04]){
                body.set(x,y-drop,z);
                tri.closestPointToPoint(body,nearest);
                if(body.distanceTo(nearest)<.32)hits.set(mesh.name+Math.floor(m/4),[m,x,z]);
              }
            }
          }
        }
      }
    }
    assert.deepEqual([...hits],[]);
  }finally{scene.dispose()}
});
test('a walking body follows the entire street from either end',()=>{
  const scene=compose({materials:false,extend:extendHlavna});
  try{
    const support=kosiceGround(scene,buildStreetGround);
    // Water sits below the walking surface. Only the five mapped slabs
    // carry a full crossing, including both lips of the stone channel.
    for(const [x,z] of [[-128.45,-510],[-105.83,-440],[123.92,211]]){
      assert.equal(support(x,z),null,'open stream at '+z);
    }
    assert.equal(plan.bridges.length,5);
    for(const deck of plan.bridges){
      const [x,z]=deck.reduce(([a,c],[u,v])=>[a+u/deck.length,c+v/deck.length],[0,0]);
      for(const side of [-1,1]){
        const crossing=pedestrian(support,[x-side*1.15,z+side*.37]);
        crossing.move(side*2.3,-side*.74);
        assert.ok(Math.abs(crossing.eye[0]-x-side*1.15)<.01,'bridge at '+z);
      }
    }
    assert.equal(new Set(streetViews.map(v=>v.id)).size,8);
    for(const {id,eye:[x,,z]} of streetViews)assert.notEqual(support(x,z),null,id);
    for(const stop of stops){
      const {eye:[x,,z],target}=arrivalPose(stop);
      assert.notEqual(support(x,z),null,stop.name);
      if(stop.name==='Immaculata')assert.deepEqual(target,[-58.67,6.32,-289.64]);
    }
    for(const sign of [1,-1]){
      const start=sign===1?0:walkLength;
      const [x,,z]=streetPose(start).eye;
      const body=pedestrian(support,[x,z]);
      const blocked=[];
      for(let step=1;step<=Math.ceil(walkLength*5);step++){
        const m=start+sign*Math.min(walkLength,step/5);
        const [u,,v]=streetPose(m).eye;
        if(support(u,v)===null){
          if(!blocked.length||Math.abs(blocked.at(-1)-m)>1)blocked.push(+m.toFixed(1));
          continue;
        }
        body.move(u-body.eye[0],v-body.eye[2]);
        if(Math.hypot(body.eye[0]-u,body.eye[2]-v)>.1){
          if(!blocked.length||Math.abs(blocked.at(-1)-m)>1)blocked.push(+m.toFixed(1));
          body.place(u,v);
        }
      }
      assert.deepEqual(blocked,[]);
    }
  }finally{scene.dispose()}
});

test('photo title aliases and estimated cross-street returns survive survey updates',()=>{
  const byNumber=n=>plan.fronts.find(row=>row.address===String(n));
  for(const n of [71,73])assert(byNumber(n).refs.includes('KE-WM-54461113'));
  for(const n of [63,65])assert(byNumber(n).refs.includes('KE-WM-11379700'));
  assert(byNumber(64).refs.includes('KE-WM-43771910'));
  assert(byNumber(116).refs.includes('KE-WM-20757958'));
  assert.equal(streetSpec(byNumber(68)).levels,4);
  assert.equal(streetSpec(byNumber(116)).bays,9);
  assert.equal(streetSpec(byNumber(64)).returnWall,1);
  assert.equal(streetSpec(byNumber(66)).returnWall,-1);
  assert.equal(streetSpec(byNumber(24)).returnWall,0);
});

test('the shop threshold and upper sash sit behind the wall face',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {buildFront}=await import('../assets/architecture/townhouse.js');
  const {Group,Raycaster}=await import('three');
  const b=construction();
  const a=buildFront(b,{line:[[0,0],[12,0]],type:'merchant',recessed:true,bays:4,shops:3});
  const root=b.finish(new Group());
  const hit=(x,y)=>new Raycaster(new Vector3(x,y,3),new Vector3(0,0,-1)).intersectObject(root)[0];
  try{
    const y=a.ground+a.storey*.48;
    for(const h of [hit(1.73,y-.38),hit(2.43,1.72)]){
      assert.match(h.object.name,/glaz|glass/);
      assert(h.point.z<-.03);
    }
    assert(Math.abs(hit(3,y).point.z)<.001);
  }finally{root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}
});

test('street-facing panes reveal stock, a second entry and a solid back wall',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {buildFront}=await import('../assets/architecture/townhouse.js');
  const {shopWindows}=await import('../assets/architecture/shop-display.js');
  const {Group,Raycaster}=await import('three');
  const b=construction();
  const front=buildFront(b,{line:[[0,0],[12,0]],type:'merchant',recessed:true,bays:4,shops:3,seed:2,base:.6});
  shopWindows(b,front);
  const root=b.finish(new Group());
  try{
    for(const [x,material] of [[1.42,'boards'],[5.62,'glass']]){
      const hits=new Raycaster(new Vector3(x,front.base+1.62,3),new Vector3(0,0,-1)).intersectObject(root);
      const [pane,stock]=hits;
      assert.ok(pane.object.material.userData.windowPane&&pane.object.material.transparent);
      assert.ok(stock.object.name.endsWith(' · '+material));
      assert.ok(pane.point.z-stock.point.z>1);
      assert.ok(hits.some(h=>h.object.name.endsWith(' · render')&&h.point.z<-1.5&&h.point.z>-1.7));
    }
  }finally{root.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}
});

test('paving is cut through to the Lower Gate treads and memorial crown reaches the mapped height',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {gatePaving,lowerGate}=await import('../assets/scenes/kosice-gate.js');
  const {immaculata}=await import('../assets/scenes/kosice-immaculata.js');
  const {Group,Raycaster,Box3}=await import('three');
  const b=construction(),c=construction();
  gatePaving(b,streetLevel);
  lowerGate(b,streetLevel);
  immaculata(c,streetLevel);
  const gate=b.finish(new Group()),column=c.finish(new Group());
  try{
    const height=t=>new Raycaster(new Vector3(96.54+1.35*t,4,135.06+5.21*t),new Vector3(0,-1,0)).intersectObject(gate)[0].point.y;
    assert(height(.15)-height(.92)>2.4);
    const top=new Box3().setFromObject(column).max.y-streetLevel(-289.64);
    assert(Math.abs(top-14)<.22);
  }finally{
    for(const g of [gate,column])g.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});
  }
});

test('both unnumbered church shells keep retail fittings off the entrance',()=>{
  for(const way of [48358523,48379555]){
    const spec=streetSpec(plan.fronts.find(row=>row.way===way));
    assert(spec.church);
    assert.ok(spec.refs.includes(spec.twin?'KE-WM-180760620':'KE-WM-106479437'));
    assert.equal(spec.twin,way===48379555);
    assert.equal(spec.shop,false);
    assert.equal(spec.shops,0);
  }
});

test('spray moves as intact drops only when the fountain is visible nearby',async()=>{
  const {Group,PerspectiveCamera,ShaderLib}=await import('three');
  const {construction}=await import('../assets/architecture/batch.js');
  const {fountainSpray}=await import('../assets/architecture/fountain-spray.js');
  const batch=construction(),spray=fountainSpray(batch);
  spray.drop([0,.574,0],[2,.394,0],3,.25,.015,1.6,0xd1e4e7);
  const group=batch.finish(new Group()),mesh=group.children[0];
  try{
    spray.attach(group);
    const paths=mesh.geometry.attributes.jetPath;
    assert.equal(paths.count,4);
    for(let i=0;i<paths.count;i++)assert.deepEqual(Array.from(paths.array.slice(i*4,i*4+4)),[2,3,0,.25]);
    const shader={uniforms:{},vertexShader:ShaderLib.standard.vertexShader};
    mesh.material.onBeforeCompile(shader);
    assert.ok(shader.vertexShader.includes('transformed.xz+=jetPath.xz'));
    const camera=new PerspectiveCamera(50,1,.1,500);
    camera.position.set(0,2,12);
    const {animate}=group.userData;
    assert.equal(animate(camera,1.5),true);
    assert.equal(shader.uniforms.jetTime.value,1.5);
    camera.position.z=80;
    assert.equal(animate(camera,2),false);
    camera.position.z=-10;
    assert.equal(animate(camera,3),false);
    group.visible=false;
    camera.position.z=10;
    assert.equal(animate(camera,4),false);
    assert.equal(shader.uniforms.jetTime.value,1.5);
  }finally{mesh.geometry.dispose();mesh.material.dispose()}
});

test('the Zodiac Fountain has level water between the centre and the rim',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {fountainSpray}=await import('../assets/architecture/fountain-spray.js');
  const {zodiacFountain}=await import('../assets/scenes/kosice-zodiac.js');
  const {Group,Raycaster}=await import('three');
  const batch=construction(),spray=fountainSpray(batch);
  zodiacFountain(batch,plan.water[1],streetLevel,spray);
  const group=batch.finish(new Group());
  try{
    const glass=group.children.find(m=>m.name.endsWith(' · glass'));
    for(const dir of [-1,1]){
      const ray=new Raycaster(new Vector3(-43.61+dir*3,4,-242.62),new Vector3(0,-1,0));
      assert.ok(ray.intersectObject(glass).some(hit=>Math.abs(hit.point.y-streetLevel(-242.62)-.36)<.002));
    }
  }finally{group.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}
});

test('street shade follows tree positions across the sloping street and leaves open paving lit',async()=>{
  const {streetAmbient}=await import('../assets/scenes/kosice-ambient.js');
  const position={x:40,z:70};
  const open=streetAmbient({children:[]}),tree=streetAmbient({children:[{position}]});
  try{
    assert.equal(tree.channel,1);
    const {data,width}=tree.image;
    const sample=(x,z)=>Math.floor((z+870)*3)*width+Math.floor((x-.35*z+105)*4);
    const trunk=sample(position.x,position.z),outside=sample(position.x+6,position.z);
    assert.ok(data[trunk]<open.image.data[trunk]);
    assert.equal(data[outside],open.image.data[outside]);
    for(const [x,z] of plan.lamps)assert.ok(data[sample(x,z)]<160);
    for(const {line:[[x,z],[X,Z]]} of plan.context){
      assert.ok(data[sample((x+X)/2,(z+Z)/2)]<80);
    }
  }finally{open.dispose();tree.dispose()}
});

test('near trees share detailed sprays and restore their original crowns on disposal',async()=>{
  const {avenueLeaves}=await import('../assets/vegetation/avenue.js');
  const {streetSprays}=await import('../assets/vegetation/street-tree.js');
  const {plantTrees}=await import('../assets/scenes/urban.js');
  const {Group,PerspectiveCamera}=await import('three');
  const park=new Group(),eye=new PerspectiveCamera(65,1,.1,200);
  plantTrees(park,[[0,0],[0,1],[1,0],[2,0]],0,()=>7);
  const leaves=park.children.map(tree=>tree.getObjectByName('Leaves'));
  const base=leaves.map(mesh=>mesh.geometry);
  const crowns=avenueLeaves(park,{stride:12,sprays:streetSprays});
  crowns.select(eye);
  assert.equal(leaves[0].geometry,leaves[3].geometry);
  for(const [i,mesh] of leaves.entries()){
    const near=mesh.geometry;
    assert.ok(near.index.count>base[i].index.count);
    assert.ok(near.attributes.position.array.every(Number.isFinite));
  }
  eye.position.z=70;
  crowns.select(eye);
  assert.ok(leaves[0].geometry.index.count<base[0].index.count);
  crowns.dispose();
  for(const [i,mesh] of leaves.entries())assert.equal(mesh.geometry,base[i]);
});

test('the broad offset display at 87 and the carriage entry at 7 retain their recesses',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {buildFront}=await import('../assets/architecture/townhouse.js');
  const {Group,Raycaster}=await import('three');
  for(const address of ['7','87']){
    const spec=streetSpec(plan.fronts.find(r=>r.address===address));
    const [[x,z],[X,Z]]=spec.line,width=Math.hypot(X-x,Z-z);
    const b=construction();
    buildFront(b,{...spec,line:[[0,0],[width,0]],base:0});
    const g=b.finish(new Group());
    try{
      const hit=t=>new Raycaster(new Vector3(width*t,1.85,2),new Vector3(0,0,-1)).intersectObject(g)[0];
      if(address==='7')assert.ok(hit(.48).point.z< -1.2);
      else{
        assert.ok(hit(.15).object.material.userData.windowPane);
        assert.ok(hit(.49).object.material.userData.windowPane);
        assert.equal(hit(.61).object.material.userData.windowPane,undefined);
        assert.ok(hit(.79).object.material.userData.windowPane);
      }
    }finally{g.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}
  }
});

test('planted ground follows each sloping triangle and leaves the curb and paths bare',async()=>{
  const {formalBed}=await import('../assets/vegetation/formal-bed.js');
  const {streetLawn}=await import('../assets/scenes/kosice-hlavna.js');
  const bed=formalBed({outline:[[0,0],[4,0],[4,2],[2,2],[2,6],[0,6]],way:1},z=>.12*z);
  assert.ok(Math.abs(bed.height(1,5,.17)-.715)<1e-6);
  assert.equal(bed.height(3,4),undefined);
  assert.equal(bed.height(.1,1,.17),undefined);
  assert.equal(streetLawn(-65.12,-275.88).cover,'lawn');
  assert.equal(streetLawn(-55,-279).cover,undefined);
});

test('the balcony at 115 spans three arches with a common sill and spring line',async()=>{
  const {resolveFront,upperOpening}=await import('../assets/architecture/townhouse.js');
  const a=resolveFront(streetSpec(plan.fronts.find(r=>r.address==='115')));
  const arches=a.roundBays.map(i=>upperOpening(a,i,0));
  assert.equal(arches.length,3);
  for(const opening of arches){
    assert.ok(opening.round);
    assert.ok(Math.abs(opening.x-a.width/2)+opening.width/2<a.balconyWidth/2);
    assert.equal(opening.y,arches[0].y);
    assert.equal(opening.height,arches[0].height);
    assert.ok(opening.y-opening.height/2-a.ground<.32);
  }
});

test('adjacent upper sills on the uneven bays at 36 and 38 leave clear plaster',async()=>{
  const {houses}=await import('../places/sk/localities/kosice/fronts.js');
  const {resolveFront,upperOpening}=await import('../assets/architecture/townhouse.js');
  for(const id of ['ke-36','ke-38']){
    const a=resolveFront(houses.find(h=>h.id===id));
    for(let i=1;i<a.bays;i++){
      const left=upperOpening(a,i-1,0),right=upperOpening(a,i,0);
      assert.ok(right.x-left.x>(right.width+left.width)/2+.61,id);
    }
  }
});

test('Hlavná 22 has four pairs of windows on both upper storeys',async()=>{
  const {resolveFront,upperOpening}=await import('../assets/architecture/townhouse.js');
  const a=resolveFront(streetSpec(plan.fronts.find(r=>r.address==='22')));
  assert.equal(a.bays,8);
  for(const j of [0,1]){
    const row=Array.from({length:a.bays},(_,i)=>upperOpening(a,i,j));
    for(let i=1;i<row.length;i++){
      const gap=row[i].x-row[i-1].x-row[i].width;
      assert.ok(i%2?gap>.4&&gap<.6:gap>1.2);
    }
  }
});

test('shopfronts have a continuous aluminium band, peaked hood or full timber fascia as photographed',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {buildFront}=await import('../assets/architecture/townhouse.js');
  const {Group,Raycaster}=await import('three');
  for(const address of ['55','57','85']){
    const spec=streetSpec(plan.fronts.find(r=>r.address===address));
    const [[x,z],[X,Z]]=spec.line,w=Math.hypot(X-x,Z-z);
    const b=construction();
    buildFront(b,{...spec,line:[[0,0],[w,0]],base:0});
    const group=b.finish(new Group());
    try{
      const hit=(u,y)=>new Raycaster(new Vector3(u,y,2),new Vector3(0,0,-1)).intersectObject(group)[0];
      const head=spec.ground-1.07;
      if(address==='57'){
        // The central crest projects above the sides of the swept hood.
        const mid=w*spec.shopEdges[1]/2;
        assert.ok(hit(mid,head+.32).point.z>.37);
        assert.ok(hit(mid+2,head+.32).point.z<.3);
      }else{
        for(let i=1;i<spec.shops;i++){
          const face=hit(w*i/spec.shops,head+.26);
          assert.match(face.object.name,address==='55'?/metal/:/joinery/);
          assert.ok(face.point.z>.16);
        }
      }
      assert.ok(group.children.every(o=>o.geometry.attributes.position.array.every(Number.isFinite)));
    }finally{group.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}
  }
});

test('the weathered street keeps double glazing on display units and the original sash treatment above',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {buildFront}=await import('../assets/architecture/townhouse.js');
  const {weathered}=await import('../assets/architecture/wall-weathering.js');
  const {Group}=await import('three');
  const spec=streetSpec(plan.fronts.find(row=>row.address==='106'));
  const batch=construction();
  const a=buildFront(weathered(batch),{...spec,base:0});
  const group=batch.finish(new Group());
  try{
    const glass=group.children.find(o=>o.material.userData.windowPane);
    const {position,glassInterfaces}=glass.geometry.attributes;
    assert.deepEqual(new Set(glassInterfaces.array),new Set([1,4]));
    for(let i=0;i<position.count;i++)
      assert.equal(glassInterfaces.getX(i),position.getY(i)<a.ground?4:1);
  }finally{group.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}
});

test('the hotel steps back above its podium and the northern corner rises above the street wall',async()=>{
  const {squareEdges}=await import('../assets/scenes/kosice-ends.js');
  const {construction}=await import('../assets/architecture/batch.js');
  const {Group}=await import('three');
  const peak=(way,limit=Infinity)=>{
    const row=plan.context.find(r=>r.way===way);
    const [[x,z],[X,Z]]=row.line,w=Math.hypot(X-x,Z-z);
    const group=new Group(),b=construction();
    squareEdges(b,[row],streetLevel);
    b.finish(group);
    let roof=0;
    for(const mesh of group.children){
      const p=mesh.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const behind=((p.getX(i)-x)*(Z-z)-(p.getZ(i)-z)*(X-x))/w;
        if(behind<limit)roof=Math.max(roof,p.getY(i)-streetLevel(z));
      }
      mesh.geometry.dispose();mesh.material.dispose();
    }
    return roof;
  };
  const podium=peak(27037739,26),tower=peak(27037739),cap=peak(51706853);
  assert.ok(podium>10&&podium<12);
  assert.ok(tower>44&&tower<50);
  assert.ok(cap>23&&cap<29);
});

test('western tramway continues across the square and both cycle lanes span Hlavná',()=>{
  const west=plan.rails.find(line=>line[0][1]===-109&&line.at(-1)[1]===91);
  assert.deepEqual(west[0],plan.rails[2].at(-1));
  assert.deepEqual(west.at(-1),plan.rails[3][0]);
  assert.equal(plan.cycleways.length,2);
  for(const line of plan.cycleways){
    assert(Math.min(...line.map(p=>p[1]))<-750);
    assert(Math.max(...line.map(p=>p[1]))>250);
  }
});

test('flow advances near visible water and preserves the fountain animation',()=>{
  const b=construction(),group=new Group(),garden=new Group();
  stream(b,streetLevel,plan);
  b.finish(group,undefined,{label:'channel'});
  const camera=new PerspectiveCamera(55,1.5,.05,500);
  garden.userData.animate=(_camera,seconds)=>seconds===4;
  flowingWater(group,garden);
  const shader={...ShaderLib.standard,uniforms:{}};
  group.children.find(m=>m.name.endsWith(' · glass')).material.onBeforeCompile(shader);
  camera.position.set(-130,2.46,-510);
  camera.lookAt(-126.4,.73,-504);
  assert.equal(garden.userData.animate(camera,1.25),true);
  assert.equal(shader.uniforms.streamTime.value,1.25);
  camera.position.set(0,2,0);
  assert.equal(garden.userData.animate(camera,2),false);
  assert.equal(shader.uniforms.streamTime.value,1.25);
  group.visible=false;
  assert.equal(garden.userData.animate(camera,3),false);
  assert.equal(garden.userData.animate(camera,4),true);
});

test('church windows cover the wall and only St Anthony has three street doors',async()=>{
  const {buildFront}=await import('../assets/architecture/townhouse.js');
  const {churchFront}=await import('../assets/scenes/kosice-churches.js');
  const {Raycaster,Box3}=await import('three');
  for(const way of [48358523,48379555]){
    const b=construction(),spec=streetSpec(plan.fronts.find(row=>row.way===way));
    const [[x,z],[X,Z]]=spec.line,w=Math.hypot(X-x,Z-z);
    const a=buildFront(b,{...spec,base:0,line:[[-w/2,0],[w/2,0]]},churchFront);
    const root=b.finish(new Group());
    try{
      const material=(u,h)=>new Raycaster(new Vector3(u,h,3),new Vector3(0,0,-1))
        .intersectObject(root)[0].object.name.split(' · ').at(-1);
      assert.equal(material(.32,1.26),'boards');
      if(a.twin){
        for(const u of [-3.12,0,3.12])assert.equal(material(u+.32,7.36),'glass');
        for(const s of [-1,1])assert.equal(material(s*w*.342,1.26),'dressedCourse');
      }else{
        for(const s of [-1,1])assert.equal(material(s*w*.342+.32,1.26),'boards');
        for(const y of [10.66,a.eave+1.54])assert.equal(material(.16,y+.16),'metal');
        assert(Math.abs(new Box3().setFromObject(root).max.y-50)<.6);
      }
    }finally{
      for(const m of root.children){m.geometry.dispose();m.material.dispose()}
    }
  }
});
