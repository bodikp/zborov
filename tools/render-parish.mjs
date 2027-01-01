// Prepare one neutral scene for both Blender and WebGL. No reference pixels.
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {parishGeometry} from '../packages/world/parishReconstruction.js';
import {parishCameras,portalChecks,vaultChecks,sculptureAudit} from './parish-cameras.mjs';

const output=resolve(process.argv[2]??'exports/parish');
const views=parishCameras();
const portal=portalChecks(views['LM-MARG-08']);
const groups=parishGeometry();
const mesh=JSON.stringify(groups),stations=JSON.stringify(views,null,2)+'\n';
const hash=data=>createHash('sha256').update(data).digest('hex');
const revision={mesh:hash(mesh),stations:hash(stations)};
mkdirSync(output,{recursive:true});
const save=(name,data)=>writeFileSync(resolve(output,name),data);
save('mesh.json.gz',gzipSync(mesh,{level:2}));
save('stations.json',stations);
save('revision.json',JSON.stringify(revision,null,2)+'\n');
save('portal-checks.json',JSON.stringify(portal,null,2)+'\n');
save('vault-checks.json',JSON.stringify(vaultChecks(views),null,2)+'\n');
save('sculpture-checks.json',JSON.stringify(sculptureAudit(views,groups),null,2)+'\n');
console.log(revision);
const format=s=>s?[s.mean,s.max].map(x=>x.toFixed(3)).join('/'):'—';
for(const [id,v] of Object.entries(views)){
  const extra=id===portal.id?portal.declared:v.checks;
  const status=!v.points.pass||extra?.pass===false?'open':extra?'within development limits':'fit only';
  console.log(id,format(v.points),format(extra),status);
}
await build({entryPoints:['tools/neutral-webgl.js'],outfile:resolve(output,'webgl.js'),
  format:'iife',bundle:true,minify:true});
