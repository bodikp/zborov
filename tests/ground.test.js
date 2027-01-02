import { bankShrubs, bankStones, gravelStone } from '../assets/ground/alluvium.js';
import { settlementCover, waterProfile } from '../assets/ground/settlement.js';
import { fieldCover, fieldStrips } from '../assets/ground/strips.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, PerspectiveCamera } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import validator from 'gltf-validator';
import { buildPatch, createField, grasses, covers } from '../assets/ground/index.js';

test('six grasses and seven ground mixes have bounded, finite, inspectable geometry', () => {
  assert.equal(grasses.length, 6);
  assert.deepEqual(
    covers.map((c) => c.id),
    ['lawn', 'yard', 'rough', 'meadow', 'verge', 'bank', 'forest'],
  );
  assert.equal(new Set([...grasses, ...covers].map((s) => s.id)).size, 13);
  for (const s of [...grasses, ...covers]) {
    const p = buildPatch(s.id, { density: 0.1 });
    assert.ok(s.sk && s.en);
    assert.ok(p.count > 0 && p.height > 0.04 && p.height < 1.6, s.id);
    assert.ok(p.bounds.min.y > -0.1 && p.bounds.containsPoint(p.focus));
    assert.equal(p.root.children.length, 2);
    for (const { geometry: g } of p.root.children) {
      assert.ok(g.index.array.every((i) => i < g.attributes.position.count));
      for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
    }
    p.dispose();
  }
  assert.throws(() => buildPatch('unknown'), RangeError);
});

test('repeatable seeds, wet and dry colours, cutting height and density', () => {
  const patch = (opts = {}) => buildPatch('timothy', { seed: 13, density: 0.08, ...opts });
  const a = patch(),
    b = patch(),
    dry = patch({ moisture: 0 }),
    short = patch({ cut: 0.25 }),
    bare = patch({ density: 0 });
  const attr = (p, key) => p.root.children[1].geometry.attributes[key].array;
  assert.deepEqual(attr(a, 'position'), attr(b, 'position'));
  assert.notDeepEqual(attr(a, 'color'), attr(dry, 'color'));
  assert.ok(short.height < a.height * 0.5);
  assert.equal(bare.count, 0);
  assert.equal(bare.root.children.length, 1);
  for (const p of [a, b, dry, short, bare]) p.dispose();
});

test('a mixed patch exports as a valid GLB without custom shader support', async (t) => {
  const previous = globalThis.FileReader;
  globalThis.FileReader = class {
    async readAsArrayBuffer(data) {
      this.result = await data.arrayBuffer();
      this.onloadend();
    }
  };
  t.after(() => {
    if (previous) globalThis.FileReader = previous;
    else delete globalThis.FileReader;
  });
  const p = buildPatch('meadow', { density: 0.08 });
  const binary = await new GLTFExporter().parseAsync(p.root, { binary: true });
  const { issues } = await validator.validateBytes(new Uint8Array(binary));
  assert.equal(issues.numErrors, 0);
  assert.equal(issues.numWarnings, 0);
  p.dispose();
});

test('grass lock keeps the same populated clumps and counts no repeated changes', () => {
  const f = createField({ sample: () => ({ height: 0, cover: 'meadow' }) });
  const camera = new PerspectiveCamera();
  camera.position.set(0, 1.6, 0);
  f.update(camera);
  const before = { ...f.stats };
  camera.position.x += 1;
  f.update(camera, 1, 0, 1, true);
  assert.deepEqual(f.stats, before);
  f.update(camera);
  assert.equal(f.stats.rebuilt, true);
  assert.ok(f.stats.bandChanges > 0);
  f.update(camera);
  assert.equal(f.stats.rebuilt, false);
  assert.equal(f.stats.bandChanges, 0);
  f.dispose();
});

