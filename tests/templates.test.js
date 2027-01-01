import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group} from 'three';
import {survey,exercise} from '../tools/template-survey.mjs';
import {gableStudy} from '../tools/discovery/gable.mjs';
import {districtPhotos} from '../places/sk/districts/bardejov/inventory.mjs';
import transfer from '../places/sk/districts/bardejov/evidence/bardejov-district/transfer.json' with {type:'json'};
import testFrames from '../places/sk/districts/bardejov/evidence/bardejov-district/images/validation.json' with {type:'json'};
import {readPairs} from '../research/find.mjs';
import {familyById} from '../assets/architecture/catalog.js';
import {resolveHouse,chooseFamily} from '../assets/architecture/resolve.js';
import {buildHouse} from '../assets/architecture/house.js';
import {construction} from '../assets/architecture/batch.js';
import {finishLibrary} from '../assets/materials/architecture.js';
import {familyViews,plots} from '../assets/scenes/house-row.js';
import {studies,assemble} from '../assets/scenes/survey.js';

const {template,year}=transfer;
const model=familyById.get(template);
const references=model.sources.filter(id=>id.startsWith('BJ-'));
const {development,validation,index}=survey();
const ids=rows=>new Set(rows.map(r=>r.id));
const make=(values,width=8,depth=13)=>resolveHouse({template,width,depth},
  {year,id:'test',changes:[{from:year,source:'test',values}]});

test('district development and transfer are disjoint by village, photo and modelling claim',()=>{
  const reserved=new Set(transfer.reserved);
  assert.deepEqual(ids(testFrames),ids(validation));
  assert.deepEqual(ids(validation),ids(transfer.tests));
  const review=readFileSync(new URL('../assets/building/modern/house/gable-front/reviews/history.md',import.meta.url),'utf8');
  for(const {id} of validation)assert(review.includes(id),id+' missing from the review');
  const wave=new Set(transfer.followUp.ids);
  assert.deepEqual(new Set(districtPhotos().sets.find(s=>s.name==='Reserved villages · follow-up').ids),wave);
  const villages=new Set(validation.filter(r=>wave.has(r.id)).map(r=>r.collection));
  assert(validation.every(r=>wave.has(r.id)===villages.has(r.collection)));
  assert.equal(transfer.tests.length,validation.length);
  assert.deepEqual(new Set(validation.map(r=>r.collection)),reserved);
  assert(!development.some(r=>reserved.has(r.collection)));
  assert(development.every(r=>!testFrames.some(t=>t.imageUrl===r.imageUrl)));
  const register=new Map(readPairs().map(pair=>[pair.en.id,pair]));
  for(const id of [...references,...ids(validation)]){
    const r=(references.includes(id)?development:validation).find(row=>row.id===id);
    assert(r,id);
    for(const lang of ['en','sk']){
      const doc=register.get(id)?.[lang];
      assert(doc?.date===r.date && doc.links.some(l=>l.url===r.sourceUrl||r.references.some(v=>v.url===l.url)),id);
    }
  }
  assert.equal(new Set(references).size,10);
  for(const page of ['evidence.md','brief.md']){
    const source=readFileSync(new URL('../assets/building/modern/house/gable-front/'+page,import.meta.url),'utf8');
    assert.deepEqual(new Set(source.match(/BJ-(?:WM|FM|PX)-[a-z0-9]+/g)),new Set(references));
  }
  for(const tag of ['gable','eaves','hip','cross wing','upper floor'])
    assert(index.find(v=>v.tag===tag)?.formVillages>=2,tag);
  for(const r of [...development,...validation])
    assert(!/google(\.com| street view)|googleapis|ggpht/i.test(JSON.stringify(r)),r.id);
});

test('all study cameras and source links resolve to one registered district set',()=>{
  const {family,familyExamples}=gableStudy();
  const {sets}=districtPhotos();
  assert.deepEqual(sets.find(r=>r.name==='Street gable · 2026').ids,references);
  assert.deepEqual(new Set(family.flatMap(r=>r.exampleIds)),new Set(references));
  assert.deepEqual(new Set(Object.keys(familyExamples)),new Set(references));
  assert.deepEqual(ids(family),new Set(Object.keys(familyViews)));
  assert.equal(family.length,9);
  for(const v of family){
    assert.equal(studies[v.id],familyViews[v.id]);
    assert(v.name&&v.seen&&v.limits&&v.exampleIds.length>=2);
  }
});

