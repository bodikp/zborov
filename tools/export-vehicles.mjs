import {types} from '../assets/vehicles/types.js';
import {equipment} from '../assets/vehicles/options.js';
import {vehicleClip} from './vehicle-clip.mjs';
import {fleet} from '../assets/vehicles/fleet.js';
import {vehicle} from '../assets/vehicles/transport.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import {mkdirSync,writeFileSync} from 'node:fs';
import {validateBytes} from 'gltf-validator';
import {subjects} from '../apps/asset-lab/photo-subjects.js';
const out=process.argv[2]??'vehicle-exports';
mkdirSync(out,{recursive:true});
// Provide the browser primitives used by the binary Three.js exporter under Node.
globalThis.ImageData=ImageData;
globalThis.document={createElement:()=>createCanvas(1,1)};
globalThis.FileReader=class {async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}};
const benchmarks=process.argv.includes('--benchmarks');
const access=process.argv.includes('--access');
const photo=process.argv[3]==='--photo'?subjects[process.argv[4]]:null;
if(process.argv[3]==='--photo'&&!photo)throw Error('Expected a registered subject ID');
if([access,benchmarks,photo].filter(Boolean).length>1)throw Error('Choose --access, --benchmarks or --photo');
const openings={ro:['Doors'],octavia:['Front doors','Rear doors','Bonnet','Hatch']};
const keys=photo?[photo.asset.split('.').at(-1)]:access?Object.keys(openings):benchmarks?['carriage','ro','octavia']:
  ['wagon','handcart','roadster',...Object.keys(fleet),...Object.keys(types)];
for(const key of keys){
 const {object,animations}=benchmarks?vehicleClip(key):{object:vehicle(key,access,photo??{}),animations:[]};
 if(access){
   const kit=equipment(object);
   for(const label of openings[key]){
     if(!kit.actions.includes(label))throw Error(key+' missing '+label);
     kit.set(label,1);
   }
 }
 const glb=new Uint8Array(await new GLTFExporter().parseAsync(object,{binary:true,animations}));
 const r=await validateBytes(glb);
 if(r.issues.numErrors)throw Error(JSON.stringify(r.issues));
 console.log(key,glb.length,'bytes',r.issues.numWarnings,'warnings');
 writeFileSync(out+'/'+key+'.glb',glb);
}
