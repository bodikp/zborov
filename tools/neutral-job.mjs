// Prepare one neutral scene for both Blender and WebGL. No reference pixels.
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';

export async function writeNeutralJob(output,groups,views){
  const mesh=JSON.stringify(groups),stations=JSON.stringify(views,null,2)+'\n';
  const hash=data=>createHash('sha256').update(data).digest('hex');
  const revision={mesh:hash(mesh),stations:hash(stations)};
  mkdirSync(output,{recursive:true});
  const save=(name,data)=>writeFileSync(resolve(output,name),data);
  save('mesh.json.gz',gzipSync(mesh,{level:2}));
  save('stations.json',stations);
  save('revision.json',JSON.stringify(revision,null,2)+'\n');
  await build({entryPoints:['tools/neutral-webgl.js'],outfile:resolve(output,'webgl.js'),
    format:'iife',bundle:true,minify:true});
  console.log(revision);
  return save;
}
