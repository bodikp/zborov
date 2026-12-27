import test from 'node:test';
import assert from 'node:assert/strict';
import {projectEvidence} from '../tools/asset-evidence.mjs';

test('the asset gallery exposes only selected public inventory fields',()=>{
  const types=new Map([['A','image'],['B','text'],['C','image']]);
  const sources=[{id:'A',camera:'A1',use:'compare',reason:'private'},{id:'B',use:'support'},{id:'C',use:'support'}];
  const photos=new Map([['A',{thumbnailUrl:'https://example.org/1.jpg',credit:'Town archive',
    notes:'private',imageUrl:'private',sourceUrl:'file:///private'}]]);
  const result=projectEvidence(sources,types,photos);
  assert.equal(result[0].camera,'A1');
  assert.equal(result[0].thumbnailUrl,photos.get('A').thumbnailUrl);
  assert.equal(result[1].type,'text');
  assert(!('thumbnailUrl' in result[2]));
  assert(!JSON.stringify(result).includes('private'));
});
