// Standalone review copy. Only the selected source photograph needs a network.
import {cathedralViews} from '../places/sk/localities/kosice/register.mjs';
import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {neighbourhood,registerLandmarks} from './landmark-register.mjs';
import {cameraRecord} from '../apps/asset-lab/landmark-view.js';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const records=registerLandmarks(),cathedral=cathedralViews();
const media={};
for(const file of ['lighting/manor.png','lighting/sophia.png','lighting/margaret.png','lighting/chapel.png','scenes/kloofendal-sky.webp',
  'materials/panels/votivePainting.webp','materials/panels/panelPainting.webp']){
  const data=await readFile('assets/'+file);
  media[file]='data:image/'+file.split('.').pop()+';base64,'+data.toString('base64');
}
const lab='https://zborov-lab.bodikp.chatgpt.site/';
const app=await build({
  entryPoints:['apps/asset-lab/landmark-lab.js'],bundle:true,minify:true,
  format:'iife',write:false,target:'es2021',
  define:{CATHEDRAL_RECORDS:JSON.stringify(cathedral),LANDMARK_PLAN:JSON.stringify(neighbourhood()),LANDMARK_RECORDS:JSON.stringify(records),
    LANDMARK_MEDIA:JSON.stringify(media)}
});
const read=path=>readFile(path,'utf8');
const css=(await read('apps/asset-lab/landmarks.css')).replace(/^@font-face.*$/gm,'');
const js=app.outputFiles[0].text.replaceAll('./world/index.html#',lab+'world/index.html#')
  .replaceAll('</script>', '<\\/script>');
const license=await read('node_modules/three/LICENSE');
const panelCredits=await read('assets/materials/panels/credits.txt');
const html=(await read('apps/asset-lab/landmarks.html'))
  .replace(/<!-- workspace navigation -->[\s\S]*?<!-- end workspace navigation -->/,'')
  .replace(/<script type="importmap">.*<\/script>/,'')
  .replace(/<link rel="stylesheet".*>/,()=>'<style>'+css+'</style>')
  .replace('href="./index.html"','href="'+lab+'"')
  .replace(/<script type="module".*<\/script>/,()=>'<script>/*\n'+license+'\n'+panelCredits+'*/\n'+js+'</script>');
function exportCameras(records){
  return records.filter(r=>r.pose).map(r=>{
    const {id,pose,aspect,width=1000,points=[]}=r;
    return cameraRecord(r,{id,pose,aspect,width,points},r.points?'Fitted':'Estimated');
  });
}
await mkdir('exports',{recursive:true});
await writeFile('exports/photo-lab.html',html);
for(const [town,registry] of [['zborov',records],['kosice',cathedral]]){
  const views=exportCameras(registry);
  const path='exports/'+town+'-cameras.json';
  await writeFile(path,JSON.stringify({version:1,views},null,2)+'\n');
  console.log(views.length,'views in',path);
}
console.log('Photo Lab in exports/photo-lab.html');
