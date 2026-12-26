import {buildSync} from 'esbuild';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {shots} from '../assets/scenes/kosice.js';

const digest=data=>createHash('sha256').update(data).digest('hex');
export function squareSignature(){
  const {metafile}=buildSync({entryPoints:['assets/scenes/kosice.js'],external:['three'],
    bundle:true,write:false,metafile:true,outdir:'exports/square'});
  const files=[...Object.keys(metafile.inputs),'package-lock.json','assets/scenes/kloofendal-sky.webp',
    'tools/render-square.mjs','tools/square-cycles.py','tools/survey-cycles.py','packages/renderer/cycles_common.py'];
  return digest(JSON.stringify(files.sort().map(key=>[key,digest(readFileSync(key))])));
}
function plate(dir,key){
  const bytes=readFileSync(join(dir,key+'.jpg'));
  if(bytes.length<5000||bytes.readUInt16BE(0)!==0xffd8||bytes.readUInt16BE(bytes.length-2)!==0xffd9)
    throw Error('Incomplete square render '+key);
  return bytes;
}
export function indexSquare(dir,signature){
  if(signature!==squareSignature())throw Error('Square changed during rendering');
  const plates=Object.fromEntries(Object.keys(shots).map(k=>[k,digest(plate(dir,k))]));
  writeFileSync(join(dir,'index.json'),JSON.stringify({signature,plates})+'\n');
}
export function packSquare(){
  const signature=squareSignature(),cache=process.env.ZBOROV_G7_CACHE;
  for(const src of ['exports/square',cache&&join(cache,'../square')]){
    if(!src||!existsSync(join(src,'index.json')))continue;
    const index=JSON.parse(readFileSync(join(src,'index.json')));
    if(index.signature!==signature)continue;
    const dir='dist/square';
    mkdirSync(dir,{recursive:true});
    for(const key of Object.keys(shots)){
      const data=plate(src,key);
      if(digest(data)!==index.plates[key])throw Error('Stale square render '+key);
      writeFileSync(join(dir,key+'.jpg'),data);
    }
    writeFileSync(join(dir,'index.json'),JSON.stringify(index)+'\n');
    console.log('Košice square · '+Object.keys(shots).length+' views');
    return;
  }
  console.warn('Košice square using interactive views only. Run npm run render:square for Cycles.');
}
