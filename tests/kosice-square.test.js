import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,Vector3,Raycaster} from 'three';
import {compose,shots,square,westernFronts} from '../assets/scenes/kosice.js';
import {elisabeth} from '../assets/architecture/ke-elisabeth.js';
import {partAt} from '../assets/architecture/batch.js';
import {archedShops} from '../assets/architecture/arched-shops.js';
import {resolveFront,types} from '../assets/architecture/townhouse.js';
import {createRegistry} from '../packages/catalogue/registry.js';
import {civicTile,civicFinishes,civicModels} from '../assets/materials/civic.js';
import {frontageView} from '../apps/asset-lab/square-camera.js';
import {houses} from '../places/sk/localities/kosice/fronts.js';
import {cathedralPlan} from '../apps/asset-lab/cathedral-study.js';
import {lines,trees,alzbetina} from '../places/sk/localities/kosice/plan.js';
import {listedScenes} from '../tools/reconstruction.mjs';
import {kosicePhotos} from '../places/sk/localities/kosice/inventory.mjs';

test('Košice uses canonical reviewed photos, including the two nave directions',()=>{
  const {rows,sets}=kosicePhotos();
  const checked=new Set(rows.filter(r=>r.review.use==='Thumbnail').map(r=>r.id));
  const refs=new Set(houses.flatMap(h=>h.refs));
  assert(refs.size>=19);
  assert(sets.some(s=>s.name==='Hlavná · house types'&&s.ids.length>=20));
  assert(sets.some(s=>s.name==='Cathedral · square and roof'&&s.ids.length>=20));
  for(const shot of Object.values(shots)){
    assert(shot.refs.length>=2);
    for(const id of shot.refs)refs.add('KE-'+id);
  }
  for(const id of refs)assert(checked.has(id),id);
  assert(shots.nave.eye[0]<shots.nave.target[0]);
  assert(shots.organ.eye[0]>shots.organ.target[0]);
  for(const file of ['places.html','catalogue.js']){
    const text=readFileSync(new URL('../apps/asset-lab/'+file,import.meta.url),'utf8');
    assert.equal(listedScenes().filter(s=>s.key==='kosice'&&s.href==='square.html#square').length,1);
    for(const [,key] of text.matchAll(/square\.html#(\w+)/g))
      assert(Object.hasOwn(shots,key)||key==='finishes',key);
  }
});

test('the town supplies street lines and overrides without changing the reusable families',()=>{
  assert.deepEqual(new Set(houses.map(h=>h.type)),new Set(Object.keys(types)));
  assert.equal(new Set(houses.map(h=>h.id)).size,houses.length);
  assert.equal(houses.filter(h=>h.way).length,Object.keys(lines).length);
  for(const h of houses){
    const front=resolveFront(h),[[x,z],[u,v]]=h.line;
    assert.equal(front.width,Math.hypot(x-u,z-v));
    assert(front.width>4&&front.width<50&&front.eave>7&&front.eave<20);
    if(h.way)assert.deepEqual(lines[h.id.slice(3)].line,h.line);
  }
  const spec={type:'tenement',line:[[0,0],[12,0]]};
  assert(!resolveFront({...spec,balcony:false}).balcony);
  assert(resolveFront(spec).balcony);
  assert.throws(()=>resolveFront({...spec,line:[[1,1],[1,1]]}));
});

test('the Photo Lab shows both mapped street edges beside the three western stations',()=>{
  const {buildings}=cathedralPlan();
  assert.equal(alzbetina.way,919283019);
  const matches=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-5;
  for(const [side,a,b] of [['south',7,9],['south',5,6],['north',5,4],['north',7,6]]){
    const edge=alzbetina[side];
    assert(buildings.some(([u,v])=>matches(u,edge[a])&&matches(v,edge[b])));
  }
});

test('the Alžbetina roofs step down from No. 3 and the long Hlavná return',async()=>{
  const {streetSurface}=await import('../places/sk/localities/kosice/street-surface.mjs');
  const fronts=[...westernFronts()].map(resolveFront);
  assert.equal(new Set(fronts.map(f=>f.address)).size,11);
  const {sets}=kosicePhotos();
  const refs=sets.find(s=>s.name==='Alžbetina · shopfronts');
  assert.equal(refs.ids.length,14);
  const samples=fronts.map(({x,z,width,angle})=>[
    x+width*.37*Math.cos(angle)+2*Math.sin(angle),
    z+width*.37*Math.sin(angle)-2*Math.cos(angle)
  ]);
  const {lines,heights}=streetSurface(samples);
  assert.equal(lines.length,13);
  for(const [i,h] of heights.entries()){
    const expected=[15,11.4,10.2,10.1,10.8,17.2,9.7,10,11.5,11.1,10.3][i];
    assert(Math.abs(h-expected)<1.3,fronts[i].address+' roof at 2 m depth '+h);
  }
  assert(fronts[0].attic&&fronts[1].gable);
  assert.deepEqual(fronts.map(f=>f.levels),[3,2,2,2,2,3,2,2,2,2,2]);
});

test('arched shop bays stay within the named parcel and cannot overlap',()=>{
  const selected=houses.map(resolveFront).filter(h=>h.archedShops);
  assert.deepEqual(selected.map(h=>h.id),['ke-36']);
  const [front]=selected;
  assert.equal(front.shops,0);
  for(const bays of [[[-.05,.15]],[[.98,.2]],[[.25,.2],[.4,.2]],[[.5,0]]]){
    assert.throws(()=>archedShops({},{...front,archedShops:bays}),/Overlapping fanlights ke-36/);
  }
});

test('the composed square resolves public keys, canonical IDs and previous exports',()=>{
  const cathedral=JSON.parse(readFileSync('places/sk/localities/kosice/landmarks/ke-elisabeth/2026/asset.json'));
  const registry=createRegistry([cathedral,...civicModels]);
  const scene=JSON.parse(readFileSync('places/sk/localities/kosice/worlds/2026/parts/cathedral-square/part.json'));
  assert.equal(registry.get('ke-elisabeth').id,elisabeth.assetId);
  assert.equal(registry.get('sk.kosice.ke-elisabeth@2026').id,elisabeth.assetId);
  assert.equal(registry.get('sk.kosice.ke-elisabeth').id,elisabeth.assetId);
  assert(scene.instances.some(i=>i.asset===elisabeth.assetId&&!('version' in i)));
  assert.equal(registry.list('material.paving').length,3);
  for(const [key,finish] of Object.entries(civicFinishes)){
    const file='assets/'+finish.id.replaceAll('.','/')+'/asset.json';
    const record=JSON.parse(readFileSync(file));
    assert.equal(record.id,finish.id);
    assert.equal(record.entry.key,key);
    assert.equal(registry.get(key).id,finish.id);
    const legacy=finish.id.replace('material.','civic-finishes.');
    assert.equal(registry.get(legacy).entry.key,key);
  }
});

test('civic recipes produce repeatable base, normal and packed maps',()=>{
  const ids=Object.values(civicFinishes).map(f=>f.id);
  assert.equal(new Set(ids).size,ids.length);
  assert(ids.every(id=>/^material\.[a-z]+\.[a-z]+\.[a-z-]+$/.test(id)));
  for(const [id,{repeat}] of Object.entries(civicFinishes)){
    assert(repeat>0);
    const a=civicTile(id,256),b=civicTile(civicFinishes[id].id,256);
    for(const channel of ['rgb','normal','ormh']){
      assert.equal(a[channel].length,256*256*4);
      assert.deepEqual(a[channel],b[channel]);
      assert(new Set(a[channel]).size>2);
    }
  }
});

test('one 200 m scene has clear inspection cameras for the cathedral and all frontages',()=>{
  const {group,parts,dispose}=compose({materials:false});
  group.updateMatrixWorld(true);
  try{
    const [x,,z]=square.centre;
    assert.equal(square.size,200);
    assert.equal(parts.Trees.children.length,trees.length);
    for(const [i,[x,z,observed]] of trees.entries()){
      if(!observed?.crownWidth)continue;
      const tree=parts.Trees.children[i],g=tree.getObjectByName('Leaves').geometry;
      assert.equal(tree.position.x,x);
      assert.equal(tree.position.z,z);
      const size=g.boundingBox.getSize(new Vector3());
      assert(Math.abs(Math.max(size.x,size.z)*tree.scale.x-observed.crownWidth)<1e-6);
      assert.equal(tree.scale.z,tree.scale.x);
    }
    assert.equal(group.children.length,Object.keys(parts).length);
    const bounds=new Box3().setFromObject(parts['St Elisabeth']);
    assert(Math.abs(bounds.max.y-elisabeth.anchors.tower[1])<.5);
    assert(bounds.containsPoint(new Vector3(...elisabeth.anchors.crossing)));
    for(const part of ['St Elisabeth','St Michael','Urban Tower','Hlavná']){
      const {min,max}=new Box3().setFromObject(parts[part]);
      assert(min.x>=x-100&&max.x<=x+100&&min.z>=z-100&&max.z<=z+100,part);
    }
    // All six MP-180 routes below No. 8 and No. 13 must remain open at head
    // height along the whole mapped length, in either direction.
    const passage=parts['Alžbetina · context'];
    assert.equal(Object.keys(alzbetina.bocna).length,3);
    assert.equal(Object.keys(alzbetina.masiarska).length,3);
    for(const [id,ends] of Object.entries({...alzbetina.bocna,...alzbetina.masiarska})){
      for(const y of [.37,1.8,['48286985','48358410'].includes(id)?3.3:2.14]){
        const [p,q]=ends.map(([x,z])=>new Vector3(x,y,z));
        const d=q.clone().sub(p),length=d.length();
        const ray=new Raycaster(p,d.normalize(),0,length);
        const [hit]=ray.intersectObject(passage,true);
        assert(!hit,id+' closed by '+(hit&&partAt(hit))+' at '+y);
      }
    }
    // First sash to the left when looking back through Bočná.
    // The plain wall of No. 10 used to clip its glass.
    const south=[...westernFronts()].find(row=>row.address==='house-8');
    const {angle:theta,x:x0,z:z0}=resolveFront(south);
    const sidePoint=(u,d)=>new Vector3(x0+u*Math.cos(theta)+d*Math.sin(theta),
      2.01,z0+u*Math.sin(theta)-d*Math.cos(theta));
    const sideRay=new Raycaster(sidePoint(16.03,12.801),new Vector3(Math.cos(theta),0,Math.sin(theta)));
    const [sash]=sideRay.intersectObject(passage,true);
    assert.equal(partAt(sash),'sk.kosice.cathedral-square.alzbetina.bocna.returns');
    assert(sash.object.name.endsWith(' · glass'),sash.object.name);
    // The roadway used to stop as a rectangle in front of the arch.
    const crossing=alzbetina.crossing;
    for(let j=1;j<crossing.length;j++){
      const [x,z]=crossing[j-1],[u,v]=crossing[j];
      const ray=new Raycaster(new Vector3((x+u)/2,.4,(z+v)/2),new Vector3(0,-1,0));
      const [road]=ray.intersectObject(passage,true);
      assert.equal(partAt(road),'sk.kosice.cathedral-square.alzbetina.street.crossing');
      assert(Math.abs(road.point.y-.046)<.001);
    }
    const roof=new Raycaster(new Vector3(-89.725,1.65,42.84),new Vector3(0,1,0));
    const [hit]=roof.intersectObject(passage,true);
    assert.equal(partAt(hit),'sk.kosice.cathedral-square.alzbetina.south.frontage.house-8.passage.vault');
    assert(hit.point.y>3.79&&hit.point.y<4.02);
    const cast=({eye,target,fov})=>{
      const p=new Vector3(...eye),v=new Vector3(...target).sub(p);
      assert(fov>0&&fov<110&&v.length()>1);
      const ray=new Raycaster(p,v.clone().normalize(),0,200);
      return {hit:ray.intersectObject(group,true)[0],aim:v.length()};
    };
    for(const [name,view] of Object.entries(shots)){
      const {hit}=cast(view);
      assert(hit?.distance>2,name);
      const subject=['market','east','palace'].includes(name)?'Hlavná':'St Elisabeth';
      assert.equal(hit.object.parent.name,subject,name);
    }
    const front=resolveFront(houses.find(h=>h.id==='ke-36'));
    const {angle,width}=front,c=Math.cos(angle),s=Math.sin(angle);
    // Three separate fanlights retain the parcel key. The left bay
    // is farther from the centre than the two to the right.
    for(const [t,glass] of [[.215,true],[.399,false],[.583,true],[.701,false],[.804,true]]){
      const eye=new Vector3(front.x+c*t*width-3*s,2.632,front.z+s*t*width+3*c);
      const [hit]=new Raycaster(eye,new Vector3(s,0,-c)).intersectObject(parts['Hlavná']);
      assert.equal(partAt(hit),'ke-36');
      assert.equal(hit.object.name.endsWith(' · glass'),glass,'Fanlight at '+t);
    }
    const neighbours=Object.values(parts).filter(p=>p!==parts.Square);
    for(const h of houses){
      const {hit,aim}=cast(frontageView(resolveFront(h),neighbours));
      assert.equal(hit?.object.parent.name,'Hlavná',h.id);
      assert(Math.abs(aim-hit.distance)<1.55,h.id+' obstructed');
    }
  }finally{dispose()}
});

test('grid sampler reports the same named roof and top height as a vertical ray',async()=>{
  const {roofSurface}=await import('../places/sk/localities/kosice/roof-surface.mjs');
  const {partAt}=await import('../assets/architecture/batch.js');
  const pts=[[38.51,-9.3],[29,-11.6],[48.32,-7.5],[20.3,-21.7],[81,10],
    [38.704,-9.497],[38.31,-9.8],[40.24,-9.93],[38.7,-9.18]];
  const hits=roofSurface(pts);
  const spire='landmark.sk.kosice.ke-elisabeth.exterior.roof.crossing-spire';
  assert.equal(hits[5].id,spire+'.needle.finial.cross');
  assert(Math.abs(hits[5].y-55.2)<1e-4);
  assert.equal(hits[6].id,spire+'.needle');
  assert.equal(hits[7].id,spire+'.lantern.louvres');
  assert.equal(hits[8].id,spire+'.needle.finial.cross');
  assert(hits[8].y<54.9);
  const {parts,group,dispose}=compose({materials:false});
  group.updateMatrixWorld(true);
  try{
    // The square must not bury the cathedral steps. Sample the run
    // outside the porch and the diagonal flight beyond the choir.
    for(const [x,z,X,Z] of [[44.65,16.77,45.17,18.28],[58.875,9.84,59.81,11.175]]){
      for(let i=0;i<=5;i++){
        const t=(i-.5)/4;
        const ray=new Raycaster(new Vector3(x+(X-x)*t,.6,z+(Z-z)*t),new Vector3(0,-1,0));
        const [hit]=ray.intersectObjects([parts.Square,parts['St Elisabeth']]);
        assert(hit&&Math.abs(hit.point.y+i*.18)<1e-4,'south stair level '+i);
      }
    }
    const westFace=(y,z)=>new Raycaster(new Vector3(12,y,z),new Vector3(1,0,0))
      .intersectObject(parts['St Elisabeth'])[0].point.x;
    for(const y of [21.5,29.3,35.7])
      assert(westFace(y,-21.46)-westFace(y,-20.42)>.36,'belfry reveal at '+y);
    for(const [i,[x,z]] of pts.entries()){
      const [hit]=new Raycaster(new Vector3(x,80,z),new Vector3(0,-1,0)).intersectObject(parts['St Elisabeth']);
      if(!hit){assert.equal(hits[i],null);continue}
      assert.equal(hits[i].id,partAt(hit));
      assert(Math.abs(hits[i].y-hit.point.y)<1e-5);
    }
  }finally{dispose()}
});

test('Matthias has a south transom, a continuous west opening and a recessed gallery',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {matthiasTower}=await import('../assets/architecture/ke-elisabeth-matthias.js');
  const {partId}=await import('../assets/architecture/ke-elisabeth-parts.js');
  const {Group}=await import('three');
  const batch=construction();
  matthiasTower(batch);
  const tower=batch.finish(new Group()),bounds=new Box3().setFromObject(tower);
  const south=(x,y)=>new Raycaster(new Vector3(x,y,12),new Vector3(0,0,-1)).intersectObject(tower)[0];
  const west=(z,y)=>new Raycaster(new Vector3(9,y,z),new Vector3(1,0,0)).intersectObject(tower)[0];
  try{
    // Include the seams. A second translation of the cap ridges once
    // sent them across the nave while leaving the peak at the right height.
    assert.equal(bounds.max.y,34.5);
    assert(bounds.min.x>13&&bounds.max.x<25&&bounds.min.z>-2&&bounds.max.z<10);
    for(const y of [14.17,16.25]){
      const pane=south(20.32,y);
      assert.match(pane.object.name,/ · glass$/);
      assert(Math.abs(pane.point.z-6.66)<.01);
      assert.match(south(20.04,y).object.name,/ · carvedStone$/);
    }
    assert.match(south(20.32,15.46).object.name,/ · carvedStone$/);
    assert.match(west(3.42,15.46).object.name,/ · glass$/);
    const shield=south(20.04,23.45),opening=south(21.43,23.45);
    assert.equal(partAt(shield),partId('exterior.tower.matthias.gallery'));
    assert.equal(partAt(opening),partAt(shield));
    assert(shield.point.z-opening.point.z>1);
    assert.match(opening.object.name,/ · dressedCourse$/);
    let depth=10;
    for(const y of [2.14,8.38,13.57,20.17]){
      const toe=south(17.284,y);
      assert.equal(partAt(toe),partId('exterior.tower.matthias.buttresses'));
      assert(toe.point.z<depth&&toe.point.z>7.24);
      depth=toe.point.z;
    }
  }finally{
    for(const m of tower.children){m.geometry.dispose();m.material.dispose()}
  }
});

test('painted lights start at the jamb on both flanks and preserve the choice of panel',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {paintedPanel}=await import('../assets/architecture/gothic.js');
  const {wall,elevation}=await import('../assets/architecture/stonework.js');
  const {Group}=await import('three');
  const {span}=await import('../assets/materials/catalog.js');
  const batch=construction();
  for(const angle of [0,Math.PI,-1.16,2.71])
    for(let k=0;k<8;k++)paintedPanel(elevation(batch,wall(72.8,-9.5,angle)),k,0,8,.145,.69,1.13);
  const group=batch.finish(new Group());
  assert.equal(group.children.length,1);
  const [{geometry,material}]=group.children;
  const uv=geometry.attributes.uv;
  assert.equal(uv.count,128);
  const scale=span/1000/civicFinishes.paintedLight.repeat;
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i)*scale,v=uv.getY(i)*scale;
    assert.equal(Math.floor(u*4)+4*Math.floor(v*2),Math.floor(i/4)%8);
    if(i%4===2){
      assert(u>uv.getX(i-2)*scale);
      assert(v>uv.getY(i-2)*scale);
    }
  }
  geometry.dispose();
  material.dispose();
});

