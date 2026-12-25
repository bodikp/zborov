// Reproduce a second, freely chosen camera without touching catalogue frames.
import {spawnSync} from 'node:child_process';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {shot} from '../packages/renderer/shot.js';
import {lookup} from '../assets/scenes/landmarks.js';
import {studies} from '../assets/household/catalog.js';
import {subjects} from '../assets/household/recipes.js';
import {roomName} from '../assets/household/households.js';
const models=new Set(studies.flatMap(({id})=>Array.from('ABC',v=>id+v)));
const rooms=new Set(Object.keys(subjects).flatMap(id=>[roomName(id,0),roomName(id,1)]));

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const out='exports/pilots', house=out+'/house';
mkdirSync(out,{recursive:true});
const read=path=>JSON.parse(readFileSync(path));
function run(cmd,args,env={}){
  const result=spawnSync(cmd,args,{stdio:'inherit',env:{...process.env,...env}});
  if(result.status!==0)throw result.error||Error(cmd+' exited '+result.status);
}
const input=process.argv.slice(2), useCache=input.includes('--prepared');
const ids=input.filter(k=>!k.startsWith('--'));
const custom=input.find(k=>k.startsWith('--camera='))?.slice(9);
if(custom&&ids.length!==1)throw Error('Choose one scene for a custom camera');
for(const id of ids.length?ids:['fricka','sophia','duklianska','homestead']){
  let kind, original, view, recipe, key, paths;
  if(id==='fricka'||models.has(id)||rooms.has(id)){
    if(rooms.has(id)&&!custom)throw Error('Choose an unobstructed interior camera with --camera');
    kind='house';key=id==='fricka'?'H1A':id;
    if(!useCache)run('node',['tools/prepare-cycles.mjs',key],{CYCLES_DIR:house});
    paths=[house+'/'+key+'.json',house+'/'+key+'.bin'];
    const job=read(paths[0]);
    for(const file of new Set(job.groups.map(g=>g.tile).filter(Boolean)))paths.push(house+'/'+file);
    original=shot(job);recipe=job.recipe;
    const [x,y,z]=original.eye;
    if(!custom)view=shot({...original,eye:[-x,y*.75,z],fov:28});
  }else if(id==='duklianska'){
    kind='street';key=28;
    if(!useCache)run('node',['tools/build-g8.mjs','--export']);
    paths=['exports/g8/scene.json','exports/g8/scene.bin'];
    const job=read(paths[0]);
    original=shot(job.views.find(v=>v.id===key),1.6);
    view=shot({...original,eye:[7.2,4.26,10.1],target:[-4.1,6.1,-7.5],fov:55});
    recipe={signature:job.signature};
  }else{
    kind='world';key=lookup(id);
    if(key<0)throw Error('Unknown scene '+id);
    if(!useCache)run('node',['tools/prepare-world.mjs',id]);
    paths=['exports/world/world.json','exports/world/world.bin','exports/world/road.bin'];
    const job=read(paths[0]);
    if(job.id!==key)throw Error('Prepared a different world preset');
    original=shot(job.view);
    const [x,y,z]=original.target;
    view=id==='sophia'?shot({...original,eye:[x+43,y+16,z+37],target:[x,y+9,z],fov:48}):
      shot({...original,eye:[2*x-original.eye[0],original.eye[1],original.eye[2]]});
  }
  if(custom){
    const input=read(custom);
    if(input.pipeline&&input.pipeline!==original.pipeline)throw Error('Unsupported camera format');
    view=shot(input,original.aspect);
  }
  if(view.span||view.pipeline!==original.pipeline||view.eye.every((x,i)=>x===original.eye[i]))throw Error('Supply a second perspective camera');
  const hash=createHash('sha256');
  for(const path of [...paths,'packages/renderer/cycles_common.py','tools/pilot-cycles.py',
      'tools/'+({world:'world',street:'g8',house:'household'}[kind])+'-cycles.py'])hash.update(readFileSync(path));
  const job={id,kind,key,recipe,original,view,signature:hash.digest('hex')};
  writeFileSync(out+'/camera.json',JSON.stringify(job));
  run('blender',['-b','--factory-startup','-t','4','--python-exit-code','1','-P','tools/pilot-cycles.py']);
}