test('sparse transfer cases exercise the real builder and keep unsupported parts separate',()=>{
  for(const item of transfer.tests){
    assert(item.observed&&item.limit);
    assert(['Default','Parameter','Component','Family','Unknown'].includes(item.outcome));
    const built=exercise(item);
    if(['Family','Unknown'].includes(item.outcome)){
      assert(!built);
      continue;
    }
    const {house,result}=built;
    assert.equal(item.outcome==='Default',!Object.keys(item.values).length);
    for(const [key,value] of Object.entries(item.values)){
      assert.equal(house.origin[key],item.id);
      assert.equal(house.parts[key],value);
    }
    const {levels,bays,loft}=house.parts;
    assert.equal(result.openings.length,levels*bays);
    assert.equal(result.ends[0].holes.length,{blank:0,vents:2,window:1}[loft]);
    assert.equal(house.template,template);
    assert(!chooseFamily({...house,tag:'house',end:true,eave:result.eave})?.startsWith('g24-'));
  }
});

test('gable options respect periods, bounds and support small and large forms',()=>{
  for(const invalid of [{loft:'missing'},{loftFinish:'glass'},{levels:3},{bays:0},{base:.98},
    {clip:-.1},{pitch:1.11},{transom:'true'},{wall:'brick'},{spacing:'random'}])
    assert.throws(()=>make(invalid),RangeError);
  for(const t of ['g24-hip','g24-eaves','fricka']){
    assert.throws(()=>resolveHouse({template:t,width:10,depth:8},
      {changes:[{from:1955,values:{loftFinish:'boards'},source:'test'}]}),RangeError);
  }
  assert.throws(()=>resolveHouse({template,width:8,depth:11},{year:1955}),RangeError);
  for(const width of [4,8,22])for(const levels of [1,2])for(const clip of [0,.45]){
    for(const pitch of [.4,1.1]){
      const house=make({bays:3,clip,pitch,loft:'twin',levels,transom:true,base:levels===1?.25:.9},width,width);
      const {openings,ends,entrance}=buildHouse(construction(),house);
      assert.equal(openings.length,levels*3);
      for(const o of openings)assert(Math.abs(o.x)+o.w/2<width/2);
      assert(ends.every(r=>r.holes.length===2||r.holes.length===0&&width===4&&pitch===.4&&clip===.45));
      assert(entrance.apron[0]>width/2);
    }
  }
});

test('the material library turns planed grain upright exactly once',()=>{
  const batch=construction(),library=finishLibrary(true);
  batch.quad('upright',0xffffff,[0,0,0],[1,0,0],[1,2,0],[0,2,0]);
  const group=batch.finish(new Group(),library),[mesh]=group.children;
  const {uv}=mesh.geometry.attributes;
  assert.equal(uv.getX(0),uv.getX(1));
  assert(uv.getX(2)>uv.getX(1));
  assert.equal(uv.getY(2),uv.getY(1));
  const before=uv.array.slice();
  library.apply(mesh,'upright');
  assert.deepEqual(uv.array,before);
  library.dispose();
});

test('one stable family makes five repeatable houses with connected pedestrian and vehicle crossings',()=>{
  const {info}=assemble('row');
  assert.equal(info.houses.length,5);
  assert.equal(new Set(info.houses.map(h=>h.house.id)).size,5);
  for(const [i,{x,house,layout,entrance}] of info.houses.entries()){
    const {width,depth,values,name}=plots[i];
    const repeat=resolveHouse({template,width,depth},{id:'row/'+name,
      changes:[{from:year,source:'illustrative combination',values}]});
    assert.deepEqual(house,repeat);
    const [walk,drive]=layout.paths;
    assert(Math.abs(x+walk[0][0]-entrance.apron[0])<=.57);
    assert(Math.abs(10+walk[0][2]-entrance.apron[2])<=.641);
    assert(drive[0][0]+drive[0][3]/2<-width/2);
    for(const [k,path] of layout.paths.entries()){
      assert.equal(path[2][0],layout.openings[k].x);
      assert(path[2][3]<layout.openings[k].width);
      assert(Math.abs(path.at(-1)[2]-2.45)<1e-6);
      for(const [a,b] of layout.spans)
        assert(b<=path[2][0]-path[2][3]/2||a>=path[2][0]+path[2][3]/2);
    }
  }
});

test('plinth weathering never wraps under grade or at a door',()=>{
  for(const base of [.25,.42,.9]){
    const batch=construction(),quad=batch.quad;
    let samples=0;
    batch.quad=(name,color,a,b,c,d,shading,...rest)=>{
      if(name==='courses'&&Array.isArray(shading)){
        samples++;
        assert(shading.every(v=>v>=0&&v<=1),'outside unsigned colour range');
      }
      quad(name,color,a,b,c,d,shading,...rest);
    };
    const candidate=resolveHouse({template,width:8,depth:13},{year,id:'study/end',
      changes:[{from:year,source:'test',values:{base}}]});
    buildHouse(batch,candidate);
    assert(samples>20);
  }
});
