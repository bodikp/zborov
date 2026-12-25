// Execute the live scene, page loader and fallback renderer against the Lab
// build. Use a 2D canvas in Node so this test requires no browser or GPU.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import * as T from 'three';
import {createStreet} from '../dist/g8-runtime.js';
import {walkView} from '../dist/assets/scenes/g8-path.js';

const canvas=createCanvas(640,400);
const surface={
  getContext:type=>type==='2d'?canvas.getContext(type):null,
  get width(){return canvas.width},set width(v){canvas.width=v},
  get height(){return canvas.height},set height(v){canvas.height=v}
};
globalThis.document={createElement:()=>createCanvas(1,1)};
globalThis.fetch=async name=>new Response(read('dist/'+name));
globalThis.innerWidth=1024;
T.TextureLoader.prototype.loadAsync=async file=>new T.Texture(await loadImage('dist/'+file));
const spec=JSON.parse(read('dist/g8/street.json'));
const street=await createStreet(surface,spec,()=>{},()=>{});
assert(street.cpu);
const output='exports/review/g8';
mkdirSync(output,{recursive:true});
let now=0;
function draw(view,full=false,debug=false,pixels=1){
  return street.draw(view,{full,debug,pixels,width:640},now+=250);
}
const near=spec.views[4];
const cold=draw(near);
assert(cold.mesh.missing&&cold.mesh.triangles*9===cold.mesh.total);
const pages=Array.from(spec.pages.keys());
while(street.cache.items.size<pages.length){
  assert.equal(street.cache.failed.size,0);
  street.cache.update(pages,now);
  await Promise.all(street.cache.pending.values());
}
street.cache.update(pages,now);
street.cache.limit=pages.length;
function render(name,v,full,debug,pixels){
  const stats=draw(v,full,debug,pixels);
  assert.equal(stats.failed,0);assert.equal(stats.mesh.missing,0);
  assert(stats.triangles>=stats.sent&&stats.sent>0);
  const bytes=canvas.toBuffer('image/png');
  assert(bytes.length>30000);
  write(output+'/'+name+'.png',bytes);
  console.log(name,stats.sent,stats.triangles,stats.calls);
  return {stats,bytes};
}
const study=render('cluster',near);
const reference=render('full',near,true);
const diagnostic=render('levels',near,false,true,2);
assert(study.stats.sent<reference.stats.sent);
assert.equal(reference.stats.sent,reference.stats.reference);
assert.equal(reference.stats.triangles-reference.stats.sent,study.stats.triangles-study.stats.sent);
assert(!study.bytes.equals(reference.bytes)&&!study.bytes.equals(diagnostic.bytes));
for(const v of spec.views)if(v!==near)render('sv'+v.id,v);
for(const i of [0,54,120])render('walk'+i,walkView(spec.track,i));
street.dispose();