test('field reuses terrain samples, respects bare paths, follows slopes and stays bounded', () => {
  let queries = 0;
  const sample = (x, z) => {
    queries++;
    return {
      height: x * 0.13 + z * 0.07,
      cover: Math.abs(x) < 0.6 ? null : covers[Math.abs(Math.floor(x)) % covers.length].id,
    };
  };
  const f = createField({ sample });
  const c = new PerspectiveCamera();
  c.position.set(0, 1.6, 0);
  f.update(c, 0, 0, 2);
  const first = queries;
  assert.ok(first > 0 && f.stats.triangles > 0 && f.stats.triangles < 100000);
  assert.ok(f.stats.tiles > 0 && f.stats.blades > f.stats.clumps);
  assert.ok(f.root.children.length < 35);
  const m = new Matrix4();
  let count = 0,
    triangles = 0;
  for (const mesh of f.root.children) {
    count += mesh.count;
    triangles += (mesh.count * mesh.geometry.index.count) / 3;
    assert.ok(mesh.count <= mesh.instanceMatrix.count);
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      const [x, y, z] = m.elements.slice(12, 15);
      assert.ok(Math.abs(x) >= 0.6 && Math.abs(y - x * 0.13 - z * 0.07) < 0.00001);
    }
  }
  assert.equal(count, f.stats.clumps);
  assert.equal(triangles, f.stats.triangles);
  c.position.x += 0.1;
  f.update(c, 1, 0.74, 2);
  assert.equal(queries, first);
  c.position.x += 1;
  f.update(c, 2, 1, 2);
  assert.ok(queries > first && queries < first * 1.3);
  f.update(c, 3, 1, 0);
  assert.equal(f.stats.clumps, 0);
  assert.ok(f.root.children.every((mesh) => !mesh.visible));
  c.position.y = 50;
  f.update(c, 4, 1, 1);
  assert.equal(f.stats.tiles, 0);
  f.dispose();
});

test('denser lawn sampling keeps the instance batches within capacity', () => {
  const sample = () => ({ height: 0, cover: 'lawn' });
  assert.throws(() => createField({ sample, samples: [1, 2, 3] }), RangeError);
  const field = createField({ sample, samples: [156, 54, 10] });
  try {
    field.update({ position: { x: 0, y: 1, z: 0 } }, 0, 0, 2);
    assert(field.stats.blades > 10000);
    for (const mesh of field.root.children) assert(mesh.count <= mesh.instanceMatrix.count);
  } finally {
    field.dispose();
  }
});

test('cultivation follows the two headlands without overlaps or slivers', () => {
  const block = { near:[[0,0],[0,120]], far:[[132,-5],[128,90]], width:12, seed:357 };
  const strips = fieldStrips(block);
  assert.deepEqual(strips,fieldStrips(block));
  assert(strips.length>6);
  assert.deepEqual(strips[0].ring.slice(0,2),[block.near[0],block.far[0]]);
  assert.deepEqual(strips.at(-1).ring.slice(2),[block.far[1],block.near[1]]);
  const sample=fieldCover(strips);
  for (const [i,{ring}] of strips.entries()) {
    assert(ring[3][1]>ring[0][1] && ring[2][1]>ring[1][1]);
    if(i){
      assert.deepEqual(ring.slice(0,2),strips[i-1].ring.slice(2).reverse());
      const [x,z]=ring[0].map((a,j)=>(a+ring[1][j])/2);
      for(const dz of [-.1,0,.1])assert.equal(sample(x,z+dz).coverage,1);
    }
  }
  assert.throws(()=>fieldStrips({...block,width:0}),RangeError);
});

test('turning ground, yard corners and path margins use the same crop cover as the terrain',()=>{
  const strip={ring:[[0,0],[100,0],[100,30],[0,30]],tone:.72,ends:[7,4]};
  const lot={x:38,z:15,w:20,d:5,a:Math.PI/2};
  const path={x:73,z:15,w:30,d:2,a:Math.PI/2};
  const crops=fieldCover([strip],{lots:[lot],paths:[path]});
  const plant=settlementCover({height:()=>0,crops});
  for(const x of [0,6,7,29,38,47,72,74,96,99]){
    assert.equal(crops(x,15),undefined);
    assert.equal(plant(x,15).cover,'verge');
  }
  for(const x of [13,55,81,91]){
    assert.equal(crops(x,15).coverage,1);
    assert.equal(plant(x,15).cover,'rough');
  }
  const rotated=fieldCover([{...strip,ring:strip.ring.map(([x,z])=>[-z,x])}]);
  const open=fieldCover([strip]);
  for(const z of [1,8,12,19]){
    const sample=open(40,z);
    assert.equal(sample.side,Math.min(z,30-z));
    assert.equal(sample.swath,rotated(-z,40).swath);
    assert.equal(sample.groundTone,rotated(-z,40).groundTone);
    assert(sample.groundTone>=0&&sample.groundTone<=1);
    assert(sample.strength<=1&&sample.strength>0);
  }
  assert.notEqual(open(40,8).swath,open(40,14).swath);
  const orchard=fieldCover([strip],{trees:[[53,15,12]]});
  assert.equal(orchard(55,17),undefined);
  assert.equal(orchard(60,15).coverage,1);
  const ramp=[.1,.3,.5,.7].map(t=>crops(7+t,15).coverage);
  assert(ramp[0]>0&&ramp[0]<1);
  assert.deepEqual(ramp,[...ramp].sort((a,b)=>a-b));
  const reverse=fieldCover([{...strip,ring:[...strip.ring].reverse()}]);
  assert.equal(reverse(7,15),undefined);
  assert.equal(reverse(15,15).coverage,1);
});

