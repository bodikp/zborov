import {access,copyFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {cast} from '../assets/life/cast.js';

export async function packCast() {
  const target='dist/assets/life/cast';
  const cache=process.env.ZBOROV_G7_CACHE;
  const subjects=cast.flatMap(f=>f.entries);
  const files=['LICENSE.txt',...subjects.flatMap(m=>[m.id+'.glb',m.id+'.png'])];
  for(const src of ['exports/cast',cache&&join(cache,'../assets/life/cast')]){
    if(!src)continue;
    try{await Promise.all(files.map(f=>access(join(src,f))))}
    catch(e){if(e.code==='ENOENT')continue;throw e}
    await mkdir(target,{recursive:true});
    for(const f of files)await copyFile(join(src,f),join(target,f));
    await copyFile('assets/life/cast-credits.txt',join(target,'credits.txt'));
    console.log('Cast · three modular people and three animals');
    return;
  }
  console.warn('Cast assets unavailable. See assets/life/cast.md.');
}
