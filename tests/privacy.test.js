import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkEntry,checkPublic} from '../tools/check-public.mjs';
test('public model contains only reviewed code, geometric data and numeric terrain',()=>{
 assert(checkPublic()>140);
 for(const example of ['.env','media/image.jpg','private/records.json','geo/cemetery.json','studio/embeds.json'])
   assert.throws(()=>checkEntry('packages/world/'+example,'{}'));
 assert.throws(()=>checkEntry('packages/renderer/shot.js','example'+'@example.org'));
 assert.throws(()=>checkEntry('places/sk/localities/zborov/geo/source.json','{}'));
});
