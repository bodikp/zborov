// Retain each original attachment and tint, but restore the curved leaf
// margins on trees that overhang the approach to the two church portals.
import * as T from 'three';
import {leafGeometry} from '../vegetation/geometry.js';
import {bladeLevels} from '../vegetation/leaf-clusters.js';

function refine(crown,kind){
  const blade=leafGeometry(kind),src=blade.attributes.position;
  const [coarse,,fine]=bladeLevels(src.array,blade.attributes.uv.array,blade.index.array);
  const {position,color}=crown.attributes;
  const n=position.count/coarse.keep.length;
  const count=fine.keep.length,positions=new Float32Array(n*count*3);
  const colours=new Float32Array(positions.length),indices=new Uint32Array(n*fine.index.length);
  // Four non-coplanar anchors recover the original nonuniform blade
  // transform. Use the base, tip and widest points on the two margins.
  const anchors=[0,1,2,3].map(axis=>{
    const scores=coarse.keep.map(i=>[ -src.getY(i)-Math.abs(src.getX(i)),
      src.getY(i),-src.getX(i),src.getX(i)][axis]);
    return scores.indexOf(Math.max(...scores));
  });
  function frame(attr,ids){
    const [o,a,b,c]=ids.map(i=>new T.Vector3().fromBufferAttribute(attr,i));
    return new T.Matrix4().makeBasis(a.sub(o),b.sub(o),c.sub(o)).setPosition(o);
  }
  const inverse=frame(src,anchors.map(i=>coarse.keep[i])).invert();
  const v=new T.Vector3();
  for(let i=0;i<n;i++){
    const base=i*coarse.keep.length;
    const transform=frame(position,anchors.map(k=>k+base)).multiply(inverse);
    for(let j=0;j<count;j++){
      const offset=(i*count+j)*3;
      v.fromBufferAttribute(src,fine.keep[j]).applyMatrix4(transform).toArray(positions,offset);
      const light=.76+.36*src.getY(fine.keep[j]);
      v.fromBufferAttribute(color,base).multiplyScalar(light).toArray(colours,offset);
    }
    for(let j=0;j<fine.index.length;j++)indices[i*fine.index.length+j]=i*count+fine.index[j];
  }
  blade.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(positions,3));
  g.setAttribute('color',new T.BufferAttribute(colours,3));
  g.setIndex(new T.BufferAttribute(indices,1));
  g.computeVertexNormals();
  return g;
}

export function portalLeaves(park){
  const detailed=new Map();
  for(const tree of park.children){
    const {x,z}=tree.position;
    if(Math.min(Math.hypot(x+3,z-34),Math.hypot(x+42,z-5),Math.hypot(x+17,z+19))>8)continue;
    const leaves=tree.getObjectByName('Leaves'),g=leaves.geometry;
    if(!detailed.has(g))detailed.set(g,refine(g,tree.name.includes('oak')?'oak':'lime'));
    leaves.geometry=detailed.get(g);
  }
}
