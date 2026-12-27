import {cathedralViews} from '../places/sk/localities/kosice/register.mjs';
import {build} from 'esbuild';
import {cp, mkdir, writeFile, readFile, rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {elevation} from '../packages/world/terrain.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
process.chdir(root);
const out='dist/world/';
await mkdir(out,{recursive:true});
await mkdir('dist/vendor',{recursive:true});
await import('./three-vendor.mjs');
await cp('node_modules/three/examples/jsm/controls/OrbitControls.js','dist/vendor/OrbitControls.js');
await cp('node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js','dist/vendor/RoundedBoxGeometry.js');
await cp('node_modules/three/LICENSE','dist/vendor/LICENSE-three');
await cp('apps/asset-lab/world/index.html',out+'index.html');
await cp('assets/scenes/lab-camera.js','dist/assets/scenes/lab-camera.js');
await cp('places/sk/localities/zborov/survey.md',out+'sources.txt');
await cp('places/sk/localities/zborov/geo/release/audit.json',out+'audit.json');
await cp('places/sk/localities/zborov/geo/release/review.json',out+'review.json');
process.chdir(root+'packages/world');
try{
  for(const k of ['valley','ground','relief'])await writeFile(root+out+k+'.bin',elevation(k));
}finally{process.chdir(root)}
const job=await build({entryPoints:['apps/asset-lab/world/viewer.js'],bundle:true,format:'esm',minify:true,
  external:['three'],outfile:out+'viewer.js',metafile:true,target:'es2021'});
for(const file of Object.keys(job.metafile.inputs)){
 if(/(^|\/)(data|private|dist|media|\.openai)\/|\.(webp|png|zip|jpg|lut|bin)$/i.test(file))
    throw Error('Unexpected resource '+file);
}
console.log('World bundle',Object.keys(job.metafile.inputs).length,'modules');

const {registerLandmarks,neighbourhood}=await import('./landmark-register.mjs');
const views=registerLandmarks();
await build({entryPoints:['apps/asset-lab/landmark-lab.js'],bundle:true,format:'esm',
  define:{CATHEDRAL_RECORDS:JSON.stringify(cathedralViews()),LANDMARK_PLAN:JSON.stringify(neighbourhood()),LANDMARK_RECORDS:JSON.stringify(views)},minify:true,external:['three'],
  outfile:'dist/landmark-lab.js',target:'es2021'});
await cp('apps/asset-lab/landmarks.html','dist/landmarks.html');
await cp('apps/asset-lab/landmarks.css','dist/landmarks.css');
for(const file of ['landmark-view.js','landmark-camera.js','landmark-grounds.js','landmark-materials.js','cathedral-study.js'])await rm('dist/'+file,{force:true});
console.log(views.length,'landmark sources,',views.filter(v=>v.pose).length,'camera placements');
// The map needs only the public station coordinates and fit status. Loading the
// model, editor or third-party photographs is always a separate user action.
const {gridPoint,siteIndex}=await import('../apps/asset-lab/landmark-camera.js');
const stations=views.filter(v=>v.pose).map(({id,site,points,pose})=>({
  id,site,kind:points?'Fitted':'Estimated',
  point:gridPoint(siteIndex(site),pose[0],pose[2]).map(n=>+n.toFixed(4)),
}));
await writeFile(out+'cameras.json',JSON.stringify(stations));
await build({entryPoints:['apps/asset-lab/review-world.js'],bundle:true,format:'esm',
  minify:true,external:['three'],outfile:'dist/review-world.js',target:'es2021'});
await build({entryPoints:['apps/asset-lab/landmark-asset.js'],bundle:true,format:'esm',
  minify:true,external:['three'],outfile:'dist/landmark-asset.js',target:'es2021'});
for (const file of ['ui.js','style.css','lab.css','mark.svg','study-nav.js','study-nav.css','study.js','study.css','study-menu.js','studies.js','study-scopes.js','locations.js','room-data.js']) await cp('apps/asset-lab/'+file,'dist/'+file);
const geo=async file=>JSON.parse(await readFile('places/sk/localities/zborov/geo/'+file+'.json','utf8'));
const {lots}=await geo('source');
const addresses={
  buildings:Object.fromEntries(Object.entries(lots).map(([id,[,street,number]])=>
    [id, street ? [street,number].filter(Boolean).join(' ') : number ? 'No. '+number : '']).filter(([,label])=>label)),
  roads:(await geo('roads')).map(row=>row[5]||''),
};
await writeFile(out+'addresses.json',JSON.stringify(addresses));
