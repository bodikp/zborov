import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {frame,opening,roof,roofPatch,stackFlashing} from '../assets/architecture/components.js';
import {families,familyById,planting} from '../assets/architecture/catalog.js';
import {chooseFamily,resolveHouse,sample} from '../assets/architecture/resolve.js';
import {construction} from '../assets/architecture/batch.js';
import {applySashPalette} from '../assets/architecture/property.js';
import {fitEntry,elevation as houseElevation} from '../assets/architecture/front.js';
import {elevation} from '../assets/architecture/stonework.js';
import {piercedDiamond,romanHours,floralBoss,flamboyantRoundel} from '../assets/architecture/gothic.js';
import {buildHouse} from '../assets/architecture/house.js';
import {finishLibrary} from '../assets/materials/architecture.js';
import {shrub} from '../assets/vegetation/shrubs.js';
import {readPairs} from '../research/find.mjs';

const study={template:'fricka',width:6,depth:14};
const changes=[{from:1998,to:2026,source:'fixture/renovation',values:{roof:{material:'standing'},chimney:false}}];

test('a precedent supports design, while placement and date belong to the instance',()=>{
  const pairs=readPairs();
  assert.equal(familyById.size,families.length);
  for(const t of [...families,...planting]){
    assert(t.sources.length&&t.basis.length>20,t.id);
    for(const key of t.sources){
      const source=pairs.find(p=>p.en.id===key);
      assert(source?.en.date&&source.sk.links.length,key);
      if(key.startsWith('SV-')){
        const {type,links}=source.en;
        assert.equal(type,'panorama');
        assert(new URL(links[0].url).searchParams.has('pano'));
        assert.notEqual(t.year,1955);
      }
    }
  }
  const a=resolveHouse(study,{year:1955,changes});
  const b=resolveHouse(study,{year:2026,changes,id:'B',sampledTone:0xa55c43});
  assert.equal(a.parts.material,'shake');assert(a.parts.chimney);
  assert.equal(b.parts.material,'standing');assert(!b.parts.chimney);
  assert.equal(a.parts.frame,b.parts.frame);assert.equal(b.origin.material,'fixture/renovation');
  assert.equal(b.origin.tone,'roof25/B');
  const c=resolveHouse(study,{year:2026,id:'B',sampledTone:b.tone});
  assert.equal(c.parts.material,'shake');assert.equal(c.tone,b.tone);
  assert.equal(c.origin.material,'template/fricka');
  const shade=sample(b.id,'front.window.1');
  sample(b.id,'downpipe');
  assert.equal(shade,sample(c.id,'front.window.1'));
  assert.notEqual(shade,sample(c.id,'front.window.2'));
});

test('incompatible periods, materials, ambiguous changes and unsuitable footprints fail safely',()=>{
  assert.throws(()=>resolveHouse({...study,template:'unknown'}));
  assert.throws(()=>resolveHouse({...study,width:NaN}));
  assert.throws(()=>resolveHouse({...study,template:'veranda'},{year:1955}));
  assert.throws(()=>resolveHouse(study,{changes:[{from:1955,values:{frame:'white'}}]}));
  assert.throws(()=>resolveHouse(study,{year:2026,changes:[...changes,...changes]}));
  for(const values of [{roof:{material:'grass'}},{windows:'x'},{frame:'vinyl'},{chimney:2}])
    assert.throws(()=>resolveHouse(study,{changes:[{from:1950,source:'fixture',values}]}));
  const p={id:'lot',year:2026,width:9,depth:11,eave:3.6,tag:'detached',hip:true};
  for(const tag of ['apartments','chapel','office','ruins'])assert.equal(chooseFamily({...p,tag}),undefined);
  assert.equal(chooseFamily({...p,depth:1.5}),undefined);
  assert.equal(chooseFamily({...p,street:'Hlavná'}),chooseFamily({...p,street:'Bardejovská'}));
  assert(!familyById.get(chooseFamily({...p,width:5,depth:5,eave:2.6,tag:'yes'})).parts.garage);
});

test('every family produces finite metric geometry, an entrance and its specified covering',()=>{
  const library=finishLibrary(true);
  for(const t of families)for(const scale of [1,1.23]){
    const h=resolveHouse({template:t.id,width:t.width*scale,depth:t.depth});
    const batch=construction();
    const {entrance}=buildHouse(batch,h);
    assert(entrance?.point.every(Number.isFinite),t.id);
    const group=batch.finish(new T.Group(),library);
    assert(group.children.some(o=>o.name==='Regional · '+t.parts.material&&o.material.normalMap),t.id);
    for(const o of group.children){
      const g=o.geometry;
      assert(g.index.count>0);
      for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite),o.name);
      g.dispose();o.material.dispose();
    }
  }
  library.dispose();
});

test('each shrub keeps its seeded volume and has a separate evidence trail',()=>{
  const make=(id,form)=>{
    const batch=construction();
    shrub(batch,(...v)=>v,id,form);
    const g=batch.finish(new T.Group()).children[0].geometry;
    g.computeBoundingBox();
    const v=g.boundingBox.getSize(new T.Vector3());
    assert(v.x>1.5&&v.z>.5&&v.y>.4);
    return g.attributes.position.array;
  };
  for(const {id} of planting){
    assert.deepEqual(make('A',id),make('A',id));
    assert.notDeepEqual(make('A',id),make('B',id));
  }
});

test('carved bosses follow the relief plane and project beyond the folded petals',()=>{
  const batch=construction();
  floralBoss(elevation(batch,(u,v,h)=>[3+u,2-h,4+v]),'metal',0xffdf86,0,0,.1,.12);
  const group=batch.finish(new T.Group());
  try{
    const probe=x=>new T.Raycaster(new T.Vector3(3+x,1,4),new T.Vector3(0,1,0)).intersectObject(group);
    const [centre]=probe(.004),[petal]=probe(.077);
    assert(centre.point.y<petal.point.y&&petal.point.y<1.9);
    assert.equal(probe(.125).length,0);
  }finally{
    for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
  }
});

