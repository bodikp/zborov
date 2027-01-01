// Positive list for the imported model. Audit new files before expanding it.
import {readFileSync,readdirSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('..',import.meta.url));
const manifest=JSON.parse(readFileSync(new URL('world-files.json',import.meta.url)));
export const allowed = new Set(manifest.files);
const file=p=>path.resolve(root,p);
function* files(p){
 for(const name of readdirSync(file(p))){
  const key=p+'/'+name,stat=lstatSync(file(key));
  assert(!stat.isSymbolicLink(),'Unexpected link '+key);
  if(stat.isDirectory()){
   if(name!=='__pycache__')yield*files(key);
  }else yield key;
 }
}
export function checkEntry(name,text){
 assert(allowed.has(name),'File requires review '+name);
 assert(!/(?:^|\/)(?:\.openai|\.env|private|raw|media|dist|data|credentials?|node_modules)(?:\/|$)/i.test(name),name);
 assert(/\.(?:m?js|cjs|cpp|css|html|py|sh|md|csv|json)$/.test(name),name);
 assert(!/[\u0000\ufffd]|(?:^|\s)(?:data:(?:image|audio|video)\/[^\s,]+;base64,|-----BEGIN [A-Z ]*PRIVATE KEY-----)|(?:gh[pousr]_|github_pat_|sk-)[\w-]{20,}|(?:libfile_|appgprj_)[\da-f]{12,}|(?:\/Users\/|\/home\/|\/workspace\/|\/mnt\/data\/)|\b[\w.+%-]+@[\w.-]+\.[a-z]{2,}\b|[?&](?:sig|token|access_token|api_key|signature)=\S+|https?:\/\/[^/\s]+\.chatgpt\.site\b/i.test(text),name);
 if(name.endsWith('.csv')){
   assert(/^places\/sk\/localities\/zborov\/terrain\/(ground|valley|relief|dmr)-\d{3}\.csv$/.test(name));
   assert(/^[\d,\r\n-]+$/.test(text),name);
 }
 if(name.endsWith('.json')){
  const obj=JSON.parse(text);
  if(name.endsWith('release/audit.json')){
    assert(!('sites' in obj||'posts' in obj||'plots' in obj));
    assert.equal(Object.keys(obj.buildings).length,1718);
    assert.equal(obj.roads.length,244);assert.equal(obj.bridges.length,13);
  }
  if(name.endsWith('geo/source.json')){
    for(const entry of Object.values(obj.lots))assert.equal(entry.length,4);
  }
  const expected=manifest.reviewed[name];
  assert(expected && createHash('sha256').update(text).digest('hex')===expected,'Review changed data '+name);
 }
}
export function checkPublic({visitorOnly=false}={}){
 const seen=new Set();
 for(const dir of ['packages/world','packages/renderer','apps/asset-lab/world','apps/visitor','places/sk/localities/zborov/terrain','places/sk/localities/zborov/geo']){
   if(visitorOnly&&dir.startsWith('apps/asset-lab/'))continue;
   for(const name of files(dir)){
    checkEntry(name,readFileSync(file(name),'utf8'));seen.add(name);
   }
 }
 for(const source of ['places/sk/localities/zborov/survey.md','places/sk/localities/presov/worlds/2026/ground.json','places/sk/localities/presov/worlds/2026/world.json',
   'places/sk/localities/zborov/worlds/1955/placements.json','places/sk/localities/zborov/worlds/2026/properties.json','places/sk/localities/zborov/worlds/2026/access.json','places/sk/localities/zborov/worlds/2026/sidewalks.json','places/sk/localities/zborov/worlds/2026/ground.json']){
   checkEntry(source,readFileSync(file(source),'utf8'));seen.add(source);
 }
 const expected=visitorOnly?new Set([...allowed].filter(n=>!n.startsWith('apps/asset-lab/'))):allowed;
 assert.deepEqual(seen,expected);
 return seen.size;
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log('Checked public file list, data fingerprints and text for',checkPublic({visitorOnly:process.argv.includes('--visitor')}),'files.');
