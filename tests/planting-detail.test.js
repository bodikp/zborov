import assert from 'node:assert/strict';
import test from 'node:test';
import {hillSurface,surveySurface} from '../packages/world/land.js';
import {scatterTile} from '../assets/materials/scatter-tile.js';
import {gardenMix,gardenForms,kitchenRow} from '../assets/vegetation/garden.js';
import {packStreetCrown,treeLayer} from '../assets/vegetation/tree-layer.js';
import {streetSpecies} from '../tools/orchard-maps.mjs';
import ground from '../places/sk/localities/zborov/worlds/2026/ground.json' with {type:'json'};
import {specimen} from '../assets/vegetation/catalog.js';
import {screenBladeLevels} from '../assets/vegetation/screen-blades.js';
import {clusterCrown,streetClusters} from '../assets/vegetation/distant-crown.js';
import {crownCut,planting,woodlandPlacement} from '../packages/world/streetTrees.js';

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

test('garden forms fit the planting envelope',()=>{
  const ids=new Set();
  for(let i=0;i<128;i++){
    const r=gardenMix('site/'+i,1.72,.94);
    assert.deepEqual(r,gardenMix('site/'+i,1.72,.94));
    ids.add(r.form);
    assert(r.width===1.72&&r.depth<=.94&&r.height>0);
  }
  assert.deepEqual(ids,new Set(gardenForms.map(f=>f.id)));
});

test('vegetable rows seat both lines of plants on ridges with buried margins',()=>{
  const soil=[],roots=[];
  kitchenRow({quad(m,c,...points){
    if(m==='plain'){
      soil.push(points.slice(0,4));
      return;
    }
    assert.equal(m,'leaf');
    for(const [x,y,z] of points.slice(0,4))assert(Math.abs(x)<=1.19&&Math.abs(z)<=.43&&y>=.066);
    roots.push(points[0]);
  }},'test',2.38);
  assert.equal(roots.length,2*6*8);
  const crests=soil.flat().filter(([,y])=>y===.066);
  for(const [x,y,z] of roots){
    const ridge=crests.filter(p=>p[2]===z);
    assert.equal(y,.066);
    assert(ridge.some(p=>p[0]<=x)&&ridge.some(p=>p[0]>=x));
  }
  const edges=new Map();
  for(const patch of soil){
    const [a,b,,d]=patch;
    assert((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])>0);
    patch.forEach((p,i)=>{
      const q=patch[(i+1)%4];
      const key=[p.join(','),q.join(',')].sort().join('/');
      if(!edges.delete(key))edges.set(key,[p,q]);
    });
  }
  assert(edges.size>0);
  for(const edge of edges.values())for(const [x,y,z] of edge)
    assert(Math.abs(x)<=1.19&&Math.abs(z)<=.43&&y<0);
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
  for (const [,,,tree] of ground.belfry.trees) assert(streetSpecies.includes(tree.kind),tree.kind);
  for(const kind of streetSpecies){
    const {packet}=packStreetCrown(specimen(kind,'small'));
    const part=packet.parts.find(p=>p.material==='foliage');
    const {position,uv}=part.attributes;
    const levels=screenBladeLevels(position.array,uv.array,part.index);
    for(const level of levels) assert(Number.isFinite(level.stretch)&&level.stretch>0);
    const [blade]=levels;
    assert(blade.index.length < levels[2].index.length);
    const mesh=clusterCrown(packet.blocks,part,blade);
    assert(mesh.index.count>0);
    assert.equal(mesh.index.count,Math.ceil(packet.blocks.count/7)*blade.index.length);
    const middle=streetClusters(packet.blocks,part);
    assert(middle.index.count<=mesh.index.count);
    assert(middle.attributes.position.count/4>mesh.attributes.position.count/blade.keep.length);
    for(const a of Object.values(middle.attributes))assert(a.array.every(Number.isFinite));
    middle.dispose();
    for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite));
    assert(mesh.index.array.every(v=>v<mesh.attributes.position.count));
    mesh.dispose();
  }
});

test('approach and retreat replace only the representation of a surveyed root',async t=>{
  const T=await import('three');
  const {streetTrees}=await import('../packages/world/streetTrees.js');
  const blade=new T.Texture();
  t.mock.method(T.TextureLoader.prototype,'load',url=>url.endsWith('-blade.webp')?blade:new T.Texture({width:1,height:1}));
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
  // The close representation must not sample an uninitialised texture.
  assert.deepEqual(pose(9),[0,1]);
  blade.image={width:1,height:1};
  assert.deepEqual(pose(9),[1,0]);
  assert(matrix.elements.every((n,i)=>Math.abs(n-root.group.matrix.elements[i])<1e-5));
  assert.deepEqual(pose(50),[0,1]);
  assert.deepEqual(pose(155),[0,0]);
  assert.deepEqual(pose(9),[1,0]);
  trees.toggle(false);
  assert(!trees.root.visible);
  assert(legacy.instanceMatrix.array.some(n=>n!==0));
});

