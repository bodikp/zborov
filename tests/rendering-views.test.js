import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync,readdirSync} from 'node:fs';
import {applyDaylight,illuminate,receiverLayout} from '../packages/renderer/daylight.js';
import {panelDraw,panelSource} from '../packages/renderer/streetPanels.js';
import {profiles,displaySize,selectedProfile} from '../packages/renderer/display.js';
import {outdoorLighting} from '../packages/renderer/lighting.js';
import {nearShadowRange} from '../packages/world/radiance.js';
import {closeShadowFilter} from '../packages/renderer/radiance.js';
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
  new Uint32Array(bytes,0,5).set([0x5a424f33,8,count,1,receiverLayout([mesh])]);
  const table=new Uint32Array(bytes,20,5*count);
  for(let i=0;i<count;i++)table.set([0,8192,8192,57344,49152],5*i);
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
      if(root.startsWith('apps/')){
        assert.doesNotMatch(code,/new (?:\w+\.)?(?:HemisphereLight|DirectionalLight)\(/,file);
        if(root==='apps/visitor')assert.doesNotMatch(code,/from ['"].*?asset-lab\//,file);
      }
      if(root==='packages/renderer')assert.doesNotMatch(code,/from ['"].*?(?:apps\/|\.\.\/world\/)/,file);
    }
  }
  assert.match(read('packages/world/engine.js'),/worldView\(/);
  assert.match(read('packages/renderer/street-view.js'),/worldView\(/);
  assert.match(read('apps/visitor/street-visit.js'),/renderer\/street-view/);
  assert.match(read('apps/asset-lab/urban-view.js'),/renderer\/street-view/);
});

test('a close Cycles ground sample preserves the distant terrain and default span',async()=>{
  const {exportScene}=await import('../packages/renderer/cycles-scene.js');
  const camera=new T.PerspectiveCamera(),scene=new T.Scene();
  const land=new T.Mesh(new T.PlaneGeometry(600,600),new T.MeshStandardMaterial());
  const compile=land.material.onBeforeCompile;
  const spans=[];
  const renderer={
    getRenderTarget:()=>null,setRenderTarget(){},readRenderTargetPixels(){},
    render:(_,view)=>spans.push(view.right-view.left)
  };
  const capture=groundSpan=>exportScene({camera,scene,land,renderer,groundSpan});
  await capture();
  await capture(48);
  assert.deepEqual(spans,[320,600,48,600]);
  assert.equal(land.material.onBeforeCompile,compile);
  for(const bad of [0,-48,NaN,Infinity])await assert.rejects(capture(bad),/ground span/);
});

test('the browser to Cycles camera retains pose, horizon, zoom and both lens shifts',async()=>{
  const {transferView}=await import('../packages/renderer/cycles-scene.js');
  const {applyView}=await import('../packages/renderer/shot.js');
  const original=applyView(new T.PerspectiveCamera(),{
    eye:[3.1,2.3,-4.8],target:[1,3,0],fov:51,roll:-6.1,shiftX:.131,shift:-.064,
  },1024,640);
  const parent=new T.Group();
  parent.add(original);
  parent.rotation.set(.023,.177,-.012);
  parent.position.set(780,-147,-1022);
  original.zoom=1.4;
  original.updateProjectionMatrix();
  const copy=applyView(new T.PerspectiveCamera(),transferView(original),1024,640);
  for(const [x,y,z] of [[-.7,.2,.1],[.4,-.8,-.2],[.3,.6,.99]]){
    const pt=new T.Vector3(x,y,z);
    const roundtrip=pt.clone().unproject(original).project(copy);
    assert(roundtrip.distanceTo(pt)<1e-8);
  }
});

test('vegetation benchmark compares identical eye-level shots within each scene',async()=>{
  const {plantingCases}=await import('../apps/asset-lab/measurements.js');
  const {plantingStudies}=await import('../assets/scenes/viewpoints.js');
  const tasks=plantingCases(plantingStudies,1,profiles);
  assert.equal(tasks.length,18);
  assert.equal(tasks.filter(t=>!t.reuse).length,6);
  for(const [i,t] of tasks.entries()){
    assert.equal(t.shot,'walk');
    assert.equal(t.id,plantingStudies[Math.floor(i/3)]);
    assert.equal(t.reuse,i%3!==0);
    assert.equal(t.profile,profiles[i%3]);
  }
  assert.deepEqual(equivalentProfiles([{scene:'forest'},{scene:'river'}]),[]);
});

test('the close cascade tracks PCF footprint across shadow resolutions',()=>{
  const s=new T.DirectionalLight().shadow;
  Object.assign(s.camera,{left:-11.68,right:11.68});
  for(const resolution of [768,1024,2048]){
    s.mapSize.setScalar(resolution);
    closeShadowFilter(s);
    const pitch=23.36/resolution;
    assert(s.normalBias>pitch*s.radius);
    assert(s.normalBias<2*pitch);
    assert(s.bias<0);
  }
});

test('the active street supplies the close shadow range independently of the castle',()=>{
  const village=new T.Vector3(775,-146,-1680);
  assert.equal(nearShadowRange(village,53),53);
  assert.equal(nearShadowRange(village,0),0);
  assert.equal(nearShadowRange(village),0);
  assert.equal(nearShadowRange(new T.Vector3(2,8,5)),25);
  assert.equal(nearShadowRange(new T.Vector3(104,8,5)),4);
  assert.equal(nearShadowRange(new T.Vector3(0,40,0)),0);
});
