import {BufferGeometry,Float32BufferAttribute,Mesh} from 'three';

// Clip every attribute at the centre joint after fitting. Assigning triangles
// by centroid alone leaves long triangles bridging the door gap.
function leaf(source,side){
  const attributes=Object.entries(source.attributes);
  const output=attributes.map(()=>[]);
  const p=source.attributes.position;
  const count=source.index?.count??p.count;
  const at=i=>source.index?source.index.getX(i):i;
  function emit(a,b,t){
    for(const [i,[,attr]] of attributes.entries()){
      for(let j=0;j<attr.itemSize;j++){
        const v=attr.getComponent(a,j);
        output[i].push(v+t*(attr.getComponent(b,j)-v));
      }
    }
  }
  for(let i=0;i<count;i+=3){
    const poly=[];
    for(let j=0;j<3;j++){
      const a=at(i+j),b=at(i+(j+1)%3);
      const z=side*p.getZ(a),next=side*p.getZ(b);
      if(z>=0)poly.push([a,a,0]);
      if(z*next<0)poly.push([a,b,z/(z-next)]);
    }
    for(let j=2;j<poly.length;j++){
      emit(...poly[0]);
      emit(...poly[j-1]);
      emit(...poly[j]);
    }
  }
  if(!output[0].length)return;
  const g=new BufferGeometry();
  for(const [i,[name,attr]] of attributes.entries())
    g.setAttribute(name,new Float32BufferAttribute(output[i],attr.itemSize));
  g.normalizeNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

export function cargoDoors(car){
  if(car.name!=='sprinter')return;
  for(const m of [...car.children]){
    if(!m.userData.joint?.startsWith('Hatch:'))continue;
    if(m.material.name==='stop light'){
      delete m.userData.joint;
      continue;
    }
    for(const side of [-1,1]){
      const g=leaf(m.geometry,side);
      if(!g)continue;
      const door=new Mesh(g,m.material);
      // Preserve the shared Hatch control. At full travel the two free
      // edges swing backwards, each around its outboard vertical hinge.
      door.userData={...m.userData,joint:`Hatch:y:${side*1.55}:-2.9:0:${side*.918}`};
      car.add(door);
    }
    car.remove(m);
    m.geometry.dispose();
  }
}
