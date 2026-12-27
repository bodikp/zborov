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

import {viewsFor} from '../apps/asset-lab/asset-views.js';
import defaults from '../apps/asset-lab/views.json' with {type:'json'};

test('views are inherited by exact namespace, builder and camera capability',()=>{
  const tree={id:'vegetation.tree.example',entry:{export:'buildTree'},views:['trunk','top']};
  const blank={cameras:[]};
  assert.deepEqual(viewsFor(tree,blank,defaults),['model','crown','trunk','top']);
  assert.deepEqual(viewsFor({...tree,id:'vegetation.treeline.test',views:[]},blank,defaults),['model']);
  const actor={id:'animal.new',entry:{export:'cast'}};
  assert.deepEqual(viewsFor(actor,blank,defaults),['model','face','side']);
  const unknown={id:'example.new',entry:{export:'other'}};
  assert.deepEqual(viewsFor(unknown,{cameras:[{url:'a.html#C1'}]},defaults),['model','compare']);
  assert.throws(()=>viewsFor({...unknown,views:['../custom.js']},blank,defaults),/Unknown Lab view/);
});