test('the opposed stone scrolls have two clear openings and a continuous vertical bar',()=>{
  const batch=construction();
  flamboyantRoundel(elevation(batch),0,0,0,1,.136);
  const group=batch.finish(new T.Group());
  try{
    const hits=(x,y)=>new T.Raycaster(new T.Vector3(x,y,1),new T.Vector3(0,0,-1)).intersectObject(group);
    for(const sign of [-1,1]){
      assert.equal(hits(sign*.32,0).length,0);
      assert(hits(sign*.96,0).length>0);
      assert(hits(0,sign*.49).length>0);
      assert.equal(hits(sign*1.13,0).length,0);
    }
  }finally{
    for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
  }
});

test('a pierced diamond leaves four open lobes through the carved surround',()=>{
  const batch=construction();
  piercedDiamond(elevation(batch),0,0,0,.9,.72,.19);
  const group=batch.finish(new T.Group());
  const hits=(x,y)=>new T.Raycaster(new T.Vector3(x,y,1),new T.Vector3(0,0,-1)).intersectObject(group);
  assert.equal(hits(0,0).length,0);
  for(const sign of [-1,1]){
    assert.equal(hits(sign*.21,0).length,0);
    assert.equal(hits(0,sign*.17).length,0);
    // On each diagonal the cusp narrows the opening.
    for(const t of [-1,1])assert(hits(sign*.16,t*.128).length>0);
  }
  for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
});

test('Roman dials can use either fourth hour without changing the rest of the clock',()=>{
  function strokes(four){
    const byHour=Array(12).fill(0);
    romanHours({strip(m,c,[x,y],[u,v]){
      if(Math.hypot(x-u,y-v)<.2)return; // Exclude the short serifs.
      byHour[(12+Math.round(Math.atan2(x+u,y+v)*6/Math.PI))%12]++;
    }},0,0,1,0,four);
    return byHour;
  }
  for(const four of [false,true])
    assert.deepEqual(strokes(four),[4,1,2,3,four?4:3,2,3,4,5,3,2,3]);
});

test('a current template has an open reveal, glazing and an enclosed lining in front and side views',()=>{
  const house=resolveHouse({template:'veranda',width:11,depth:9},{year:2026,id:'opening-test'});
  const batch=construction();
  buildHouse(batch,house);
  const group=batch.finish(new T.Group());
  group.updateMatrixWorld();
  const glass=group.getObjectByName('Regional · glazing');
  assert(glass?.material.transparent);
  assert.equal(glass.material.userData.windowPane,true);
  const shader={...T.ShaderLib.physical};
  glass.material.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/vInterfaces=glassInterfaces/);
  assert.match(shader.fragmentShader,/gain\*totalSpecular/);
  const counts=glass.geometry.attributes.glassInterfaces;
  assert.equal(counts.count,glass.geometry.attributes.position.count);
  assert.deepEqual(new Set(counts.array),new Set([1,4]));
  for(let i=0;i<counts.count;i+=4)
    for(let j=1;j<4;j++)assert.equal(counts.getX(i),counts.getX(i+j));
  assert.match(shader.fragmentShader,/#include <opaque_fragment>/);
  const pos=glass.geometry.attributes.position;
  const ray=(x,y,z,dx,dz)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz)).intersectObject(group);
  let checked=0;
  for(let i=0;i<pos.count;i+=4){
    const x=pos.getX(i)*.67+pos.getX(i+2)*.33,y=pos.getY(i)*.62+pos.getY(i+2)*.38;
    if(Math.abs(pos.getZ(i)-(4.5-.135))>.001)continue;
    const hits=ray(x,y,4.75,0,-1);
    assert.equal(hits[0].object,glass,'opaque wall masks pane');
    assert(hits.some(h=>h.point.z<4.36&&h.point.z>4.08&&!h.object.material.transparent),'open back');
    checked++;
  }
  assert(checked>=2);
  const side=glass.geometry.attributes.position;
  let count=0;
  for(let i=0;i<side.count;i+=4){
    if(Math.abs(side.getX(i)-(5.5-.135))>.001)continue;
    const hits=ray(5.8,side.getY(i)+.31,side.getZ(i)-.29,-1,0);
    assert.equal(hits[0].object,glass);
    assert(hits.some(h=>h.object.name==='Regional · plain'&&Math.abs(h.point.x-5.15)<.001));
    count++;
  }
  assert(count>0);
  group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
});

test('the garage backing covers the facade between adjacent garage planks',()=>{
  const house=resolveHouse({template:'motor-house',width:12,depth:10},{year:2026,id:'garage-test'});
  const batch=construction();
  buildHouse(batch,house);
  const group=batch.finish(new T.Group());
  group.updateMatrixWorld();
  const depth=x=>new T.Raycaster(new T.Vector3(x,1.2,6),new T.Vector3(0,0,-1))
    .intersectObject(group)[0].point.z;
  // Skip the centre stile and sample the next joint.
  const step=(2.56-.094)/(2*Math.ceil(2.56/.245));
  const joint=depth(-4.5+step),plank=depth(-4.5+1.5*step);
  assert(joint>5 && plank>joint,'the shadow behind the joint must clear the wall and sit behind the boards');
  group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
});

test('standing folds continue between independently clipped roof triangles',()=>{
  const faces=[],batch={quad:(material,tone,...v)=>faces.push({material,points:v.slice(0,4)})};
  const a=[.1,2,1],b=[1.3,2,1],c=[1.3,3,0],d=[.1,3,0];
  roofPatch(batch,'standing',0,a,b,c,c);
  roofPatch(batch,'standing',0,a,c,d,d);
  const seams=faces.filter(f=>f.material==='enamel');
  assert.equal(seams.length,8);
  for(const x of [.6,1.2]){
    const spans=seams.filter(f=>Math.abs(f.points[2][0]-x)<1e-6);
    assert.equal(spans.length,4);
    const length=spans.reduce((s,{points:p})=>s+Math.abs(p[0][2]-p[1][2]),0);
    assert(Math.abs(length-2)<1e-6);
  }
});

test('the flashing apron seats on both sides of a ridge',()=>{
  const level=([x,z])=>5-.58*Math.abs(z-1);
  const sheets=[];
  stackFlashing(frame({quad:(m,c,...v)=>sheets.push(v.slice(0,4))}),3,1,level);
  for(const sheet of sheets.slice(0,48))for(const [x,y,z] of sheet){
    const clearance=y-level([x,z]);
    assert(Math.abs(clearance-.035)<.0001||Math.abs(clearance-.18)<.0001);
  }
});