test('worked passes follow the strip on rotated grids without relocating the meadow roots',()=>{
  const strip={ring:[[-30,-20],[30,-20],[30,20],[-30,20]],tone:.44,ends:[8,8]};
  const options={height:(x,z)=>.03*x,fields:[strip],roads:[{a:[-30,2],b:[30,2],r:1}]};
  const crop=fieldCover([strip]);
  const passes=Array.from({length:32},(_,i)=>crop(0,i-16));
  assert(Math.max(...passes.map(p=>p.groundTone))-Math.min(...passes.map(p=>p.groundTone))>.2);
  for(const p of passes){
    assert.equal(p.tone,strip.tone);
    assert((p.vigour-.5)*(p.groundTone-p.tone)<=0);
  }
  const sample=settlementCover(options);
  const turned=settlementCover({...options,grid:(x,z)=>[z,-x]});
  const transect=Array.from({length:80},(_,i)=>i/40-5);
  const profile=transect.map(z=>sample(0,z).stand);
  assert(Math.max(...profile)>.55&&Math.min(...profile)<.02);
  for(const [i,z] of transect.entries()){
    assert.equal(turned(-z,0).stand,profile[i]);
    assert(Math.abs(sample(.5,z).stand-profile[i])<.15);
  }
  for(const [x,z] of [[0,2],[0,19.9],[24,0]])assert.equal(sample(x,z).stand,undefined);
  const camera=new PerspectiveCamera();
  camera.position.set(0,1.6,0);
  function plants(fn){
    const field=createField({sample:fn});
    field.update(camera,0,0,2);
    const roots=[],m=new Matrix4();
    let spikes=0;
    for(const mesh of field.root.children){
      if(mesh.name==='Spikes'){spikes=mesh.count;continue}
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m);
        roots.push([mesh.name,...m.elements.slice(12,15)]);
      }
    }
    field.dispose();
    return {roots,spikes};
  }
  const worked=plants(sample),plain=plants((x,z)=>({...sample(x,z),stand:undefined}));
  assert.deepEqual(worked.roots,plain.roots);
  assert(worked.spikes>plain.spikes);
});

test('field samples use the painted strip and respect road and water clearances',()=>{
  const field=(x,tone)=>({ring:[[x,0],[x+30,0],[x+30,80],[x,80]],tone});
  const sample=settlementCover({height:()=>1,fields:[field(0,.1),field(30,.8)],
    roads:[{a:[-10,14],b:[70,14],r:2}],water:[{a:[0,35],b:[70,35],r:4}]});
  assert.equal(sample(15,10).cover,'meadow');
  assert.equal(sample(48,10).cover,'rough');
  assert.equal(sample(30,10).cover,'verge');
  for(const z of [14,35])assert.equal(sample(48,z).cover,undefined);
  assert.equal(settlementCover({height:()=>1})(48,10).cover,undefined);
});

test('sloping water exposes banks inside the channel without planting submerged ground',()=>{
  const shoreline=waterProfile([[0,0,105],[0,10,107]],7.5,100);
  assert.deepEqual(shoreline(6,5,6.25),{edge:-1.5,rise:.25});
  const sample=settlementCover({shoreline,grid:(x,z)=>[x-50,z],noise:()=>.5,
    height:()=>6.25,blocked:p=>p.x===4,roads:[{a:[-5,0],b:[-5,10],r:1}]});
  assert.equal(sample(56,5).cover,'bank');
  assert.equal(sample(56,8).cover,undefined);
  assert.equal(sample(57.501,8).cover,undefined);
  assert.equal(sample(56,1).cover,'bank');
  const high=settlementCover({shoreline,height:()=>8,noise:()=>.5});
  assert.equal(high(6,1).cover,'verge');
  assert.equal(sample(54,5).cover,undefined);
  assert.equal(sample(45,5).cover,undefined);
  assert.equal(sample(72,5).cover,undefined);
});

