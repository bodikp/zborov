import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PerspectiveCamera,Vector3} from 'three';
import {applyView} from '../packages/renderer/shot.js';
import {worldCameras} from '../tools/world-cameras.mjs';
import {places,directory,sheets} from '../tools/review-freshness.mjs';
import {licensed} from '../tools/review-photos.mjs';

test('only licensed previews are embedded',()=>{
  assert.ok(licensed({license:'CC-BY-SA-4.0',previewUrl:'https://example.org/a'}));
  assert.ok(!licensed({license:'CC BY 3.0'}));
  assert.ok(!licensed({previewUrl:'https://example.org/b'}));
});

const worlds=worldCameras();
for(const place of places)test(place+' review coverage',()=>{
  const dir=directory(place);
  const views=JSON.parse(readFileSync(dir+'/review-views.json'));
  assert.ok(views.length>=4&&views.length<=6);
  const camera=new PerspectiveCamera(45,1,.048,17000);
  applyView(camera,views[0],1944,1296);
  for(const shot of views.slice(1)){
    const p=new Vector3(...shot.target).project(camera);
    assert.ok(p.toArray().every(n=>Math.abs(n)<1),shot.label);
    applyView(new PerspectiveCamera(),shot,960,640);
  }
  const world=worlds.find(w=>w.key==='sk.'+place+'@2026');
  const registered=world.rows.filter(r=>r.kind!=='estimate');
  const index=registered.length?readFileSync(dir+'/comparisons.md','utf8'):'';
  for(const row of registered)assert.ok(index.includes('#'+row.key+')'),row.key);
  const review=readFileSync(dir+'/review.md','utf8');
  for(const name of sheets(dir)){
    assert.ok((review+index).includes('('+name+')'),name);
    if(name.endsWith('.webp'))assert.equal(readFileSync(dir+'/'+name).toString('ascii',8,12),'WEBP');
  }
});
