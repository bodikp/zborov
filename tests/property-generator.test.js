import test from 'node:test';
import assert from 'node:assert/strict';
import {propertyGenerator} from '../assets/architecture/property-generator.js';

const home={id:'10',at:[0,0],width:8,depth:12,yaw:0,kind:'house',levels:0,
  ring:[[-4,-6],[4,-6],[4,6],[-4,6]]};
const model={type:'main',tag:'house',peak:8,rise:3,floors:1,estimate:'profile',
  front:[0,-6],gate:[0,-14]};
const plan={'10':model};

test('a property must go through the generator and be built exactly once',()=>{
  assert.throws(()=>propertyGenerator({},[home]),/missing/);
  assert.throws(()=>propertyGenerator(plan,[home,home]),/Duplicate/);
  assert.throws(()=>propertyGenerator(plan,[]),/inventory/);
  const g=propertyGenerator(plan,[home]);
  assert.throws(()=>g.built(home.id,'house'),/Unresolved/);
  assert.throws(()=>g.finish(),/Unbuilt/);
  const [row]=g.templates([home]);
  assert.equal(row.lot.yaw,Math.PI);
  assert.equal(row.eave,5);
  assert.equal(row.lot.levels,1);
  g.built(home.id,row.house.template);
  assert.throws(()=>g.built(home.id,'again'),/Duplicate/);
  assert.equal(g.finish().get(home.id).mode,'template');
  assert.equal(home.yaw,0);
});

test('preserve fitted templates, measured street elevations and individual replacements',()=>{
  const g=propertyGenerator(plan,[home],{fits:{10:{eave:4}}});
  const [row]=g.templates([home]);
  assert.equal(row.lot.yaw,0);
  assert.equal(row.eave,4);
  const front={...home,line:[[0,0],[8,0]],levels:2,pitch:24};
  const rows=propertyGenerator(plan,[front]);
  const fit=rows.streetRow(front,r=>({...r,rearLine:[[1,-12],[7,-13]]}));
  assert.equal(fit.spec.pitch,24);
  assert.equal(fit.spec.levels,2);
  assert.deepEqual(fit.ring,[[0,0],[8,0],[7,-13],[1,-12]]);
  const custom=propertyGenerator(plan,[home]);
  custom.replacement(home.id,'civic',r=>assert.equal(r,home));
  assert.deepEqual([...custom.templates([home],{reserved:[home.id]})],[]);
  assert.equal(custom.finish().get(home.id).mode,'override');
});

test('a service wing keeps its own footprint and parent even when the main house is fitted',()=>{
  const wing={...home,id:'20',at:[10,5]};
  const service={type:'service',tag:'garage',peak:3,rise:.3,floors:1,parent:'10'};
  assert.throws(()=>propertyGenerator({20:service},[wing]),/host/);
  const g=propertyGenerator({...plan,20:service},[home,wing]);
  const boxes=[['10',0,0,8,12,0,8],['20',10,5,4,6,0,3]];
  const revised=['10',0,1,8,11,0,7];
  assert.deepEqual(g.polygons(boxes,id=>id==='10'?revised:null),[revised,boxes[1]]);
  assert.deepEqual(g.sites.get('10').children,['20']);
  assert.equal(g.sites.get('20').mode,'polygon');
});
