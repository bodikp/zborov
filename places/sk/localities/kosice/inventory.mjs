// One catalogue for the Lab, landmark decisions and the optional offline reader.
import {fileURLToPath} from 'node:url';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {validateImages} from '../../../../tools/build-images.mjs';

const root = import.meta.dirname;
const evidence = root+'/../../../../evidence/collections/kosice';
const read = path => readFileSync(evidence+'/'+path,'utf8');
const periods = ['2000+', 'historical', 'publication context', 'unresolved'];
const tagged = (r,t)=>r.tags.includes(t);

// Source observations stay keyed to the original record, including near
// misses, duplicate compositions and drawings. Never copy third-party media.
function cathedralReview(ids){
  const [header,...lines]=read('cathedral-review.tsv').trimEnd().split(/\r?\n/);
  assert.equal(header,'id\tdate\tsubject\tpreview_px\tobservation');
  const entries=new Map();
  for(const line of lines){
    const [id,date,group,size,note,...extra]=line.split('\t');
    assert(!entries.has(id)&&ids.get(id)?.id===id,'Check review ID '+id);
    assert.equal(ids.get(id).date||'—',date,'Review date changed '+id);
    assert(group&&note?.length>=20&&!extra.length&&/^\d+x\d+$/.test(size),'Check observation '+id);
    entries.set(id,{group,note});
  }
  return entries;
}

export function readKosice() {
  const files = readdirSync(evidence+'/images').filter(n=>n.endsWith('.json')).sort();
  const collections = files.map(n=>JSON.parse(read('images/'+n)));
  const rows = collections.flat();
  const ids = validateImages(rows);
  const existing = readdirSync(evidence+'/../../images').filter(n=>n.endsWith('.json'))
    .flatMap(n=>JSON.parse(read('../../images/'+n)));
  validateImages([...existing,...rows]);
  const sets = JSON.parse(read('sets.json'));
  const review=cathedralReview(ids);
  sets.push({name:'Cathedral · all reviewed',ids:[...review.keys()],
    note:'Each preview has a searchable observation. Includes historical views, drawings, nearby buildings and mistaken identifications. Dates may refer to publication.'});
  for (const [id,r] of ids) {
    assert.match(id, /^KE-[A-Z]+-[A-Za-z0-9]+$/);
    assert.equal(periods.filter(t=>tagged(r,t)).length,1,id);
    if (tagged(r,'2000+')) assert.match(r.date,/^20\d\d(-\d\d(-\d\d)?)?$/,id);
    if (r.date?.match(/^\d{4}-\d\d-\d\d$/))
      assert.equal(new Date(r.date).toISOString().slice(0,10),r.date,id);
    if (r.source==='Hungaricana' && r.date) assert.match(r.date,/^Catalogue /);
    if (r.source==='imhd.sk') assert.ok(r.imageUrl.includes('/'+id.slice(6).padStart(8,'0')+'/'),id);
    if (r.source==='360Cities') assert.ok(!r.imageUrl && !r.thumbnailUrl,id);
  }
  assert.equal(new Set(sets.map(s=>s.name)).size,sets.length,'Duplicate view set name');
  for (const s of sets) {
    assert.ok(s.name && s.note && s.ids.length);
    assert.equal(new Set(s.ids).size,s.ids.length,s.name);
    for (const id of s.ids) {
      assert.equal(ids.get(id)?.id,id,'Missing or noncanonical reference '+id);
      assert.ok(tagged(ids.get(id),'thumbnail checked'),id+' requires review');
    }
  }
  for(const dir of [root,evidence])for (const file of readdirSync(dir,{recursive:true}).filter(n=>n.endsWith('.md'))) {
    for (const [id] of readFileSync(dir+'/'+file,'utf8').matchAll(/\bKE-[A-Z]+-[A-Za-z0-9]+\b/g))
      assert.ok(ids.has(id),file+' references unknown ID '+id);
  }
  return {files,collections,rows,ids,sets,review};
}

export function kosicePhotos() {
  const {files,collections,sets,review} = readKosice();
  const rows = collections.flatMap((batch,i)=>batch.map(r=>({
    ...r, collection:files[i].slice(0,-5),
    review:{use:tagged(r,'thumbnail checked')?'Thumbnail':'Pending', periods:[],...review.get(r.id)}
  })));
  return {rows,sets};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const {files,collections,rows,ids,sets} = readKosice();
  const counts = rs => Object.fromEntries([...periods,'thumbnail checked','interior'].map(
    t=>[t,rs.filter(r=>tagged(r,t)).length]));
  console.table(Object.fromEntries(files.map((n,i)=>[n,{rows:collections[i].length,...counts(collections[i])}])));
  const cathedral = rows.filter(r=>tagged(r,'interior') && tagged(r,'cathedral'));
  console.log('Records',rows.length,'aliases',ids.size-rows.length,'view sets',sets.length,counts(rows));
  console.log('Cathedral interior',cathedral.length,counts(cathedral));
  if (process.argv.includes('--html')) {
    const payload = JSON.stringify(kosicePhotos()).replaceAll('<','\\u003c');
    const html = readFileSync(root+'/viewer.html','utf8').replace('/*DATA*/null',()=>payload);
    writeFileSync(root+'/kosice.html', html);
  }
}
