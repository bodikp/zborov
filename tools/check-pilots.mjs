import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadImage} from '@napi-rs/canvas';
import {shot} from '../packages/renderer/shot.js';
import {lookup} from '../assets/scenes/landmarks.js';
import {digest} from './daylight-cache.mjs';

const json=async path=>JSON.parse(await readFile(path));
for(const id of ['fricka','sophia','duklianska','homestead']){
  const base='dist/validation/'+id;
  const d=await json(base+'.json'),bytes=await readFile(base+'.jpg');
  assert.equal(d.id,id);
  assert.equal(d.jpeg,digest(bytes));
  const image=await loadImage(bytes);
  assert.equal(d.width,image.width);assert.equal(d.height,image.height);
  assert.equal(d.view.aspect,d.width/d.height);
  assert.deepEqual(shot(d.view),d.view);
  assert.deepEqual(shot(d.original),d.original);
  assert.notDeepEqual(d.view.eye,d.original.eye);
  assert.equal(d.engine,'CYCLES');
  assert(d.objects>=d.meshes&&d.meshes>0&&d.samples>0&&d.lights>0);
  if(d.kind==='house'){
    const entry=(await json('dist/cycles/index.json')).find(p=>p.name===d.key);
    assert.deepEqual(d.recipe,entry.recipe);assert.deepEqual(d.original,shot(entry));
  }else if(d.kind==='street'){
    const street=await json('dist/g8/street.json');
    assert.equal(d.recipe.signature,street.signature);
    assert.deepEqual(d.original,shot(street.views.find(p=>p.id===d.key),1.6));
  }else{
    assert.equal(d.kind,'world');assert.equal(d.key,lookup(id));
  }
  console.log(id,d.objects,'mesh objects,',d.samples,'samples,',image.width+' × '+image.height);
}
