import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {defaults, createAsset, disposeAsset} from '../assets/household/catalog.js';
import {specs} from '../assets/household/furniture.js';

const bounds=o=>new T.Box3().setFromObject(o,true);
const close=(a,b,epsilon=.00005)=>assert(Math.abs(a-b)<epsilon,`${a} vs ${b}`);
const make=(id,v,changes={})=>createAsset(id,{...defaults(id,v),...changes});
function parts(root,name=''){
  const items=[];
  root.traverse(o=>{if(o.isMesh && (!name || o.name.replace(/_\d+$/,'')===name))items.push(o)});
  return items;
}

test('Furniture has one connected group of supports, without floating hardware',()=>{
  // A broad-phase contact graph is a necessary check. It catches isolated
  // hardware and hovering drawer trays, but does not prove a sound joint.
  for(const [id,options] of Object.entries(specs))for(const v of [0,1,2]){
    for(const index of [3,4,6+v]){
      const config=Object.fromEntries(Object.entries(options).map(([key,s])=>[key,s[index]]));
      const root=make(id,v,config);
      const meshes=parts(root);
      const boxes=meshes.map(o=>bounds(o).expandByScalar(.0006));
      const connected=new Set([boxes[0]]);
      for(const a of connected)for(const b of boxes)if(a.intersectsBox(b))connected.add(b);
      const detached=meshes.filter((o,i)=>!connected.has(boxes[i]));
      assert.deepEqual(detached.map(o=>o.name),[],id+' variant '+v+' case '+index);
      close(bounds(root).min.y,0);
      disposeAsset(root);
    }
  }
});

test('Table and chair legs retain size, count and all four floor contacts',()=>{
  for(const variant of [0,1,2]){
    const sizes=[];
    for(const length of [1.1,1.7]){
      const table=make('01',variant,{length,drawer:100});
      const legs=parts(table,variant?'leg':'corner post');
      assert.equal(legs.length,4);
      legs.forEach(o=>close(bounds(o).min.y,0));
      sizes.push(bounds(legs[0]).getSize(new T.Vector3()));
      close(bounds(table).getSize(new T.Vector3()).x,length);
      assert(bounds(table).max.z<.76);
      if(variant){
        const drawer=bounds(table.getObjectByName('drawer'));
        const slide=bounds(table.getObjectByName('slide'));
        assert(drawer.min.z<slide.max.z && drawer.max.z>slide.max.z);
        close(drawer.min.y,slide.max.y);
      }
      disposeAsset(table);
    }
    close(sizes[0].distanceTo(sizes[1]),0);
    for(const splay of [1,6]){
      const chair=make('03',variant,{splay});
      assert.equal(parts(chair,'chair leg').length,4);
      parts(chair,'chair leg').forEach(o=>close(bounds(o).min.y,0));
      disposeAsset(chair);
    }
  }
});

test('Bench slats interleave and bear on a rail throughout the travel',()=>{
  for(const length of [1.25,2.04])for(const depth of [.36,.49]){
    let last=-Infinity;
    for(const extension of [0,20,40,60,80,100]){
      const bench=make('02',2,{length,depth,extension});
      const moving=bench.getObjectByName('pull-out');
      const slats=parts(bench,'nesting slat').map(bounds).sort((a,b)=>a.min.x-b.min.x);
      const front=parts(bench,'long rail').map(bounds).sort((a,b)=>b.min.z-a.min.z)[0];
      for(let i=0;i<slats.length;i++){
        const s=slats[i];
        if(i)assert(slats[i-1].max.x<s.min.x);
        assert(s.min.z<front.min.z && s.max.z>front.max.z);
        close(s.min.y,front.max.y);
      }
      const b=bounds(moving);
      assert(b.max.z>last && b.max.z<=.64);
      last=b.max.z;
      close(b.min.y,0);
      disposeAsset(bench);
    }
  }
});

