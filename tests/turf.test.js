import {test} from 'node:test';
import assert from 'node:assert/strict';
import {turfPeriod, turfStress, turfTexture} from '../assets/ground/turf.js';
import {emptyBeds, sow} from '../assets/ground/sward.js';
import {lawnSampler} from '../assets/ground/lawn.js';
import {settlementCover} from '../assets/ground/settlement.js';

test('plants sample the same turf as the ground across texture seams and negative coordinates', t=>{
  const map=turfTexture();
  t.after(()=>map.dispose());
  const {width,height,data}=map.image;
  const step=turfPeriod/width;
  const at=(x,z)=>turfStress((x+.5)*step,(z+.5)*step);
  const texel=(x,z)=>data[x+width*z]/255;
  for(const [x,z] of [[0,0],[width-1,height-1],[61,101],[234,5]]){
    assert.equal(at(x,z),texel(x,z));
    assert.equal(at(x-width,z-height),texel(x,z));
    const mid=(texel(x,z)+texel((x+1)%width,z))/2;
    assert.ok(Math.abs(at(x+.5,z)-mid)<1e-7);
  }
  assert.ok(data.includes(0)&&data.includes(255));
});

test('mowing and dry patches shorten the main and companion grass without moving their roots',()=>{
  function blades(growth,stress){
    const beds=emptyBeds();
    sow(beds,{x:3,z:2,height:.25,form:1,growth,stress,mow:.94,wet:.6,shade:.1,
      edge:2,rough:.05,clearing:1,garden:true,cpu:false,rng:()=>.12,low:()=>.22,
      flowers:()=>1,surface:()=>({height:.25,wear:0})});
    return beds;
  }
  const green=blades(1,0),short=blades(.5,0),dry=blades(1,1);
  for(const kind of [1,9]){
    assert.ok(green[kind].length);
    for(let i=0;i<green[kind].length;i+=9){
      assert.deepEqual(dry[kind].slice(i,i+4),green[kind].slice(i,i+4));
      assert.equal(short[kind][i+5],green[kind][i+5]*.5);
      assert.ok(dry[kind][i+5]<green[kind][i+5]);
      assert.ok(dry[kind][i+6]>green[kind][i+6] && dry[kind][i+7]<green[kind][i+7]);
    }
  }
});

test('park kerbs, trunks and paths keep a bare margin then return gradually to full grass',()=>{
  const lawn=lawnSampler([[[0,0],[8,0],[8,9],[0,9]]],{
    height:.05,grade:(x,z)=>z*.1,trees:[[3,4]],clearance:(x,z)=>Math.abs(z-7)-1
  });
  for (const [x,z] of [[.1,3],[3,4],[3,7]])assert(!lawn(x,z).cover);
  for (const [x,z] of [[.25,3],[3.33,4],[3,5.95]]){
    const s=lawn(x,z);
    assert.equal(s.cover,'lawn');
    assert.equal(s.height,.05+z*.1);
    assert.ok(s.wear>.75 && s.wear<1);
  }
  assert.equal(lawn(5,4).wear,0);
  assert.ok(lawn(3.33,4).shade>lawn(5,4).shade);
  const lane=settlementCover({height:()=>0,trees:[{x:6,z:3,h:8}],
    roads:[{a:[0,0],b:[0,7],r:2}],beds:[[5,3]]});
  assert(!lane(2.21,3).cover);
  assert.ok(lane(2.25,3).wear>.75);
  assert.equal(lane(4,3).wear,0);
  assert.ok(lane(5.69,3).wear>.8);
});
