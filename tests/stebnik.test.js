import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {assembly,defaults,disposeAsset,walkLayout} from '../assets/household/catalog.js';

const bounds=o=>new T.Box3().setFromObject(o,true);

test('Stebník hall alterations preserve access to both stoves with dining furniture',()=>{
  for(const v of [0,1,2])for(const infill of [0,1]) {
    const p={...defaults('H6',v),infill,extension:1-infill};
    const scene=assembly('H6',p,id=>defaults(id,2),true);
    const {house,root,items}=scene;
    const {entry,inside,room,floor}=house, nav=walkLayout(scene);
    assert.equal(items.length,5);
    const stoves=['chyža · omietnutá pec','výmenok · kachľová pec'].map(key=>root.getObjectByName(key));
    const [left,right]=stoves.map(bounds);
    assert(left.max.x<inside[0] && right.min.x>inside[0]);
    assert.equal(stoves[1].getObjectByName('glazed tile').material.name,'tile');
    for(const stove of [left,right]){
      assert(Math.abs(stove.min.y-floor)<.00001);
      assert(items.every(item=>!stove.intersectsBox(bounds(item))));
      const center=stove.getCenter(new T.Vector3());
      assert(!nav.clear(center.x,center.z));
    }
    const turn=[inside[0],room[1]], small=[right.getCenter(new T.Vector3()).x,room[1]];
    for(const [a,b] of [[entry,inside],[inside,turn],[turn,room],[turn,small]]) {
      const path=new T.Box3().setFromPoints([a,b].map(([x,z])=>new T.Vector3(x,floor+.95,z)));
      path.expandByVector(new T.Vector3(.235,.84,.235));
      root.traverse(o=>{
        if(o.isMesh)assert(!path.intersectsBox(bounds(o)),'obstacle '+o.name);
      });
      const dir=new T.Vector3(b[0]-a[0],0,b[1]-a[1]), point=new T.Vector3(a[0],0,a[1]);
      const distance=dir.length();
      nav.step(point,dir.normalize(),distance);
      assert(Math.hypot(point.x-b[0],point.z-b[1])<1e-6);
    }
    disposeAsset(root);
  }
});

test('Stebník stone extension adds a bay without stretching the original shell',()=>{
  const [base,added]=[0,1].map(extension=>assembly('H6',{...defaults('H6',1),extension}));
  const size=o=>bounds(o).getSize(new T.Vector3());
  assert(size(added.root).x>size(base.root).x+2.8);
  for(const name of ['window pane','heater body','glazed tile','door board']){
    const [a,b]=[base,added].map(({root})=>size(root.getObjectByName(name)));
    assert(a.distanceTo(b)<1e-6);
  }
  for(const model of [base,added])disposeAsset(model.root);
});
