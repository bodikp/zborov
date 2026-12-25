import {build} from 'esbuild';
import {cp, mkdir, writeFile, rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {elevation} from '../packages/world/terrain.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
process.chdir(root);
const out='dist/world/';
await mkdir(out,{recursive:true});
await mkdir('dist/vendor',{recursive:true});
for(const name of ['three.core.min.js','three.module.min.js'])
  await cp('node_modules/three/build/'+name,'dist/vendor/'+name);
await cp('node_modules/three/examples/jsm/controls/OrbitControls.js','dist/vendor/OrbitControls.js');
await cp('node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js','dist/vendor/RoundedBoxGeometry.js');
await cp('node_modules/three/LICENSE','dist/vendor/LICENSE-three');
await cp('apps/world/index.html',out+'index.html');
await cp('packages/world/SOURCES.md',out+'sources.txt');
await cp('packages/world/geo/release/audit.json',out+'audit.json');
await cp('packages/world/geo/release/review.json',out+'review.json');
process.chdir(root+'packages/world');
try{
  for(const k of ['valley','ground','relief'])await writeFile(root+out+k+'.bin',elevation(k));
}finally{process.chdir(root)}
const job=await build({entryPoints:['apps/world/viewer.js'],bundle:true,format:'esm',minify:true,
  external:['three'],outfile:out+'viewer.js',metafile:true,target:'es2021'});
for(const file of Object.keys(job.metafile.inputs)){
 if(/(^|\/)(data|private|dist|media|\.openai)\/|\.(webp|png|zip|jpg|lut|bin)$/i.test(file))
    throw Error('Unexpected resource '+file);
}
console.log('World bundle',Object.keys(job.metafile.inputs).length,'modules');

const {registerLandmarks,neighbourhood}=await import('./landmark-register.mjs');
const views=registerLandmarks();
await build({entryPoints:['apps/asset-lab/landmark-lab.js'],bundle:true,format:'esm',
  define:{LANDMARK_PLAN:JSON.stringify(neighbourhood()),LANDMARK_RECORDS:JSON.stringify(views)},minify:true,external:['three'],
  outfile:'dist/landmark-lab.js',target:'es2021'});
await cp('apps/asset-lab/landmarks.html','dist/landmarks.html');
await cp('apps/asset-lab/landmarks.css','dist/landmarks.css');
for(const file of ['landmark-view.js','landmark-camera.js'])await rm('dist/'+file,{force:true});
console.log(views.length,'landmark sources,',views.filter(v=>v.pose).length,'camera placements');
