import {buildSync} from 'esbuild';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {shots} from '../assets/scenes/presov.js';

const digest=data=>createHash('sha256').update(data).digest('hex');
export function presovSignature(){
  const {metafile}=buildSync({entryPoints:['assets/scenes/presov.js'],external:['three'],
    bundle:true,write:false,metafile:true,outdir:'exports/presov'});
  const files=[...Object.keys(metafile.inputs),'package-lock.json','assets/scenes/kloofendal-sky.webp',
    'tools/render-presov.mjs','tools/survey-cycles.py','packages/renderer/cycles_common.py'];
  return digest(JSON.stringify(files.sort().map(key=>[key,digest(readFileSync(key))])));
}
function plate(dir,key){
  const bytes=readFileSync(join(dir,key+'.jpg'));
  if(bytes.length<5000||bytes.readUInt16BE(0)!==0xffd8||bytes.readUInt16BE(bytes.length-2)!==0xffd9)
    throw Error('Incomplete presov render '+key);
  return bytes;
}
export function indexPresov(dir,signature){
  if(signature!==presovSignature())throw Error('Presov changed during rendering');
  const plates=Object.fromEntries(Object.keys(shots).map(k=>[k,digest(plate(dir,k))]));
  writeFileSync(join(dir,'index.json'),JSON.stringify({signature,plates})+'\n');
}
export function packPresov(){
  const signature=presovSignature(),cache=process.env.ZBOROV_G7_CACHE;
  for(const src of ['exports/presov',cache&&join(cache,'../presov')]){
    if(!src||!existsSync(join(src,'index.json')))continue;
    const index=JSON.parse(readFileSync(join(src,'index.json')));
    if(index.signature!==signature)continue;
    const dir='dist/presov';
    mkdirSync(dir,{recursive:true});
    for(const key of Object.keys(shots)){
      const data=plate(src,key);
      if(digest(data)!==index.plates[key])throw Error('Stale presov render '+key);
      writeFileSync(join(dir,key+'.jpg'),data);
    }
    writeFileSync(join(dir,'index.json'),JSON.stringify(index)+'\n');
    console.log('Prešov · Hlavná · '+Object.keys(shots).length+' views');
    return;
  }
  console.warn('Prešov · Hlavná using interactive views only. Run npm run render:presov for Cycles.');
}
