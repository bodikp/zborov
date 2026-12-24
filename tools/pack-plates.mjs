// Publish only generated public presets. Never include a local custom recipe.
import {mkdir,readdir,readFile,copyFile,writeFile} from 'node:fs/promises';
import {studies,defaults} from '../assets/household/catalog.js';
import {isDeepStrictEqual as same} from 'node:util';
import {subjects} from '../assets/household/recipes.js';
import {pathToFileURL} from 'node:url';

export async function pack(){
  const folder='exports/cycles/plates/';
  const names=await readdir(folder).catch(e=>{if(e.code==='ENOENT')return [];throw e});
  const plates=[],light=[];
  const maps='exports/cycles/light/';
  const available=await readdir(maps).catch(e=>{if(e.code==='ENOENT')return [];throw e});
  await mkdir('dist/cycles',{recursive:true});
  for(const {id} of studies){
    const shots=[id+'A',id+'B',id+'C'];
    if(id==='H1')shots.push('room','hearth');
    else if(subjects[id])shots.push(id+'-room');
    for(const name of shots){
      if(!names.includes(name+'.json')||!names.includes(name+'.jpg'))continue;
      const d=JSON.parse(await readFile(folder+name+'.json','utf8'));
      const extra=name==='room'||name==='hearth'||name.endsWith('-room');
      const config=defaults(id,extra?1:'ABC'.indexOf(name.at(-1)));
      const expected={version:1,id,config};
      if(extra)expected.items=subjects[id].map(item=>({id:item,config:defaults(item,id==='H3'?2:1)}));
      if(!same(d.recipe,expected)||name!==d.name||d.width*3!==d.height*4)
        throw new Error('Re-render stale plate '+name);
      await copyFile(folder+name+'.jpg','dist/cycles/'+name+'.jpg');
      plates.push(d);
      if(!extra&&subjects[id]&&available.includes(name+'.json')){
        const m=JSON.parse(await readFile(maps+name+'.json','utf8'));
        if(!same(m.recipe,expected)||m.signature!==d.daylight?.signature||m.name!==name||
           m.engine!=='BLENDER_CYCLES'||!/^[0-9a-f]+$/.test(m.signature))
          throw Error('Rebake mismatched daylight '+name);
        await copyFile(maps+name+'.png','dist/cycles/'+name+'-'+m.signature+'.png');
        light.push(m);
      }
    }
  }
  await writeFile('dist/cycles/index.json',JSON.stringify(plates));
  await writeFile('dist/cycles/light.json',JSON.stringify(light));
  console.log('Included',plates.length,'Cycles renders and',light.length,'light maps');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await pack();
