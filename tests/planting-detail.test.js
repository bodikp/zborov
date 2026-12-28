import assert from 'node:assert/strict';
import test from 'node:test';
import {scatterTile} from '../assets/materials/scatter-tile.js';
import {gardenMix,gardenForms,kitchenRow} from '../assets/vegetation/garden.js';
import {packCrown} from '../assets/vegetation/crown.js';
import {specimen} from '../assets/vegetation/catalog.js';
import {bladeLevels} from '../assets/vegetation/leaf-clusters.js';
import {clusterCrown} from '../assets/vegetation/distant-crown.js';
import {crownCut} from '../packages/world/streetTrees.js';

test('scattered maps remain registered and preserve track orientation',()=>{
  const n=16;
  const rgb=Uint8Array.from({length:n*n*4},(_,i)=>Math.floor(i/4));
  const cover=Uint8Array.from({length:n*n},(_,i)=>i%n);
  const source={n,rgb,normal:rgb,ormh:rgb,cover};
  const tile=scatterTile(source,124,true);
  assert.deepEqual(tile,scatterTile(source,124,true));
  assert.deepEqual(tile.rgb,tile.normal);
  assert.deepEqual(tile.rgb,tile.ormh);
  assert(tile.cover.every((v,i)=>v===i%n));
  assert(tile.rgb.some((v,i)=>v!==tile.rgb[(i+4*n*tile.n)%tile.rgb.length]));
  assert.notDeepEqual(tile.rgb,scatterTile(source,123,true).rgb);
});

test('planting fits the envelope and kitchen leaves stay over their bed',()=>{
  const ids=new Set();
  for(let i=0;i<128;i++){
    const r=gardenMix('site/'+i,1.72,.94);
    assert.deepEqual(r,gardenMix('site/'+i,1.72,.94));
    ids.add(r.form);
    assert(r.width===1.72&&r.depth<=.94&&r.height>0);
  }
  assert.deepEqual(ids,new Set(gardenForms.map(f=>f.id)));
  let leaves=0;
  kitchenRow({box(){},quad(m,c,...points){
    for(const [x,y,z] of points.slice(0,4))assert(Math.abs(x)<=1.19&&Math.abs(z)<=.43&&y>=.066);
    leaves++;
  }},'test',2.38);
  assert(leaves>50);
});

test('near and middle crown budgets partition the same ordered roots',()=>{
  const candidates=Array.from({length:300},(_,i)=>({t:{i},priority:500-i}));
  for(const software of [true,false]){
    const {near,middle}=crownCut(candidates,software);
    assert.equal(near.length,software?16:32);
    assert.equal(middle.length,software?72:192);
    [...near,...middle].forEach((root,i)=>assert.equal(root,candidates[i].t));
  }
  assert.equal(crownCut([{t:{},priority:45}]).middle.length,1);
});

test('middle crowns retain finite clustered leaf geometry for each village specimen',()=>{
  for(const kind of ['apple','pear','cherry','lime','birch']){
    const {packet}=packCrown(specimen(kind,'small'));
    const part=packet.parts.find(p=>p.material==='foliage');
    const {position,uv}=part.attributes;
    const blade=bladeLevels(position.array,uv.array,part.index)[0];
    const mesh=clusterCrown(packet.blocks,part,blade);
    assert(mesh.index.count>0);
    assert.equal(mesh.index.count,Math.ceil(packet.blocks.count/7)*blade.index.length);
    for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite));
    assert(mesh.index.array.every(v=>v<mesh.attributes.position.count));
    mesh.dispose();
  }
});

test('approach and retreat replace only the representation of a surveyed root',async t=>{
  const T=await import('three');
  const {streetTrees}=await import('../packages/world/streetTrees.js');
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture());
  const gardens=new T.Group();
  const legacy=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial(),3);
  gardens.add(legacy);
  const trees=streetTrees(gardens,[[[0,0,0,5]]],'street',()=>{});
  trees.toggle(true);
  const root=trees.list[0],id=root.asset;
  const camera=new T.PerspectiveCamera(50,1,.1,500);
  const atlas=trees.root.children.find(m=>m.name===root.kind);
  const original=atlas.instanceMatrix.array.slice();
  const pose=d=>{
    camera.position.set(root.x,root.y+2.5,root.z+d);
    camera.updateMatrixWorld();
    const r=trees.draw(camera,500,{mode:'clusters',debug:false},false);
    assert.equal(trees.list[0].asset,id);
    if(r.midTrees+r.trees)assert(atlas.instanceMatrix.array.every((n,i)=>n===(i%16===15?1:0)));
    else assert.deepEqual(atlas.instanceMatrix.array,original);
    return [r.trees,r.midTrees];
  };
  assert.deepEqual(pose(155),[0,0]);
  assert.deepEqual(pose(50),[0,1]);
  const mid=trees.root.children.find(o=>o.name===id+' · instanced');
  const matrix=new T.Matrix4();
  mid.getMatrixAt(0,matrix);
  assert.deepEqual(pose(9),[1,0]);
  assert(matrix.elements.every((n,i)=>Math.abs(n-root.group.matrix.elements[i])<1e-5));
  assert.deepEqual(pose(50),[0,1]);
  assert.deepEqual(pose(155),[0,0]);
  assert.deepEqual(pose(9),[1,0]);
  trees.toggle(false);
  assert(!trees.root.visible);
  assert(legacy.instanceMatrix.array.some(n=>n!==0));
});
