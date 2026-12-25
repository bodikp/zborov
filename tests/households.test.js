import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,disposeAsset,walkLayout} from '../assets/household/catalog.js';
import {roomName,roomStudy,fromRecipe} from '../assets/household/households.js';
import {library} from '../assets/household/recipes.js';

test('G5 rebuilds the twelve designs using only keyed catalogue settings',()=>{
  const used=new Set(),names=new Set();
  for(let i=1;i<=6;i++)for(const style of [0,1]){
    const id='H'+i,a=roomStudy(id,style);
    names.add(roomName(id,style));
    assert.ok(a.items.length>=20);
    assert.equal(a.design.title.length,2);
    assert.equal(a.design.note.length,2);
    const [x,,z]=a.design.eye;
    assert(walkLayout(a).clear(x,z));
    const r=fromRecipe(JSON.parse(JSON.stringify(a.recipe)));
    assert.deepEqual(r.recipe,a.recipe);
    for(const [key,item] of r.byKey){
      used.add(item.userData.asset);
      assert.deepEqual(item.position,a.byKey.get(key).position);
      assert.deepEqual(item.quaternion.toArray(),a.byKey.get(key).quaternion.toArray());
    }
    disposeAsset(a.root);disposeAsset(r.root);
  }
  assert.equal(used.size,20);assert.equal(names.size,12);
});
test('A setting applies to one instance, in one household and one shell variant',()=>{
  const saved=library(),id='H1';
  saved.set(id,defaults(id,1));saved.chooseHousehold(id,0);
  const original=saved.recipe(id),entry=original.items.find(e=>e.key==='window-bench');
  const other=original.items.find(e=>e.key==='gable-bench');
  saved.revise(id,{...entry,config:{...entry.config,length:1.82}});
  const changed=saved.recipe(id);
  assert.equal(changed.items.find(e=>e.key===entry.key).config.length,1.82);
  assert.deepEqual(changed.items.find(e=>e.key===other.key),other);
  saved.chooseHousehold(id,1);assert.deepEqual(saved.edits(id),{});
  saved.chooseHousehold(id,0);saved.set(id,defaults(id,0));assert.deepEqual(saved.edits(id),{});
  const loaded=library();
  loaded.restore(JSON.parse(JSON.stringify(changed)));
  assert.deepEqual(loaded.recipe(id),changed);
  const dup=structuredClone(original);
  dup.items[1]=dup.items[0];
  assert.throws(()=>loaded.restore(dup));
  assert.throws(()=>loaded.restore({...original,items:original.items.slice(1)}));
  assert.deepEqual(loaded.recipe(id),changed);
  loaded.revise(id,null);assert.deepEqual(loaded.recipe(id),original);
});
test('Table resizing moves the place setting and refits its cloth',()=>{
  const saved=library(),id='H1';
  saved.set(id,defaults(id,1));saved.chooseHousehold(id,0);
  const t=saved.recipe(id).items.find(e=>e.key==='table');
  saved.revise(id,{...t,config:{...t.config,length:1.6,height:.8}});
  const doc=saved.recipe(id),a=fromRecipe(doc);
  assert.equal(a.byKey.get('cloth').userData.config.length,1.6);
  const p=a.byKey.get('pitcher').position;
  assert(Math.abs(p.y-a.house.floor-.8)<.035);
  disposeAsset(a.root);
});
