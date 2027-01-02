import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {landmarks,lookup} from '../assets/scenes/landmarks.js';
import {landmarkAsset} from '../apps/asset-lab/landmark-asset.js';
import {matches,subjects,photoLink} from '../apps/asset-lab/locations.js';
import {registerLandmarks} from '../tools/landmark-register.mjs';
import {residuals} from '../apps/asset-lab/landmark-camera.js';

test('legacy village presets keep their IDs, order and numeric aliases',()=>{
  assert.deepEqual(landmarks.slice(0,6).map(r=>r.id),
    ['village','square','bridge','castle','castle-1680','village-1955']);
  assert.equal(lookup('castle-1955'),13);
  assert.equal(landmarks[lookup('castle-1955')].year,1955);
  landmarks.forEach(({id},i)=>{
    assert.equal(lookup(id),i);
    assert.equal(lookup(String(i)),i);
  });
  assert.equal(lookup('unknown'),-1);
});

test('the search handles Slovak diacritics, places and address ranges',()=>{
  assert.ok(matches('St Sophia · Kostol sv. Žofie','ZOFIE'));
  assert.ok(matches('Kaštieľ Šerédiovcov','serediovcov kastiel'));
  assert.ok(matches('Zborov Duklianska 26–30','zborov 26-30'));
  assert.ok(!matches('Duklianska 28','Duklianska 26'));
});

test('mapped subjects and isolated assets lead to the same fitted camera in all three contexts',()=>{
  const records=registerLandmarks();
  const {buildings}=JSON.parse(readFileSync('places/sk/localities/zborov/geo/release/audit.json'));
  for(const [id,subject] of Object.entries(subjects)){
    assert.equal(buildings[subject.building].why,'landmark');
    assert.ok(lookup(id)>=0);
    if(!subject.camera)continue;
    for(const from of ['assets','scenes','map']){
      const link=new URL(photoLink(id,from),'https://example.org/');
      assert.equal(link.searchParams.get('from'),from);
      assert.equal(link.searchParams.get('subject'),id);
      const record=records.find(r=>r.id===link.hash.slice(1));
      assert.equal(record.site,id);
      assert.ok(record.points.length);
      if(id==='sophia'){
        assert.equal(record.id,'R38');
        assert.equal(record.points.length,26);
        const mean=residuals(record).reduce((sum,p)=>sum+Math.hypot(...p),0)/record.points.length;
        assert.equal((100*mean/record.width).toFixed(2),'0.93');
      }
    }
  }
});

test('isolated landmarks use centred survey geometry and release it on selection change',()=>{
  const scene=new T.Scene(), camera=new T.PerspectiveCamera();
  const nav={set(mode){assert.equal(mode,'orbit')},orbit:{target:new T.Vector3(),update(){}}};
  for(const id of Object.keys(subjects)){
    const asset=landmarkAsset({entry:{id},scene,camera,nav});
    asset.frame();
    assert.equal(scene.children.length,1);
    assert.equal(asset.bounds.min.y,0);
    assert.ok(asset.radius>15);
    assert.ok(nav.orbit.target.y>1);
    assert.ok(camera.position.distanceTo(nav.orbit.target)>asset.radius/2);
    const resources=new Set(),disposed=new Set();
    asset.root.traverse(o=>{
      if(o.isMesh)for(const item of [o.geometry,...[o.material].flat()])resources.add(item);
    });
    assert.ok(resources.size>0);
    for(const item of resources)item.addEventListener('dispose',()=>disposed.add(item));
    asset.dispose();
    assert.equal(disposed.size,resources.size);
    assert.equal(scene.children.length,0);
  }
});
