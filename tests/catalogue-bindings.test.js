import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegistry} from '../packages/catalogue/registry.js';
import {houseInput,roomChildren} from '../packages/catalogue/bindings.js';
import {householdControls,regionalControls,treeControls,profileControls,castleControls} from '../tools/model-controls.mjs';
import {specimen,variants} from '../assets/vegetation/catalog.js';
import {families,coverings} from '../assets/architecture/catalog.js';
import {resolveHouse} from '../assets/architecture/resolve.js';
import {roomStudy} from '../assets/household/households.js';
import {disposeAsset} from '../assets/household/catalog.js';
import {prepare,layers,choose} from '../packages/world/fabric.js';
import {Scene} from 'three';

test('regional controls reach the same resolver as the village and Lab',()=>{
  const finish=key=>'material.roof.'+key;
  const builds=families.map(f=>({id:'building.sample.'+f.id,entry:{export:'buildHouse',key:f.id},...regionalControls(f.id,finish)}));
  const api=createRegistry([...builds,...[...coverings,'render','roughcast','skim'].map(key=>({id:finish(key),entry:{key},...profileControls(key)}))]);
  for (const model of families) for(const key of coverings){
    const instance={asset:'building.sample.'+model.id,parameters:{roof:finish(key)}};
    const [spec,options]=houseInput(api,instance,{id:'sample',year:model.year,source:'test'});
    const house=resolveHouse(spec,options);
    assert.equal(house.parts.material,key);
    assert.equal(house.width,model.width);
  }
});

test('an oak preset resolves the generator dimensions and deterministic specimen',()=>{
  const asset='vegetation.tree.oak',api=createRegistry([{id:asset,...treeControls('oak')}]);
  for(const preset of Object.keys(api.presets(asset))){
    const {size,shape}=api.resolve({asset,preset}).parameters;
    assert.equal(specimen('oak',size,variants.indexOf(shape)).id,preset);
  }
  assert.equal(Object.keys(api.presets(asset)).length,9);
});

test('a real furnished house retains the support chain, preset values and transforms',()=>{
  const room=roomStudy('H1',0);
  try{
    const children=roomChildren(room,id=>'object.sample.'+id);
    const items=[...new Set(children.map(i=>i.asset))].map(id=>({id,...householdControls(id.slice(-2))}));
    const home={id:'building.traditional.house.fricka',children,...householdControls('H1')};
    const api=createRegistry([home,...items]);
    const item=key=>api.dependencies(home.id).find(i=>i.id===key);
    assert.equal(item('pitcher').on,'cloth');
    assert.equal(item('cloth').on,'table');
    assert.deepEqual(item('table').transform.position,room.byKey.get('table').position.toArray());
    assert.equal(api.resolve({asset:home.id,preset:'H1B'}).parameters.span,5.9);
  }finally{disposeAsset(room.root)}
});

test('Makovica subjects select their own state and presentation switches',()=>{
  prepare(new Scene());
  const years=[1680,1955,2026];
  const api=createRegistry(years.map(year=>({id:'landmark.sk.zborov.makovica.'+year,...castleControls(year)})));
  for(const year of years){
    const {parameters}=api.resolve({asset:'landmark.sk.zborov.makovica.'+year});
    choose(year,parameters);
    assert.equal(layers.actors.visible,year===1680);
    assert.equal(layers.repair.visible,year===2026);
    assert.equal(layers.earlier.visible,year===1955);
  }
});
