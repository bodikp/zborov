import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial,Raycaster,Vector3} from 'three';
import {mineralGeometry} from '../assets/materials/mineral.js';
import {finishLibrary,applyLandmarkFinish} from '../assets/materials/architecture.js';
import {buildZborovLandmarks,landmarkIds} from '../packages/world/heritage.js';
import {finishPanels} from '../packages/world/studio/light.js';
import {painter} from '../packages/world/villageCraft.js';
import {pigment} from '../packages/world/landmarkFinish.js';

function faces(...quads){
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(quads.flat(2),3));
  g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(8*quads.length),2));
  return g;
}
const front=[[0,0,0],[2,0,0],[2,3,0],[0,3,0]];
const next=front.map(([x,y,z])=>[x+2,y,z]);
const turn=d=>[[2,0,0],[2,0,d],[2,3,d],[2,3,0]];

test('reserved daylight slots cannot leave ghost stains on replacement plaster',()=>{
  const p=painter({},new Group(),[],'fixture');
  const coat={sills:[]};
  p.world(0,0,0,0);
  p.coat(coat);
  p.reserve(()=>p.sill(0,3,0,1));
  p.sill(0,2,0,1);
  assert.deepEqual(coat.sills,[[[-.5,2,0],[.5,2,0]]]);
});

test('a panel cut preserves metres and phase, and only a convex corner gets a roll',()=>{
  const flat=faces(front,next);
  mineralGeometry(flat);
  const {uv,turnDistance}=flat.attributes;
  assert.equal(uv.getX(1),uv.getX(4));
  assert.equal(uv.getY(2),uv.getY(7));
  assert.ok(Math.abs(1.2*uv.getX(5)-4)<1e-6);
  assert.ok(turnDistance.array.every(x=>x===1));
  for(const d of [-1,1]){
    const g=faces(front,turn(d));
    mineralGeometry(g);
    const edges=g.attributes.turnDistance;
    assert.equal(edges.getY(1),d<0?0:1);
    assert.equal(edges.getW(4),d<0?0:1);
  }
  const reserved=faces(front,turn(-1));
  reserved.setIndex([0,1,2,0,2,3]);
  mineralGeometry(reserved);
  assert.ok(reserved.attributes.turnDistance.array.every(d=>d===1));
});

test('rain stays on marked faces and follows the sill plane and local grade',()=>{
  const geo=faces(front,next,front.map(([x,y,z])=>[x,y,z-.5]));
  const coat={origin:[1,-.3,0],splash:.25,runoff:.5,
    sills:[[[.3,2,0],[1.7,2,0]],[[.3,2,-.8],[1.7,2,-.8]]],
    marks:[{source:'fixture',point:[.5,0,0],amount:.4,radius:1,height:.6}]};
  geo.userData.plaster={ranges:[{start:0,coat}],exterior:[0,4]};
  const {sills,marks}=mineralGeometry(geo);
  const {coatPosition,coatSettings,sillRange}=geo.attributes;
  assert.equal(sills.length,3);
  assert.equal(marks.length,8);
  assert.ok(Math.abs(sills[2]-2.3)<1e-6);
  assert.ok(Math.abs(coatPosition.getY(0)-.3)<1e-6);
  assert.equal(sillRange.getZ(0),1);
  assert.equal(sillRange.getZ(4),0);
  assert.equal(coatSettings.getZ(0),.25);
  assert.equal(coatSettings.getZ(8),0);
  assert.equal(sillRange.getW(8),0);
});

test('different surface response reuses maps, distinct tile settings never overwrite them',()=>{
  const library=finishLibrary(true);
  const a=library.get('skim'),b=library.get('skim',{bump:.22,roughness:.65,seed:117,wear:.05});
  assert.equal(a,b);
  const wet=library.get('skim',{wet:.7});
  assert.notEqual(wet,a);
  assert.notDeepEqual(wet.roughnessMap.image.data,a.roughnessMap.image.data);
  for(const params of [{wear:1.01},{seed:.3},{wet:-.3},{bump:NaN},{contrast:Infinity},{typo:1}])
    assert.throws(()=>library.get('skim',params),RangeError);
  const mesh=new Mesh(faces(front),new MeshStandardMaterial());
  mesh.name='New building · wall';
  let calls=0;
  mesh.material.onBeforeCompile=()=>{calls++};
  library.apply(mesh,'skim',{bump:.22,roughness:.65});
  finishPanels([mesh],{});
  assert.equal(mesh.material.normalScale.x,.22);
  assert.equal(mesh.material.roughness,.65);
  assert.equal(mesh.geometry.attributes.panelCoord,undefined);
  mesh.material.onBeforeCompile({vertexShader:'',fragmentShader:''});
  assert.equal(calls,1);
  library.dispose();
});

