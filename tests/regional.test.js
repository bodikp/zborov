import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {assembly,defaults,disposeAsset,study,walkLayout} from '../assets/household/catalog.js';

const limits=(id,n)=>Object.fromEntries(Object.entries(study(id).params).map(([k,v])=>[k,v[n]]));
const box=o=>new T.Box3().setFromObject(o,true);

test('Dlhá Lúka and Mokroluh accept the largest furniture at both size limits',()=>{
  for(const id of ['H4','H5'])for(const size of [3,4]){
    const p={...defaults(id,2),...limits(id,size)};
    const model=assembly(id,p,part=>({...defaults(part,2),...limits(part,4)}),true);
    const {root,items,house}=model;
    root.updateMatrixWorld(true);
    const boxes=items.map(box), layout=walkLayout(model);
    assert.equal(items.length,id==='H5'?7:6);
    const table=boxes[items.findIndex(o=>o.userData.asset==='01')];
    for(const [i,b] of boxes.entries()){
      const support=items[i].userData.support==='01'?table.max.y:house.floor;
      assert(Math.abs(b.min.y-support)<.001);
      for(const other of boxes.slice(i+1))assert(!b.intersectsBox(other));
    }
    // Omit the roof. A sloping member's world bounding box includes room air.
    for(const component of root.children){
      if(component.name==='roof'||items.includes(component))continue;
      component.traverse(o=>{
        if(!o.isMesh)return;
        const b=box(o);
        if(b.max.y>house.floor+.002)
          for(const item of boxes)assert(!item.intersectsBox(b),id+' '+o.name);
      });
    }
    const D=p.span/2, [x]=house.inside;
    const B=x+(p.kitchen||p.hall)/2;
    const pass=(x1,z1,x2,z2)=>{
      for(let i=0;i<=50;i++)assert(layout.clear(x1+(x2-x1)*i/50,z1+(z2-z1)*i/50),id+' passage');
    };
    pass(x,D+.82,x,house.room[1]);
    pass(house.room[0],house.room[1],B+.98,house.room[1]);
    if(id==='H4'){
      pass(x,D-.62,x,D-p.hall-.59);
      pass(B+.98,house.room[1],B+.98,-D+p.pantry/2);
      assert.equal(root.getObjectByName('ceiling').material.name,'plaster');
    }else{
      assert.equal(root.getObjectByName('earthen floor').material.name,'dirt');
      assert.equal(!!root.getObjectByName('hip flashing'),p.hip>0);
    }
    disposeAsset(root);
  }
});
