// Cross-check a built Lab against the current source records and placement totals.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {landmarkRows,viewsFor,viewerKind,studyRoute} from '../apps/asset-lab/asset-views.js';
import {catalogue} from '../packages/catalogue/usage.js';
import {records} from './reconstruction.mjs';
import {trees} from '../assets/vegetation/catalog.js';
import {houses} from '../places/sk/localities/kosice/fronts.js';
import {fronts as presovFronts} from '../assets/scenes/presov.js';
import {visitFronts} from '../assets/scenes/presov-fronts.js';
import {cathedralViews} from '../places/sk/localities/kosice/register.mjs';
import {cathedralId} from '../assets/architecture/ke-elisabeth-parts.js';

const root=process.argv[2]??'dist';
const read=file=>JSON.parse(readFileSync(root+'/'+file+'.json'));
const data=read('catalogue'),regional=read('regional'),api=catalogue(data,regional);
const ids=items=>items.map(a=>a.id).sort();
assert.deepEqual(ids(data.models),[...records('asset').keys()].sort());
assert.deepEqual(ids(data.models),ids(read('reviews').assets));
assert.equal(api.contexts.length,records('scene').size+records('world').size);
assert.deepEqual(api.list('vegetation.tree').flatMap(a=>Object.keys(api.presets(a.id))).sort(),ids(trees));
for(const m of data.models){
  if(m.entry.module){
    const url=pathToFileURL(resolve(root,m.entry.module));
    const mod=await import(url.href);
    assert.equal(typeof mod[m.entry.export],'function',m.id+' missing from the built Lab');
  }
  for(const row of api.dependencies(m.id))assert(api.usedBy(row.asset).includes(row));
  for(const alias of m.aliases??[])assert.equal(api.get(alias).id,m.id);
  api.containing(m.id);
}
for(const [year,{total,assigned,selected}] of Object.entries(regional.coverage)){
  const rows=api.rows.filter(r=>r.year===year);
  assert.equal(rows.length,total);
  const actual=rows.filter(r=>r.asset);
  assert.equal(actual.length,assigned);
  assert.equal(api.occurrences('world:'+regional.place+'@'+year).filter(r=>r.role==='footprint').length,assigned);
  for(const {id,asset,parameters} of actual){
    api.resolve({asset,parameters});
    for(const key of [asset,parameters.roof])
      assert(api.usedBy(key).some(u=>u.id===id && u.parent==='world:'+regional.place+'@'+year));
  }
  for(const [key,{count}] of Object.entries(selected))
    assert.equal(actual.filter(r=>api.get(r.asset).entry.key===key).length,count);
}
const byRole=role=>data.uses.filter(u=>u.role===role);
const named=byRole('placement').filter(r=>r.line);
assert.deepEqual(data.index,read('reviews'));
for(const h of [...houses,...visitFronts(presovFronts)]){
  const r=named.find(r=>r.id===h.id);
  assert.deepEqual(r.line,h.mainLine??h.line);
  assert.equal(api.get(r.asset).entry.key,h.type);
}
for(const row of named)assert(api.usedBy(row.roof).some(r=>r.parent===row.parent&&r.id===row.id));
assert.equal(new Set(named.map(r=>r.parent+'/'+r.id)).size,named.length);
// Use the visitor's fitted roof, including replacements on a study front.
for(const h of visitFronts(presovFronts).filter(h=>h.sheet))
  assert.equal(named.find(r=>r.id===h.id).roof,'material.roof.metal.standing-seam',h.id);
