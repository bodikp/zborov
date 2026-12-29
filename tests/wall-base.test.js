import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lotPoint} from '../assets/architecture/sites.js';
import {brokenMasonry,wallBases} from '../assets/architecture/wall-base.js';

const spec={id:'range',rise:.56,width:.8,lines:[[0,0,4,3],[7,2,7,6]]};
test('clearance to grade leaves no wall runs or collision footprints',()=>{
  assert.deepEqual(wallBases({...spec,rise:0}),[]);
  assert.throws(()=>wallBases({...spec,lines:[[0,0,0,0]]}),RangeError);
  for(const rise of [-1,Infinity,NaN])assert.throws(()=>wallBases({...spec,rise}),RangeError);
});

test('the site frame seats each broken range on the survey surface',()=>{
  for(const [i,wall] of wallBases(spec).entries()){
    const ends=[-1,1].flatMap(sign=>lotPoint(wall,sign*wall.w/2,0));
    ends.forEach((n,k)=>assert(Math.abs(n-spec.lines[i][k])<1e-8));
    function draw(height){
      const vertices=[];
      brokenMasonry({quad(m,c,...p){vertices.push(...p.slice(0,4))}},wall,(...p)=>p,height);
      return vertices;
    }
    const ground=(x,z)=>.09*x-.12*z+Math.sin(x)*.13;
    const flat=draw(()=>0),slope=draw(ground);
    assert(flat.length>0);
    assert.equal(flat.length,slope.length);
    let buried=false,exposed=false;
    for(const [k,[x,y,z]] of slope.entries()){
      const [u,h,v]=flat[k];
      assert.equal(x,u);
      assert.equal(z,v);
      assert(Math.abs(y-ground(x,z)-h)<1e-8);
      assert(h>-.17&&h<wall.rise+.06);
      buried||=h<0;
      exposed||=h>wall.rise*.8;
    }
    assert(buried&&exposed);
  }
});

test('each raised facing stone bears on a lower course at broken ends',()=>{
  for(const rise of [.28,.56,.91]){
    const lines=Array.from({length:8},(_,i)=>[0,0,3.5+i,0]);
    for(const wall of wallBases({...spec,id:'rakoczi',rise,lines})){
      const sides=[],stones=[];
      brokenMasonry({quad(material,colour,a,b,c,d,shade){
        if(material!=='ashlar')return;
        if(shade!==undefined){sides.push(a);return}
        const points=[a,b,c,d,...sides.slice(-8)];
        const axis=i=>points.map(p=>p[i]);
        stones.push({left:Math.min(...axis(0)),right:Math.max(...axis(0)),
          base:Math.min(...axis(1)),top:Math.max(...axis(1)),side:Math.sign(a[2])});
      }},wall,(...p)=>p,()=>0);
      assert(stones.some(s=>s.base>0));
      for(const s of stones)if(s.base>0){
        assert(stones.some(b=>b.side===s.side&&b.base<s.base&&b.top>s.base&&
          Math.min(b.right,s.right)-Math.max(b.left,s.left)>.03));
      }
    }
  }
});
