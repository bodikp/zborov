import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Euler,PerspectiveCamera} from 'three';
import {axes,keyboardLook,pressNavigationKey,releaseNavigationKey} from '../packages/renderer/navigation.js';

const move=keys=>axes(keys,{x:0,y:0},0);
const press=(keys,code,ctrlKey=false,repeat=false)=>
  pressNavigationKey(keys,{code,ctrlKey,repeat,preventDefault(){}});

test('arrows and WASD can be mixed without doubling travel speed',()=>{
  const keys={};
  for(const [arrow,letter] of [['Up','W'],['Down','S'],['Left','A'],['Right','D']]){
    press(keys,'Arrow'+arrow);
    assert.deepEqual(move(keys),move({['Key'+letter]:true}));
    press(keys,'Key'+letter);
    assert.deepEqual(move(keys),move({['Key'+letter]:true}));
    releaseNavigationKey(keys,'Arrow'+arrow);
    releaseNavigationKey(keys,'Key'+letter);
  }
  for(const key of ['ArrowUp','KeyD','KeyE','KeyL'])press(keys,key);
  assert.deepEqual(move(keys),{x:1,y:1,z:-1});
  const look=new Euler(0,0,0,'YXZ');
  keyboardLook(new PerspectiveCamera(),look,keys,.1,false);
  assert(look.y<0);
  releaseNavigationKey(keys,'KeyE');
  press(keys,'KeyQ');
  assert.equal(move(keys).y,-1);
});

test('Ctrl+arrows and IJKL rotate identically while W stays held, with no descent or roll',()=>{
  for(const walking of [true,false]){
    for(const [arrow,key,axis,sign] of [['Left','J','y',1],['Right','L','y',-1],['Up','I','x',1],['Down','K','x',-1]]){
      const keys={},camera=new PerspectiveCamera(),look=new Euler(0,0,0,'YXZ');
      press(keys,'KeyW');
      press(keys,'ControlLeft',true);
      press(keys,'Arrow'+arrow,true);
      assert.deepEqual(move(keys),{x:0,y:0,z:-1});
      keyboardLook(camera,look,keys,.1,walking);
      const alternate=new Euler(0,0,0,'YXZ');
      for(let i=0;i<2;i++)keyboardLook(camera,alternate,{['Key'+key]:true},.05,walking);
      assert(look.equals(alternate));
      assert.equal(Math.sign(look[axis]),sign);
      assert.equal(look.z,0);
      releaseNavigationKey(keys,'ControlLeft');
      press(keys,'Arrow'+arrow,false,true);
      assert.deepEqual(move(keys),{x:0,y:0,z:-1});
      assert(!keyboardLook(camera,look,keys,.1,walking));
    }
  }
});

test('pitch is bounded, U levels and O reverses once even on quick taps',()=>{
  const keys={},camera=new PerspectiveCamera(),look=new Euler(0,0,0,'YXZ');
  for(let i=0;i<50;i++)keyboardLook(camera,look,{KeyI:true},.1,false);
  assert(look.x>1.5&&look.x<Math.PI/2);
  for(const code of ['KeyU','KeyO']){
    press(keys,code);
    releaseNavigationKey(keys,code);
  }
  keyboardLook(camera,look,keys,.1,false);
  press(keys,'KeyO',false,true);
  assert(!keyboardLook(camera,look,keys,.1,false));
  assert.deepEqual(look.toArray(),[0,Math.PI,0,'YXZ']);
  assert(!press(keys,'KeyL',true));
  assert(!pressNavigationKey(keys,{code:'ArrowLeft',target:{matches:()=>true}}));
});
