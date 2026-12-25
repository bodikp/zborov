import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {loadImage} from '@napi-rs/canvas';
import {finishes} from '../assets/materials/catalog.js';
import {makeTile} from '../assets/materials/tile.js';
import {bays, farmStudies, farmViews} from '../assets/scenes/farm-plots.js';
import {buildFarm} from '../assets/scenes/farm.js';
import {landscape} from '../assets/scenes/landscapes.js';
import {materialPhotos} from '../tools/material-photos.mjs';

test('each finish and study has a decodable, credited photo in the bilingual register',async()=>{
  const photos=materialPhotos();
  const sk=readFileSync('research/sk/materials/README.md','utf8');
  const entries=[...finishes,...farmStudies];
  assert.equal(Object.values(photos).filter(p=>p.file).length,entries.length);
  for(const {id} of entries){
    const r=photos[id];
    assert.match(r.source,/^https:\/\/commons.wikimedia.org\/wiki\/File:/);
    assert.ok(r.credit && r.license && r.caption && sk.includes(r.code));
    const img=await loadImage('apps/asset-lab/'+r.file);
    assert.ok(img.width>=300 && img.height>=200,id);
  }
});

test('all new finishes have a bay, with wet colour and unchanged physical relief',()=>{
  const ids=finishes.filter(f=>f.phase).map(f=>f.id);
  assert.deepEqual(new Set(bays.flat()),new Set(ids));
  assert.equal(new Set(bays.map(row=>row[3])).size,8);
  for(const id of ids){
    const dry=makeTile(id,{n:128}),wet=makeTile(id,{n:128,wet:1});
    assert.deepEqual(dry.normal,wet.normal,id);
    assert.deepEqual(dry.cover,wet.cover,id);
    assert.notDeepEqual(dry.rgb,wet.rgb,id);
  }
});

test('farm scenes reuse mapped finishes, share viewpoints and keep the approach clear',async()=>{
  const sets=[];
  for(const def of farmStudies){
    const plot=landscape(def),root=new T.Group();
    assert.equal(plot.entries.length,def.count);
    await buildFarm(root,def,true);
    const ids=new Set();
    root.updateMatrixWorld();
    for(const mesh of root.children){
      const {finish}=mesh.userData;
      if(finish){
        ids.add(finish);
        assert.ok(mesh.material.normalMap && mesh.material.roughnessMap && mesh.material.map);
      }
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
      assert.ok(mesh.geometry.attributes.uv.array.every(Number.isFinite));
    }
    if(!def.year){
      for(const id of bays.flat())assert.ok(ids.has(id),id);
    }else{
      assert.ok(ids.has(def.year===1910?'hewn':'beaver'));
      assert.equal(plot.sample(0,2).cover,null);
      for(const pose of Object.values(farmViews)){
        const eye=new T.Vector3().fromArray(pose);
        assert.ok(eye.y>plot.elevation(eye.x,eye.z));
      }
      const route=new T.Raycaster(new T.Vector3(0,1.45,14),new T.Vector3(0,0,-1),0,18);
      assert.equal(route.intersectObject(root).length,0);
      // The woodpile must sit outside the dwelling, facing the central path.
      const logs=root.children.find(child=>child.userData.finish==='endgrain');
      const box=new T.Box3().setFromObject(logs);
      assert.ok(box.min.x>-2.5 && box.max.x< -1 && box.max.z< -2);
      sets.push(ids);
    }
    for(const mesh of root.children){
      mesh.geometry.dispose();
      for(const tex of new Set([mesh.material.map,mesh.material.normalMap,mesh.material.roughnessMap]))tex?.dispose();
      mesh.material.dispose();
    }
  }
  assert.ok(!sets[0].has('beaver') && sets[1].has('beaver'));
});
