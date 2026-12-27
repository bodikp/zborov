// One-way source synchronization. The default action checks for drift.
import {readFile,writeFile,mkdir,realpath,lstat} from 'node:fs/promises';
import {resolve,dirname,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {visitorPlan} from './visitor-plan.mjs';
import {allowed,checkPublic} from './check-public.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
const arg=process.argv[2];
if(!arg||arg.startsWith('--'))throw Error('Supply a separate studio checkout directory');
const to=await realpath(arg), from=await realpath(root);
if(to===from||to.startsWith(from+sep)||from.startsWith(to+sep))throw Error('Use disjoint checkouts');
if(!JSON.parse(await readFile(resolve(to,'package.json'))).private)throw Error('Studio package must be private');
const copy=process.argv.includes('--apply');
checkPublic();
let changed=0,total=0;
for(const name of allowed){
 const code=name.replace(/^places\/sk\/localities\/zborov\/geo\/(channel|district|modern|roof25|saris|tree25|water)\.json$/,'src/$1.json')
   .replace(/^places\/sk\/localities\/zborov\/geo\//,'src/geo/').replace(/^packages\/world\//,'src/').replace(/^packages\/renderer\//,'renderer/');
 if(!/^(src|renderer)\//.test(code)||/^src\/(terrain\/|geo\/release\/|geo\/gardens\.js|cameraData\.js|villageStops\.js|SOURCES\.md)/.test(code))continue;
 const output=resolve(to,code);
 if(relative(to,output).startsWith('..'))throw Error(code);
 for(let p=output;p!==to;p=dirname(p)){
  const stat=await lstat(p).catch(e=>{if(e.code!=='ENOENT')throw e});
  if(stat?.isSymbolicLink())throw Error(code);
 }
 total++;
 let input=await readFile(resolve(root,name));
 // The separate studio keeps its flat src tree and its own measured terrain.
 if(code.startsWith('src/') && /\.m?js$/.test(code)){
  const prefix=code.startsWith('src/geo/')?'../../../':'../../';
  const original=input.toString();
  const studio=original.replaceAll(prefix+'places/sk/localities/zborov/geo/',code.startsWith('src/geo/')?'./':'./geo/')
   .replace(/'\.\/geo\/(channel|district|modern|roof25|saris|tree25|water)\.json'/g,"'./$1.json'")
   .replaceAll('../../places/sk/localities/zborov/terrain/','./terrain/')
   .replaceAll("'../../places/sk/localities/zborov/geo/'","'geo/'")
   .replace(/^import (\w+) from '\.\.\/\.\.\/scenes\/locations\/zborov\/river-walk\/(\d+)\/scene\.json'.*$/gm,(_,id,year)=>{
     const {path}=visitorPlan('sk.zborov').walks.find(w=>w.year===Number(year));
     return 'const '+id+'='+JSON.stringify({views:[{path}]});
   });
  input=Buffer.from(studio);
 }
 const prior=await readFile(output).catch(e=>{if(e.code!=='ENOENT')throw e});
 if(prior?.equals(input))continue;
 if(copy){await mkdir(dirname(output),{recursive:true});await writeFile(output,input)}
 changed++;console.log(copy?'Updated':'Different',code);
}
console.log(total,'shared files,',changed,copy?'updated':'different');
if(changed&&!copy)process.exitCode=1;
