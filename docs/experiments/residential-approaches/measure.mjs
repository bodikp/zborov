// Run from the root of the checkout being inspected, after a Lab build.
// Downward rays use the emitted surfaces independently of the path solver.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {DoubleSide,Raycaster,Vector3} from 'three';
import {MeshBVH,acceleratedRaycast} from 'three-mesh-bvh';

const load=path=>import(pathToFileURL(resolve(path)));
const {partAt}=await load('assets/architecture/batch.js');
for(const place of ['bardejov','dlha-luka']){
  const {compose}=await load('assets/scenes/'+place+'.js');
  const survey=JSON.parse(readFileSync('places/sk/localities/'+place+'/survey.json'));
  const town=compose({textured:false});
  try{
    town.group.updateMatrixWorld();
    const soil=new MeshBVH(town.group.children[0].geometry,{indirect:true});
    const paths=town.group.children.filter(o=>o.geometry?.userData.parts?.some(p=>p.id.endsWith('.path')));
    for(const mesh of paths){
      mesh.geometry.boundsTree=new MeshBVH(mesh.geometry,{indirect:true});
      mesh.raycast=acceleratedRaycast;
    }
    const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,6);
    const ground=()=>soil.raycastFirst(ray.ray,DoubleSide).point.y;
    const rows=[];
    for(const e of town.access){
      if(!e.line||e.drive)continue;
      const lot=survey.lots.find(l=>l.id===e.id);
      const [a,b]=e.line,len=Math.hypot(a[0]-b[0],a[1]-b[1]);
      ray.ray.origin.set(e.toe[0],e.ground+3,e.toe[1]);
      const offset=e.ground-ground()-.048;
      function path(d){
        const [x,z]=a.map((v,i)=>v+d*(b[i]-v)/len);
        ray.ray.origin.set(x,e.ground+3,z);
        return ray.intersectObjects(paths).find(hit=>partAt(hit)===e.id+'.path')?.point.y;
      }
      const span=Math.min(1,len-.09);
      const slope=span>.1?(path(.04)-path(.04+span))/span:NaN;
      let buried=false;
      // On Nálepku a centreline can reach the public walk while the
      // visible paving disappears under a small crease in the lawn.
      if(place==='bardejov')for(let d=.05;d<len;d+=.1){
        const y=path(d);
        if(y!=null&&y<ground())buried=true;
      }
      rows.push({id:e.id,no:lot?.no,street:lot?.street,steps:e.steps,sill:e.sill,offset,slope,buried});
    }
    const count=predicate=>rows.filter(predicate).length;
    console.log(place,{
      walks:rows.length,drives:town.access.filter(e=>e.line&&e.drive).length,
      unresolved:town.access.filter(e=>!e.line).length,
      offByOver10cm:count(p=>Math.abs(p.offset)>.1),
      over30percent:count(p=>Math.abs(p.slope)>.30),
      missingSlope:count(p=>!Number.isFinite(p.slope))
    });
    if(place==='bardejov'){
      console.log('Below turf',rows.filter(p=>p.buried).map(p=>p.no));
      console.table(rows.filter(p=>p.street==='Kpt. Nálepku'&&+p.no>=15&&+p.no<=23)
        .map(p=>({no:p.no,steps:p.steps,sill:p.sill.toFixed(3),grade:(p.slope*100).toFixed(1)+'%'})));
    }
  }finally{town.dispose()}
}

// The Duklianska study has explicit ribbons. Measure only their open
// road ends. Raised footways and gate-to-gate links have different datums.
const {accessPlan,accessRecords}=await load('packages/world/streetAccess.js');
const {at}=await load('packages/world/atlas.js');
const {makeHeight,surveySurface}=await load('packages/world/land.js');
const line=readFileSync(resolve(process.argv[2]??'dist','production.js'),'utf8').split('\n',1)[0];
globalThis.assets=JSON.parse(line.slice('const assets='.length,-1));
makeHeight(Uint8Array.from(Buffer.from(assets['relief.bin'].split(',')[1],'base64')).buffer);
const lifts=[];
let vertices=0,buried=0,mouths=0;
for(const {s,gate,link,sections} of accessPlan(true)){
  if(link||gate[2]>0)continue;
  const records=accessRecords((_,station)=>station===s,true);
  const p=records.find(r=>r.key==='paving').geometry.attributes.position;
  const [a,b]=sections[0].map(q=>at(...q)),dx=b[0]-a[0],dz=b[1]-a[1];
  const start=lifts.length;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),h=p.getY(i)-surveySurface(x,z);
    if(h<0)buried++;
    if(Math.abs(dx*(z-a[1])-dz*(x-a[0]))<.001*Math.hypot(dx,dz))lifts.push(h);
  }
  if(start===lifts.length)throw Error('Unmeasured mouth at '+s);
  vertices+=p.count;
  mouths++;
  for(const r of records)r.geometry.dispose();
}
console.log('zborov',{mouths,vertices,buried,roadEdgeMm:[Math.min(...lifts),Math.max(...lifts)].map(x=>Math.round(x*1000))});
