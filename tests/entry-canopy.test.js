import test from 'node:test';
import assert from 'node:assert/strict';
import {entryCanopy} from '../assets/architecture/entry-canopy.js';

test('entry hoods close the skin, clear the opening and drain away from the wall',()=>{
  for(const [span,depth,clearance] of [[1.756,1.32,.21],[1.9,1.03,.95],[2.45,1.32,.31]]){
    const skin=[],bolts=[];
    entryCanopy({
      quad(m,c,...points){skin.push(points)},
      box(m,c,x,y,z,w,h,d){
        assert(y+h/2<=clearance);
        if(y-h/2<0)assert(Math.abs(x)-w/2>.69);
      },
      pipe(m,c,a,b,r){
        if(m==='metal')bolts.push(a);
        for(const [x,y] of [a,b]){
          assert(y+r<=clearance);
          if(y-r<0)assert(Math.abs(x)-r>.69);
        }
      }
    },{span,depth,clearance,tone:0x605048});
    assert.equal(bolts.length,4);
    assert.equal(skin.length,6);
    const edges=new Set();
    for(const face of skin)for(const [i,a] of face.entries()){
      const b=face[(i+1)%4];
      assert(a[1]>.05&&a[1]<clearance);
      if(!edges.delete(b+'>'+a))edges.add(a+'>'+b);
    }
    assert.equal(edges.size,0);
    const [rear,lip]=skin[0];
    assert(rear[1]>lip[1]&&rear[2]===0&&lip[2]===depth);
  }
});
