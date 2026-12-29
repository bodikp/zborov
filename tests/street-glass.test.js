import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,ShaderLib,Mesh,BufferGeometry,Float32BufferAttribute} from 'three';
import {construction,toolsFor} from '../assets/architecture/batch.js';
import {streetGlass} from '../assets/materials/street-glass.js';

test('the reflected street separates opposite walls, retains sky and excludes transparent panes',()=>{
  const batch=construction(),group=new Group();
  const {pane}=toolsFor(batch,(z,y,x)=>[x,y,z]);
  pane('render',0x0000ff,0,5,30,10,10);
  pane('render',0xff0000,0,5,-14,10,10);
  pane('render',0x00ff00,0,5,25,5,10);
  pane('glass',0x414f52,10,5,22,2,2);
  pane('glazing',0xffffff,0,5,20,4,8);
  batch.finish(group);
  const park=new Group(),tree=new Group(),leaves=new Mesh(new BufferGeometry());
  leaves.name='Leaves';
  leaves.geometry.setAttribute('position',new Float32BufferAttribute([0,2,1],3));
  tree.position.set(-8,1,3);
  tree.add(leaves);
  park.add(tree);
  const map=streetGlass([group],{offset:0,slope:0,start:-512,length:1024},park);
  const {data,width,height}=map.image;
  const pixel=(east,x,y)=>{
    const i=4*((east*height/2+y)*width+width/2+x);
    return [...data.subarray(i,i+4)];
  };
  assert.ok(pixel(0,0,40)[0]>220);
  assert.deepEqual(pixel(1,0,40),[0,244,0,255]);
  assert.equal(pixel(1,16,40)[2],244);
  assert.equal(pixel(0,0,80)[3],0);
  assert.equal(pixel(1,0,127)[0],75);
  assert.equal(pixel(0,0,127)[0],42);
  let disposed=false;
  for(const {material,name} of group.children){
    const shader={...ShaderLib.physical,uniforms:{}};
    material.onBeforeCompile(shader);
    if(material.userData.windowPane||name.endsWith(' · glass')){
      assert.equal(shader.uniforms.streetRows.value,map);
      assert.match(shader.fragmentShader,/reflectedRow/);
      const cover=shader.uniforms.streetTrees.value;
      assert.ok(cover.image.data[width*(2*64+24)+width/2+16]>0);
      cover.addEventListener('dispose',()=>{disposed=true});
      if(!material.userData.windowPane)assert.doesNotMatch(shader.fragmentShader,/vInterfaces/);
      else assert.match(shader.fragmentShader,/float gain=vInterfaces/);
    }else assert.equal(shader.uniforms.streetRows,undefined);
  }
  map.dispose();
  assert.ok(disposed);
});
