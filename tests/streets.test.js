import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {streetStudies} from '../assets/scenes/streets.js';
import {landscape} from '../assets/scenes/landscapes.js';
import {streetSurface} from '../assets/scenes/street-surface.js';
import {frontages} from '../assets/scenes/frontages.js';
import {verge} from '../assets/scenes/verge.js';

test('street profiles separate the house side, grassy shoulder and water',()=>{
  for(const d of streetStudies){
    const l=landscape(d);
    assert.deepEqual(l.lots,landscape(d).lots);
    assert.equal(l.entries.length,d.count);
    assert.ok(l.entries.every(t=>Math.abs(t.x-l.route(t.z))>d.half && Math.abs(t.x)<=d.width/2 && t.y===l.sample(t.x,t.z).height));
    assert.equal(l.sample(l.route(d.walk[1])+d.walk[0],d.walk[1]).cover,null);
    for(let j=-272;j<=272;j++){
      const z=j/4, x=l.route(z);
      const at=u=>l.sample(x+u,z);
      for(const k of [0,1]){
        const bands=l.bands(k,z);
        assert.equal(bands[0][0],d.half);
        assert.equal(bands.at(-1)[0],78);
        for(let i=1;i<bands.length;i++)assert.ok(bands[i][0]>bands[i-1][0]);
      }
      assert.equal(at(0).material,'road');
      assert.equal(at(0).cover,null);
      if(d.id==='bend')assert.equal(at(-d.half-5.6).material,'water');
      if(d.id!=='snp'){
        for(let u=d.half+.17;u<d.half+d.widths[1];u+=.17){
          assert.equal(at(u).material,d.id==='bend'?'concrete':'pavers');
          assert.equal(at(u).cover,null);
        }
      }
    }
    for(const lot of l.lots){
      const {k,from,to,drive,side}=lot;
      assert.ok(lot.lo<from&&lot.hi>to);
      assert.ok(l.cross(k,drive).rise<=.01401);
      const apron=l.sample(l.route(drive)+side*(lot.wall+.3),drive);
      assert.equal(apron.material,lot.apron);
      for(const z of [from,to]){
        const u=side*(d.half+.2);
        assert.ok(Math.abs(l.elevation(l.route(z)+u,z-1e-5)-l.elevation(l.route(z)+u,z+1e-5))<.0001);
      }
    }
  }
});

test('rendered surfaces span every road, with clear paved walks and complete verge masks',async()=>{
  for(const def of streetStudies){
    const root=new T.Group(),layout=landscape(def);
    await streetSurface(root,layout,true);
    const ray=new T.Raycaster(),hits=[];
    // Sample actual triangles, including drive thresholds and the curb lip.
    for(const z of [12.55, 1.31, -26.22, ...layout.stops.filter(z=>Math.abs(z)<21).map(z=>z+.0001)]){
      for(const dx of [-def.half-.04,-.002,def.half-.017,def.half+.011,def.half+.47,def.half+1.19]){
        ray.set(new T.Vector3(layout.route(z)+dx,4,z),new T.Vector3(0,-1,0));
        hits.length=0;
        ray.intersectObjects(root.children,false,hits);
        assert.ok(hits.length,def.id+' gap at '+[dx,z]);
        assert.ok(Math.abs(hits[0].point.y-layout.elevation(layout.route(z)+dx,z))<.032);
      }
    }
    if(def.id==='snp')assert.ok(layout.masks.has('lattice')&&layout.masks.has('track'));
    frontages(root,layout,true);
    const grass=verge(root,layout,true);
    assert.ok(grass.update(0,{grass:1,wind:0})>0);
    assert.equal(grass.update(0,{grass:0,wind:0}),0);
    grass.dispose();
    root.traverse(m=>{
      if(!m.isMesh)return;
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite));
    });
  }
});