test('heraldic lancets retain each shield and its orientation on rotated walls',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {medallionPanel}=await import('../assets/architecture/gothic.js');
  const {wall,elevation}=await import('../assets/architecture/stonework.js');
  const {Group}=await import('three');
  const {span}=await import('../assets/materials/catalog.js');
  const batch=construction(),order=[2,0,3,1];
  for(const angle of [0,Math.PI,-1.16,2.71]){
    const f=elevation(batch,wall(16.2,-19.5,angle));
    order.forEach((shield,i)=>medallionPanel(f,shield,i,4,.02,.94,3.91));
  }
  const group=batch.finish(new Group());
  assert.equal(group.children.length,1);
  const [{geometry,material}]=group.children;
  const uv=geometry.attributes.uv,scale=span/1000/civicFinishes.heraldicLight.repeat;
  assert.equal(uv.count,64);
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i)*scale,v=uv.getY(i)*scale;
    assert.equal(Math.floor(u*4),order[Math.floor(i/4)%4]);
    assert(v>0&&v<1);
    if(i%4===2){
      assert(u-uv.getX(i-2)*scale>.24);
      assert(v-uv.getY(i-2)*scale>.99);
    }
  }
  geometry.dispose();
  material.dispose();
});

test('the surveyed chapel has a separate identity, transverse turret and paired nave slopes',async()=>{
  const {chapelFrame,michaelId}=await import('../assets/architecture/ke-michael.js');
  const {roofSurface}=await import('../places/sk/localities/kosice/roof-surface.mjs');
  const samples=[[2.45,0],[8,0],[8,-3],[8,3],[14,3],[14,-3]];
  const points=samples.map(([u,v])=>{
    const [x,,z]=chapelFrame(u,0,v);
    return [x,z];
  });
  const [belfry,...roof]=roofSurface(points,michaelId);
  assert.equal(belfry.id,michaelId+'.exterior.roof.belfry');
  assert(belfry.y>29&&belfry.y<30);
  for(const [i,hit] of roof.entries()){
    assert.equal(hit.id,michaelId+'.exterior.roof.nave');
    const v=samples[i+1][1];
    // The vertical ray at the centre hits the 120 mm high ridge cap.
    const height=v===0?23.41:23.35-1.8*Math.abs(v);
    assert(Math.abs(hit.y-height)<.005);
  }
});

