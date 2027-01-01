import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';

export const places=['dlha-luka','zborov'];
export const directory=place=>'places/sk/localities/'+place+'/worlds/2026';
const outputs=/^(overview|comparisons(-\d+)?)\.webp$|^comparisons\.md$/;
export const sheets=dir=>readdirSync(dir).filter(name=>outputs.test(name)).sort();
function hash(files){
  const h=createHash('sha256');
  for(const file of files) h.update(file+'\0').update(createHash('sha256').update(readFileSync(file)).digest());
  return h.digest('hex');
}
// Both engines share renderer code and procedural assets. Invalidate conservatively.
export function inputs(){
  const files=execFileSync('git',['ls-files','-co','--exclude-standard','-z','--',
    'apps','assets','packages','places','research','scenes','evidence','tools','package.json','package-lock.json'],
    {encoding:'utf8',maxBuffer:8*1024*1024}).split('\0').filter(Boolean);
  return hash(files.filter(f=>!f.endsWith('.md')&&!f.endsWith('/review-hashes.json')&&
    !places.some(p=>f.startsWith(directory(p)+'/')&&outputs.test(f.slice(directory(p).length+1)))).sort());
}
export function stamp(place,input,write=false){
  const dir=directory(place),file=dir+'/review-hashes.json';
  const list=sheets(dir);
  if(!list.includes('overview.webp'))throw Error('Missing overview for '+place);
  const data=JSON.stringify({input,output:hash(list.map(name=>dir+'/'+name))},null,2)+'\n';
  if(write)writeFileSync(file,data);
  else if(readFileSync(file,'utf8')!==data)throw Error('Stale review for '+place+'. Run npm run review:worlds');
}
