import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readImages} from '../tools/build-images.mjs';
import {buildPlan, checkSources, reviewInventory} from '../tools/discovery/survey.mjs';
import {discovery} from '../tools/build-discovery.mjs';

const rows=readImages(), plan=buildPlan(rows);
const byId=new Map(rows.flatMap(r=>[r.id,...r.aliases||[]].map(k=>[k,r])));
const find=id=>byId.get(id);
const groupCount=rr=>new Set(rr.map(r=>r.review.group)).size;

test('screening accounts for the initial inventory and keeps the source date independent',()=>{
  const {counts}=plan;
  assert.equal(Object.values(counts).reduce((n,v)=>n+v),rows.length);
  assert.equal(plan.screened,2142);
  assert.equal(counts.Index,12);
  assert.equal(counts.Unavailable,10);
  assert.equal(counts.Excluded,78);
  assert.ok(rows.filter(r=>r.source==='Google Street View').every(r=>r.review.use==='Excluded'));
  assert.equal(find('SV-02').review.use,'Index');
  assert.equal(find('A65').review.use,'Unavailable');
  assert.deepEqual(find('A65').review.periods,[]);
  assert.equal(find('ZS-09').date,'2011-08-05');
  assert.deepEqual(find('ZS-09').review.periods,[2026]);
  assert.deepEqual(find('RK-01').review.periods,[1910]);
  assert.deepEqual(find('Z17').review.periods,[]);
  const more=reviewInventory([...rows,{id:'next',source:'Local',sourceUrl:'https://example.org/item',collection:'municipal'}]);
  assert.equal(more.at(-1).review.use,'Pending');
  assert.throws(()=>reviewInventory(rows.filter(r=>r.id!=='G7-03')),/canonical inventory ID/);
  assert.throws(()=>checkSources(byId,[{en:{type:'image',id:'PX-13',links:[{url:'https://example.org/wrong'}]}}]),/Changed research photo/);
});

test('existing comparison and photographic references resolve, including museum aliases',()=>{
  assert.equal(find('ML-HEWN'),find('BK-002'));
  assert.equal(find('ML-HEWN').review.use,'Comparison');
  const {examples}=discovery();
  for (const r of examples) {
    if (['Comparison','Local photo','Road view','Listing study','Side view'].includes(r.kind))
      assert.ok(find(r.id),r.id);
  }
  for (const c of plan.classes) for (const id of c.examples) {
    assert.equal(find(id).id,id);
    assert.ok(find(id).review.tags.includes(c.id));
  }
});

test('retain road frames, repeated views and non-road observations without inventing building matches',()=>{
  const road=rows.filter(r=>r.collection==='panoramax');
  const forms=road.filter(r=>r.review.use==='Form');
  assert.equal(forms.length,42);
  assert.equal(groupCount(forms),22);
  assert.equal(road.filter(r=>r.review.use==='Detail').length,56);
  assert.equal(road.filter(r=>r.review.use==='Setting').length,45);
  assert.equal(groupCount(Array.from({length:14},(_,i)=>find('MUN-'+(6600+i)))),1);
  assert.equal(groupCount(['G7-01','G7-01-2','G7-01-3'].map(find)),1);
  assert.equal(plan.counts.Form,72);
  assert.equal(plan.groups,36);
  assert.equal(plan.counts.Detail,105);
  assert.equal(plan.counts.Setting,64);
  assert.ok(find('PX-14951de1').review.tags.includes('vent'));
  assert.ok(find('PX-13').review.tags.includes('high'));
  assert.ok(find('MUN-6349').review.note.includes('Floodwater'));
  assert.ok(!rows.some(r=>r.review.lot||r.review.address));
});

test('2026 proposals remain traceable to current local observations only',()=>{
  assert.deepEqual(['House','Material','Asset'].map(k=>plan.items.filter(p=>p.kind===k).length),[5,8,8]);
  assert.equal(Object.keys(plan.examples).length,61);
  for (const p of plan.items) {
    assert.ok(p.check && p.inputs && groupCount(p.exampleIds.map(find))>=2);
    for (const id of p.exampleIds) {
      const r=find(id);
      assert.equal(plan.examples[id].note,r.review.note);
      assert.ok(r.review.periods.includes(2026));
      assert.ok(['Form','Detail','Setting'].includes(r.review.use));
    }
  }
  assert.doesNotMatch(JSON.stringify(plan),/SV-0\d\d|Google Street View|google\.com\/maps/i);
  const withRefs=(ids,inventory=rows)=>buildPlan(inventory,[{...plan.items[0],exampleIds:ids}]);
  for (const id of ['SV-001','G7-unknown','ML-HEWN','A65','P02','G7-01'])
    assert.throws(()=>withRefs(['G7-01',id]),/Ineligible|distinct/);
  assert.throws(()=>withRefs(['G7-01','G7-01-2']),/distinct/);
  // Test the source boundary even if a bad import calls a crop a modern observation.
  const parent={...find('SV-001'),aliases:['viewer']};
  const crop={...find('G7-01'),id:'crop',cropOf:'viewer'};
  const indirect={...crop,id:'other',cropOf:undefined,sourceUrl:parent.sourceUrl};
  for (const r of [crop,indirect])
    assert.throws(()=>withRefs(['PX-13',r.id],[...rows,parent,r]),/Ineligible/);
});
