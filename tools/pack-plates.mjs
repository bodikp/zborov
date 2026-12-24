// Publish only generated public presets. Never include a local custom recipe.
import {mkdir,readdir,readFile,copyFile,writeFile} from 'node:fs/promises';
import {studies,defaults} from '../assets/household/catalog.js';
import {isDeepStrictEqual as same} from 'node:util';
import {pathToFileURL} from 'node:url';

export async function pack(){
  const folder='exports/cycles/plates/';
  const names=await readdir(folder).catch(e=>{if(e.code==='ENOENT')return [];throw e});
  const plates=[];
  await mkdir('dist/cycles',{recursive:true});
  for(const {id} of studies){
    const shots=[id+'A',id+'B',id+'C'];
    if(id==='H1')shots.push('room','hearth');
    for(const name of shots){
      if(!names.includes(name+'.json')||!names.includes(name+'.jpg'))continue;
      const d=JSON.parse(await readFile(folder+name+'.json','utf8'));
      const extra=name==='room'||name==='hearth';
      const config=defaults(id,extra?1:'ABC'.indexOf(name.at(-1)));
      const expected={version:1,id,config};
      if(extra)expected.items=['01','02','09'].map(id=>({id,config:defaults(id,1)}));
      if(!same(d.recipe,expected)||name!==d.name||d.width*3!==d.height*4)
        throw new Error('Re-render stale plate '+name);
      await copyFile(folder+name+'.jpg','dist/cycles/'+name+'.jpg');
      plates.push(d);
    }
  }
  await writeFile('dist/cycles/index.json',JSON.stringify(plates));
  console.log('Included',plates.length,'Cycles renders');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await pack();
