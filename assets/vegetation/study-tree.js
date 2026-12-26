import * as T from 'three';
import {buildTree} from './growth.js';
import {bladeLevels} from './leaf-clusters.js';

// Keep the specimen, branch endpoints and every leaf attachment. Both
// renderers use the same reduced blade from the tree library.
export function gardenTree(kind,variant,x,z,height){
  const material=c=>new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.84,vertexColors:true});
  const {root,leaves,info}=buildTree(kind,'small',{bark:material(0x624732),
    wood:material(0x644b34),foliage:material(0x729343)},variant);
  const blade=leaves.geometry,{position,uv}=blade.attributes;
  const level=bladeLevels(position.array,uv.array,blade.index.array)[0];
  const count=level.keep.length,xyz=new Float32Array(leaves.count*count*3),rgb=new Float32Array(xyz.length);
  const indices=new Uint32Array(leaves.count*level.index.length);
  const c=new T.Color(),v=new T.Vector3(),m=new T.Matrix4();
  for(let i=0;i<leaves.count;i++){
    leaves.getMatrixAt(i,m);leaves.getColorAt(i,c);
    for(let k=0;k<count;k++){
      const start=(i*count+k)*3;
      v.fromBufferAttribute(position,level.keep[k]).applyMatrix4(m).toArray(xyz,start);
      c.toArray(rgb,start);
    }
    for(let k=0;k<level.index.length;k++)indices[i*level.index.length+k]=i*count+level.index[k];
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('color',new T.BufferAttribute(rgb,3));
  g.setIndex(new T.BufferAttribute(indices,1));g.computeVertexNormals();
  const canopy=new T.Mesh(g,leaves.material);
  canopy.castShadow=canopy.receiveShadow=true;canopy.name='Leaves';
  root.remove(leaves);leaves.dispose();blade.dispose();root.add(canopy);
  root.scale.setScalar(height/info.height);root.position.set(x,0,z);
  root.rotation.y=variant*2.4+x*.35;
  return root;
}
