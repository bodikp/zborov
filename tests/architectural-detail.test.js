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

test('graded paths and verge pieces survive when the near detail unloads',()=>{
  const group=new Group(),detail=architecturalDetail(group,construction,(b,g)=>b.finish(g));
  detail.add(0,0,0,b=>{
    const pts=[[0,0,0],[0,0,.2],[.2,0,.2],[.2,0,0]];
    for(const m of ['meadow','gravel','paving','crossing','masonryBase'])
      b.quad(m,0xffffff,...pts,1,null,m==='masonryBase'?pts.map(([x,,z])=>[x,z]):undefined);
    b.quad('masonryBase',0xffffff,...pts);
  });
  detail.seal();
  const quads=()=>{
    let count=0;
    group.traverse(o=>{if(o.geometry)count+=o.geometry.index.count/6});
    return count;
  };
  assert.equal(quads(),5);
  detail.update({position:{x:0,y:1,z:0}},600);
  assert.equal(quads(),6);
  detail.update({position:{x:250,y:1,z:0}},600);
  assert.equal(quads(),5);
});
