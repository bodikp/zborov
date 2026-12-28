import {types} from '../assets/vehicles/types.js';
import {vehicleClip} from './vehicle-clip.mjs';
import {fleet} from '../assets/vehicles/fleet.js';
import {vehicle} from '../assets/vehicles/transport.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import {mkdirSync,writeFileSync} from 'node:fs';
import {validateBytes} from 'gltf-validator';
const out=process.argv[2]??'vehicle-exports';
mkdirSync(out,{recursive:true});
// Provide the browser primitives used by the binary Three.js exporter under Node.
globalThis.ImageData=ImageData;
globalThis.document={createElement:()=>createCanvas(1,1)};
globalThis.FileReader=class {async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}};
const benchmarks=process.argv.includes('--benchmarks');
for(const key of benchmarks?['carriage','ro','octavia']:['wagon','handcart','roadster',...Object.keys(fleet),...Object.keys(types)]){
 const {object,animations}=benchmarks?vehicleClip(key):{object:vehicle(key),animations:[]};
 const glb=new Uint8Array(await new GLTFExporter().parseAsync(object,{binary:true,animations}));
 const r=await validateBytes(glb);
 if(r.issues.numErrors)throw Error(JSON.stringify(r.issues));
 console.log(key,glb.length,'bytes',r.issues.numWarnings,'warnings');
 writeFileSync(out+'/'+key+'.glb',glb);
}
