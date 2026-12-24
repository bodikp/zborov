// Exercise the same textured binary exporter used in the browser. Discard
// the bytes after validation. No models, texture tiles or photos are checked in.
import {createCanvas, ImageData} from '@napi-rs/canvas';
import validator from 'gltf-validator';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {createAsset,defaults,disposeAsset,studies} from '../assets/household/catalog.js';
import {enableTextures} from '../assets/household/surfaces.js';
import assert from 'node:assert/strict';

globalThis.ImageData=ImageData;
globalThis.document={createElement:name=>{
  assert.equal(name,'canvas');
  return createCanvas(1,1);
}};
globalThis.FileReader=class {
  async readAsArrayBuffer(blob){
    this.result=await blob.arrayBuffer();
    this.onloadend();
  }
};
enableTextures();
const exporter=new GLTFExporter();
let warnings=0,failed=0,tested=0;
for(const {id} of studies){
  if(process.argv[2]&&!process.argv.slice(2).includes(id))continue;
  for(let i=0;i<3;i++){
    const root=createAsset(id,defaults(id,i));
    const data=await exporter.parseAsync(root,{binary:true,onlyVisible:false});
    const gltf=JSON.parse(Buffer.from(data,20,new DataView(data).getUint32(12,true)));
    const index=gltf.scenes[0].nodes[0], exported=gltf.nodes[index];
    assert.equal(exported.name,root.name);
    assert.deepEqual(exported.extras.config,root.userData.config);
    assert(gltf.meshes.length>0);
    const {issues}=await validator.validateBytes(new Uint8Array(data),{maxIssues:256});
    warnings+=issues.numWarnings;
    tested++;
    const messages=[...new Set(issues.messages.filter(m=>m.severity<2).map(m=>m.code))];
    console.log(id+'ABC'[i],Math.round(data.byteLength/1e3)+' kB',issues.numErrors+' errors',issues.numWarnings+' warnings',...messages);
    if(issues.numErrors){
      console.error(issues.messages.filter(m=>!m.severity).slice(0,2));
      failed++;
    }
    disposeAsset(root);
  }
}
console.log(tested+' GLBs, '+failed+' failed, '+warnings+' warnings');
if(failed)process.exitCode=1;
