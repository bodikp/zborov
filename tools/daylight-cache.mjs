// Cache keys are authored at bake time. Packaging must never stamp a changed
// lighting rig or material library onto an existing image.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function bakeRig(){
  const files=['tools/household-cycles.py','tools/prepare-cycles.mjs','packages/renderer/cycles_common.py',
    'assets/household/surfaces.js','assets/household/daylight.js','assets/household/display.js'];
  return digest(Buffer.concat(await Promise.all(files.map(p=>readFile(p)))));
}

export async function lightEntry(map,bytes,rig){
  const baseline=JSON.parse(await readFile('research/rendering/daylight.json'));
  const entry=baseline.maps[map.name];
  if(!entry||baseline.rig!==rig||entry.geometry!==map.signature||entry.image!==digest(bytes)||
    entry.samples!==map.samples||entry.blender!==map.version)
    throw Error('Changed light bake or inputs for '+map.name+'. Re-bake and review the daylight register.');
  return {...map,cache:{...entry,rig}};
}

// Explicit release step after reviewing a new set of Cycles outputs. Send to
// stdout for inspection. The ordinary build only verifies the existing keys.
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {defaults,assembly,disposeAsset}=await import('../assets/household/catalog.js');
  const {roomName,roomStudy}=await import('../assets/household/households.js');
  const {bakeMaterials}=await import('../assets/household/lighting.js');
  const {daylightLayout}=await import('../assets/household/daylight.js');
  const {display}=await import('../assets/household/display.js');
  const {subjects}=await import('../assets/household/recipes.js');
  const {enableTextures}=await import('../assets/household/surfaces.js');
  enableTextures();
  const maps={};
  for(const id of Object.keys(subjects))for(let v=0;v<5;v++){
    const key=v<3?id+'ABC'[v]:roomName(id,v-3);
    const model=v<3?assembly(id,defaults(id,v),defaults,false):roomStudy(id,v-3);
    const visual=display(model),base='exports/cycles/light/'+key;
    const map=JSON.parse(await readFile(base+'.json'));
    const geometry=daylightLayout(visual).meta.signature;
    if(geometry!==map.signature)throw Error('Stale geometry '+key);
    maps[key]={geometry,materials:bakeMaterials(visual),samples:map.samples,blender:map.version,
      image:digest(await readFile(base+'.png'))};
    disposeAsset(visual);disposeAsset(model.root);
  }
  console.log(JSON.stringify({rig:await bakeRig(),maps},null,2));
}
