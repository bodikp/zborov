// Capture the same assembled meshes and fixed inspection views on both sides
// of a migration. No stored golden images. Run from the repository root.
import * as T from 'three';
import {createCanvas} from '@napi-rs/canvas';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {createHash} from 'node:crypto';
import {softwareRenderer} from '../apps/asset-lab/software.js';
import {applyView} from '../packages/renderer/shot.js';

const {positionals:[folder,place,match],values}=parseArgs({allowPositionals:true,options:{
  webgl:{type:'boolean'},full:{type:'boolean'},pose:{type:'string'},width:{type:'string'},height:{type:'string'},dist:{type:'string'}
}});
if(!folder||!place)throw Error('Usage: node tools/compare-assembly.mjs exports/before <place> [camera] [--webgl] [--full]');
if(!/^[a-z0-9-]+(@[0-9]+)?$/.test(place))throw Error('Expected a place slug or place@era');
if(!values.webgl&&(Object.keys(values).length||place.includes('@')))throw Error('Use --webgl for visitor options');
const out=resolve(folder,place);
mkdirSync(out,{recursive:true});
if(values.webgl){
  const {captureWorld}=await import('./capture-world.mjs');
  await captureWorld(out,place,match,values);
  process.exit(0);
}
globalThis.OffscreenCanvas=class{constructor(w,h){return createCanvas(w,h)}};
globalThis.document={createElement:()=>createCanvas(16,16)};
let width=640,height=400,reference;
if(match){
  const {worldCameras}=await import('./world-cameras.mjs');
  const {rows}=worldCameras().find(w=>w.key==='sk.'+place+'@2026')??{};
  const hits=rows?.filter(r=>r.key===match||r.camera===match);
  if(hits?.length!==1)throw Error('Supply one registered camera or its full placement key');
  reference=hits[0];
  width=Math.min(reference.view.width,1200);
  height=Math.round(reference.view.height*width/reference.view.width);
}
const sun=new T.DirectionalLight(0xffffff,2.25);
sun.position.set(60,80,40);
function capture(name,root,view,extra=[],detail){
  const camera=new T.PerspectiveCamera(46,1,.18,18000);
  applyView(camera,view,width,height);
  if(reference)detail?.update(camera,height*camera.projectionMatrix.elements[5]/2);
  const hash=createHash('sha256');
  const add=v=>hash.update(JSON.stringify(v)+'\n');
  const buffers=new Map();
  let meshes=0,triangles=0;
  function bytes(attribute){
    if(!attribute)return;
    const array=attribute.array;
    if(!buffers.has(array))buffers.set(array,createHash('sha256').update(array).digest('hex'));
    add([attribute.itemSize,attribute.normalized,buffers.get(array)]);
  }
  root.updateMatrixWorld(true);
  root.traverseVisible(m=>{
    if(!m.isMesh)return;
    const {geometry:g,material:p}=m;
    meshes++;
    triangles+=(g.index?.count??g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
    add([m.name,m.matrixWorld.elements,g.drawRange,p.color?.getHex(),p.roughness,p.metalness,p.opacity,m.count]);
    for(const key of Object.keys(g.attributes).sort()){add(key);bytes(g.attributes[key])}
    bytes(g.index);bytes(m.instanceMatrix);bytes(m.instanceColor);
  });
  add(extra);
  const summary={meshes,triangles,hash:hash.digest('hex')};
  const canvas=createCanvas(width,height);

  const renderer=softwareRenderer(canvas,sun,{light:1,weather:'sun',wind:0});
  renderer.setSize(width,height);
  renderer.render(root,camera);
  const image=canvas.toBuffer('image/png');
  writeFileSync(out+'/'+name+'.png',image);
  summary.image=createHash('sha256').update(image).digest('hex');
  writeFileSync(out+'/'+name+'.json',JSON.stringify(summary,null,2)+'\n');
  console.log(place,name,summary);
}
if(place==='zborov'){
  const {createScene}=await import('../apps/asset-lab/world/scene.js');
  const {elevation}=await import('../packages/world/terrain.mjs');
  const {lookup}=await import('../assets/scenes/landmarks.js');
  process.chdir('packages/world');
  const world=createScene(['ground','valley','relief'].map(key=>Uint8Array.from(elevation(key)).buffer));
  for(const key of reference?['square']:['castle-1680','village-1955','square','margaret']){
    const view=world.select(lookup(key),width/height);
    capture(reference?.camera??key,world.scene,reference?.shot??view);
  }
}else{
  let model,view;
  if(place==='presov'){
    const {compose}=await import('../assets/scenes/presov.js');
    const {drape}=await import('../packages/world/presov-terrain.js');
    model=drape(compose({materials:false,survey:true}));
    view={eye:[24,22,52],target:[15,9,-16],fov:64};
  }else if(place==='kosice'){
    const {compose}=await import('../assets/scenes/kosice.js');
    const {extendHlavna}=await import('../assets/scenes/kosice-hlavna.js');
    model=compose({materials:false,extend:extendHlavna});
    view={eye:[-93,36,-325],target:[-14,7,-170],fov:62};
  }else if(place==='dlha-luka'){
    const {compose}=await import('../assets/scenes/dlha-luka.js');
    model=compose({textured:false});
    view={eye:[40,56,76],target:[0,4,-26],fov:65};
  }else throw Error('Unknown place '+place);
  capture(reference?.camera??'2026',model.group,reference?.shot??view,model.trees,model.detail);
}