for(const place of ['dlha-luka','bardejov']){
  const parent='world:sk.'+place+'@2026',rows=api.occurrences(parent);
  const roofs=new Map(rows.filter(r=>r.role==='roof').map(r=>[r.id,r]));
  const homes=rows.filter(r=>r.role==='placement'&&r.transform&&r.roof);
  assert(homes.length&&rows.some(r=>r.asset==='infrastructure.gate.driveway'),parent);
  for(const {id,asset,roof} of homes){
    assert.equal(roofs.get(id)?.asset,roof,id);
    assert.equal(roofs.get(id)?.building,asset,id);
  }
  const roots=rows.filter(r=>r.role==='tree');
  assert(roots.length&&new Set(ids(roots)).size===roots.length,parent);
  for(const {asset,preset} of roots)assert(Object.hasOwn(api.presets(asset),preset),preset);
  assert(api.containing(roots[0].asset).includes('world:sk.'+place+'@2026'));
}
const config=read('views'),coverage={native:0,study:0,record:0};
const landmarks=data.index.assets.filter(a=>a.kind==='Landmarks');
assert.deepEqual(landmarkRows(data.index.assets).map(r=>r.key).sort(),ids(landmarks));
for(const a of data.index.assets){
  const model=api.get(a.id),kind=viewerKind(model,a);
  coverage[kind]++;
  const sources=read('asset-data/'+a.id);
  assert(Array.isArray(sources));
  const views=viewsFor(model,a,config);
  assert.equal(views.includes('compare'),a.cameras.some(c=>c.url));
  assert.equal(views[0],'model');
  for(const camera of a.cameras){
    const source=sources.find(s=>s.camera===camera.id&&s.id===camera.source);
    assert(source);
    if(!camera.url)continue;
    assert(source.view?.width>0&&source.view.height>0&&source.view.pose.length===8,a.id+' '+camera.id);
    assert.equal(source.view.points.length,camera.fit.count);
  }
  assert.equal(sources.filter(s=>s.view).length,a.cameras.filter(c=>c.url).length);
  if(kind==='native'){
    const preset=Object.keys(api.presets(a.id))[0];
    api.resolve({asset:a.id,preset,parameters:config.parameters[model.entry.export]});
  }
  if(kind==='study')assert(studyRoute(model,a)?.includes('#'));
}
console.log('Asset pages',coverage,'including',landmarks.length,'landmark states');
const components=api.parts(cathedralId).components;
assert.equal(new Set(ids(components)).size,components.length);
const views=cathedralViews();
assert.deepEqual(ids(components.flatMap(p=>p.views)),ids(views));
// The transparent batch in batch.js is distinct from opaque glass.
const glazedScreens=['doors','fanlight'].map(key=>cathedralId+'.interior.gallery.west.vestibule.'+key);
assert.deepEqual(ids(components.filter(p=>p.basic.includes('glazing'))),glazedScreens);
// Two uses of the same garland. Keep foliage confined to the memorial
// wreaths and the portable planting framing the south door in Prešov.
const memorial=cathedralId+'.exterior.aisles.north.paired';
const mikulasId='landmark.sk.presov.mikulas';
for(const [parts,expected] of [[components,memorial],[api.parts(mikulasId).components,mikulasId+'.porch']])
  assert.deepEqual(ids(parts.filter(p=>p.basic.includes('leaf'))),[expected]);
assert.deepEqual(ids(components.filter(p=>p.basic.includes('panelPainting'))),[cathedralId+'.interior.choir.high-altar']);
for(const part of components){
  assert(part.id.startsWith(cathedralId+'.')&&(part.materials.length||part.basic.length),part.id);
  for(const name of part.basic){
    const painting=name==='panelPainting'&&part.id===cathedralId+'.interior.choir.high-altar';
    const carving=name==='polychrome'&&part.id.startsWith(cathedralId+'.interior.');
    assert(['metal','glass','glazing'].includes(name)||painting||carving||(name==='leaf'&&part.id===memorial),part.id+' · '+name);
  }
  if(glazedScreens.includes(part.id))assert(part.materials.includes('material.timber.joinery.varnished'),part.id);
  for(const id of part.materials)assert(api.usedBy(id).some(u=>u.parent===cathedralId),id);
  for(const {id,fitted,href} of part.views){
    const v=views.find(v=>v.id===id);
    assert.equal(part.id,v.partId);
    assert.equal(fitted,!!v.points);
    assert.equal(href,'landmarks.html?town=kosice#'+id);
  }
}
for(const [suffix,asset] of [['interior.tower.sigismund.bells','material.metal.bronze.cast'],
    ['interior.gallery.west.organ.pipes.north.principal','material.metal.sheet.burnished'],
    ['interior.nave.pews.south.east.cheeks','material.timber.joinery.varnished'],
    ['exterior.transept.north.portal.tympanum','material.masonry.limestone.carved']])
  assert(components.find(p=>p.id===cathedralId+'.'+suffix).materials.includes(asset),suffix);
const rooms=byRole('room');
for(const r of rooms.filter(r=>r.on))
  assert(rooms.some(s=>s.parent===r.parent&&s.style===r.style&&s.id===r.on));
assert.equal(byRole('deck').length,Object.values(regional.crossings).flat().length);
for(const [year,{rooms}] of Object.entries(regional.castle))
  assert.deepEqual(api.parts('landmark.sk.zborov.makovica.'+year).rooms,rooms);
console.log('Verified',data.models.length,'models,',api.rows.length,'footprints,',named.length,'frontages,',
  rooms.length,'room objects,',byRole('deck').length,'decks and',data.uses.length,'direct uses');

// The Lab loads these street views as separate modules, including lazy walk
// imports. Resolve the published graph so missing copies fail before release.
await build({entryPoints:['dist/square.js','dist/presov.js'],bundle:true,write:false,
  outdir:'dist',format:'esm',external:['three','three/*']});