test('surrounding woodland draws only overlapping crowns and restores exact tints on return',async()=>{
  const T=await import('three');
  const {shelterbelt}=await import('../assets/scenes/woodland.js');
  const root=new T.Group();
  const cull=shelterbelt(root,{definition:{id:'garden'},elevation:()=>0},false);
  const camera=new T.PerspectiveCamera(51,1.6,.05,500);
  camera.position.set(0,4,0);
  const instances=m=>Array.from({length:m.count},(_,i)=>[
    ...m.instanceMatrix.array.slice(i*16,i*16+16),...m.instanceColor.array.slice(i*3,i*3+3)
  ]);
  const original=root.children.map(instances);
  for(const z of [-1,1,-1]){
    camera.lookAt(0,4,z);
    camera.updateMatrixWorld();
    cull(camera);
    const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    root.children.forEach((mesh,i)=>{
      const expected=original[i].filter(row=>f.intersectsSphere(mesh.geometry.boundingSphere.clone().applyMatrix4(new T.Matrix4().fromArray(row))));
      assert.deepEqual(instances(mesh),expected);
      assert(mesh.count<original[i].length);
    });
  }
});

test('streamed plants match static transforms and tints as tile prefixes grow and shrink',async()=>{
  const T=await import('three');
  const {batchPlants}=await import('../assets/ground/sward.js');
  const wind={material:new T.MeshStandardMaterial()};
  const group=new T.Group();
  const upload=batchPlants(group,wind,false,true);
  const a=[-2,.5,7,1.1,.3,.8,.13,.42,.23];
  const b=[0,1,4,.8,.2,.3,.34,.41,.27];
  for(const n of [1,2,1,0,2]){
    if(n===2&&a.length===9)a.push(6,.9,2,-.3,.35,.85,.18,.44,.31);
    const original=[...a.slice(0,9*n),...b];
    const reference=new T.Group();
    batchPlants(reference,wind,false)([original]);
    upload([{count:n+1,runs:[{items:a,count:n},{items:b,count:1}]}]);
    const [actual]=group.children,[expected]=reference.children;
    assert.equal(actual.count,expected.count);
    for(const key of ['instanceMatrix','instanceColor']){
      const values=expected[key].array;
      assert.deepEqual(actual[key].array.slice(0,values.length),values);
    }
  }
});

test('overlapping large trees keep distinct placements and remain detailed through small movements',async()=>{
  const {visibleCrowns}=await import('../packages/renderer/vegetation.js');
  const trees=[4,7,16,200].map((distance,rank)=>({distance,h:6,promoteAt:5,rank}));
  const selected=visibleCrowns(trees,new Map(),.8,false);
  assert.deepEqual(selected,trees.slice(0,3));
  trees[2].distance=18;
  assert.deepEqual(visibleCrowns(trees,new Set(selected),.8,false),selected);
  assert.deepEqual(visibleCrowns(trees,new Map(),.8,false),trees.slice(0,2));
});

test('a specified historical crown keeps its catalogue identity when its roots move',()=>{
  const form={kind:'lime',size:'large'};
  const roots=[[[3,0,10,15,form],[11,0,18,15,form]],[],[]];
  const list=planting(roots,'historic');
  assert.deepEqual(list.map(t=>t.asset),['lime-large','lime-large']);
  assert.notEqual(list[0].id,list[1].id);
});

test('castle and survey planting follow the mesh diagonal at their respective spacing',()=>{
  const sample=(x,z)=>x*z;
  for(const [surface,step] of [[hillSurface,1],[surveySurface,4]]){
    assert.equal(surface(-.75*step,-.25*step,sample),.25*step*step);
    assert.equal(surface(-.25*step,-.75*step,sample),.25*step*step);
    assert.equal(surface(.5*step,.5*step,sample),.5*step*step);
  }
});

test('woodland trees use the same specimen and ground anchor from either side',async t=>{
  const T=await import('three');
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture({width:1,height:1}));
  const sapling=woodlandPlacement(-42,-30,3.1);
  const tree=woodlandPlacement(-37,-32,6.7);
  for(const p of [sapling,tree]){
    assert(['lime','birch'].includes(p.kind));
    assert.equal(p.asset,specimen(p.kind,p.size).id);
    assert.deepEqual(woodlandPlacement(p.x,p.z,p.h),p);
  }
  assert.equal(sapling.size,'small');
  assert.equal(tree.size,'medium');
  const layer=treeLayer([tree],()=>{});
  t.after(()=>layer.dispose());
  const camera=new T.PerspectiveCamera(55,1.6,.1,900);
  const id=tree.asset;
  for(const d of [10,330,-10]){
    camera.position.set(tree.x,tree.y+3,tree.z+d);
    camera.lookAt(tree.x,tree.y+3,tree.z);
    camera.updateMatrixWorld();
    const cut=layer.draw(camera,510);
    assert.equal(tree.asset,id);
    assert.equal(cut.trees,d===330?0:1);
    if(cut.trees)assert.deepEqual(tree.group.position.toArray(),[tree.x,tree.y,tree.z]);
  }
});
