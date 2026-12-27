import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegistry} from '../packages/catalogue/registry.js';

const finish = {id:'material.roof.seam',parameters:{}};
const garage = {id:'building.modern.garage.single',aliases:['single@2026'],parameters:{
  width:{type:'number',min:2.5,max:60,unit:'m',default:4},
  roof:{type:'asset',accept:'material.roof',default:finish.id}
}};
const tree = {id:'vegetation.tree.oak',parameters:{size:{type:'enum',choices:['small','large'],required:true}},
  presets:{sapling:{size:'small'}}};
const room = {id:'building.house.room',parameters:{},children:[{id:'oak',asset:tree.id,preset:'sapling'}]};

test('selectors stay local and canonical references resolve in both directions',()=>{
  const assets=createRegistry([garage,finish,tree,room]);
  assert.deepEqual(assets.list('building.modern'),[garage]);
  assert.equal(assets.get('single@2026'),garage);
  assert.equal(assets.parameters(garage.id).width.unit,'m');
  assert.equal(assets.resolve({asset:tree.id,preset:'sapling'}).parameters.size,'small');
  assert.equal(assets.usedBy(tree.id)[0].parent,room.id);
  assert.equal(assets.dependencies(garage.id)[0].asset,finish.id);
  assert.throws(()=>assets.resolve({asset:tree.id}),/Missing/);
  assert.throws(()=>assets.resolve({asset:tree.id,parameters:{size:'giant'}}),/choice/);
  assert.throws(()=>assets.resolve({asset:garage.id,parameters:{width:-4}}),/range/);
  assert.throws(()=>assets.resolve({asset:garage.id,parameters:{roof:tree.id}}),/Incompatible/);
  assert.throws(()=>assets.resolve({asset:garage.id,parameters:{template:'double'}}),/Unknown/);
});
test('bad defaults, duplicate IDs, missing anchors and composition cycles fail before rendering',()=>{
  assert.throws(()=>createRegistry([tree,tree]),/duplicate/);
  assert.throws(()=>createRegistry([{...tree,parameters:{n:{type:'enum',choices:[128],default:99}}}]),/choice/);
  assert.throws(()=>createRegistry([tree,{...room,children:[{...room.children[0],on:'table'}]}]),/support/);
  assert.throws(()=>createRegistry([{...room,children:[{id:'repeat',asset:room.id}]}]),/Cyclic/);
});
