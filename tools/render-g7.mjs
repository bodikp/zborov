import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';

export const pairs=[['51103544','front'],['51103143','front'],['51103112','street'],['51103121','front'],['51103147','aerial']];
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const options={cwd:fileURLToPath(new URL('..',import.meta.url)),stdio:'inherit',
  env:{WIDTH:'1200',SAMPLES:'20',...process.env}};
 for(const [id,pose] of pairs)for(const version of ['base','study']){
  execFileSync(process.execPath,['tools/prepare-world.mjs','g7',id,pose,version],options);
  execFileSync('blender',['-b','--factory-startup','--python-exit-code','1','-P','tools/world-cycles.py','--','--g7'],options);
 }
}