test('carved cheeks turn in above their plinths and leave the nave aisle clear',async()=>{
  const {pewRow,pewPlatform}=await import('../assets/architecture/church-pew.js');
  const {construction}=await import('../assets/architecture/batch.js');
  const {Group}=await import('three');
  const {civicLibrary}=await import('../assets/materials/civic.js');
  const timber='material.timber.joinery.varnished';
  const library=civicLibrary(),group=new Group(),b=construction();
  for(const side of [-1,1]){
    const bank=side<0?'north':'south';
    b.part('pews');
    pewPlatform(b,-.45,.411,side*1.199,side,2.75);
    pewRow(b,0,side*2.57,1.304,p=>b.part(bank+'.'+p),0x49352b);
  }
  b.finish(group,library.regular);
  library.apply(group);
  group.updateMatrixWorld(true);
  try{
    const first=(x,y,sign)=>new Raycaster(new Vector3(x,y,0),new Vector3(0,0,sign)).intersectObject(group)[0];
    for(const sign of [-1,1]){
      const bank=sign<0?'north':'south';
      const plinth=first(-.1,.1,sign),cheek=first(.1,.59,sign),top=first(-.2,1,sign);
      assert.equal(partAt(plinth),'pews');
      assert(Math.abs(plinth.distance-1.1725)<.002);
      for(const end of [cheek,top]){
        assert.equal(partAt(end),bank+'.cheeks');
        assert.equal(end.object.material.userData.finishId,timber);
        assert(end.distance>1.2&&end.distance<1.25);
      }
      // Bypass the stepped trim on the aisle side. Directly below
      // the inner edge, the foot must bed into the decking.
      const up=new Raycaster(new Vector3(-.06,0,1.302*sign),new Vector3(0,1,0));
      const contacts=up.intersectObject(group);
      const board=contacts.findLast(hit=>partAt(hit)==='pews');
      const foot=contacts.find(hit=>partAt(hit)===bank+'.cheeks');
      assert(board&&foot&&board.distance>=foot.distance);
      assert(board.distance-foot.distance<.012);
      assert.equal(first(.1,1,sign),undefined);
      assert.equal(first(.39,.42,sign),undefined);
      assert.equal(partAt(first(-.295,1.12,sign)),bank+'.backs');
    }
  }finally{
    for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
    library.dispose();
  }
});

