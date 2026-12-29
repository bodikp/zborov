import {createGroundCover} from '../../assets/ground/field.js';
import {streetTrees} from '../../assets/vegetation/street-tree.js';
import {turfTexture,turfPeriod} from '../../assets/ground/turf.js';
import {turfSurface} from '../renderer/materials.js';

// The visit and the Lab bind the same assets. A place supplies planting,
// local grade and exclusions. The renderer only sees the resulting layers.
export function streetPlanting(model,settings,refresh){
  let turf;
  model.group.traverse(mesh=>{
    if(mesh.isMesh&&mesh.name.endsWith(' · turf'))turfSurface(mesh.material,turf??=turfTexture(),turfPeriod);
  });
  const releaseTrees=model.foliage&&streetTrees(model.parts.Trees);
  const cover=model.groundCover&&createGroundCover({sample:model.groundCover.sample,cpu:settings.software});
  if(cover)model.groundCover.parent.add(cover.root);
  const trees=model.createTrees?.(refresh);
  if(trees)model.group.add(trees.root);
  return {
    update(camera,focal){
      trees?.draw(camera,focal,{},settings.software);
      cover?.update(camera);
    },
    dispose(){
      turf?.dispose();
      releaseTrees?.();
      trees?.dispose();
      cover?.dispose();
    }
  };
}
