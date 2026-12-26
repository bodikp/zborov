import {buildSync} from 'esbuild';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {studies} from '../assets/scenes/survey.js';

const digest=data=>createHash('sha256').update(data).digest('hex');
const keys=Object.keys(studies);
export function inputs(){
  const {metafile}=buildSync({entryPoints:['assets/scenes/survey.js','assets/materials/architecture.js'],
    external:['three'],bundle:true,write:false,metafile:true,outdir:'exports/survey'});
  const paths=[...Object.keys(metafile.inputs),'package-lock.json','assets/scenes/kloofendal-sky.webp',
    'tools/render-survey.mjs','tools/survey-cycles.py','packages/renderer/cycles_common.py'];
  return digest(JSON.stringify(paths.sort().map(p=>[p,digest(readFileSync(p))])));
}

export function indexPlates(dir,signature){
  const plates={};
  for(const key of keys){
    const data=readFileSync(join(dir,key+'.jpg'));
    if(data.length<5000||data.readUInt16BE()!==0xffd8||data.readUInt16BE(data.length-2)!==0xffd9)
      throw Error('Incomplete render '+key);
    plates[key]=digest(data);
  }
  writeFileSync(join(dir,'index.json'),JSON.stringify({signature,plates})+'\n');
}

export function packStudies(){
  const signature=inputs();
  const world=process.env.ZBOROV_G7_CACHE;
  for(const dir of ['exports/survey',world&&join(world,'../survey')]){
    if(!dir||!existsSync(join(dir,'index.json')))continue;
    const index=JSON.parse(readFileSync(join(dir,'index.json')));
    if(index.signature!==signature)continue;
    const files=keys.map(key=>[key,readFileSync(join(dir,key+'.jpg'))]);
    if(files.some(([k,d])=>digest(d)!==index.plates[k]))throw Error('Changed survey plate. Run npm run render:survey');
    mkdirSync('dist/survey',{recursive:true});
    for(const [key,data] of files)writeFileSync('dist/survey/'+key+'.jpg',data);
    writeFileSync('dist/survey/index.json',JSON.stringify(index)+'\n');
    console.log('Village survey · '+files.length+' camera views');
    return;
  }
  console.warn('Survey using interactive views only. Run npm run render:survey for Cycles.');
}
