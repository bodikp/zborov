// For subpixel foliage, sample one blade in each group and conserve the
// projected area of that group. Keep the blade centre and the original
// vertex normals. Uses the expanded coarse blade layout of gardenTree.
import * as T from 'three';

export function distantCrown(g,blade,stride=5){
  const width=blade.keep.length,src=g.attributes.position;
  const count=Math.floor(src.count/(stride*width));
  const a=new Float32Array(3*count*width),c=new Float32Array(a.length),n=new Float32Array(a.length);
  const indices=new Uint32Array(count*blade.index.length);
  const mid=new T.Vector3(),v=new T.Vector3();
  for(let i=0;i<count;i++){
    const first=(stride*i+(i*17%stride))*width;
    mid.set(0,0,0);
    for(let j=0;j<width;j++)mid.add(v.fromBufferAttribute(src,first+j));
    mid.divideScalar(width);
    for(let j=0;j<width;j++){
      const off=(i*width+j)*3;
      v.fromBufferAttribute(src,first+j).sub(mid).multiplyScalar(Math.sqrt(stride)).add(mid).toArray(a,off);
      v.fromBufferAttribute(g.attributes.color,first+j).toArray(c,off);
      v.fromBufferAttribute(g.attributes.normal,first+j).toArray(n,off);
    }
    for(let k=0;k<blade.index.length;k++)indices[i*blade.index.length+k]=i*width+blade.index[k];
  }
  const result=new T.BufferGeometry();
  for(const [key,data] of Object.entries({position:a,color:c,normal:n}))
    result.setAttribute(key,new T.BufferAttribute(data,3));
  result.setIndex(new T.BufferAttribute(indices,1));
  return result;
}
