import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Batch fixed and moving parts separately, preserving their rig ownership.
export function panelKit(car,joint){
  const groups=[new Map(),new Map()];
  function mesh(g,m,moving=false){
    const group=groups[Number(moving)];
    if(!group.has(m))group.set(m,[]);
    g.deleteAttribute('uv');
    group.get(m).push(g);
  }
  function emit(g,m,moving){
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const o=new T.Mesh(g,m);
    if(moving)o.userData.joint=joint;
    o.castShadow=o.receiveShadow=true;
    car.add(o);
  }
  function patch(m,w,h,point,moving=false){
    const g=new T.BufferGeometry(),xyz=[],indices=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      xyz.push(...point(i/w,j/h));
      const a=j*(w+1)+i;
      if(i<w&&j<h)indices.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    mesh(g,m,moving);
  }
  function tube(m,r,point,moving=false){
    const path=new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>new T.Vector3(...point(i/32))));
    mesh(new T.TubeGeometry(path,48,r,8),m,moving);
  }

  function finish(){
    for(const [moving,batch] of groups.entries())for(const [m,parts] of batch){
      emit(parts.length===1?parts[0]:mergeGeometries(parts),m,moving);
    }
  }
  return {mesh,tube,patch,finish};
}
