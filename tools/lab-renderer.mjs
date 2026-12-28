// Static Lab pages import the same source modules as the bundled visitor.
// Retain the existing relative URLs of the unbundled asset studies.
import {copyFile as copy,mkdir,readFile,writeFile} from 'node:fs/promises';
await mkdir('dist/renderer',{recursive:true});
for(const name of ['runtime','resolve','display','lighting','view','sky','entrance-shadows',
  'reflective-floor','diagnostics','shot','navigation','street-ground','comparison'])
  await copy('packages/renderer/'+name+'.js','dist/renderer/'+name+'.js');
const street=await readFile('packages/renderer/street-view.js','utf8');
await writeFile('dist/renderer/street-view.js',street.replaceAll('../../assets/','../assets/'));
await mkdir('dist/packages/world',{recursive:true});
for(const file of ['presov-view','kosice-view','cathedral-daylight']){
  const src=await readFile('packages/world/'+file+'.js','utf8');
  await writeFile('dist/packages/world/'+file+'.js',src.replaceAll('../renderer/', '../../renderer/'));
}
for(const file of ['rendering','urban-view','urban-sky','entrance-shadows','kosice-walk','square-live','presov','cathedral-daylight','polished-floor']){
  const src=await readFile('apps/asset-lab/'+file+'.js','utf8');
  await writeFile('dist/'+file+'.js',src.replaceAll('../../packages/renderer/', './renderer/').replaceAll('../../packages/world/', './packages/world/'));
}
