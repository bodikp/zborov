import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readImages,validateImages} from '../tools/build-images.mjs';
import {registerLandmarks} from '../tools/landmark-register.mjs';

const record={id:'A',title:'Village view',source:'Archive',sourceUrl:'https://example.org/archive'};
test('undated, unlocated, link-only photos can have stable aliases',()=>{
  const parent={...record,aliases:['B']};
  const ids=validateImages([parent,{...record,id:'C',cropOf:'B'}]);
  assert.equal(ids.get('B'),parent);
  assert.throws(()=>validateImages([record,parent]),/duplicated ID/);
  assert.throws(()=>validateImages([{...record,cropOf:'B'}]),/missing or circular/);
  assert.throws(()=>validateImages([{...record,cropOf:'A'}]),/missing or circular/);
});
test('reject unsafe photo and reference URLs, duplicates and invalid geotags',()=>{
  for (const bad of [{sourceUrl:'javascript:alert(1)'},{imageUrl:'file:///tmp/a'},
    {references:[{label:'Scan',url:'data:,x'}]},{location:{kind:'geotag',lat:91,lon:15}},
    {location:{kind:'camera',lat:49,lon:21,heading:360}},
    {source:'Google Street View',thumbnailUrl:'https://example.org/a.jpg'}])
    assert.throws(()=>validateImages([{...record,...bad}]));
  const row={...record,imageUrl:'https://example.org/photo'};
  assert.throws(()=>validateImages([row,{...row,id:'B'}]),/same image/);
});
test('cover bilingual register and landmark cameras and keep historical cross references',()=>{
  const rows=readImages();
  const find=id=>rows.find(r=>r.id===id);
  assert.equal(rows.filter(r=>r.photoLab).length,registerLandmarks().length);
  assert.equal(find('R54').photoLab,'landmarks.html#R54');
  assert.equal(find('LM-142').cropOf,'R54');
  assert.equal(find('ZS-08').date,'2008-07-31');
  assert.ok(find('BK-002').aliases.includes('ML-HEWN'));
  assert.ok(find('RK-01').references.some(r=>r.url.includes('86565.jpg')));
  for(const row of rows.filter(r=>r.source==='Google Street View')) {
    assert.equal(row.location.kind,'requested viewpoint');
    assert.equal(new URL(row.sourceUrl).searchParams.get('map_action'),'pano');
  }
});
test('preserve collected street frames, panoramic flags and coordinates',()=>{
  const rows=readImages();
  const px=rows.filter(r=>r.source==='Panoramax'), fm=rows.filter(r=>r.source==='Freemap');
  assert.ok(px.length>=275 && fm.length>=227);
  assert.ok(fm.filter(r=>r.tags?.includes('panorama')).length>=2);
  for(const r of [...px,...fm]) assert.ok(r.imageUrl && r.thumbnailUrl && r.credit && r.license && r.location);
});