test('Cloth lies flat on a real tabletop with all four corners hanging free',()=>{
  for(const v of [0,1,2])for(const length of [1.1,1.7]){
    const cloth=make('04',v,{length});
    const table=make('01',v,{length});
    cloth.position.y=bounds(table).max.y-cloth.userData.top;
    const a=bounds(cloth),b=bounds(table);
    close(a.max.y,b.max.y);
    assert(a.min.x<b.min.x && a.max.x>b.max.x);
    assert(a.min.y<b.max.y-.06);
    const {depth}=cloth.userData.config;
    const corners=new Set();
    for(const part of parts(cloth)){
      const p=part.geometry.attributes.position;
      for(let i=0;i<p.count;i++)if(p.getY(i)<.05&&Math.abs(p.getX(i))>length/2&&Math.abs(p.getZ(i))>depth/2)
        corners.add(Math.sign(p.getX(i))+' '+Math.sign(p.getZ(i)));
    }
    assert.equal(corners.size,4);
    disposeAsset(table);disposeAsset(cloth);
  }
});

test('Bedding fits on the slats and remains inside the side and end boards',()=>{
  for(const v of [0,1,2])for(const width of [.74,1.35]){
    const bed=make('05',v,{width});
    const sheets=make('06',v,{width,pillows:3});
    sheets.position.y=bed.userData.mattressY;
    const mattress=bounds(sheets);
    for(const slat of parts(bed,'bed slat'))close(bounds(slat).max.y,mattress.min.y);
    for(const rail of parts(bed,'side board'))assert(!bounds(rail).intersectsBox(mattress));
    for(const end of parts(bed,'bed end'))assert(!bounds(end).intersectsBox(mattress));
    disposeAsset(sheets);disposeAsset(bed);
  }
});

test('Cradle pivots about its hangers or rolls on both curved feet',()=>{
  for(const v of [0,1,2])for(const rock of [-12,-6,0,6,12]){
    const crib=make('07',v,{rock});
    if(v<2){
      close(bounds(crib.getObjectByName('beam section')).getCenter(new T.Vector3()).y,crib.userData.hangerY);
      const eyes=parts(crib,'suspension eye').map(o=>o.getWorldPosition(new T.Vector3()));
      const cords=parts(crib,'cord');
      assert.equal(cords.length,4);
      for(const o of cords){
        const anchor=o.localToWorld(new T.Vector3(0,o.geometry.parameters.height*.5,0));
        assert(eyes.some(eye=>eye.distanceTo(anchor)<.00002));
      }
    }else{
      const feet=parts(crib,'rocker');
      assert.equal(feet.length,2);
      for(const foot of feet)close(bounds(foot).min.y,0);
    }
    disposeAsset(crib);
  }
});

test('Chest lids and dresser doors open without passing through the case',()=>{
  for(const angle of [0,11,22,44,66,88])for(const v of [0,1,2]){
    const chest=make('08',v,{lid:angle,drawer:100});
    const wall=bounds(chest.getObjectByName('back'));
    for(const lid of parts(chest,'lid board'))assert(bounds(lid).min.y>wall.max.y-.00005);
    disposeAsset(chest);
    const dresser=make('14',v,{door:angle,drawer:100});
    const front=bounds(dresser.getObjectByName('partition')).max.z;
    for(const o of dresser.children.filter(o=>o.name.startsWith('hinged door'))){
      if(o.position.y<.86)assert(bounds(o).min.z>=front);
    }
    if(v)assert.equal(parts(dresser,'pane').length,(v===2?3:2)*dresser.userData.config.panes);
    disposeAsset(dresser);
  }
});

test('Dish rack capacity adjusts to the plate diameter with clearance',()=>{
  for(const v of [0,1,2]){
    const counts=[];
    for(const diameter of [15,31]){
      const rack=make('13',v,{diameter,samples:1});
      const plates=parts(rack,'plate gauge').map(bounds);
      assert.equal(plates.length,rack.userData.plateSlots.length);
      counts.push(plates.length);
      for(const [i,b] of plates.entries()){
        assert(parts(rack,'shelf').some(s=>Math.abs(bounds(s).max.y-b.min.y)<.0001));
        for(const neighbor of plates.slice(i+1))assert(!b.intersectsBox(neighbor));
      }
      disposeAsset(rack);
    }
    assert(counts[0]>counts[1]);
  }
});
