// Inspect the first cathedral surface under each separate check mark.
// This diagnoses occlusion in the fitted model. It neither recalibrates
// a view nor establishes what was photographed at that pixel.
import {PerspectiveCamera,Raycaster} from 'three';
import {compose} from '../../../../assets/scenes/kosice.js';
import {partAt} from '../../../../assets/architecture/batch.js';
import {place} from '../../../../apps/asset-lab/landmark-view.js';
import {residuals} from '../../../../apps/asset-lab/landmark-camera.js';
import {registerCathedral} from './register.mjs';

const {parts,dispose}=compose({materials:false});
const church=parts['St Elisabeth'],probe=new PerspectiveCamera(),ray=new Raycaster();
church.updateMatrixWorld();
const metres=p=>p.map(v=>v.toFixed(2)).join(', ');
console.log('Photo | Pixel | Error % width | Intended point | First surface | Hit point');
for(const view of registerCathedral().filter(v=>!v.interior)){
  place(probe,view.site,view.pose,view.aspect);
  probe.updateMatrixWorld();
  const delta=residuals({...view,points:view.checks});
  for(const [j,[x,y,z,u,v]] of view.checks.entries()){
    const error=Math.hypot(...delta[j])*100/view.width;
    ray.setFromCamera({x:2*u/view.width-1,y:1-2*v/view.height},probe);
    const [hit]=ray.intersectObject(church);
    const part=hit?partAt(hit)?.slice(church.userData.assetId.length+1):'clear';
    console.log([view.id,[u,v].join(', '),error.toFixed(2),metres([x,y,z]),
      part??'untagged',hit?metres(hit.point.toArray()):'—'].join(' | '));
  }
}
dispose();
