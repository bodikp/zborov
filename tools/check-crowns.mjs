// Compare the former resized-medium proxy against a projection of the
// actual destination tree. Same projection, root, orientation and raster
// density for both masks. This isolates age/seed mismatch from lighting,
// perspective, GPU filtering, depth slices and the transition itself.
import { species } from '../assets/vegetation/catalog.js';
import { buildTree, disposeTree } from '../assets/vegetation/growth.js';
import { project } from './thumbnails.mjs';

function compare(kind, variant) {
  const medium = buildTree(kind, 'medium', {}, variant);
  const large = buildTree(kind, 'large', {}, variant);
  const forms = species[kind].forms;
  const sx = forms[2].radius / forms[1].radius;
  const sy = forms[2].height / forms[1].height;
  const width = ({ bounds: { min, max } }) => 2.04 * Math.max(-min.x, max.x, -min.z, max.z);
  const w = Math.max(width(medium) * sx, width(large));
  const h = 1.025 * Math.max(medium.bounds.max.y * sy, large.bounds.max.y);
  const overlap = (view) => {
    const a = project(medium, w / sx, h / sy, view)[0];
    const b = project(large, w, h, view)[0];
    let intersection = 0,
      union = 0;
    for (let i = 3; i < a.length; i += 4) {
      const left = a[i] >= 0.32 * 255,
        right = b[i] >= 0.32 * 255;
      if (left || right) union++;
      if (left && right) intersection++;
    }
    return ((100 * intersection) / union).toFixed(1) + '%';
  };
  console.log(large.info.id, 'front', overlap(0), 'side', overlap(1));
  disposeTree(medium);
  disposeTree(large);
}

console.log('Projected crown mask overlap (intersection / union)');
for (const kind of ['pear', 'beech']) compare(kind, 2);

if(process.argv.includes('--atlas')){
  const {readFileSync}=await import('node:fs');
  const {trees}=await import('../assets/vegetation/catalog.js');
  const {default:assert}=await import('node:assert/strict');
  const {forms,cols,rows}=JSON.parse(readFileSync('dist/atlas.json'));
  const occupied=new Set();
  assert.equal(Object.keys(forms).length,trees.length);
  for(const tree of trees){
    const {tile,w,h}=forms[tree.id];
    assert(w>0&&h>0&&Number.isInteger(tile)&&tile>=0&&tile+11<=cols*rows,tree.id);
    for(let i=tile;i<tile+11;i++){
      assert(!occupied.has(i),tree.id);
      occupied.add(i);
    }
  }
  console.log(trees.length,'unique specimens,',occupied.size,'distinct projections');
}