test('the flush roof light interrupts the sheet on just the requested pitch',()=>{
  for(const side of [-1,1]){
    const batch=construction(),t=frame(batch);
    const light={side,x:1,width:1,start:.8,run:1.2};
    roof(t,{length:9,depth:6,over:.4,front:3,peak:5,cover:'pressed',light});
    const group=batch.finish(new T.Group());
    group.updateMatrixWorld();
    const hits=(x,z)=>new T.Raycaster(new T.Vector3(x,7,z),new T.Vector3(0,-1,0))
      .intersectObject(group).map(h=>h.object.name);
    const pane=hits(side,side*2);
    assert.equal(pane[0],'Regional · glazing');
    assert(!pane.includes('Regional · pressed'));
    assert.equal(hits(2*side,side*2)[0],'Regional · pressed');
    assert.equal(hits(side,-side*2)[0],'Regional · pressed');
    assert.throws(()=>roof(t,{length:9,depth:6,front:3,peak:5,cover:'pressed',
      light:{...light,start:3}}),RangeError);
    group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
  }
});

test('a wide service passage gets solid rising braces on the outer face of both leaves',()=>{
  for(const width of [9,11.5]){
    const house=resolveHouse({template:'equipment',width,depth:6},{year:2026,id:'bay-test'});
    const batch=construction();
    buildHouse(batch,house);
    const group=batch.finish(new T.Group());
    const pos=group.getObjectByName('Regional · joinery').geometry.attributes.position;
    const braces=new Set();
    for(let i=0;i<pos.count;i+=4){
      if(pos.getZ(i)<3.1)continue;
      for(let j=0;j<4;j++){
        const a=i+j,b=i+(j+1)%4;
        const dx=pos.getX(b)-pos.getX(a),dy=pos.getY(b)-pos.getY(a);
        if(Math.abs(dx)>.7&&Math.abs(dy)>1)braces.add(Math.sign(dx*dy));
      }
    }
    assert.equal(braces.size,2);
    group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
  }
});

test('modern balcony returns close the sides and privacy ribs sit behind clear glass',()=>{
  const house=resolveHouse({template:'gallery',width:13,depth:10},{year:2026,id:'gallery-test'});
  const batch=construction();
  const {eave}=buildHouse(batch,house);
  const group=batch.finish(new T.Group());
  group.updateMatrixWorld();
  const level=(eave-.16)/2,edge=house.parts.balcony*house.width/2;
  const hit=(origin,direction)=>new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction)).intersectObject(group);
  for(const s of [-1,1]){
    const rail=hit([s*(edge+.2),level+.525,5+.536+1.038/18],[-s,0,0]);
    assert(Math.abs(rail[0].point.x-s*edge)<.015);
    const plate=hit([s*edge,level+1.025,5.09],[0,0,-1]);
    assert.equal(plate[0].object.name,'Regional · enamel');
  }
  const underside=hit([.11,level-.25,5.48],[0,1,0]);
  assert(Math.abs(underside[0].point.y-level+.078)<1e-5);
  const backing=group.getObjectByName('Regional · glass').geometry.attributes.position;
  let ribs=0;
  for(let i=0;i<backing.count;i+=4){
    if(Math.abs(backing.getZ(i)-5.099)>.0001||Math.abs(backing.getZ(i+1)-5.103)>.0001)continue;
    const x=(backing.getX(i)+backing.getX(i+1))/2;
    const y=.72*backing.getY(i)+.28*backing.getY(i+2);
    const layers=hit([x,y,5.2],[0,0,-1]);
    if(layers[0].object.name!=='Regional · glazing')continue;
    assert.equal(layers[1].object.name,'Regional · glass');
    assert(Math.abs(layers[0].point.z-layers[1].point.z-.011)<.0001);
    ribs++;
  }
  assert(ribs>10);
  group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
});

test('a narrow shed entrance has one boarded leaf without a residential door light',()=>{
  const batch=construction();
  buildHouse(batch,resolveHouse({template:'tool-shed',width:3.5,depth:5},{year:2026,id:'tool-test'}));
  const group=batch.finish(new T.Group());
  assert(!group.getObjectByName('Regional · glazing'));
  const hits=new T.Raycaster(new T.Vector3(.025,1.17,3),new T.Vector3(0,0,-1)).intersectObject(group);
  assert.equal(hits[0].object.name,'Regional · joinery');
  assert(hits.some(h=>h.object.name==='Regional · upright'));
  group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
});

test('window dressing has identical geometry and tint across tiny coordinate differences',()=>{
  function dress(x,y,bayKey){
    const faces=[];
    const tools=frame({quad:(...args)=>faces.push(args)});
    opening(tools,{w:1.37,h:1.45,x,y,bayKey,seed:'house/front',detail:true,lined:true,pleat:.032});
    return faces;
  }
  // Same measured opening, two floating point evaluations of the offset.
  assert.deepEqual(dress(.1+.2,.4+.2),dress(.3,.6));
  // A named bay survives redimensioning the surrounding elevation.
  assert.deepEqual(dress(-2.04,1.51,'1/0/0'),dress(-1.95,1.54,'1/0/0'));
});

test('lined side windows have a closed pocket, gathered fabric and a single clear pane',()=>{
  const batch=construction(),seed='side-test';
  const bayKey=['a','b','c','d'].find(id=>sample(seed,'sash/'+id)>=.17);
  assert(bayKey);
  opening(frame(batch),{w:1.4,h:1.3,depth:.135,lined:true,detail:false,seed,bayKey,pleat:.032});
  const group=batch.finish(new T.Group());
  group.updateMatrixWorld();
  const glass=group.getObjectByName('Regional · glazing');
  assert.equal(glass.geometry.attributes.position.count,4);
  assert.deepEqual([...glass.geometry.attributes.glassInterfaces.array],[2,2,2,2]);
  const ray=(x,y,dx,dy)=>new T.Raycaster(new T.Vector3(x,y,-.133),
    new T.Vector3(dx,dy,-1).normalize()).intersectObject(group);
  const middle=ray(.01,.01,0,0);
  assert.equal(middle[0].object,glass);
  assert(Math.abs(middle[1].point.z+.35)<1e-5);
  for(const sign of [-1,1]){
    // An oblique ray from inside the pane must stop at a return or fabric.
    for(const hits of [ray(.54*sign,.01,1.8*sign,0),ray(.01,.5*sign,0,1.8*sign)]){
      assert.equal(hits[0].object,glass);
      assert(hits[1].point.z>-.35 && !hits[1].object.material.transparent);
    }
    const depths=Array.from({length:45},(_,i)=>ray(sign*(.585-.01*i),.02,0,0)[1].point.z)
      .filter(z=>z>-.34);
    assert(Math.max(...depths)-Math.min(...depths)>.025);
  }
  group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
});

