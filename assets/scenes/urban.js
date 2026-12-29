import {placeRows} from './town.js';
// Observe resolved placements at construction time. Only the Lab indexer
// supplies a consumer. The renderer and the inspector share the same calls.
import {buildFront} from '../architecture/townhouse.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {shrub} from '../vegetation/shrubs.js';

export function frontage(b,spec,id=spec.id,facade) {
  const a=buildFront(b,spec,facade);
  b.placed?.({id,builder:'buildFront',key:a.type,front:a});
  return a;
}
export function bed(b,point,id,form,options) {
  shrub(b,point,id,form,options);
  b.placed?.({id,builder:'gardenShrub',key:form,transform:{position:point(0,0,0)}});
}
export function plantTrees(park,trees,base,heightAt,placed) {
  const crowns=['lime','oak','lime'].map((key,i)=>({key,tree:gardenTree(key,i,0,0,1)}));
  trees.forEach(([x,z,observed],i)=>{
    const variant=i%crowns.length,{key,tree}=crowns[variant],copy=tree.clone();
    const height=observed?.height??heightAt(i),yaw=i*2.39996;
    copy.position.set(x,base,z);
    copy.rotation.y=yaw;
    copy.scale.multiplyScalar(height);
    const transform={x,z,height,yaw};
    // The plan can constrain the crown span independently of tree height.
    // Scale the branches with the leaves so attachments survive LOD swaps.
    if(observed?.crownWidth!=null){
      const g=tree.getObjectByName('Leaves').geometry;
      if(!g.boundingBox)g.computeBoundingBox();
      const {min,max}=g.boundingBox;
      const span=Math.max(max.x-min.x,max.z-min.z);
      copy.scale.x=copy.scale.z=observed.crownWidth/span;
      transform.crownWidth=observed.crownWidth;
    }
    park.add(copy);
    placed?.({id:'tree-'+x+'-'+z,builder:'buildTree',key,variant,transform});
  });
}

// Resolve an entire street from ordered frontage records. A local facade can
// replace the open bays without replacing the shared shell or survey line.
// The finish callback receives the original batch, outside the wall coating.
export function frontageRow(batch,rows,{resolve,id,coat,facade,finish}={}){
  placeRows(batch,rows,(b,spec,row)=>{
    const custom=facade?.(spec,row);
    const front=frontage(coat?coat(b,spec):b,spec,spec.id,custom);
    finish?.(b,front,spec,row,custom);
  },{id,resolve});
}
