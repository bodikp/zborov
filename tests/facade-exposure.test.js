import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderLib} from 'three';
import {construction,toolsFor} from '../assets/architecture/batch.js';
import {exposure,facadeExposure} from '../assets/materials/facade-exposure.js';

test('cornices shade below more than above and drain at the ends',()=>{
  const depth=new Float32Array(31*31);
  assert.ok(!exposure(depth,31,31).some(Boolean));
  function ledge(projection){
    depth.fill(projection,15*31+5,15*31+26);
    const rg=exposure(depth,31,31);
    return (x,y,channel=0)=>rg[2*(x+31*y)+channel];
  }
  const small=ledge(.08),large=ledge(.42);
  assert.ok(large(15,14)>small(15,14));
  assert.ok(large(15,14)>large(15,16));
  assert.ok(large(5,14,1)>large(5,11,1));
  assert.ok(large(5,11,1)>large(15,11,1));
  assert.equal(large(5,16,1),0);
  depth.fill(0);
  depth[31]=1;
  assert.equal(exposure(depth,31,31)[2*30],0);
});

test('turned façades use their own relief and keep unrelated parts untouched',()=>{
  const b=construction(),group=new Group();
  const {box,pane}=toolsFor(b,(x,y,z)=>[-z,y+2,x]);
  b.part('corner');
  pane('render',0xffffff,2,2,0,4,4);
  box('bandStone',0xffffff,2,3,.2,2,.2,.4);
  b.part('other');
  pane('render',0xffffff,2,2,0,4,4);
  b.finish(group);
  const mesh=group.children.find(m=>m.name.endsWith(' · render'));
  const g=mesh.geometry,index=g.index,uv=g.attributes.uv;
  const map=facadeExposure(group,new Map([['corner',[{x:0,z:0,angle:Math.PI/2,width:4,eave:4,base:2}]]]));
  assert.ok(map.image.data.some(Boolean));
  assert.equal(index,g.index);
  assert.equal(uv,g.attributes.uv);
  assert.equal(group.children.length,2);
  const attrib=g.attributes.facade;
  for(let i=0;i<8;i++)assert.equal(attrib.getZ(i)>=.5,i<4);
  const shader={...ShaderLib.standard,uniforms:{}};
  mesh.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.facadeLight.value,map);
  assert.match(shader.fragmentShader,/indirectDiffuse\*=/);
  map.dispose();
});
