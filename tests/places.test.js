import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {readPairs} from '../research/find.mjs';
import {districtPhotos} from '../bardejov/inventory.mjs';
import {readImages,validateImages} from '../tools/build-images.mjs';
import {kosicePhotos} from '../kosice/inventory.mjs';

const root = new URL('../',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8');

test('Košice studies link only screened records and leave model periods open',()=>{
  const {rows,sets}=kosicePhotos();
  const ids=new Map(rows.map(r=>[r.id,r]));
  assert(rows.every(r=>r.id.startsWith('KE-') && !r.review.periods.length && !r.photoLab));
  const places=read('apps/asset-lab/places.html');
  const routes=[...places.matchAll(/href="photos\.html\?([^"]+)"/g)]
    .map(([,query])=>new URLSearchParams(query.replaceAll('&amp;','&')));
  assert(routes.every(r=>['kosice','bardejov'].includes(r.get('town'))));
  assert(routes.some(r=>r.get('town')==='bardejov'));
  const selected=sets.find(s=>s.name===routes.find(r=>r.get('town')==='kosice' && r.has('set'))?.get('set'));
  assert(selected?.ids.includes('KE-WM-43591043'));
  assert(selected.ids.includes('KE-FM-335233'));
  assert(selected.ids.every(id=>ids.get(id).review.use==='Thumbnail'));
  assert(routes.some(r=>r.get('subject')==='cathedral'));
  assert(routes.some(r=>r.get('tag')==='historical'));
  for(const [,path] of places.matchAll(/href="https:\/\/github.com\/bodikp\/zborov\/blob\/main\/([^"#]+)"/g))
    assert(existsSync(new URL(path,root)),path);
});

test('town observations and survey instructions link back to the register',()=>{
  const research=new Set(readPairs().map(({en})=>en.id));
  for (const file of ['.agents/skills/research-evidence/references/ground-surveys.md','evidence/README.md','kosice/evidence/README.md',
                      'kosice/periods/1910.md','kosice/periods/2026.md']) {
    const text=read(file);
    for (const [id] of text.matchAll(/\b(?:MP-\d+|LM-KE\d+)\b/g))
      assert(research.has(id),file+' cites '+id);
    for (const [,link] of text.matchAll(/\]\((?!https?:)([^#)]+)/g))
      assert(existsSync(new URL(link,new URL(file,root))),file+' links to '+link);
  }
});

test('district analogues retain village, provenance and survey use independent of Zborov',()=>{
  const {rows,sets}=districtPhotos();
  const {rows:city}=kosicePhotos();
  const village=readImages();
  const unwrapped=[...rows,...city,...village].map(({collection,review,photoLab,...r})=>r);
  validateImages(unwrapped);
  const covered=new Set(read('bardejov/evidence/coverage.csv').trim().split('\n').slice(1).map(line=>line.split(',')[0]));
  assert.equal(covered.size,86);
  assert(rows.length && sets.length);
  for (const r of rows) {
    assert(covered.has(r.collection) && !['Zborov','Bardejov'].includes(r.collection),r.id);
    assert(!r.review.periods.length && !r.photoLab);
    assert(['Freemap','Wikimedia Commons','Panoramax'].includes(r.source));
    assert(r.references.some(ref=>ref.label==='Review size'));
    assert.match(r.license,/^(CC BY(-SA)? [34]\.0|CC0 1\.0)$/);
  }
  assert(sets.every(s=>new Set(s.ids.map(id=>rows.find(r=>r.id===id).collection)).size>=2));
  assert(rows.some(r=>r.review.use==='Form' && r.tags.includes('gable')));
  assert(rows.some(r=>r.review.use==='Detail' && r.tags.includes('plinth')));
});

test('district search totals stay separate from 2021 census stock and home counts',()=>{
  const [header,...lines]=read('bardejov/evidence/coverage.csv').trim().split('\n');
  const fields=header.split(',');
  const data=lines.map(line=>{
    const values=line.split(',');
    assert.equal(values.length,fields.length);
    return Object.fromEntries(fields.map((k,i)=>[k,values[i]]));
  });
  assert.equal(new Set(data.map(r=>r.code)).size,86);
  const villages=data.filter(r=>r.municipality!=='Bardejov');
  const sum=key=>villages.reduce((n,r)=>n+Number(r[key]),0);
  assert.equal(sum('census_total'),12068);
  assert.equal(sum('family_houses'),10969);
  assert.equal(sum('built_1946_60')+sum('built_1961_80'),6398);
  for (const r of data) {
    const age=fields.filter(k=>k.startsWith('built_') || ['pre_1946','age_unknown'].includes(k));
    assert.equal(age.reduce((n,k)=>n+Number(r[k]),0),Number(r.census_total),r.code);
    const excluded=['Bardejov','Zborov'].includes(r.municipality);
    for(const key of ['freemap_500m','commons_jpg','new_drive_frames'])
      assert.equal(r[key]==='',excluded,r.municipality);
  }
});
