// Index the already graded walking surfaces. The assembly selects public
// faces, the walker still owns access, slope, clearance and water crossings.
import {BufferGeometry,Float32BufferAttribute,Ray,Vector3,FrontSide,DoubleSide} from 'three';
import {MeshBVH} from 'three-mesh-bvh';

export function groundSupport({bothSides=false}={}){
  let faces=[],index;
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0));
  function top(a,b,c,d=c){
    faces.push(...a,...b,...c);
    if(c!==d)faces.push(...a,...c,...d);
  }
  function include(mesh,accept,bounds){
    const {attributes:{position},index, userData:{parts=[]}}=mesh.geometry;
    const vertex=i=>new Vector3().fromBufferAttribute(position,index?index.getX(i):i).toArray();
    let part=-1;
    for(let k=0;k<(index?.count??position.count);k+=3){
      while(parts[part+1]?.first<=k/3)part++;
      if(!accept(parts[part]?.id))continue;
      const a=vertex(k),b=vertex(k+1),c=vertex(k+2);
      if(bounds&&(Math.max(a[0],b[0],c[0])<bounds.x0||Math.min(a[0],b[0],c[0])>bounds.x1||
        Math.max(a[2],b[2],c[2])<bounds.z0||Math.min(a[2],b[2],c[2])>bounds.z1))continue;
      top(a,b,c);
    }
  }
  function height(x,z,ceiling){
    if(!index){
      if(!faces.length)return;
      const geometry=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(faces,3));
      index=new MeshBVH(geometry);
      faces=null;
    }
    ray.origin.set(x,ceiling??index.geometry.boundingBox.max.y+1,z);
    return index.raycastFirst(ray,bothSides?DoubleSide:FrontSide)?.point.y;
  }
  return {top,include,height};
}
