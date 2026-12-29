import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Box3} from 'three';
const data = readFileSync(process.argv[2]);
const {scene} = await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
scene.updateMatrixWorld(true);
const mm = p=>p.toArray().map(n=>Math.round(n*1000));
scene.traverse(n=>{
  if(!n.isMesh)return;
  const b = new Box3().setFromObject(n,true);
  console.log(n.name,mm(b.min),mm(b.max));
});