test('all four coats have exposed and dry faces, matching sills and stable receiver order',()=>{
  const groups=buildZborovLandmarks({year:2026});
  for(const [i,group] of groups.entries()){
    const wall=group.children.find(m=>m.name.endsWith(' · wall')),g=wall.geometry;
    const index=g.index.array.slice(),positions=g.attributes.position.array.slice();
    const {marks,sills}=mineralGeometry(g);
    const {exterior,ranges}=g.userData.plaster;
    assert.equal(ranges[0].coat.id,landmarkIds[i]);
    assert.ok(exterior.length>0&&exterior.length<positions.length/12);
    assert.ok(sills.length>0);
    assert.equal(marks.length,i===2?16:0);
    if(i===2){
      // The church has a finer sheltered coat. The exterior flag also
      // bounds the local deposit mask supplied to the Cycles export.
      const {coat}=ranges[0],outside=new Set(exterior);
      assert.deepEqual(coat.marks.map(({source})=>source),['M03','M03']);
      assert.ok(coat.shelteredGrain<coat.grain);
      for(let j=0;j<g.attributes.position.count;j+=4){
        const exposed=outside.has(j);
        assert.equal(g.attributes.sillRange.getW(j)>0,exposed);
        assert.equal(g.attributes.coatSettings.getX(j),Math.fround(exposed?coat.grain:coat.shelteredGrain));
      }
    }
    assert.deepEqual(g.attributes.position.array,positions);
    assert.deepEqual(g.index.array,index);
    const outside=new Set(exterior);
    for(let j=0;j<positions.length/3;j+=4)if(!outside.has(j)){
      assert.equal(g.attributes.coatSettings.getZ(j),0);
      assert.equal(g.attributes.sillRange.getZ(j),0);
    }
  }
});

test('the 1955 manor casements admit reflections and close against an opaque backing',()=>{
  const groups=[new Group(),new Group(),new Group()];
  buildZborovLandmarks({year:1955,village:{groups}});
  const manor=groups[0];
  manor.updateMatrixWorld();
  const panes=manor.children.find(m=>m.material.userData.windowPane);
  const {position,glassInterfaces}=panes.geometry.attributes;
  assert.equal(position.count,(22+2+2*16)*4);
  assert.deepEqual(new Set(glassInterfaces.array),new Set([2]));
  const vertex=i=>new Vector3().fromBufferAttribute(position,i);
  let pale=0,arched=0;
  for(let i=0;i<position.count;i+=4){
    const corner=vertex(i),u=vertex(i+1).sub(corner),v=vertex(i+3).sub(corner);
    const normal=u.clone().cross(v).normalize();
    // The fan above each transom has sixteen sectors. Start inside the
    // grille for those rays so that a vertical bar cannot hide a sector.
    const sector=vertex(i+2).equals(vertex(i+3));
    if(sector)arched++;
    const eye=corner.addScaledVector(u,.324).addScaledVector(v,.386).addScaledVector(normal,sector ? .003 : .35);
    const [sheet,back]=new Raycaster(eye,normal.negate(),0,.48).intersectObject(manor);
    assert(sheet?.object===panes);
    assert.equal(back?.object.material.transparent,false);
    const gap=back.distance-sheet.distance;
    if(gap<.03)pale++;
    assert(gap>.015&&gap<.05);
  }
  assert.equal(pale,1);
  assert.equal(arched,32);
});

