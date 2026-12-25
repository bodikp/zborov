import * as T from 'three';

// Compile static pieces with the same material into a single draw. Keep the
// named hierarchy for export. Room objects are separate picking targets.
function batch(parts, parent) {
  const byMaterial = new Map();
  for (const part of parts) part.traverseVisible(mesh=>{
    if(!mesh.isMesh)return;
    const m=mesh.material;
    if(!byMaterial.has(m))byMaterial.set(m,[]);
    byMaterial.get(m).push(mesh);
  });
  for(const [mat,meshes] of byMaterial){
    let n=0,t=0;
    for(const o of meshes){
      const g=o.geometry;
      n+=g.attributes.position.count;
      t+=g.index?.count??g.attributes.position.count;
    }
    const P=new Float32Array(n*3), N=new Float32Array(n*3), U=new Float32Array(n*2);
    const I=n>=65535?new Uint32Array(t):new Uint16Array(t);
    let start=0,index=0;
    const p=new T.Vector3(),nm=new T.Matrix3();
    for(const {geometry:g,matrixWorld:m} of meshes){
      const {position,normal,uv}=g.attributes;
      nm.getNormalMatrix(m);
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).applyMatrix4(m).toArray(P,(i+start)*3);
        p.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize().toArray(N,(i+start)*3);
        if(uv){ U[2*(start+i)]=uv.getX(i); U[2*(start+i)+1]=uv.getY(i) }
      }
      const count=g.index?.count??position.count;
      for(let i=0;i<count;i++)I[index++]=start+(g.index?g.index.getX(i):i);
      start+=position.count;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(P,3));
    g.setAttribute('normal',new T.BufferAttribute(N,3));
    g.setAttribute('uv',new T.BufferAttribute(U,2));
    g.setIndex(new T.BufferAttribute(I,1));
    const o=new T.Mesh(g,mat);
    o.castShadow=!mat.transparent;
    o.receiveShadow=true;
    parent.add(o);
  }
}

export function display({root,items},plan=false){
  root.updateMatrixWorld(true);
  const result=new T.Group();
  batch(root.children.filter(o=>!items.includes(o)&&!(plan&&o.name==='roof')),result);
  for(const item of items){
    const pickable=new T.Group();
    pickable.userData.item=item.userData.asset;
    pickable.userData.instance=item.userData.instance;
    batch([item],pickable);
    result.add(pickable);
  }
  return result;
}

export function fitDistance(bounds,camera,aspect,padding=1.16){
  const inv=camera.quaternion.clone().invert();
  const d=bounds.getSize(new T.Vector3()).multiplyScalar(.5);
  const slope=padding/Math.tan(T.MathUtils.degToRad(camera.fov/2));
  let r=0;
  for(const x of [-d.x,d.x])for(const y of [-d.y,d.y])for(const z of [-d.z,d.z]){
    const p=new T.Vector3(x,y,z).applyQuaternion(inv);
    r=Math.max(r,p.z+Math.max(Math.abs(p.y),Math.abs(p.x)/aspect)*slope);
  }
  return r;
}
