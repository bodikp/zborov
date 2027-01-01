// Sky visibility at street level. A 25 × 33.3 cm sample grid follows the
// oblique avenue and both turns. Leave sunlight to the shadow camera.
import {groundVisibility,applyVisibility} from '../materials/ground-visibility.js';
import {terraces} from '../../places/sk/localities/kosice/hlavna-fronts.js';
import {wall} from '../architecture/stonework.js';
import {houses} from '../../places/sk/localities/kosice/fronts.js';
import {lawns,alzbetina,portalLamps,choirLamps,tramLamps} from '../../places/sk/localities/kosice/plan.js';
import plan from '../../places/sk/localities/kosice/worlds/2026/placements.json' with {type:'json'};

const grid={width:1408,height:4096,x0:-105,z0:-870,scaleX:4,scaleZ:3,slope:.35};

export function streetAmbient(park){
  const {map,shade,path}=groundVisibility(grid);
  for(const line of [...houses,...plan.fronts,...plan.context].map(row=>row.line)
    .concat([alzbetina.north,alzbetina.south,plan.theatre])){
    path(line,10,.59,false);
    path(line,1.45,.94,false);
  }
  for(const outline of [...plan.beds.map(b=>b.outline),...Object.values(lawns),...plan.water])
    path(outline,1.15,.77);
  // Project sky occlusion under terrace edges from the same local frame
  // as the decks. The continuous platform at 22 has no seams between bays.
  for(const {address,line:[[x,z],[X,Z]]} of plan.fronts){
    if(!terraces[address])continue;
    const axis=wall(x,z,Math.atan2(Z-z,X-x));
    const edge=(a,b,c,d)=>path([[a,b],[c,b],[c,d],[a,d]].map(([u,v])=>{
      const [x,,z]=axis(u,0,v);
      return [x,z];
    }),.93,.92);
    if(address==='22')edge(.975,.914,12.665,4.206);
    else for(const [u,v] of terraces[address])edge(u-1.39,v-1.27,u+1.39,v+1.27);
  }
  for(const pt of [...plan.lamps,...portalLamps,...tramLamps,...choirLamps])shade(pt,pt,.92,.95);
  for(const {position:{x,z}} of park.children){
    shade([x,z],[x,z],5.2,.63);
    shade([x,z],[x,z],1.2,.96);
  }
  return map;
}

export function groundShade(model){
  const map=streetAmbient(model.parts.Trees);
  for(const name of ['Square','Alžbetina · context','Hlavná','Hlavná · park']){
    for(const mesh of model.parts[name].children){
      if(!/ · (graniteSetts|paving|turf|asphalt)$/.test(mesh.name))continue;
      applyVisibility(mesh,map,grid);
    }
  }
  return map;
}
