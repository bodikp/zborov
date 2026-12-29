import {distantCrown} from '../vegetation/distant-crown.js';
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

export function portalLeaves(park,{detail=true,stride=5,sprays}={}){
  const detailed=new Map(),distant=new Map(),crowns=[];
  for(const tree of park.children){
    const {x,z}=tree.position;
    const mesh=tree.getObjectByName('Leaves'),base=mesh.geometry;
    const kind=tree.name.includes('oak')?'oak':'lime';
    const near=Math.min(Math.hypot(x+3,z-34),Math.hypot(x+42,z-5),Math.hypot(x+17,z+19))<=8;
    if(!sprays&&detail&&near&&!detailed.has(base))detailed.set(base,refine(base,kind));
    if(sprays&&!detailed.has(base)){
      const blade=leafGeometry(kind),{position,uv}=blade.attributes;
      const [level]=bladeLevels(position.array,uv.array,blade.index.array);
      detailed.set(base,sprays(base,level,position));
      blade.dispose();
    }
    const fine=(sprays||detail&&near)?detailed.get(base):base;
    mesh.geometry=fine;
    crowns.push({x,z,kind,mesh,base,fine});
  }
  // Cycles and geometry inspection keep the original detail. Low resolution
  // cube maps and distant WebGL trees share three small crown meshes.
  function reduced(base,kind){
    if(!distant.has(base)){
      const blade=leafGeometry(kind);
      const [level]=bladeLevels(blade.attributes.position.array,blade.attributes.uv.array,blade.index.array);
      distant.set(base,distantCrown(base,level,stride));
      blade.dispose();
    }
    return distant.get(base);
  }
  return {
    select(camera){
      for(const {mesh,x,z,kind,base,fine} of crowns){
        const d=camera?Math.hypot(x-camera.position.x,z-camera.position.z)*Math.tan(camera.fov*Math.PI/360):Infinity;
        mesh.geometry=d>24?reduced(base,kind):d>(sprays?6:11)?base:fine;
      }
    },
    dispose(){
      for(const {mesh,base,fine} of crowns)mesh.geometry=sprays?base:fine;
      if(sprays)for(const g of detailed.values())g.dispose();
      for(const g of distant.values())g.dispose();
    }
  };
}
