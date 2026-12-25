// Publish only generated public presets. Never include a local custom recipe.
import {bakeRig,lightEntry} from './daylight-cache.mjs';
import {mkdir,readdir,readFile,copyFile,writeFile} from 'node:fs/promises';
import {roomName,roomStudy} from '../assets/household/households.js';
import {studies,defaults,disposeAsset} from '../assets/household/catalog.js';
import {isDeepStrictEqual as same} from 'node:util';
import {subjects} from '../assets/household/recipes.js';
import {pathToFileURL} from 'node:url';

export async function pack(){
  const folder='exports/cycles/plates/';
  const names=await readdir(folder).catch(e=>{if(e.code==='ENOENT')return [];throw e});
  const plates=[],light=[];
  const rig=await bakeRig();
  const maps='exports/cycles/light/';
  const available=await readdir(maps).catch(e=>{if(e.code==='ENOENT')return [];throw e});
  await mkdir('dist/cycles',{recursive:true});
  for(const {id} of studies){
    const shots=[id+'A',id+'B',id+'C'];
    if(subjects[id])shots.push(roomName(id,0),roomName(id,1));
    for(const name of shots){
      if(!names.includes(name+'.json')||!names.includes(name+'.jpg'))continue;
      const d=JSON.parse(await readFile(folder+name+'.json','utf8'));
      const extra=shots.indexOf(name)>=3;
      const room=extra&&roomStudy(id,shots.indexOf(name)-3);
      const expected=extra?room.recipe:{version:1,id,config:defaults(id,'ABC'.indexOf(name.at(-1)))};
      if(room)disposeAsset(room.root);
      if(!same(d.recipe,expected)||name!==d.name||d.width*3!==d.height*4)
        throw new Error('Re-render stale plate '+name);
      await copyFile(folder+name+'.jpg','dist/cycles/'+name+'.jpg');
      plates.push(d);
      if(subjects[id]&&available.includes(name+'.json')){
        const m=JSON.parse(await readFile(maps+name+'.json','utf8'));
        if(!same(m.recipe,expected)||m.signature!==d.daylight?.signature||m.name!==name||
           m.engine!=='BLENDER_CYCLES'||!/^[0-9a-f]+$/.test(m.signature))
          throw Error('Rebake mismatched daylight '+name);
        await copyFile(maps+name+'.png','dist/cycles/'+name+'-'+m.signature+'.png');
        light.push(await lightEntry(m,await readFile(maps+name+'.png'),rig));
      }
    }
  }
  // Pull links from the same bilingual register used by researchers.
  const references=await readFile('research/interiors/skanzen.md','utf8'),photos={};
  for(const n of [20,21,22,23,39,40,41]){
    const row=references.split('\n').find(s=>s.startsWith('| BK-0'+n+' |'));
    const [url,src]=[...row.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(m=>m[1]);
    if(new URL(url).hostname!=='commons.wikimedia.org'||new URL(src).hostname!=='upload.wikimedia.org')
      throw Error('Review changed museum attribution BK-0'+n);
    photos[n]={dt:row.split('|')[3].trim(),url,src};
  }
  await writeFile('dist/cycles/photographs.json',JSON.stringify(photos));
  await writeFile('dist/cycles/index.json',JSON.stringify(plates));
  await writeFile('dist/cycles/light.json',JSON.stringify(light));
  console.log('Included',plates.length,'Cycles renders and',light.length,'light maps');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await pack();