test('survey cuts and dated template overrides share the metric roof finish',()=>{
  const library=finishLibrary(true);
  function shader(group,cover){
    const mesh=group.getObjectByName('Regional · '+cover);
    if(cover==='clay'){
      assert.equal(mesh.material.roughness,1);
      assert.equal(mesh.material.normalScale.x,.53);
      const texels=mesh.material.roughnessMap.image.data;
      for(let i=1;i<texels.length;i+=4)assert(texels[i]>=209);
    }
    if(cover==='standing'||cover==='ribbed'){
      assert.equal(mesh.material.metalness,0);
      assert.equal(mesh.material.roughness,1);
      assert(mesh.material.roughnessMap&&mesh.material.normalMap);
    }
    const shader={fragmentShader:T.ShaderLib.standard.fragmentShader};
    mesh.material.onBeforeCompile(shader);
    const result=shader.fragmentShader;
    group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
    return result;
  }
  const batch=construction();
  for(const material of ['clay','standing','ribbed']){
    const house=resolveHouse({template:'veranda',width:11,depth:9},{year:2026,id:'roof-test',changes:[
      {from:2026,to:2026,source:'fixture/roof',values:{roof:{material}}}
    ]});
    buildHouse(batch,house);
    const template=shader(batch.finish(new T.Group(),library),material);
    roofPatch(batch,material,0x818181,[0,0,0],[6,0,0],[6,2,-4],[0,2,-4]);
    const survey=shader(batch.finish(new T.Group(),library),material);
    assert.equal(template,survey);
    assert.match(template,/slopeM=vMapUv\*1\.2000/);
    assert.match(template,/roughnessFactor=clamp/);
    assert.match(template,material==='clay'?/float course=/:material==='standing'?/sheetWidth=\.6;/:/sheetWidth=\.96;/);
    assert.match(template,/#include <lights_fragment_end>/);
  }
  const old=resolveHouse({template:'podhradie',width:13,depth:7},{year:1955,id:'historic'});
  buildHouse(batch,old);
  const historic=shader(batch.finish(new T.Group(),library),'clay');
  assert.match(historic,/float course=/);
  const timber=resolveHouse({template:'dlha',width:12,depth:7},{year:1955,id:'shingles'});
  buildHouse(batch,timber);
  const shakes=shader(batch.finish(new T.Group(),library),'shake');
  assert.match(shakes,/slopeM\/vec2\(\.12,\.2\)/);
  assert.doesNotMatch(shakes,/sheetWidth/);
  batch.quad('clay',0x818181,[0,0,0],[6,0,0],[6,2,-4],[0,2,-4]);
  assert.doesNotMatch(shader(batch.finish(new T.Group(),library),'clay'),/slopeM/);
  library.dispose();
});

test('a recessed 1955 six-light sash uses both faces of one sheet in the shared batch',()=>{
  const house=resolveHouse({template:'fricka',width:13,depth:7},{year:1955,id:'gable'});
  const batch=construction();
  houseElevation(batch,house,{point:(...v)=>v,length:13,eave:3.75,role:'front',wallBottom:-.4});
  const group=batch.finish(new T.Group());
  const glass=group.getObjectByName('Regional · glazing');
  assert.equal(house.parts.frame,'six-light');
  assert.deepEqual(new Set(glass.geometry.attributes.glassInterfaces.array),new Set([2]));
  group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
});

test('dated glazing and the final frame select the reflection model without changing geometry',()=>{
  const profiles=[];
  for(const values of [{},{doubleGlazed:false},{frame:'six-light'},{frame:'six-light',doubleGlazed:true}]){
    const house=resolveHouse({template:'veranda',width:11,depth:9},{year:2026,id:'pair',
      changes:[{from:2012,source:'fixture',values}]});
    const batch=construction();
    buildHouse(batch,house);
    const group=batch.finish(new T.Group());
    const {glassInterfaces,position}=group.getObjectByName('Regional · glazing').geometry.attributes;
    const double=values.doubleGlazed??(values.frame!=='six-light');
    assert.deepEqual(new Set(glassInterfaces.array),new Set([1,double?4:2]));
    assert(glassInterfaces.array.includes(1),'door light retains its original glass');
    if(Object.hasOwn(values,'doubleGlazed'))assert.equal(house.origin.doubleGlazed,'fixture');
    profiles.push(position.array);
    group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
  }
  assert.deepEqual(profiles[0],profiles[1]);
  assert.deepEqual(profiles[2],profiles[3]);
})

test('casings change projection without moving the sash, sill or pocket',()=>{
  const variants=[];
  for(const [surround,lip] of [['plain',0],['painted',.006],['raised',.044]]){
    const batch=construction();
    opening(frame(batch),{w:1.2,h:1.4,lined:true,surround,seed:'test'});
    const group=batch.finish(new T.Group());
    const render=group.getObjectByName('Regional · render').geometry;
    render.computeBoundingBox();
    assert(Math.abs(render.boundingBox.max.z-lip)<1e-6);
    variants.push(group.children.filter(m=>m.geometry!==render)
      .map(m=>[m.name,m.geometry.attributes.position.array]));
    group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
  }
  assert.deepEqual(variants[0],variants[1]);
  assert.deepEqual(variants[0],variants[2]);
});

test('a house finish follows identity, with a dated override',()=>{
  const plan={template:'veranda',width:11,depth:9};
  const a=resolveHouse(plan,{id:'finish-test'});
  const b=resolveHouse({...plan,width:12},{id:a.id});
  assert.equal(a.parts.surround,b.parts.surround);
  assert.equal(a.origin.surround,'inferred/finish');
  const refit=surround=>resolveHouse(plan,{id:a.id,
    changes:[{from:2017,source:'fixture',values:{surround}}]});
  assert.equal(refit('painted').parts.surround,'painted');
  assert.equal(refit('plain').origin.surround,'fixture');
  assert.throws(()=>refit('invalid'),RangeError);
  assert.equal(resolveHouse(study,{year:1955}).parts.surround,undefined);
});

test('dated entry leaves retain the threshold, lever and one outer privacy pane',()=>{
  const profiles=[];
  for(const [entryStyle,v] of [['narrow',.12],['split',.205],['toplight',.31]]){
    const plan={template:'veranda',width:11,depth:9};
    const house=resolveHouse(plan,{id:'leaf',changes:[{from:2020,source:'fixture',values:{entryStyle}}]});
    assert.equal(house.origin.entryStyle,'fixture');
    const batch=construction();
    const {entrance}=buildHouse(batch,house);
    profiles.push(entrance);
    const group=batch.finish(new T.Group());
    const probe=construction(),h=2.12,w=1.02;
    opening(frame(probe),{kind:'door',seed:house.id,w,h,depth:.09,entryStyle:house.parts.entryStyle});
    const door=probe.finish(new T.Group());
    const ray=(x,y)=>new T.Raycaster(new T.Vector3(x,y,1),new T.Vector3(0,0,-1)).intersectObject(door);
    const pane=ray(entryStyle==='narrow'?-.17:.093,v*h+.044);
    assert.equal(pane[0].object.name,'Regional · glazing');
    assert.equal(pane[1].object.name,'Regional · glass');
    assert.equal(door.getObjectByName('Regional · glazing').geometry.attributes.position.count,4);
    const lever=ray(w/2-.176,Math.min(1,h*.47)-h/2);
    assert.equal(lever[0].object.name,'Regional · enamel');
    assert(Math.abs(lever[0].point.z-.0545)<1e-6);
    for(const mesh of [...door.children,...group.children]){mesh.geometry.dispose();mesh.material.dispose()}
  }
  assert(profiles[0]);
  assert.deepEqual(profiles[0],profiles[1]);
  assert.deepEqual(profiles[0],profiles[2]);
});

test('an inferred eave clears the uphill landing without moving its bay',()=>{
  const house=resolveHouse({template:'veranda',width:11,depth:9},{id:'slope'});
  const fit={sill:.72,ground:.72,steps:0};
  let planned,emitted;
  const inputs={length:6,eave:2.65,terrain:[.24,.81],clear:()=>true,
    fitThreshold:args=>{planned=args;return fit}};
  const p={...house.parts,entry:'right',projection:'right',bays:3,canopy:false};
  const entry=fitEntry(p,inputs);
  assert.equal(entry.fit,fit);
  assert(Math.abs(entry.required-3.2)<1e-8);
  const batch=construction();
  const door=houseElevation(batch,{...house,parts:p},{...inputs,wallBottom:-.65,
    point:(...args)=>args,role:'front',eave:entry.required,
    fitThreshold:args=>{emitted=args;return entry.fit}});
  assert.equal(door.sill,.72);
  for(const key of ['x','z','width'])assert.equal(planned[key],emitted[key]);
  assert.equal(planned.z,.47);
  const group=batch.finish(new T.Group());
  const doorFrame=group.getObjectByName('Regional · joinery').geometry.attributes.position;
  const height=Math.max(...Array.from({length:doorFrame.count},(_,i)=>doorFrame.getY(i)))-door.sill;
  assert(Math.abs(height-2.02)<1e-5);
  group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
  assert.equal(fitEntry(p,{...inputs,eave:3.5}),undefined);
  for(const changes of [{levels:2},{service:true},{entry:'side'},{garage:true},{passage:true}])
    assert.equal(fitEntry({...p,...changes},inputs),undefined);
});

test('a raking verge omits the horizontal gutter without moving the door',()=>{
  const h=resolveHouse({template:'veranda',width:11,depth:9},{id:'rake'});
  function draw(gutter){
    const batch=construction();
    const door=houseElevation(batch,h,{length:11,eave:3.9,role:'front',gutter,
      wallBottom:-.6,point:(...args)=>args});
    const group=batch.finish(new T.Group());
    const positions=group.getObjectByName('Regional · enamel').geometry.attributes.position;
    const wall=group.getObjectByName('Regional · '+h.parts.wall).geometry.attributes;
    const shades=[];
    for(let i=0;i<wall.position.count;i++){
      if(Math.abs(wall.position.getY(i)-(3.9-.122))<.0001)shades.push(wall.color.getX(i));
    }
    let spans=0;
    for(let i=0;i<positions.count;i+=4){
      const xs=Array.from({length:4},(_,j)=>positions.getX(i+j));
      if(Math.max(...xs)-Math.min(...xs)>10.99)spans++;
    }
    group.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
    return {door,spans,shades};
  }
  const eave=draw(true),verge=draw(false);
  assert(eave.spans>0);
  assert.equal(verge.spans,0);
  assert.deepEqual(verge.door,eave.door);
  assert(verge.shades.length>0);
  assert(verge.shades.every((shade,i)=>shade>eave.shades[i]));
});

test('a dated porch uses the existing house and keeps a clear path to the door',()=>{
  const plan={template:'dlha',width:9,depth:24};
  const values={canopy:'gable',shutters:true};
  const h=resolveHouse(plan,{year:1955,id:'example',changes:[{from:1955,source:'fixture',values}]});
  assert.equal(h.origin.canopy,'fixture');
  const doors=[];
  buildHouse(construction(),h,{onEntrance:q=>doors.push(q)});
  assert.equal(doors.length,1);
  assert.equal(doors[0].drive,false);
  assert.equal(resolveHouse(plan,{year:1955,id:'another'}).parts.canopy,false);
});

test('a pitched timber member projects its grain along the rail and upright',()=>{
  const quads=[];
  const t=frame({quad:(...args)=>quads.push(args)},(x,y,z)=>[z,y+.2*x,-x]);
  t.member('weatherboard',0x866252,0,0,0,2,.1,.12);
  t.member('weatherboard',0x866252,0,0,0,.12,1,.12);
  assert.deepEqual(quads[0][7],[0,.4,-2]);
  assert.equal(quads[1][7],null);
  assert.deepEqual(quads[6][7],[0,1,0]);
  assert.equal(quads[10][7],null);
});

test('a sloping wagon threshold beds both leaves and keeps the head level',()=>{
  const house=resolveHouse({template:'cart-barn',width:8,depth:6},{year:1955,id:'slope'});
  for(const slope of [-.21,.06]){
    const doors=[],faces=[];
    const batch={quad:(m,c,...v)=>{if(m==='upright')faces.push(...v.slice(0,4))}};
    const grade=(x,y,z)=>slope*x+.03*(z-3)+.012*Math.cos(x);
    buildHouse(batch,house,{height:3.2,grade,thresholdGrade:grade,onEntrance:d=>doors.push(d)});
    assert.equal(doors.length,1);
    const {bed,point,width,steps}=doors[0];
    assert.equal(steps,0);
    assert(Math.abs(bed.slope-slope)<1e-6);
    for(let i=-20;i<=20;i++){
      const u=width*i/40;
      const clear=point[1]+bed.slope*u-grade(point[0]+u,0,point[2]+.11);
      assert(clear>0&&clear<bed.depth);
    }
    assert(faces.length);
    const boards=faces.filter(p=>p[2]>3.05);
    assert(boards.length);
    const top=Math.max(...boards.map(p=>p[1]));
    const upper=boards.filter(p=>p[1]>top-.5);
    assert(Math.max(...upper.map(p=>p[1]))-Math.min(...upper.map(p=>p[1]))<1e-6);
  }
});

test('a regional boarded gable closes at the rakes and leaves a recessed vent',()=>{
  for(const [template,width,depth] of [['fricka',5,12],['fricka',8,17],['richvald',15,7]]){
    const plan={template,width,depth},id='farm';
    const change={from:1955,to:1955,source:'PH-01 analogue',values:{wall:'limewash',pitch:1.18,gableApron:true}};
    const h=resolveHouse(plan,{id,year:1955,changes:[change]});
    assert.equal(h.origin.wall,change.source);
    assert.equal(h.origin.pitch,change.source);
    const faces=[],doors=[],control=[];
    const {rise}=buildHouse({quad:(m,c,...v)=>faces.push([m,v.slice(0,4)])},h,{height:3.6,onEntrance:o=>doors.push(o)});
    buildHouse(construction(),resolveHouse(plan,{id,year:1955}),{height:3.6,onEntrance:o=>control.push(o)});
    assert.deepEqual(doors,control);
    const end=template==='fricka',r=(end?width:depth)/2+.37;
    const facade=(end?depth:width)/2;
    const loft=faces.filter(([m,vs])=>m==='upright'&&vs.every(p=>p[1]>=3.6));
    assert(loft.length>20);
    const boards=loft.flatMap(([,v])=>v);
    for(const p of boards){
      const x=Math.abs(p[end?0:2]),y=p[1]-3.6;
      assert(Math.abs(Math.abs(p[end?2:0])-facade)<1e-6);
      assert(y<=rise*(1-x/r)+1e-6);
    }
    assert(boards.some(p=>Math.abs(Math.abs(p[end?0:2])-r)<1e-6));
    assert(faces.some(([m,v])=>m==='plain'&&v.every(p=>Math.abs(Math.abs(p[end?2:0])-facade+.102)<1e-6)));
    assert.equal(faces.filter(([m,v])=>m==='shake'&&v.some(p=>Math.abs(p[1]-3.54)<1e-6)).length,2);
    assert.equal(resolveHouse(plan,{year:2026,changes:[change]}).parts.gableApron,undefined);
  }
  for(const pitch of [.1,NaN,4])assert.throws(()=>resolveHouse(study,{changes:[{from:1955,source:'fixture',values:{pitch}}]}));
});

test('a hipped timber variant keeps side access and has four closed slopes',()=>{
  const plan={template:'fricka',width:6,depth:14};
  const variant=values=>resolveHouse(plan,{year:1955,changes:[{from:1955,to:1955,source:'BK-006 analogue',values}]});
  const h=variant({form:'hip',pitch:.91}),faces=[],doors=[],control=[];
  const {rise}=buildHouse({quad:(m,c,...v)=>faces.push([m,v.slice(0,4)])},h,{height:3.6,onEntrance:o=>doors.push(o)});
  buildHouse(construction(),resolveHouse(plan,{year:1955}),{height:3.6,onEntrance:o=>control.push(o)});
  assert.equal(rise,3*.91);
  assert.deepEqual(doors,control);
  assert(doors.length);
  assert.equal(faces.filter(([m,v])=>m==='shake'&&v.some(p=>p[1]===3.6+rise)).length,4);
  assert(!faces.some(([m,v])=>m==='upright'&&v.every(p=>p[1]>=3.6)));
  assert.throws(()=>variant({form:'hip',gableApron:true}),/no gable apron/);
});

test('regional timber end rooms keep the approach fixed and carry courses across window cuts',()=>{
  for(const [template,width,depth,role] of [['fricka',6,14,'front'],['richvald',15,7,'left']]){
    const plan={template,width,depth};
    const control=[];
    buildHouse(construction(),resolveHouse(plan),{onEntrance:o=>control.push(o)});
    for(const endWindows of ['single','pair']){
      const values={endWindows,courses:true,gableApron:true};
      const h=resolveHouse(plan,{changes:[{from:1955,to:1955,source:'regional comparison',values}]});
      const doors=[],panes=[],courses=[];
      buildHouse(construction(),h,{onEntrance:o=>doors.push(o)});
      assert.deepEqual(doors,control);
      houseElevation({quad(m,c,a,b,d,e,shade,uv,metric){
        if(m==='glazing')panes.push([a[0],b[0]]);
        if(m==='upright'&&metric&&a[2]===0)courses.push({a,b,d,metric});
      }},h,{point:(...p)=>p,length:template==='fricka'?width:depth,eave:3.6,role,wallBottom:-.4});
      assert.equal(panes.length,endWindows==='single'?1:2);
      if(panes.length===2)assert(panes[1][0]-panes[0][1]>.47&&panes[1][0]-panes[0][1]<.93);
      assert(courses.length>50);
      for(const {a,b,d,metric} of courses){
        assert.equal(metric[0][0],metric[1][0]);
        assert(Math.abs(metric[1][1]-metric[0][1]+b[0]-a[0])<1e-6);
        assert(Math.abs(metric[2][0]-metric[1][0]+(d[1]-a[1])*.12/.21)<1e-6);
      }
    }
    for(const values of [{endWindows:'many'},{wall:'limewash',courses:true}]){
      assert.throws(()=>resolveHouse(plan,{changes:[{from:1955,source:'fixture',values}]}));
    }
  }
});

test('a coated end room can take a single light or a close pair without changing finish',()=>{
  const plan=width=>resolveHouse({template:'fricka',width,depth:16},{id:'farm',changes:[
    {from:1955,to:1955,source:'district analogues',values:{wall:'limewash',endWindows:'auto'}}]});
  assert.equal(plan(4).parts.endWindows,'single');
  assert.equal(plan(9).parts.endWindows,'pair');
  assert.deepEqual(plan(7),plan(7));
  assert.equal(plan(9).parts.wall,plan(4).parts.wall);
});

test('a pantry wraps one end of the porch house without moving its entrance',()=>{
  for(const width of [10,13,26]){
    const plan={template:'podhradie',width,depth:7};
    const control=[];
    buildHouse(construction(),resolveHouse(plan),{onEntrance:o=>control.push(o)});
    for(const pantryEnd of ['left','right']){
      const changes=[{from:1955,to:1955,source:'fixture',values:{pantryEnd,canopy:'gable'}}];
      const h=resolveHouse(plan,{id:'porch-'+width,changes}),doors=[];
      buildHouse(construction(),h,{onEntrance:o=>doors.push(o)});
      assert.deepEqual(doors,control);
      assert.equal(resolveHouse(plan,{year:2026,changes}).parts.pantryEnd,undefined);
      let sides=0;
      for(const role of ['front','rear','left','right']){
        const end=role==='left'||role==='right',lights=[];
        houseElevation({quad(m,c,a,b,d){
          if(m==='glazing')lights.push({x:(a[0]+b[0])/2,y:a[1],height:d[1]-a[1]});
        }},h,{point:(...v)=>v,length:end?7:width,eave:3.89,role,wallBottom:-.4});
        const high=lights.filter(l=>l.y>1.7&&l.height<.75);
        if(end)assert.equal(lights.length,role===pantryEnd?1:2);
        if(end)assert.equal(high.length,role===pantryEnd?1:0,role);
        else{
          sides+=high.length;
          if(high.length)assert.equal(high[0].x<0,(role==='front')===(pantryEnd==='left'));
        }
      }
      assert.equal(sides,1);
    }
    assert.throws(()=>resolveHouse(plan,{changes:[{from:1955,source:'fixture',values:{pantryEnd:'centre'}}]}));
  }
});

test('historic clay gables have continuous slopes under a raised ridge',()=>{
  const plan={template:'podhradie',width:13,depth:7};
  const h=resolveHouse(plan),slopes=[new Map(),new Map()];
  const eave=3.8,peak=eave+plan.depth*1.04/2;
  const extent=plan.width/2+.37,run=plan.depth/2+.37;
  let ridge=false;
  buildHouse({quad(m,c,a,b,d,e,shade){
    if(m==='clay'&&a[1]>=eave){ // Exclude the lower porch canopy.
      const vertices=slopes[Number(a[2]>0)];
      for(const [i,[x,y,z]] of [a,b,d,e].entries()){
        assert(Math.abs(x)<=extent+1e-6);
        assert(Math.abs(y-(peak-Math.abs(z)/run*(peak-eave)))<1e-6);
        const key=[x,z].join('/');
        if(vertices.has(key))assert.equal(vertices.get(key),shade[i]);
        vertices.set(key,shade[i]);
      }
    }
    if(m==='enamel'&&[a,b,d,e].every(v=>v[1]>peak-.1&&Math.abs(v[2])<.1))ridge=true;
  }},h,{height:eave});
  for(const side of slopes)assert(new Set(side.values()).size>1);
  assert(ridge);
});

test('hewn walls keep level alternating ends on a slope without changing door or wagon steps',()=>{
  for(const [template,width,depth] of [['fricka',6,14],['richvald',15,7]]){
    const plan={template,width,depth},ends=new Map(),doors=[],control=[];
    const grade=(x,y,z)=>.04*x-.025*z;
    const values={courses:true,gableApron:true};
    const house=resolveHouse(plan,{changes:[{from:1955,source:'fixture',values}]});
    buildHouse(construction(),resolveHouse(plan),{grade,onEntrance:o=>control.push(o)});
    let ridge=false;
    buildHouse({quad(m,c,a,b,d){
      if(a[1]>5&&Math.hypot(d[0]-a[0],d[2]-a[2])>Math.max(width,depth)){
        assert.equal(m,'joinery');
        ridge=true;
      }
      if(m!=='joinery'||d[1]<=a[1]||Math.abs(Math.hypot(b[0]-a[0],b[2]-a[2])-.184)>1e-6)return;
      const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
      const dx=Math.abs(x)-width/2,dz=Math.abs(z)-depth/2;
      if(Math.max(dx,dz)<.1)return;
      assert(Math.max(dx,dz)<=.18);
      const key=Math.sign(x)+'/'+Math.sign(z);
      if(!ends.has(key))ends.set(key,[]);
      ends.get(key).push([a[1],dx>0]);
    }},house,{grade,onEntrance:o=>doors.push(o)});
    assert.deepEqual(doors,control);
    assert(ridge);
    assert.equal(ends.size,4);
    const base=grade(width/2,0,-depth/2)+house.parts.base;
    for(const rows of ends.values()){
      assert(rows.length>10);
      rows.sort(([a],[b])=>a-b).forEach(([y,across],i)=>{
        assert(Math.abs(y-base-i*.21-.018)<1e-6);
        assert.equal(across,i%2===1);
      });
    }
  }
});

test('long historic ranges add pairs of bays without moving the centre entrance',()=>{
  for(const template of ['podhradie','dlha']){
    const model=familyById.get(template);
    for(const width of [model.width,model.width*1.5,24,30]){
      const h=resolveHouse({template,width,depth:model.depth});
      assert.equal(h.parts.bays%2,1);
      assert.equal(h.parts.bays,width<=model.width*1.5?5:width===24?7:9);
      assert.equal(h.origin.bays,width<=model.width*1.5?'template/'+template:'inferred/frontage');
      const doors=[],baseline=[];
      buildHouse(construction(),h,{onEntrance:o=>doors.push(o)});
      buildHouse(construction(),{...h,parts:{...h.parts,bays:5}},{onEntrance:o=>baseline.push(o)});
      assert.equal(doors.length,1);
      assert.deepEqual(doors,baseline);
    }
  }
  for(const template of ['richvald','cart-barn','stebnik','fricka']){
    const h=resolveHouse({template,width:30,depth:8});
    assert.equal(h.parts.bays,familyById.get(template).parts.bays);
  }
});

test('long rooms group lights around the same midpoint, clear of pantry and entrance',()=>{
  const counts=new Set();
  for(const template of ['podhradie','dlha'])for(const width of [22,26,30]){
    for(const pantryEnd of template==='podhradie'?['left','right']:[null]){
      const plan={template,width,depth:8};
      const changes=pantryEnd?[{from:1955,source:'fixture',values:{pantryEnd}}]:[];
      const h=resolveHouse(plan,{id:template+width,changes});
      const {bays,windowPairs}=h.parts;
      counts.add(windowPairs.length);
      assert.equal(h.origin.windowPairs,'inferred/room-grouping');
      const grid=i=>(i+.5-bays/2)*width/bays;
      const openings=(house,role)=>{
        const windows=[],doors=[];
        houseElevation({quad(m,c,a,b,d){
          if(m==='glazing'&&d[1]-a[1]>1)windows.push({x:(a[0]+b[0])/2,w:b[0]-a[0]});
        }},house,{point:(...v)=>v,length:width,eave:3.89,role,wallBottom:-.4,onEntrance:o=>doors.push(o)});
        return {windows,doors};
      };
      const regular={...h,parts:{...h.parts,windowPairs:undefined}};
      const front=openings(h,'front'),before=openings(regular,'front');
      assert.deepEqual(front.doors,before.doors);
      assert.deepEqual(openings(h,'rear'),openings(regular,'rear'));
      assert.equal(front.windows.length,before.windows.length);
      for(const start of windowPairs){
        assert(start>=0&&start+1<bays);
        assert(start+1<Math.floor(bays/2)||start>Math.floor(bays/2));
        if(pantryEnd)assert(pantryEnd==='left'?start>0:start+1<bays-1);
        const mid=(grid(start)+grid(start+1))/2;
        const pair=front.windows.filter(o=>Math.abs(o.x-mid)<1.1);
        assert.equal(pair.length,2);
        const [a,b]=pair;
        assert(Math.abs(a.x+b.x-2*mid)<1e-6);
        assert(b.x-a.x-(a.w+b.w)/2>.45);
      }
    }
  }
  assert.deepEqual(counts,new Set([1,2]));
});

test('the wall palette changes sash finish without changing openings or dated frames',()=>{
  const palette={source:'regional comparison',joinery:[{finish:'painted',color:0xd1c7a3}],limewash:[{finish:'oak'}]};
  const positions=(house,role,wallBottom)=>{
    const quads=[];
    houseElevation({quad(m,c,...points){quads.push({m,c,points:points.slice(0,4)})}},
      house,{point:(...v)=>v,length:13,eave:3.75,role,wallBottom});
    return quads;
  };
  for(const template of ['fricka','podhradie']){
    const plan={template,width:13,depth:7};
    const before=resolveHouse(plan,{id:'row'});
    const after=resolveHouse(plan,{id:'row'});
    applySashPalette(after,palette);
    assert.equal(after.parts.frame,'six-light');
    assert.equal(after.origin.sash,palette.source);
    const {key,color}=after.parts.sash;
    assert.equal(key,template==='fricka'?'casement':'joinery');
    for(const wallBottom of [undefined,-.4])for(const role of ['front','rear']){
      const a=positions(before,role,wallBottom),b=positions(after,role,wallBottom);
      assert.deepEqual(a.map(q=>q.points),b.map(q=>q.points));
      const changed=b.filter((q,i)=>q.c!==a[i].c||q.m!==a[i].m);
      assert(changed.length>0&&changed.every(q=>q.m===key&&q.c===color));
    }
    const dated=resolveHouse(plan,{changes:[{from:1950,source:'survey',values:{frame:'six-light'}}]});
    applySashPalette(dated,palette);
    assert.equal(dated.parts.sash,undefined);
  }
  for(const template of ['cart-barn','byre','stebnik']){
    const house=resolveHouse({template,width:13,depth:8});
    applySashPalette(house,palette);
    assert.equal(house.parts.sash,undefined);
  }
  assert.throws(()=>applySashPalette(resolveHouse(study),{...palette,joinery:[{finish:'white'}]}),/timber/);
});

test('room pairs follow the living end around a house without moving the wagon or entry',()=>{
  function measure(h,role,length){
    const lights=[],doors=[];
    houseElevation({quad(m,c,a,b,d){
      if(m==='glazing'&&d[1]-a[1]>1)lights.push((a[0]+b[0])/2);
    }},h,{point:(...p)=>p,length,eave:3.9,role,wallBottom:-.4,onEntrance:o=>doors.push(o)});
    return {lights,doors};
  }
  for(const [template,width,depth] of [['richvald',20,7],['dlha',21,8],['podhradie',16,7],['fricka',6,18]]){
    const h=resolveHouse({template,width,depth},{id:'two-rooms'});
    const regular={...h,parts:{...h.parts,windowPairs:undefined,livingEnd:undefined}};
    const side=template==='fricka';
    if(template==='richvald')assert.equal(h.parts.livingEnd,'right');
    if(side)assert.equal(h.parts.livingEnd,'front');
    for(const role of side?['left']:['front','rear']){
      const length=side?depth:width;
      const {lights,doors}=measure(h,role,length),before=measure(regular,role,length);
      assert.deepEqual(doors,before.doors);
      assert.equal(lights.length,before.lights.length);
      const right=side||(role==='front')===(h.parts.livingEnd==='right');
      const i=right?lights.length-2:0;
      assert(lights[i+1]-lights[i]>1.2&&lights[i+1]-lights[i]<1.85);
      assert(Math.abs(lights[i]+lights[i+1]-before.lights[i]-before.lights[i+1])<1e-6);
    }
  }
  const lit=resolveHouse({template:'richvald',width:20,depth:7},{
    changes:[{from:1955,source:'fixture',values:{endWindows:'pair'}}]
  });
  assert.equal(lit.parts.livingEnd,undefined);
  assert.deepEqual(lit.parts.windowPairs,[3]);
  for(const [template,width,depth] of [['cart-barn',16,6],['richvald',10,6],['stebnik',16,8]])
    assert.equal(resolveHouse({template,width,depth}).parts.livingEnd,undefined);
});
