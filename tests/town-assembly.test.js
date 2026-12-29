import test from 'node:test';
import assert from 'node:assert/strict';
import {inferService} from '../assets/architecture/resolve.js';
import {townAssembly,datedSettlement,placeRows} from '../assets/scenes/town.js';
import {properties,lotFrame} from '../assets/architecture/property.js';
import {settleSites,roadSegments,entranceBearing,roofProfile} from '../assets/architecture/sites.js';

test('a dated settlement restores the same detail layers around a castle-only era',()=>{
  const town=townAssembly(),built=[],seen=[];
  const frames=datedSettlement(year=>{
    built.push(year);
    return year===1680?null:{parent:town.section(String(year))};
  },(frame,year)=>seen.push(year));
  frames.select(2026);
  const today=frames.current;
  frames.select(1680);
  assert(!today.parent.visible);
  assert.equal(frames.current,null);
  frames.select(1955);
  frames.select(2026);
  frames.select(2026);
  assert(!town.parts['1955'].visible);
  assert(today.parent.visible);
  assert.equal(frames.current,today);
  assert.deepEqual(built,[2026,1680,1955]);
  assert.deepEqual(seen,[2026,1680,1955,2026]);
  assert.throws(()=>town.section('1955'),/Duplicate/);
});

test('ordered frontage IDs survive a fitted local replacement',()=>{
  const order=[];
  placeRows({part:k=>order.push(k)},[{id:'a'},{id:'b'},{id:'c'}],
    (b,{type},row)=>order.push(row.id+type),
    {resolve:r=>r.id!=='b'&&{type:r.id==='a'?'shop':'corner'}});
  assert.deepEqual(order,['a','ashop','c','ccorner']);
});

test('a raw ring, explicit override, custom site and reserved landmark can coexist',()=>{
  const ring=[[5,10],[14,10],[14,23],[5,23]];
  const rows=[...properties(['101','102','103'].map(id=>({id,ring,kind:'house',levels:1})),{
    year:2026,custom:['102'],reserved:['103'],fits:{101:{paint:0,source:'photo',eave:3.9}}
  })];
  assert.equal(rows.length,2);
  const [{lot,house,eave},custom]=rows;
  assert.deepEqual(lot.at,[9.5,16.5]);
  assert.deepEqual(lotFrame(...lot.at,lot.yaw,10)(-4.5,1,-6.5),[5,11,10]);
  assert.equal(house.wallTone,0);
  assert.equal(house.origin.wallTone,'photo');
  assert.equal(eave,3.9);
  assert(custom.local&&!custom.house);
});

test('inferred sites clear roads while surveyed footprints and roof heights win',()=>{
  const reserved=roadSegments([[6,[[0,0],[90,0]]]]);
  const rows=[['shop',10,0,8,5,0,8],['house',70,-12,8,6,0,8]];
  const inferred=settleSites(rows,{reserved,surveyed:false});
  assert.deepEqual(inferred.lots.map(p=>p.id),['house']);
  assert(Math.abs(entranceBearing(inferred.lots[0],reserved))<1e-8);
  assert.equal(settleSites(rows,{reserved}).lots.length,2);
  const {e,rise}=roofProfile({depth:8,peak:9,storeys:2,observed:10.2,wall:6.1});
  assert.equal(e,6.1);
  assert.equal(e+rise,10.2);
});

test('an inferred use changes only where one building type fits',()=>{
  for(const preferred of [true,false]){
    assert.equal(inferService(12,7,preferred),preferred);
    assert.equal(inferService(23,7,preferred),false);
    assert.equal(inferService(3.8,7,preferred),true);
    assert.equal(inferService(7,3.8,preferred),true);
    assert.equal(inferService(3,55,preferred),preferred);
  }
});