test('gravel lies at the exposed bank on both sides, independently of survey vertex spacing',()=>{
  for(const grade of [0,.035]){
    const reach=[[0,0,0],[0,80,80*grade]];
    const dense=[[0,0,0],[0,20,20*grade],[0,20,20*grade],reach[1]];
    const height=(x,z)=>grade*z+(Math.abs(x)-3)*.55;
    const blocked=p=>Math.abs(p.z-40)<3+p.w;
    const sample=(channel,surface=height)=>[...bankStones(channel,{
      radius:6,shoreline:waterProfile(channel,6),height:surface,blocked
    })];
    const stones=sample(reach);
    assert.deepEqual(sample(dense).map(s=>s.id),stones.map(s=>s.id));
    assert.deepEqual(sample(reach,()=>-8),[]);
    assert.deepEqual(sample(reach,()=>8),[]);
    assert(stones.some(s=>s.x<0)&&stones.some(s=>s.x>0));
    for(const s of stones){
      assert(!blocked(s));
      assert(s.y+s.h>grade*s.z&&s.rise<=.72);
      const faces=[];
      gravelStone({quad:(m,c,...points)=>faces.push(points.slice(0,4))},s,(...p)=>p,height);
      assert.equal(faces.length,12);
      for(const [i,[a,b,c]] of faces.entries()){
        if(i%2===0)assert(a[1]<height(a[0],a[2])&&b[1]<height(b[0],b[2]));
        else{
          assert(c[1]>height(c[0],c[2]));
          assert((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
        }
      }
    }
  }
});

test('riparian groups follow exposed reaches, with gaps for access and no submerged roots',()=>{
  const reach=[[0,0,0],[0,160,4]];
  const height=(x,z)=>.025*z+(Math.abs(x)-3)*.55;
  const blocked=p=>Math.abs(p.z-40)<3+p.w;
  const beds=(channel,surface=height)=>[...bankShrubs(channel,{
    radius:6,shoreline:waterProfile(channel,6),height:surface,blocked
  })];
  const shrubs=beds(reach);
  const split=[reach[0],[0,21,.525],[0,21,.525],reach[1]];
  assert.deepEqual(beds(split).map(b=>b.id),shrubs.map(b=>b.id));
  assert.deepEqual(beds(reach,()=>-8),[]);
  assert.deepEqual(beds(reach,()=>8),[]);
  assert(shrubs.some(b=>b.x<0)&&shrubs.some(b=>b.x>0));
  assert(shrubs.some(b=>b.height>1.2)&&shrubs.some(b=>b.height<.6));
  for(const b of shrubs){
    assert(!blocked(b));
    assert(Math.abs(b.x)-Math.abs(Math.cos(b.a))*b.w/2>3);
  }
});

test('exposed riverbank grades from short verge to taller, denser wet grasses',()=>{
  const margin=wet=>settlementCover({noise:()=>wet,height:()=>.4,
    shoreline:()=>({edge:-2,rise:.4})})(0,0);
  assert.equal(margin(.1).cover,'verge');
  const medium=margin(.5),thick=margin(.85);
  assert.equal(medium.cover,'bank');
  assert.equal(thick.cover,'bank');
  assert(medium.cut<thick.cut&&medium.density<thick.density);
});

test('a camera on a distant bank samples the nearest local reach in the survey datum',()=>{
  const reach=[[0,0,203],[0,100,199],[100,100,198]];
  const near=waterProfile(reach,7,200,55);
  assert.deepEqual(near(25,25,0),{edge:18,rise:-2});
  assert.deepEqual(near(50,79,0),{edge:14,rise:1.5});
  assert.equal(near(-80,0,0).edge,55);
  assert.equal(waterProfile(reach,7,200)(25,25,0).edge,6);
});

test('open lawn fills surveyed gaps only, after water, paving and road exclusions', () => {
  const options = {
    height: () => 42, blocked: box => box.x > 12,
    roads: [{a:[0,0], b:[10,0], r:2}],
    water: [{a:[0,12], b:[10,12], r:1}]
  };
  const bare = settlementCover(options);
  const grass = settlementCover({...options,openLawn: (x,z) => x > 0 && z < 20});
  assert.equal(bare(5,6).cover,undefined);
  assert.equal(grass(5,6).cover,'lawn');
  assert.equal(grass(5,9).cover,'bank');
  for (const p of [[5,0],[5,2.4],[5,12],[15,6],[-2,6],[5,21]])
    assert.equal(grass(...p).cover,undefined);
});
