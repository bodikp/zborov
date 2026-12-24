import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {readFileSync} from 'node:fs';
import {plan} from '../apps/world/map.js';
import {build} from 'esbuild';
import {resolve,dirname} from 'node:path';

test('Lab links to the plan and the import map covers the entire viewer bundle',async()=>{
 const page=readFileSync('apps/asset-lab/index.html','utf8');
 const view=readFileSync('apps/world/index.html','utf8');
 assert(page.includes('href="./world/index.html"'));
 assert(view.includes('href="../index.html"'));
 const imports=JSON.parse(view.match(/<script type="importmap">(.+?)<\/script>/)[1]).imports;
 const result=await build({entryPoints:['apps/world/viewer.js'],bundle:true,format:'esm',external:['three'],write:false,metafile:true});
 for(const mod of Object.values(result.metafile.outputs)[0].imports)
   assert(imports[mod.path] && resolve(dirname('dist/world/index.html'),imports[mod.path]).startsWith(resolve('dist/vendor')+'/'));
});
test('plan, detail and evidence modes paint the measured village geometry',()=>{
 const a=JSON.parse(readFileSync('packages/world/geo/release/audit.json'));
 const canvas=createCanvas(720,540),status={};
 globalThis.innerWidth=720;globalThis.innerHeight=540;globalThis.devicePixelRatio=1;
 const map=plan(canvas,a,status);
 map.focus(0,212,2140,false);
 assert(status.textContent.includes('1,718 buildings'));
 const raw=()=>canvas.getContext('2d').getImageData(0,0,720,540).data;
 const first=raw().filter((v,i)=>i%4===3&&v>20).length;
 assert(first>900);
 map.focus(149,154,94,true);
 const counts=[0,0,0];
 for(const rec of [...Object.values(a.buildings),...a.roads,...a.bridges])counts[rec.v[0]]++;
 for(const count of counts)assert(status.textContent.includes(String(count)));
 assert(raw().filter((v,i)=>i%4===3&&v>20).length>first);
});
