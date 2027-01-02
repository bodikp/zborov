import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {districtPhotos} from '../places/sk/districts/bardejov/inventory.mjs';
import {readImages,validateImages} from '../tools/build-images.mjs';
import {buildPlaces,placeInventories,placePages,localStudies} from '../tools/build-places.mjs';
import {studyRow,scopeTitle} from '../apps/asset-lab/study-scopes.js';
import {kosicePhotos} from '../places/sk/localities/kosice/inventory.mjs';
import {readPairs, readSources} from '../research/find.mjs';
import {copyLabFiles} from '../tools/lab-files.mjs';

const root = new URL('../',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8');

test('Places lists each study under its own extent without exposing project numbers',()=>{
  const html=placePages(placeInventories(readImages()))['places.html'];
  const card=key=>html.split('<section id="'+key+'">')[1].split('</section>')[0];
  assert.match(card('zborov'),/street-atlas\.html#map/);
  assert.match(card('zborov'),/duklianska\.html/);
  assert.match(card('zborov'),/https:\/\/zborov\.bodikp\.chatgpt\.site\//);
  assert.doesNotMatch(card('zborov'),/#walk|#build\/property|life\.html/);
  assert.match(card('bardejov'),/discovery\.html#build\/property/);
  assert.match(card('bardejov-town'),/bardejov-visit\.html/);
  assert.doesNotMatch(card('bardejov'),/bardejov-visit/);
  assert.match(card('examples'),/street-atlas\.html#walk\/0/);
  assert.match(card('examples'),/life\.html#1950/);
  assert.doesNotMatch(html,/\bG\d+\b/i);
});

test('Košice studies link only screened records and leave model periods open',()=>{
  const {rows,sets}=kosicePhotos();
  const ids=new Map(rows.map(r=>[r.id,r]));
  assert(rows.every(r=>r.id.startsWith('KE-') && !r.review.periods.length && !r.photoLab));
  const inventories=placeInventories(readImages());
  const places=placePages(inventories)['places.html'];
  const routes=[...places.matchAll(/href="photos\.html\?([^"]+)"/g)]
    .map(([,query])=>new URLSearchParams(query.replaceAll('&amp;','&')));
  assert(routes.every(r=>inventories.some(p=>p.file && p.key===r.get('town'))));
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
  for (const file of ['.agents/skills/world-building/discovery.md','places/sk/localities/zborov/research/periods.md','places/sk/localities/kosice/evidence/kosice/README.md',
                      'places/sk/localities/kosice/periods/1910.md','places/sk/localities/kosice/periods/2026.md']) {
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
  const covered=new Set(read('places/sk/districts/bardejov/evidence/bardejov-district/coverage.csv').trim().split('\n').slice(1).map(line=>line.split(',')[0]));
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
  const [header,...lines]=read('places/sk/districts/bardejov/evidence/bardejov-district/coverage.csv').trim().split('\n');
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

function fixture(t) {
  const base = mkdtempSync(join(tmpdir(),'zborov-place-'));
  t.after(() => rmSync(base, {recursive:true, force:true}));
  const put = (path, data) => {
    const file = join(base,path);
    mkdirSync(dirname(file), {recursive:true});
    writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data));
  };
  return {base,put};
}

test('untranslated research, offline archives and local images coexist with checked bilingual tables', t => {
  const {base,put} = fixture(t);
  const table = '## Registers\n| P-1 | map | 1901 | [Map](https://example.org/) | edition 1 |';
  put('research/maps/old.md', '[Slovenčina](../sk/maps/old.md)\n' + table);
  put('research/sk/maps/old.md', table.replace('| map |','| mapa |'));
  put('research/maps/notes.md', 'A new English study\n| Source | Finding |');
  const original = {id:'AB-1',type:'text',date:null,source:'Archive B, box 7',places:['test'],subjects:['gate'],credit:'B',license:'Unknown'};
  put('evidence/collections/test/sources.json', {sources:[original]});
  put('evidence/surveys/test/sources.json', {sources:[{...original,id:'L-1',type:'lidar'}]});
  put('evidence/maps/test/sources.json', {sources:[{...original,id:'M-1',type:'map'}]});
  const search = () => readSources(join(base,'research'));
  const records = search();
  assert.deepEqual(records.map(r=>r.en.id),['P-1','AB-1','M-1','L-1']);
  assert.ok(records[0].sk);
  assert.equal(records[1].sk,undefined);
  assert.deepEqual(records[1].en.links,[]);
  assert.match(records[1].en.notes,/box 7/);
  put('evidence/surveys/test/sources.json',{sources:[{...original,id:'p-1'}]});
  assert.throws(search,/duplicate source ID/);
  put('research/sk/maps/old.md',table.replace('| map |','| mapa |').replace('org','com'));
  assert.throws(search,/URLs differ/);
});

test('a locality can stay research-only, publish a selection or offer a scene without photos', t => {
  const {base,put} = fixture(t);
  const name = {en:'Test & Town',sk:'Obec'};
  const image = {id:'XT-1', type:'image', title:'Gate', source:'https://example.org/gate', date:null,
    places:['sk.test'],subjects:['gate'],credit:'Archive',license:'Unknown',notes:'internal observation'};
  const village = readImages();
  const list = () => placeInventories(village,base);
  put('places/sk/localities/test/README.md','A question.');
  put('evidence/collections/gates/sources.json',{sources:[image,{...image,id:'XT-2'}]});
  assert(!list().some(p=>p.key==='test'));
  put('places/sk/localities/test/lab.json',{name,photos:['XT-1']});
  put('places/sk/localities/study/lab.json',{name:{en:'Study',sk:'Štúdia'},links:{scene:'square.html#square'}});
  const places = list();
  const town = places.find(p=>p.key==='test');
  assert.deepEqual(town.data.rows.map(r=>r.id),['XT-1']);
  assert.deepEqual(town.data.rows[0].review,{use:'Pending',periods:[]});
  assert(!JSON.stringify(town).includes('internal observation'));
  const dist = join(base, 'dist');
  put('dist/index.html', 'Lab');
  assert.throws(() => buildPlaces(places,dist), /missing Lab page/);
  put('dist/square.html','Square');
  buildPlaces(places,dist);
  const published = JSON.parse(readFileSync(join(dist, town.file)));
  assert.deepEqual(published,town.data);
  const pages = placePages(places);
  assert.match(pages['photos.html'],/data-town="test".+data-file="places\/test.json"/);
  assert.match(pages['places.html'],/Test &amp; Town \/ Obec/);
  assert.match(pages['places.html'],/photos.html\?town=test/);
  assert.match(pages['places.html'],/id="study".+square.html#square/);
  assert.doesNotMatch(pages['photos.html'],/data-town="study"/);
  put('places/sk/localities/test/lab.json',{name,photos:['UNKNOWN']});
  assert.throws(list,/local image/);
  put('places/sk/localities/test/lab.json',{name,links:{scene:'https://outside.example/' }});
  assert.throws(list,/invalid Lab action/);
  put('evidence/collections/gates/sources.json',{sources:[{...image,id:village[0].id}]});
  assert.throws(list,/duplicate source ID/);
});

test('one town can list a study in two eras with the same scope in Places and Scenes', t => {
  const {base,put}=fixture(t);
  const name={en:'Example',sk:'Príklad'}, title={en:'First square',sk:'Prvé námestie'};
  const studies=['1955','2026'].map(era=>({title,era,href:'square.html#'+era,notes:'private'}));
  const file='places/sk/localities/example/lab.json';
  put(file,{name,studies});
  const input=readImages(),list=()=>placeInventories(input,base);
  const places=list();
  const html=placePages(places)['places.html'];
  const rows=localStudies(places).map(studyRow);
  assert.deepEqual(rows.map(scopeTitle),['Example / Príklad · 1955','Example / Príklad · 2026']);
  assert.deepEqual(rows.map(r=>r.href),studies.map(s=>s.href));
  assert(rows.every(r=>r.scope.id==='sk.example' && !r.photos));
  for(const row of rows) assert(html.includes('href="'+row.href+'"'));
  assert(!JSON.stringify(localStudies(places)).includes('private'));
  assert.throws(()=>buildPlaces(places,join(base,'dist')),/missing Lab page square/);
  put(file,{name,studies:[{title,era:'1955',href:'../private.html'}]});
  assert.throws(list,/invalid study/);
});

test('public Lab copy keeps runtime files and excludes nested sources, research and trials', t => {
  const {base,put} = fixture(t);
  const dest = join(base,'dist');
  for (const d of ['architecture','ground','household','life','lighting','materials','scenes','vegetation','vehicles'])
    put('assets/'+d+'/runtime.js','export default 1');
  put('apps/asset-lab/photos/materials/surface.jpg','authorized');
  put('apps/asset-lab/photos/CREDITS.md','credits');
  put('assets/scenes/landmark-views.json','[]');
  put('assets/materials/panels/credits.txt','credits');
  const panels=['votive','joseph','south','panel'].map(name=>'assets/materials/panels/'+name+'Painting.webp');
  for (const panel of panels) put(panel,'mapped panel');
  const internal = ['materials/panels/original.jpg','materials/panels/draft.webp','needed.md','materials/brief.md','materials/evidence.json','materials/test/src/data.js',
    'materials/test/versions/base/asset.json','scenes/review.md','life/reviews/1/portrait.png'];
  for (const path of internal) put('assets/'+path,'internal');
  for(const name of ['snp-ai.webp','snp-cycles.webp','snp-draft.webp'])
    put('apps/asset-lab/scene-references/'+name,'scene reference');
  put('apps/asset-lab/scratch.jpg','internal');
  put('apps/asset-lab/vehicles/c734.png','approved overhead view');
  put('apps/asset-lab/vehicles/draft.png','internal');
  copyLabFiles(base,dest);
  assert(existsSync(join(dest,'scene-references/snp-ai.webp')));
  assert(existsSync(join(dest,'scene-references/snp-cycles.webp')));
  assert(!existsSync(join(dest,'scene-references/snp-draft.webp')));
  assert(existsSync(join(dest,'vehicles/c734.png')));
  assert(!existsSync(join(dest,'vehicles/draft.png')));
  for (const path of ['assets/materials/panels/credits.txt',...panels,
    'assets/vehicles/runtime.js','assets/life/runtime.js','assets/scenes/landmark-views.json','photos/CREDITS.md','photos/materials/surface.jpg'])
    assert(existsSync(join(dest,path)),path);
  for (const path of internal) assert(!existsSync(join(dest,'assets',path)),path);
  assert(!existsSync(join(dest,'scratch.jpg')));
});

test('a new place can publish a versioned scene without duplicating the URL in its listing', t=>{
  const {base,put}=fixture(t);
  const name={en:'Example',sk:'Príklad'};
  const listing='places/sk/localities/example/lab.json';
  put(listing,{name});
  const href='square.html#test';
  const title={en:'Test square',sk:'Skúšobné námestie'};
  put('scenes/studies/example-square/1955/scene.json',{
    id:'sk.example.square',version:'1955',place:'example',lab:{title,href},notes:'unpublished',
  });
  const places=placeInventories(readImages(),base);
  assert.equal(localStudies(places).length,1);
  assert.equal(localStudies(places)[0].scope.id,'sk.example');
  const html=placePages(places)['places.html'];
  assert(html.includes(href)&&html.includes(title.sk)&&!html.includes('unpublished'));
  put(listing,{name,studies:[{title,href,era:'1955'}]});
  assert.throws(()=>placeInventories(readImages(),base),/Duplicate Lab study/);
});
