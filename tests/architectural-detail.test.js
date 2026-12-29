import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Texture} from 'three';
import {architecturalDetail} from '../packages/renderer/architectural-detail.js';
import {construction} from '../assets/architecture/batch.js';

test('streamed buildings retain weathering on the selected roof covering',()=>{
  const group=new Group(),library={apply(mesh){mesh.material.map=new Texture()}};
  const detail=architecturalDetail(group,construction,(b,g)=>b.finish(g,library));
  detail.add(0,0,0,b=>{
    b.exposeRoof('clay');
    for(const cover of ['clay','standing']){
      b.quad(cover,0xffffff,[0,0,0],[1,0,0],[1,1,1],[0,1,1]);
    }
  });
  detail.seal();
  const [roof,trim]=group.children;
  assert.match(roof.material.customProgramCacheKey(),/-exposed-roof-clay$/);
  assert.doesNotMatch(trim.material.customProgramCacheKey(),/exposed-roof/);
});
