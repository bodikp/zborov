// Exercise the built viewer, actual skinned vertices, file export and CPU rasterizer.
// The controls are driven via a small event fixture. This does not test CSS or WebGL.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import * as T from 'three';
import {createCanvas,loadImage,Image} from '@napi-rs/canvas';
import {validateBytes} from 'gltf-validator';
import {sections} from '../dist/study-menu.js';
import {cast,readCast} from '../dist/assets/life/cast.js';
import {loadCast} from '../dist/cast-view.js';
import {softwareRenderer} from '../dist/software.js';
import {studioLights} from '../dist/renderer/runtime.js';

const capture = process.argv.includes('--capture');
const looks = process.argv.includes('--looks');
const output = 'exports/cast-review';
if (capture || looks) mkdirSync(output,{recursive:true});
class Control {
  children=[];
  append(o){this.children.push(o)}
  add(o){this.append(o)}
  set innerHTML(value){
    this.children=Array.from(value.matchAll(/<(?:input|button|select)\b/g),()=>new Control());
    if (this.children.length===3) this.children[2].value='1';
  }
}
Object.assign(globalThis,{
  self:globalThis, ProgressEvent:class{}, ImageBitmap:Image, HTMLCanvasElement:createCanvas(1,1).constructor,
  document:{createElement:name=>name==='canvas'?Object.assign(createCanvas(1,1),{data:undefined}):new Control()},
  createImageBitmap:async blob=>loadImage(Buffer.from(await blob.arrayBuffer())),
  Option:class{constructor(label,value){Object.assign(this,{label,value})}},
  matchMedia:()=>({matches:false}),
  FileReader:class{
    async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
  },
});
const files = new Map();
T.DefaultLoadingManager.setURLModifier(path=>{
  if (path.startsWith('blob:')) return path;
  assert(path.startsWith('./assets/life/cast/'),path);
  if (!files.has(path)) files.set(path,URL.createObjectURL(new Blob([readFileSync('dist/'+path)])));
  return files.get(path);
});
async function validate(bytes){
  const {issues}=await validateBytes(bytes,{maxIssues:25});
  assert.equal(issues.numErrors,0,JSON.stringify(issues.messages.filter(m=>m.severity===0).slice(0,3)));
}
const canvas=createCanvas(320,320);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.01,100);
const lights=studioLights(T);
const nav={set(){},orbit:{target:new T.Vector3(),update:()=>camera.updateMatrixWorld()}};
const renderer=softwareRenderer(canvas,lights.sun,{light:1,wind:0});
renderer.setSize(320,320);
function save(name){
  const ctx=canvas.getContext('2d');
  ctx.save();
  ctx.globalCompositeOperation='destination-over';
  ctx.fillStyle='#ebece6';
  ctx.fillRect(0,0,320,320);
  ctx.restore();
  writeFileSync(output+'/'+name+'.png',canvas.toBuffer('image/png'));
}
for (const {entries,views,id:category} of cast) for (const entry of entries) {
  const {id}=entry;
  if (looks && !entry.person) continue;
  const dir='assets/'+(category==='people'?'person':'animal')+'/'+id+'/';
  const menu=sections({page:'library',category,id,entry,views,view:'body',sources:[],summary:()=>entry.en});
  assert(menu.evidence.some(v=>v.go?.endsWith?.(dir+'review.md')));
  assert(menu.evidence.some(v=>v.go==='assets/life/cast/credits.txt'));
  assert.equal(menu.model.length,views.length);
  const source='dist/assets/life/cast/'+id;
  await validate(readFileSync(source+'.glb'));
  assert.equal((await loadImage(source+'.png')).width,192);
  const options=readCast(entry),panel=new Control();
  const asset=await loadCast({entry,options,scene,camera,nav,renderer,notify(){},changed(){}});
  asset.mount(panel);
  asset.bounds.getCenter(lights.sun.target.position);
  asset.light(lights);
  const selects=Object.fromEntries(panel.children.filter(o=>o.children.length===1)
    .map(({children:[s]})=>[s.id.slice(5),s]));
  const [toggle,slider,speed]=panel.children.find(o=>o.className==='transport').children;
  const change=(key,value)=>{selects[key].value=value;selects[key].onchange()};
  function frame(view){asset.setup(view);asset.frame();asset.draw(0)}
  frame('body');
  toggle.onclick();
  assert(!asset.playing);
  for (const [key,choices] of Object.entries(entry.parameters)) {
    for (const value of Object.keys(choices)) {
      change(key,value);
      assert.equal(options[key],value);
      let shown=[];
      asset.root.traverseVisible(o=>{if(o.isMesh)shown.push(o.name)});
      if (entry.person) {
        assert.deepEqual(shown.filter(n=>n.startsWith('Hair_')),['Hair_'+options.hair]);
        assert.deepEqual(shown.filter(n=>n.startsWith('Outfit_')),['Outfit_'+options.outfit]);
        assert(shown.includes('Face')&&shown.includes('Eyes')&&shown.includes('Shoes'));
      }
      if (key==='action') {
        const [clip]=asset.clips;
        assert.equal(clip.name,choices[value]);
        const pose=()=>{
          const coordinates=[];
          asset.root.traverseVisible(o=>{
            if(!o.isSkinnedMesh)return;
            for(let i=0;i<o.geometry.attributes.position.count;i+=83)
              coordinates.push(...o.getVertexPosition(i,new T.Vector3()).toArray());
          });
          return coordinates;
        };
        slider.valueAsNumber=0;slider.oninput();
        const a=pose();
        slider.valueAsNumber=347;slider.oninput();
        const b=pose();
        assert(a.length>100&&b.every(Number.isFinite)&&a.some((x,i)=>Math.abs(x-b[i])>.001),id+' '+value);
        slider.valueAsNumber=1000;slider.oninput();
        assert(pose().every((x,i)=>Math.abs(x-a[i])<.001),id+' loop '+value);
      }
    }
    change(key,readCast(entry)[key]);
  }
  for (const [view] of views) {
    frame(view);
    assert(renderer.info.render.triangles>100);
    if (capture)save(id+'-'+view);
  }
  if (looks && entry.person) {
    for (let i=0;i<4;i++) {
      for (const [key,choices] of Object.entries(entry.parameters)) {
        const keys=Object.keys(choices);
        change(key,keys[i%keys.length]);
      }
      slider.valueAsNumber=160;
      slider.oninput();
      for (const view of ['body','face']) {
        frame(view);
        save(id+'-look'+i+'-'+view);
      }
    }
    change('action',readCast(entry).action);
  }
  if(entry.person){
    const [shuffle,reset]=panel.children.find(o=>o.className==='castChoices').children;
    shuffle.onclick();
    assert.notEqual(options.face,readCast(entry).face);
    reset.onclick();
    assert.deepEqual(options,readCast(entry));
  }
  frame('body');
  speed.value='.5';
  toggle.onclick();
  asset.draw(.1);
  assert(asset.playing && slider.value>0);
  speed.value='1';
  if(entry.person && !capture) change('shade','flax');
  const glb=await asset.exportGLB();
  if(entry.person) change('shade','natural');
  await validate(new Uint8Array(glb));
  if (capture)writeFileSync(output+'/'+id+'.glb',new Uint8Array(glb));
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(glb,20,new DataView(glb).getUint32(12,true))));
  assert.equal(doc.animations.length,1);
  if(entry.person) {
    assert.equal(doc.nodes.filter(o=>o.name?.startsWith('Outfit_')).length,1);
    assert.equal(doc.nodes.filter(o=>o.name?.startsWith('Hair_')).length,1);
  } else assert(JSON.stringify(doc).includes('MIT License'));
  console.log(id,'·',Object.values(entry.parameters.action).join(', '),'· export',glb.byteLength);
  if (capture) {
    let n=0;
    for (const action of Object.keys(entry.parameters.action)) {
      change('action',action);
      const length=asset.clips[0].duration;
      for (let i=0;i<Math.ceil(length*15);i++){
        asset.draw(i?1/15:0);
        save(id+'-'+String(n++).padStart(4,'0'));
      }
    }
  }
  asset.dispose();
  assert.equal(scene.children.length,0);
  for(const url of files.values())URL.revokeObjectURL(url);
  files.clear();
}
