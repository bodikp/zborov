import * as T from 'three';
import {bladeLevels} from '../../assets/vegetation/leaf-clusters.js';

// Only screen-space cuts guarantee a small projected blade. Standalone
// geometry can be inspected close up and keeps the denser limits.
export function screenBladeLevels(position, uv, index) {
  return bladeLevels(position, uv, index, 6, 3);
}

export function crownBounds(spheres, length) {
  // Position attributes cover one blade. Supply the full crown bound to
  // Three so each shadow camera can cull independently of the eye.
  const bounds = new T.Sphere(), cluster = new T.Sphere();
  for(let i=0;i<spheres.length;i+=4){
    cluster.center.fromArray(spheres,i);
    cluster.radius=spheres[i+3]+2*length;
    bounds.union(cluster);
  }
  return bounds;
}

export function createPlantStream() {
  const matrix=new T.Matrix4(),scale=new T.Vector3(),tinting=new T.Color();
  // A tile only grows by appending roots. Cache its immutable transforms
  // and copy the chosen prefix directly into the GPU-facing arrays.
  const prepared = new WeakMap();
  return function stream(mesh,runs) {
    let offset=0;
    for (const {items,count} of runs) {
      let data=prepared.get(items);
      if (!data || data.size < count) {
        const size=items.length/9;
        data={size,matrices:new Float32Array(size*16),colors:new Float32Array(size*3)};
        for(let i=0;i<size;i++){
          const j=i*9;
          matrix.makeRotationY(items[j+3]).scale(scale.set(items[j+4],items[j+5],items[j+4]))
            .setPosition(items[j],items[j+1],items[j+2]).toArray(data.matrices,i*16);
          tinting.fromArray(items,j+6).toArray(data.colors,i*3);
        }
        prepared.set(items,data);
      }
      mesh.instanceMatrix.array.set(data.matrices.subarray(0,count*16),offset*16);
      mesh.instanceColor.array.set(data.colors.subarray(0,count*3),offset*3);
      offset+=count;
    }
    for (const a of [mesh.instanceMatrix,mesh.instanceColor]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0,offset*a.itemSize);
      a.needsUpdate=true;
    }
  };
}

export function backgroundStands(root, forests, mat) {
  // These instances surround the plot and cast no shadows. Cull their
  // actual transformed bounds, keeping one draw per form and stable tints.
  const frustum = new T.Frustum(), clip = new T.Matrix4();
  for (const stand of forests) {
    const { geo, trees } = stand;
    geo.computeBoundingSphere();
    stand.bounds = trees.map(([m]) => geo.boundingSphere.clone().applyMatrix4(m));
    stand.order = trees.map((_,i)=>i);
    const o = new T.InstancedMesh(geo, mat, trees.length);
    o.name = 'Distant woodland';
    trees.forEach(([m, c], i) => {
      o.setMatrixAt(i, m);
      o.setColorAt(i, c);
    });
    stand.mesh = o;
    o.frustumCulled = false;
    root.add(o);
  }
  return camera => {
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(root.matrixWorld);
    frustum.setFromProjectionMatrix(clip);
    for (const {mesh, trees, bounds, order} of forests) {
      let count = 0, changed = false;
      for (let i=0; i<trees.length; i++) {
        if (!frustum.intersectsSphere(bounds[i])) continue;
        if (order[count] !== i) {
          order[count] = i;
          mesh.setMatrixAt(count,trees[i][0]);
          mesh.setColorAt(count,trees[i][1]);
          changed = true;
        }
        count++;
      }
      mesh.count = count;
      mesh.visible = count > 0;
      if (changed) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }
  };
}

// Resolve the largest nearby crowns as their original specimens. Keep
// separate transforms even for repeated IDs. A loading tree retains its
// own atlas image until its mesh is ready.
export function visibleCrowns(candidates, resident, projected, full, limit = 8) {
  const size = t => projected * t.h / Math.max(.1, t.distance);
  const score = t => size(t) * (resident.has(t) ? 1.15 : 1);
  return candidates.filter(t => full || score(t) >= .28 || t.distance < t.promoteAt)
    .sort((a,b) => score(b)-score(a) || a.rank-b.rank).slice(0,limit);
}
