// Compare the street-facing roof triangles against the same DMP cells even
// when the roof depth, pitch, eave, or frontage detail changes.
import {readFileSync} from 'node:fs';
import {westernFronts,returnFront} from '../../../../assets/scenes/kosice.js';
import {resolveFront,buildFront} from '../../../../assets/architecture/townhouse.js';
import {houses} from './fronts.js';
import {sampleRoof} from './roof-surface.mjs';

export function streetSurface(points){
  const rows=[...westernFronts()];
  for(const h of houses)if(h.returnWall&&['ke-30','ke-32'].includes(h.id))
    rows.push(returnFront(resolveFront(h)));
  const heights=sampleRoof(points,batch=>{
    for(const [index,spec] of rows.entries()){
      batch.part('roof.'+index);
      buildFront(batch,spec);
    }
  },'roof.').map(h=>h?.y??null);
  return {heights,lines:rows.map(r=>r.line)};
}
if(import.meta.main)console.log(JSON.stringify(streetSurface(JSON.parse(readFileSync(0,'utf8')))));
