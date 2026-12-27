// Local interactive builds may omit offline renders. A shared Lab release
// must include each camera registered in source, even if a packer skipped it.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {loadImage} from '@napi-rs/canvas';
import {Vector3} from 'three';
import {pairs} from './render-g7.mjs';
import {views} from './g8-street.mjs';
import {studies} from '../assets/scenes/survey.js';
import {studies as properties} from '../assets/scenes/property-studies.js';
import {shots} from '../assets/scenes/kosice.js';
import {inputs} from './study-plates.mjs';
import {squareSignature} from './square-plates.mjs';
import {shots as hlavna} from '../assets/scenes/presov.js';
import {presovSignature} from './presov-plates.mjs';

assert(!process.env.FROM_EXPORTS, 'Unset FROM_EXPORTS to check the light maps in dist/');
const json=async file=>JSON.parse(await readFile('dist/'+file,'utf8'));
async function image(file,expected){
  const bytes=await readFile('dist/'+file);
  if(expected!==undefined)assert.equal(createHash('sha256').update(bytes).digest('hex'),expected,file);
  const {width,height}=await loadImage(bytes);
  assert(width>0&&height>0,file);
  return [width,height];
}

for(const [folder,register,signature] of [
  ['survey',studies,inputs()],['properties',properties,inputs(true)],['square',shots,squareSignature()],
  ['presov',hlavna,presovSignature()]
]){
  const index=await json(folder+'/index.json');
  assert.equal(index.signature,signature,'Stale '+folder+' inputs');
  const keys=Object.keys(register);
  assert.deepEqual(Object.keys(index.plates).sort(),keys.sort(),folder+' cameras');
  for(const key of keys)await image(folder+'/'+key+'.jpg',index.plates[key]);
  console.log(folder,keys.length,'views verified');
}

const {plates}=await json('world/g7.json');
assert.deepEqual(plates,pairs.map(([id,pose])=>({id,pose,key:id+'-'+pose})),'G7 gallery');
for(const {key} of plates){
  const base=await image('world/'+key+'-base.jpg');
  assert.deepEqual(await image('world/'+key+'-study.jpg'),base,key+' pair dimensions');
}
const street=await json('g8/street.json');
const cameras=views((...p)=>new Vector3(...p));
assert.deepEqual(street.views.map(v=>[v.id,v.image]),cameras.map(({id})=>[id,'sv'+id+'.jpg']),'G8 gallery');
for(const view of street.views)await image('g8/'+view.image);
console.log('G7',plates.length,'pairs and G8',cameras.length,'views verified');
