// Export the garage's rest-pose triangles for tools/vehicle-occlusion.py.
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {vehicle} from '../assets/vehicles/transport.js';
import {equipment} from '../assets/vehicles/options.js';
const dir=process.argv[2];
mkdirSync(dir,{recursive:true});
for(const key of ['ro','octavia','carriage']){
  const body=vehicle(key,true);
  equipment(body);
  const files=[],meta=[];
  let count=0;
  for(const {material,geometry:g,visible} of body.children){
    if(!g||!visible||material.transparent)continue;
    const {position:p,normal:n}=g.attributes;
    const index=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:p.count},(_,i)=>i);
    meta.push([p.count,index.length,material.name]);
    for(const a of [p.array,n.array,index])files.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
    count+=p.count;
  }
  writeFileSync(join(dir,key+'.mesh'),Buffer.concat(files));
  writeFileSync(join(dir,key+'.json'),JSON.stringify(meta));
  console.log(key,count);
}