test('opposing nave joint runs support the diagonal paving module',async()=>{
  const {measureNave}=await import('../places/sk/localities/kosice/nave-measures.mjs');
  const {aisle,flags}=measureNave();
  assert.equal(aisle.length,6);
  for(const {width} of aisle)assert(width>2.34&&width<2.43);
  const side=civicFinishes.diagonalFlags.repeat/(8*Math.SQRT2);
  assert.deepEqual(flags.map(f=>f.edges.map(line=>line.length)),[[8,7],[5,6]]);
  for(const {edges} of flags)for(const values of edges){
    const mean=values.reduce((a,b)=>a+b)/values.length;
    assert(Math.abs(mean-side)<.016);
  }
});

test('the west section uses a common door head and brings three glass heights closer together',async()=>{
  const {measureGallery}=await import('../places/sk/localities/kosice/gallery-measures.mjs');
  const studies=measureGallery(),[fm,loft]=studies.map(row=>row.features);
  assert.equal(studies.length,3);
  assert(Math.abs(fm.screen[1].north-fm.screen[0].north-2.82)<.027);
  assert(Math.abs(fm.screen[3].level-loft.screen[0].level)<.1);
  assert(Math.abs(fm.screen[2].level-loft.screen[1].level)<.053);
  assert(fm.cross[0].north< -3.6);
  const heights=key=>studies.map(row=>row.features[key][0].level);
  const span=values=>Math.max(...values)-Math.min(...values);
  assert(span(heights('upper light'))>1.95);
  const upper=heights('upper light trial');
  assert(span(upper)<1.01);
  for(const top of upper)assert(Math.abs(top-22.24)<.89);
  // Only the uppermost glass is visible behind the rail in the steep view.
  for(const {features} of studies){
    const light=features['lower light trial'];
    assert(Math.abs(light[Math.min(1,light.length-1)].level-11.531)<.44);
  }
});

test('palace balcony and fanlight share the sixth axis of the nine-bay main wall',async()=>{
  const {construction}=await import('../assets/architecture/batch.js');
  const {palaceFront}=await import('../assets/scenes/kosice-palace.js');
  const {wall}=await import('../assets/architecture/stonework.js');
  const {Group}=await import('three');
  const house=houses.find(h=>h.id==='ke-28');
  const {x,z,angle,width}=resolveFront({...house,line:house.mainLine});
  const point=wall(x,z,angle),dir=new Vector3(Math.sin(angle),0,-Math.cos(angle));
  const b=construction();
  palaceFront(b,house);
  const model=b.finish(new Group());
  try{
    const hit=(u,y)=>new Raycaster(new Vector3(...point(u,y,2)),dir,0,2.6).intersectObject(model)[0];
    for(let i=0;i<9;i++){
      const u=width*(i+.5)/9+.22;
      assert.ok(hit(u,7.11).object.material.userData.windowPane);
      assert.equal(hit(u,4.62).distance<1.15,i===5);
      if(i!==5)assert.ok(hit(u,2.29).object.material.userData.windowPane);
      else assert.ok(hit(u,2.29).object.name.endsWith(' · boards'));
    }
  }finally{model.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})}
});
