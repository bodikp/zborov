import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {readFileSync} from 'node:fs';
import {plan,survey,hitTest} from '../apps/asset-lab/world/map.js';
import {build} from 'esbuild';
import {resolve,dirname} from 'node:path';
import {passage} from '../packages/world/villageWalk.js';
import {villageOrigins} from '../packages/world/waypoints.js';
import {at} from '../packages/world/atlas.js';

// Collision alone would also pass if the path missed a stop. Allow the two
// street networks to change length and shape independently between visits.
for(const year of [1955,2026])test(year+' walk connects the manor, St Sophia and footbridge viewpoints',()=>{
  const route=passage(year);
  assert(route.church>0&&route.church<route.length);
  for(const [i,d] of [0,route.church,route.length].entries()){
    const [name,[u,v]]=villageOrigins[i];
    const [x,z]=route.sample(d),[a,b]=at(u,v);
    assert(Math.hypot(x-a,z-b)<1e-6,name+' stop left the route');
  }
});

test('Lab links to the plan and the import map covers the entire viewer bundle',async()=>{
 const page=readFileSync('apps/asset-lab/index.html','utf8');
 const view=readFileSync('apps/asset-lab/world/index.html','utf8');
 assert(page.includes('href="./world/index.html"'));
 assert(view.includes('href="../index.html"'));
 const imports=JSON.parse(view.match(/<script type="importmap">(.+?)<\/script>/)[1]).imports;
 const result=await build({entryPoints:['apps/asset-lab/world/viewer.js','apps/asset-lab/review-world.js'],outdir:'dist',bundle:true,format:'esm',external:['three'],write:false,metafile:true});
 for(const mod of Object.values(result.metafile.outputs)[0].imports)
   assert(imports[mod.path] && resolve(dirname('dist/world/index.html'),imports[mod.path]).startsWith(resolve('dist/vendor')+'/'));
});
test('plan, detail and evidence modes paint the measured village geometry',()=>{
 const a=JSON.parse(readFileSync('places/sk/localities/zborov/geo/release/audit.json'));
 const canvas=createCanvas(720,540),status={};
 globalThis.innerWidth=720;globalThis.innerHeight=540;globalThis.devicePixelRatio=1;
 const map=plan(canvas,a,status);
 map.focus(0,212,2140,false);
 assert(status.textContent.includes('1,718 buildings'));
 const raw=()=>canvas.getContext('2d').getImageData(0,0,720,540).data;
 const first=raw().filter((v,i)=>i%4===3&&v>20).length;
 assert(first>900);
 map.focus(149,154,94,true);
 const counts=[0,0,0];
 for(const rec of [...Object.values(a.buildings),...a.roads,...a.bridges])counts[rec.v[0]]++;
 for(const count of counts)assert(status.textContent.includes(String(count)));
 assert(raw().filter((v,i)=>i%4===3&&v>20).length>first);
});

test('review colours count the actual records and every section has a unique route',()=>{
 const data=JSON.parse(readFileSync('places/sk/localities/zborov/geo/release/audit.json'));
 const {features,counts}=survey(data);
 assert.deepEqual(counts,[383,679,913]);
 assert.equal(features.length,1975);
 assert.equal(new Set(features.map(f=>f.type+'-'+f.id)).size,features.length);
 const small={buildings:{},roads:data.roads.slice(0,1),bridges:[]};
 assert.equal(survey(small).counts.reduce((a,b)=>a+b),1);
});

test('the survey picks buildings, bridges over roads, and road sections but leaves empty ground alone',()=>{
 const data=JSON.parse(readFileSync('places/sk/localities/zborov/geo/release/audit.json'));
 const {features}=survey(data);
 assert.equal(hitTest(features,1,1,0).id,'50952090');
 assert.equal(hitTest(features,27,162,0).id,'50952056');
 assert.equal(hitTest(features,1e6,1e6,0),undefined);
 const bridge=features.find(f=>f.type==='Bridge');
 assert.equal(hitTest(features,bridge.x,bridge.y,0).type,'Bridge');
 const road=features.find(f=>f.type==='Road');
 assert.equal(hitTest([road],...road.record.p[0],0),road);
});

