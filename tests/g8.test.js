import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {PageCache,topology,partition,refinement,clusters,panel} from '../assets/scenes/g8-clusters.js';
import {look,benchmarkView,summarize} from '../assets/scenes/g8-path.js';
import {views,relief} from '../tools/g8-street.mjs';

const quad=x=>relief('oak',[x,x+1,x+1,x].map((v,i)=>new T.Vector3(v,i<2?0:1,-4)),
  Array.from({length:4},()=>[.5,.4,.1]),[[0,0],[1,0],[1,1],[0,1]]);
test('collapsing a ring exactly recovers the parent indices and keeps all anchors',()=>{
  for(const i of [1,2]){
    const ids=topology(i).map(n=>n>=i*4?n-4:n),out=[];
    for(let j=0;j<ids.length;j+=3){
      const tri=ids.slice(j,j+3);
      if(new Set(tri).size===3)out.push(...tri);
    }
    assert.deepEqual(out,topology(i-1));
  }
  for(let step=0;step<=100;step++){
    const [a,b]=refinement(.05,1,100,1,step/100);
    assert(a>=0&&a<=1&&b>=0&&b<=1);
    if(b>0)assert.equal(a,1);
  }
  assert.deepEqual(refinement(1,1,1,1,0,true),[0,0]);
  assert.deepEqual(refinement(1,1,1,1,1,true),[1,1]);
});
test('same visible patch set on a cache miss, during refinement and at full detail',()=>{
  const {base,pages}=partition(Array.from({length:120},(_,i)=>quad(i-60)),12);
  const model=clusters(base,pages,{oak:new T.MeshBasicMaterial()});
  const camera=new T.PerspectiveCamera(64,1.6,.1,500);
  const args={focal:600,full:true};
  const expected=model.update(camera,args);
  assert(expected.triangles>0&&expected.triangles<120*18);
  const data=pages.map(p=>p.detail);
  pages.forEach(p=>delete p.detail);
  const cache=new PageCache(async i=>data[i],5,0);
  const result=now=>model.update(camera,{...args,cache,now});
  assert.equal(result(0).triangles*9,expected.total);
  pages.forEach((_,i)=>cache.items.set(i,{data:data[i],last:0,start:0}));
  for(const [t,n] of [[0,1],[43,5],[225,9]]){
    const r=result(t);
    assert.equal(r.morphing,t<220);
    assert.equal(r.triangles,expected.total*n/9);
    assert.equal(r.clusters,expected.clusters);
    const a=model.root.children[0].geometry.attributes.position;
    for(let i=0;i<r.triangles/(2*n);i++){
      const first=i*(n===1?4:n===5?8:12);
      assert.equal(a.getX(first)+1,a.getX(first+1));
      assert.equal(a.getY(first),0);assert.equal(a.getY(first+3),1);
    }
  }
  assert.equal(panel,32);
});
test('page cache coalesces concurrent demand and evicts only cold geometry',async()=>{
  const loads=[];
  let wakes=0;
  const cache=new PageCache(async i=>{loads.push(i);return new Float32Array(4)},1,2,()=>wakes++);
  cache.update([1,2,3],0);cache.update([2,1,3],10);
  await Promise.all(cache.pending.values());
  assert.deepEqual(loads,[1,2]);
  assert.equal(wakes,2);
  cache.update([2,3],50);
  await Promise.all(cache.pending.values());
  cache.update([3],100);
  assert.equal(cache.items.size,2);assert(!cache.items.has(1));
  assert(cache.items.has(3));assert.equal(cache.bytes,32);
});
test('all seven registered May views and a continuous out-and-back benchmark',()=>{
  const views26=views((x,z,h)=>new T.Vector3(x,h,z));
  assert.deepEqual(views26.map(v=>v.house),[26,27,27,27,28,29,30]);
  assert.deepEqual(views26[5].eye,views26[6].eye);
  assert.notDeepEqual(views26[5].target,views26[6].target);
  for(const v of views26){
    assert.equal(new URL(v.url).hostname,'www.google.com');
    assert.equal(look(v).fov,v.fov);
    assert(Math.abs(Math.tan(v.fov*Math.PI/360)*1.6-Math.tan(v.horizontal*Math.PI/360))<1e-8);
  }
  const track=Array.from({length:208},(_,i)=>[i,0,-i]);
  const a=benchmarkView(track,0),b=benchmarkView(track,119);
  assert.deepEqual(a.eye,b.eye);
  assert(Math.hypot(...a.target.map((x,i)=>x-b.target[i]))<1e-6);
  assert.equal(summarize(Array.from({length:120},(_,i)=>i+1)).p95,114);
});
