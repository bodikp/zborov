// Save an exploded inspection pose using the scene's actual opening axes.
import {readFileSync,writeFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {equipment} from '../../assets/vehicles/options.js';
import assert from 'node:assert/strict';
const bytes=readFileSync(process.argv[2]);
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const kit=equipment(scene);
for(const key of ['Front doors','Rear doors','Hatch','Bonnet'])kit.set(key,.82);
scene.updateMatrixWorld(true);
const end=20+bytes.readUInt32LE(12);
const data=JSON.parse(bytes.toString('utf8',20,end));
for(const [i,node] of data.nodes.entries()){
  if(!node.extras?.joint)continue;
  const obj=scene.children[i];
  assert.equal(obj.userData.joint,node.extras.joint);
  assert(!node.translation&&!node.rotation&&!node.scale);
  node.matrix=obj.matrix.toArray();
}
const json=Buffer.from(JSON.stringify(data));
const pad=Buffer.alloc((4-json.length%4)%4,32);
const glb=Buffer.concat([bytes.subarray(0,20),json,pad,bytes.subarray(end)]);
glb.writeUInt32LE(glb.length,8);
glb.writeUInt32LE(json.length+pad.length,12);
writeFileSync(process.argv[3],glb);
