import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {readPairs} from '../research/find.mjs';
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
  assert(routes.every(r=>r.get('town')==='kosice'));
  const selected=sets.find(s=>s.name===routes.find(r=>r.has('set'))?.get('set'));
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
  for (const file of ['docs/ground-surveys.md','evidence/README.md','kosice/evidence/README.md',
                      'kosice/periods/1910.md','kosice/periods/2026.md']) {
    const text=read(file);
    for (const [id] of text.matchAll(/\b(?:MP-\d+|LM-KE\d+)\b/g))
      assert(research.has(id),file+' cites '+id);
    for (const [,link] of text.matchAll(/\]\((?!https?:)([^#)]+)/g))
      assert(existsSync(new URL(link,new URL(file,root))),file+' links to '+link);
  }
});
