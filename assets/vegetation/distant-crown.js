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

// One oversized leaf can leave large gaps and triangular patches of colour.
// Spend the same triangles on more distinct attachments. Keep the base,
// widest margins and tip, conserving projected area as in the near crown.
export function streetClusters(blocks,part){
  const p=part.attributes.position.array;
  let base=0,left=0,tip=0,right=0;
  for(let i=0;i<p.length;i+=3){
    if(p[i+1]<p[base+1])base=i;
    if(p[i+1]>p[tip+1])tip=i;
    if(p[i]<p[left])left=i;
    if(p[i]>p[right])right=i;
  }
  const area=(i,j,k)=>(p[j]-p[i])*(p[k+1]-p[i+1])-(p[k]-p[i])*(p[j+1]-p[i+1]);
  let sum=0;
  for(let i=0;i<part.index.length;i+=3)
    sum+=area(3*part.index[i],3*part.index[i+1],3*part.index[i+2]);
  const stretch=sum/(area(base,right,tip)+area(base,tip,left));
  const blade={keep:[base/3,right/3,tip/3,left/3],index:[0,1,2,0,2,3],stretch};
  // Two triangles per blade, still at most 10,800 per middle-distance tree.
  return clusterCrown(blocks,part,blade,Math.max(3,Math.ceil(blocks.count/5400)));
}

// Expand one reduced blade per group of spatially ordered leaf attachments.
// This is a static instancing buffer shared by every mid-distance root of
// the same specimen. No new branch skeleton or alternate tree is authored.
export function clusterCrown(blocks,part,level,stride=7){
  const {records,count}=blocks;
  const pos=part.attributes.position.array;
  const width=level.keep.length, total=Math.ceil(count/stride);
  const xyz=new Float32Array(3*width*total),rgb=new Float32Array(xyz.length);
  const indices=new Uint32Array(total*level.index.length);
  for(let j=0;j<total;j++){
    const group=Math.min(stride,count-j*stride);
    const i=16*(j*stride+(17*j)%group),stretch=Math.sqrt(group);
    for(let k=0;k<width;k++){
      const index=level.keep[k]*3;
      const x=pos[index]*stretch*level.stretch;
      const y=(pos[index+1]-.5)*stretch+.5,z=pos[index+2]*stretch;
      for(let d=0;d<3;d++){
        const row=i+4*d,o=3*(j*width+k)+d;
        xyz[o]=records[row]*x+records[row+1]*y+records[row+2]*z+records[row+3];
        rgb[o]=records[i+12+d]*(.78+.38*pos[index+1]);
      }
    }
    for(let k=0;k<level.index.length;k++)indices[j*level.index.length+k]=j*width+level.index[k];
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('color',new T.BufferAttribute(rgb,3));
  g.setIndex(new T.BufferAttribute(indices,1));
  g.computeVertexNormals();
  return g;
}
