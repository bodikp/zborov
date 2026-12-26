import test from 'node:test';
import assert from 'node:assert/strict';
import {discovery} from '../tools/build-discovery.mjs';
import {measure} from '../tools/discovery/footprints.mjs';
import {finishes} from '../assets/materials/catalog.js';

const {classes,examples,views,buildings,streets,uses}=discovery();
const side=views.filter(v=>v.status==='Reviewed');
const reserve=views.filter(v=>v.status==='Reserved');
const unique=a=>new Set(a).size;
test('one side view per panorama and independent reserved camera positions',()=>{
  assert.equal(views.length,78);
  assert.equal(unique(views.map(v=>v.pano)),71);
  assert.equal(side.length,24);
  assert.equal(reserve.length,6);
  assert.equal(unique([...side,...reserve].map(v=>v.pano)),side.length+reserve.length);
  assert.equal(unique(side.map(v=>v.street)),6);
  assert.equal(side.filter(v=>v.role==='Frontage').length,16);
  for(const v of views){
    const query=new URL(v.url).searchParams;
    assert.equal(query.get('pano'),v.pano);
    assert.ok(v.heading&&v.point.every(Number.isFinite));
    if(v.status==='Reviewed'){
      assert.ok(v.description&&v.goal&&v.role&&v.tags.length);
      assert.ok(examples.some(e=>e.id===v.id&&e.kind==='Side view'&&!e.lot&&!e.image));
    } else assert.equal(v.tags.length,0);
  }
  for(const v of reserve)assert.deepEqual(v.studies,[]);
  const road=examples.filter(e=>e.kind==='Road view');
  assert.equal(road.length,24);
  assert.equal(unique(road.map(e=>e.links.at(-1).url)),24);
  assert.ok(road.every(e=>e.id.startsWith('PX-')&&e.point.every(Number.isFinite)&&!e.lot));
  assert.equal(examples.filter(e=>e.kind==='Local photo').length,21);
});

test('classes keep local observations, prior notes and comparison files distinct',()=>{
  assert.equal(Object.keys(uses).length,13);
  for(const [section,n] of Object.entries({Surfaces:15,Parts:10,Planting:8,'House form':4})){
    assert.equal(unique(classes.filter(c=>c.section===section).map(c=>c.family)),n);
  }
  assert.equal(unique(classes.map(c=>c.id)),classes.length);
  assert.equal(unique(examples.map(e=>e.id)),examples.length);
  assert.deepEqual(classes.filter(c=>c.finish).map(c=>c.id).sort(),finishes.map(f=>f.id).sort());
  for(const c of classes){
    assert.ok(c.uses.every(k=>uses[k]));
    const refs=examples.filter(e=>e.tags.includes(c.id));
    assert.deepEqual(c.examples,refs.map(e=>e.id));
    assert.equal(c.side,refs.filter(e=>e.kind==='Side view').length);
    assert.equal(c.status==='Find example',c.examples.length===0);
    if(c.finish)assert.ok(refs.some(e=>e.kind==='Comparison'&&e.image));
  }
  for(const e of examples){
    assert.equal(unique(e.tags),e.tags.length);
    if(e.image)assert.equal(e.kind,'Comparison');
    for(const l of e.links)assert.match(new URL(l.url).protocol,/^https?:$/);
  }
  assert.ok(!examples.find(e=>e.id==='NOTE-D27').tags.includes('red'));
  assert.equal(examples.find(e=>e.id==='NOTE-D27-12').date,'Apr 2012');
  assert.equal(examples.filter(e=>e.kind==='Address note').length,50);
  assert.ok(examples.find(e=>e.id==='SV-040').tags.includes('diagonal'));
  assert.equal(classes.find(c=>c.id==='diagonal').finish,null);
});

test('village-wide measurements include all uses and retain unknown roof tones',()=>{
  assert.equal(buildings.length,1718);
  assert.equal(buildings.filter(b=>b.tone).length,1577);
  assert.equal(buildings.filter(b=>b.prior.length).length,20);
  assert.equal(streets.length,21);
  assert.equal(streets.reduce((s,r)=>s+r.side,0),side.length);
  for(const b of buildings){
    assert.ok(b.width>0&&b.length>=b.width&&b.fill>0&&b.fill<=1&&b.match);
    assert.ok(b.targets.every(id=>views.some(v=>v.id===id&&v.candidates.includes(b.id))));
    assert.ok(b.notes.every(id=>examples.some(e=>e.id===id&&e.lot===b.id)));
  }
  assert.equal(unique(buildings.map(b=>b.group)),6);
  assert.equal(buildings.find(b=>b.id==='51103422').tag,'church');
  assert.deepEqual(views.find(v=>v.id==='SV-058').candidates.length,1);
  assert.ok(!examples.find(e=>e.id==='SV-058').lot);
});

test('footprint groups are rotation invariant and distinguish a recessed plan',()=>{
  const l=[[0,0],[12,0],[12,4],[4,4],[4,8],[0,8]];
  const rotated=l.map(([x,y])=>[x*.6-y*.8+22,x*.8+y*.6+14]);
  assert.deepEqual(measure(l),measure(rotated.reverse()));
  assert.deepEqual(measure(l),{length:12,width:8,area:64,ratio:1.5,fill:.67,group:'Long · indented'});
});