test('Review, redraw and restoration preserve the north-up pan and zoom',()=>{
 const canvas=createCanvas(600,500);
 globalThis.innerWidth=600;globalThis.innerHeight=500;globalThis.devicePixelRatio=1;
 const map=plan(canvas,JSON.parse(readFileSync('places/sk/localities/zborov/geo/release/audit.json')),{});
 map.focus(25,30,150,false);
 map.zoom(1.7,50,-60);
 const extent=map.extent();
 map.focus(-15,73,25,true);
 map.restore(extent,true);
 assert.deepEqual(map.extent(),extent);
 map.draw();
 assert.deepEqual(map.extent(),extent);
});

test('individual street fronts use registered frames and fit exposed walls',()=>{
  const read=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
  const geo='places/sk/localities/zborov/geo/';
  const fronts=read(geo+'fronts24.json'),buildings=read(geo+'buildings.json');
  const inventory=new Map(read('places/sk/localities/zborov/evidence/zborov/images/panoramax.json').map(e=>[e.id,e]));
  for(const [id,f] of Object.entries(fronts)){
    const [ring,,shared]=buildings[id];
    assert(!shared.includes(f.edge),id);
    const [x,z]=ring[f.edge],[u,v]=ring[(f.edge+1)%ring.length];
    const length=Math.hypot(x-u,z-v);
    assert(f.views.length>0,id);
    for(const key of f.views){
      const item=inventory.get(key);
      assert(item?.source==='Panoramax'&&item.date.startsWith('2024-'),key);
    }
    const holes=[...f.windows];
    if(f.entry!=null)holes.push([f.entry,0,1.02,2.16]);
    for(const [i,[s,y,w,h]] of holes.entries()){
      assert(w>0&&h>0&&y>=0&&y+h+.23<f.eave,id);
      assert(Math.min(s,1-s)*length>w/2+.1,id);
      for(const [t,b,d,k] of holes.slice(0,i))
        assert(y+h+.2<=b||b+k+.2<=y||Math.abs(t-s)*length>(w+d)/2+.2,id);
    }
  }
});

test('1955 river approach keeps the footbridge entrance within the forward view',()=>{
  const route=passage(1955);
  // Use the start of the recorded span, independent of how many turns
  // precede it. Check the unsmoothed 6 m lookahead used by followRiver.
  const {crossings}=JSON.parse(readFileSync('places/sk/localities/zborov/worlds/1955/placements.json'));
  const [u,v]=at(...crossings[0]);
  let entrance;
  for(let d=0;d<route.length;d+=.1){
    const [x,z]=route.sample(d);
    if(Math.hypot(x-u,z-v)<.1){entrance=d;break}
  }
  assert(entrance>=40);
  const half=Math.atan(1.6*Math.tan(33*Math.PI/180));
  for(let d=entrance-40;d<entrance-1;d+=.1){
    const [x,z]=route.sample(d),[a,b]=route.sample(d+6);
    const dot=(a-x)*(u-x)+(b-z)*(v-z);
    assert(dot>Math.cos(half)*Math.hypot(a-x,b-z)*Math.hypot(u-x,v-z),'lost landing at '+d);
  }
});

test('the historical Duklianska walk follows each bend of the dated road',()=>{
  const route=passage(1955,true);
  const road=JSON.parse(readFileSync('places/sk/localities/zborov/worlds/1955/placements.json')).r[0][1].map(p=>at(...p));
  const onSegment=([x,z],[a,b],[u,v])=>Math.hypot(x-a,z-b)+Math.hypot(x-u,z-v)-Math.hypot(a-u,b-v)<1e-6;
  assert(route.length>200);
  for(let d=0;d<route.length;d+=.5){
    const point=route.sample(d);
    assert(road.some((p,i)=>i&&onSegment(point,road[i-1],p)), 'left the centreline at '+d+' m');
  }
});
