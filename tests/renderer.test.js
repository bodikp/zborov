import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {shot,applyView,displayProfile,softwareGPU,pipeline} from '../packages/renderer/shot.js';
import {bytes,meshStreams} from '../packages/renderer/mesh.mjs';
test('calibrated perspective cameras use vertical field of view and height shifts',()=>{
 const a={eye:[0,0,2],target:[0,0,0],fov:60,shift:.12,roll:0,width:600,height:400};
 assert.equal(shot(a).pipeline,pipeline);
 const cam=applyView(new T.PerspectiveCamera(),a,600,400);
 const pt=new T.Vector3(0,0,0).project(cam);
 assert(Math.abs(pt.x)<1e-8 && Math.abs(pt.y+.24)<1e-8);
 applyView(cam,[a.eye,a.target,60,90,0,1.5],600,400);
 assert(!cam.view.enabled);
 assert(Math.abs(new T.Vector3(0,0,0).project(cam).y)<1e-7);
 assert(new T.Vector3(1,0,0).project(cam).y<0);
 assert.throws(()=>shot({...a,eye:a.target}));
 assert.throws(()=>shot({...a,fov:0}));
});
test('plan span, north and axis remain stable',()=>{
 const s=shot([[0,10,0],[0,0,0],0,0,0,2,100,0]);
 const cam=applyView(new T.OrthographicCamera(),s,400,200);
 assert(Math.abs(new T.Vector3(50,0,-25).project(cam).y-1)<1e-8);
 assert.equal(cam.right,50);assert.equal(cam.top,25);
 assert.throws(()=>applyView(new T.PerspectiveCamera(),s,400,200));
 const r=displayProfile({isWebGLRenderer:true},T);
 assert.equal(r.outputColorSpace,T.SRGBColorSpace);assert.equal(r.toneMapping,T.ACESFilmicToneMapping);
 assert(softwareGPU({getExtension:()=>({}),getParameter:()=>'llvmpipe'}));
});
test('both mesh layouts preserve sliced arrays and exact attribute counts',()=>{
 const g=new T.PlaneGeometry(3,2);
 const sizes=mode=>meshStreams(g,mode).map(a=>a.length);
 assert.deepEqual(sizes('indexed'),[48,48,32,24]);
 assert.throws(()=>sizes('quad'));
 g.setAttribute('color',new T.Float32BufferAttribute(Array(12).fill(.5),3));
 assert.deepEqual(sizes('quad'),[48,32,48]);
 assert.deepEqual([...bytes(Uint8Array.of(2,8,4,3).subarray(1,3))],[8,4]);
 assert.throws(()=>sizes('unknown'));
});
