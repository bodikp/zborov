import {resolve} from 'node:path';
import {writeNeutralJob} from './neutral-job.mjs';
import {parishGeometry} from '../packages/world/parishReconstruction.js';
import {parishCameras,portalChecks,vaultChecks,sculptureAudit} from './parish-cameras.mjs';

const output=resolve(process.argv[2]??'exports/parish');
const views=parishCameras();
const portal=portalChecks(views['LM-MARG-08']);
const groups=parishGeometry();
const save=await writeNeutralJob(output,groups,views);
save('portal-checks.json',JSON.stringify(portal,null,2)+'\n');
save('vault-checks.json',JSON.stringify(vaultChecks(views),null,2)+'\n');
save('sculpture-checks.json',JSON.stringify(sculptureAudit(views,groups),null,2)+'\n');
const format=s=>s?[s.mean,s.max].map(x=>x.toFixed(3)).join('/'):'—';
for(const [id,v] of Object.entries(views)){
  const extra=id===portal.id?portal.declared:v.checks;
  const status=!v.points.pass||extra?.pass===false?'open':extra?'within development limits':'fit only';
  console.log(id,format(v.points),format(extra),status);
}
