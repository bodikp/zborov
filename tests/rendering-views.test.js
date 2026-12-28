import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync,readdirSync} from 'node:fs';
import {applyDaylight,illuminate,projectDaylight,receiverLayout} from '../packages/renderer/daylight.js';
import {panelDraw,panelSource} from '../packages/renderer/streetPanels.js';
import {profiles,displaySize,selectedProfile} from '../packages/renderer/display.js';
import {outdoorLighting} from '../packages/renderer/lighting.js';
import {profileCases,equivalentProfiles} from '../apps/asset-lab/measurements.js';

const face=[0,0,0, 4,0,0, 4,2,0, 0,2,0];
function surface(points=face){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(points.map(()=>1),3));
  g.setIndex([0,1,2,0,2,3]);
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial());
  mesh.name='wall';
  return mesh;
}
function bake(mesh,count=1){
  const bytes=new ArrayBuffer(20+68*count+8*8*4);
  new Uint32Array(bytes,0,5).set([0x5a424f32,8,count,1,receiverLayout([mesh])]);
  const table=new Uint32Array(bytes,20,5*count);
  for(let i=0;i<count;i++)table.set([0,1,1,6,5],5*i);
  new Float32Array(bytes,20+20*count,12).set(face);
  return bytes;
}

test('daylight rejects stale or malformed pages before touching materials or buffers',()=>{
  const mesh=surface(),original=mesh.material.onBeforeCompile;
  assert.equal(illuminate([mesh],null).status,'absent');
  assert.throws(()=>applyDaylight([mesh],new ArrayBuffer(8)),/header/);
  assert.throws(()=>applyDaylight([mesh],bake(mesh,2)),/chart/);
  const bytes=bake(mesh);
  mesh.geometry.index.setX(0,2);
  assert.throws(()=>applyDaylight([mesh],bytes),/topology/);
  mesh.geometry.index.setX(0,0);
  mesh.geometry.attributes.position.setX(0,.003);
  assert.throws(()=>applyDaylight([mesh],bytes),/surface/);
  assert.equal(mesh.geometry.hasAttribute('chart'),false);
  assert.equal(mesh.material.onBeforeCompile,original);
  mesh.geometry.attributes.position.setX(0,.0002);
  const child=surface();mesh.add(child);
  const mode={value:1};
  assert.equal(applyDaylight([mesh],bytes,mode),1);
  assert.equal(child.geometry.attributes.chart,mesh.geometry.attributes.chart);
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',
    fragmentShader:'#include <lights_fragment_end>\n#include <opaque_fragment>'};
  mesh.material.onBeforeCompile(shader);
  mode.value=2;
  assert.equal(shader.uniforms.chartMode.value,2);
  assert.equal(shader.uniforms.lightingPage.value.image.width,8);
});

test('a recut surface inherits only its parent chart, excluding offset trim',()=>{
  const parent=surface();
  applyDaylight([parent],bake(parent));
  const g=surface([...face.map(x=>x/2),...face.map((x,i)=>i%3===2?.04:x)]).geometry;
  const uv=new Uint16Array(16);
  assert.equal(projectDaylight(g,0,8,parent.geometry,0,uv),1);
  assert(uv[0]>0&&uv[2]>uv[0]);
  assert(uv[2]<parent.geometry.attributes.chart.array[2]);
  assert(uv.slice(8).every(x=>x===0));
});

test('a streamed panel keeps the same chart at full and coarse detail, including a late bake',()=>{
  const mesh=surface(),plain={wall:new T.MeshStandardMaterial()},pbr={wall:mesh.material.clone()};
  const source=panelSource([{geometry:mesh.geometry,key:'wall',quads:[0]}]);
  const stream=panelDraw(source,pbr,()=>{});
  const camera=new T.PerspectiveCamera(50,1,.1,100);
  camera.position.set(2,1,6);camera.updateMatrixWorld();
  stream.update(camera,{focal:600,pixels:1,full:true});
  const page={mode:{value:1}};
  applyDaylight([mesh],bake(mesh),page.mode,atlas=>{page.atlas=atlas});
  assert.equal(stream.light(page,plain),1);
  for(const full of [true,false]){
    stream.update(camera,{focal:600,pixels:full?1:1000,full});
    const g=stream.root.children[0].geometry;
    const uv=g.attributes.chart.array;
    assert(g.drawRange.count>0);
    for(let i=0;i<g.drawRange.count;i++){
      const j=g.index.getX(i);
      assert.equal(uv[2*j],mesh.geometry.attributes.chart.array[(j%4)*2]);
    }
  }
});

test('profiles change pixel budgets without changing the study or action',()=>{
  assert.equal(selectedProfile('?profile=crisp'),'crisp');
  assert.equal(selectedProfile('?profile=unknown'),'balanced');
  const states=profileCases('garden',1,profiles);
  assert.equal(new Set(states.map(({profile,label,reuse,...s})=>JSON.stringify(s))).size,1);
  let ratio=1,buffer={};
  const renderer={getPixelRatio:()=>ratio,setPixelRatio:r=>ratio=r,domElement:buffer,
    setSize:(w,h)=>{buffer.width=Math.floor(w*ratio);buffer.height=Math.floor(h*ratio)}};
  const rows=dpr=>states.map(({profile,label})=>({label,...displaySize(renderer,720,500,profile,false,dpr)}));
  assert.equal(equivalentProfiles(rows(1)).length,2);
  assert.equal(equivalentProfiles(rows(2)).length,0);
});

test('refocusing the shared shadow camera preserves the light direction',()=>{
  const scene=new T.Scene(),renderer={shadowMap:{},capabilities:{maxTextureSize:2048}};
  const {sun,focus}=outdoorLighting(renderer,scene,false,{},{
    centre:[1,1,1],direction:[100,150,50],resolution:4096,
  });
  const before=sun.position.clone().sub(sun.target.position);
  focus([10,21,32],28);
  assert.deepEqual(sun.position.clone().sub(sun.target.position),before);
  assert.equal(sun.shadow.mapSize.x,2048);
  assert.equal(sun.shadow.camera.right,28);
});

test('visitor and Lab share their Three renderer and world view without application dependencies',()=>{
  const read=p=>readFileSync(p,'utf8');
  for(const root of ['apps/visitor','apps/asset-lab','packages/world','packages/renderer']){
    for(const file of readdirSync(root,{recursive:true})){
      if(!file.endsWith('.js'))continue;
      const code=read(root+'/'+file);
      assert.doesNotMatch(code,/new (?:\w+\.)?Web(?:GL|GPU)Renderer\(/,file);
      if(root==='packages/renderer')assert.doesNotMatch(code,/from ['"].*?(?:apps\/|\.\.\/world\/)/,file);
    }
  }
  assert.match(read('packages/world/engine.js'),/worldView\(/);
  assert.match(read('packages/renderer/street-view.js'),/worldView\(/);
  assert.match(read('apps/visitor/street-visit.js'),/renderer\/street-view/);
  assert.match(read('apps/asset-lab/urban-view.js'),/renderer\/street-view/);
});