test('the 1955 parish batch preserves two datums and omits modern marks and light charts',()=>{
  const groups=[new Group(),new Group(),new Group()],library=finishLibrary(true);
  buildZborovLandmarks({year:1955,village:{groups}});
  for(const [i,group] of groups.entries())for(const mesh of group.children){
    if(!mesh.geometry.userData.plaster)continue;
    pigment(mesh);
    applyLandmarkFinish(library,mesh,i,1955);
    const g=mesh.geometry,{ranges}=g.userData.plaster;
    assert.equal(mesh.material.lightMap,null);
    assert.equal(mesh.material.userData.continuousMineral,true);
    assert.equal(g.attributes.sillRange.array.some((v,j)=>j%4===3&&v!==0),false);
    if(i===2)assert.deepEqual(ranges.map(r=>r.coat.id),['margaret','chapel']);
    for(const {start,coat} of ranges){
      assert.ok(Math.abs(g.attributes.coatPosition.getY(start)+coat.origin[1]-g.attributes.position.getY(start))<1e-5);
    }
  }
  library.dispose();
});

test('adjacent panels on a vault share normals and light coordinates across every joint',async()=>{
  const {charts}=await import('../assets/lighting/panels.js');
  const group=new Group(),P=painter({},group,[],'Vault');
  P.world(0,0,0,0);
  P.strip('wall',0xffffff,12,(j,t)=>[Math.cos(j*Math.PI/12),Math.sin(j*Math.PI/12),2*t]);
  P.finish();
  const {panels}=charts(group);
  assert.equal(panels.length,1);
  const {normal,uv1}=group.children[0].geometry.attributes;
  for(let i=4;i<48;i+=4){
    for(const [a,b] of [[i-3,i],[i-2,i+3]]){
      for(const attr of [normal,uv1]){
        for(let j=0;j<attr.itemSize;j++)assert.equal(attr.getComponent(a,j),attr.getComponent(b,j));
      }
      assert.ok(uv1.getX(a)>0);
    }
  }
});

test('swept mouldings share normals across strips without welding the two edges of an open mantle',async()=>{
  const {charts}=await import('../assets/lighting/panels.js');
  for(const closed of [true,false]){
    const group=new Group(),P=painter({},group,[],'Moulding');
    P.world(0,0,0,0);
    const sides=8,n=3;
    P.sweep('gilt',0xffbb66,n,sides,(i,j)=>{
      const t=(closed?2:1)*Math.PI*j/sides;
      return [Math.cos(t),i*.25,Math.sin(t)];
    },closed);
    P.finish();
    assert.equal(charts(group).panels.length,sides);
    const {normal,position}=group.children[0].geometry.attributes;
    const xyz=(attr,i)=>[attr.getX(i),attr.getY(i),attr.getZ(i)];
    for(let j=0;j<sides;j++)for(let i=0;i<n;i++){
      const a=4*(j*n+i),b=4*(((j+1)%sides)*n+i);
      for(const attr of [position,normal])for(const [u,v] of [[a+3,b],[a+2,b+1]]){
        if(!closed&&j===sides-1)assert.notDeepEqual(xyz(attr,u),xyz(attr,v));
        else assert.deepEqual(xyz(attr,u),xyz(attr,v));
      }
      assert.ok(Math.abs(Math.hypot(...xyz(normal,a))-1)<1e-6);
    }
  }
});

test('survey timber shares metric finishes while retaining its receiver layout and pigment',()=>{
  const library=finishLibrary(true);
  function timberMesh(timber){
    const group=new Group(),brush=painter({},group,[],'Shell');
    brush.quad('oak',0x815e3f,...front);
    brush.finish(timber?{library,timber}:undefined);
    return group.children[0];
  }
  const raw=timberMesh();
  for(const key of ['upright','joinery']){
    const mesh=timberMesh(key),{geometry:g,material:m}=mesh;
    assert.deepEqual(g.index.array,raw.geometry.index.array);
    for(const id of ['position','color'])assert.deepEqual(g.attributes[id].array,raw.geometry.attributes[id].array);
    assert.equal(m.map,library.get(key).map);
    assert.equal(m.normalMap,library.get(key).normalMap);
    assert(Math.abs(m.color.r*1.65-1.19)<1e-6);
    const uv=g.attributes.uv;
    const width=key==='upright'?uv.getY(1):uv.getX(1);
    assert(Math.abs(Math.abs(width)-2/1.2)<1e-5);
    mesh.geometry.dispose();m.dispose();
  }
  assert.equal(raw.material.map,null);
  raw.geometry.dispose();raw.material.dispose();library.dispose();
});
