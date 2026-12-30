// Prepare a standalone body for the standard Lab rig. No runtime photo dependencies.
import {panels,panelEdges} from './panels.mjs';
import * as T from 'three';

const wheel=/^(Tyre|Wheel_(barrel|centre|chrome|dish|rim|spoke)|Hub_symbol)$/;
const label = {polycarbonate:'headlamp lens','red acrylic':'stop light',cloth:'upholstery'};

// Bake source transforms once, batching by material and joint. Each wheel mesh
// in the authored cage includes both sides of the axle after mirror evaluation.
export function prepare(scene) {
  scene.updateMatrixWorld(true);
  const edges=panelEdges();
  const batches=new Map(), materials=new Map();
  const body=new T.Group();
  body.name='golf';
  function emit(material,joint,tri) {
    const key=material.uuid+'|'+joint;
    if(!batches.has(key)) batches.set(key,{material,joint,positions:[],normals:[],uv:[]});
    const batch=batches.get(key);
    for(const p of tri){
      batch.positions.push(p[0],p[1],p[2]);
      batch.normals.push(p[3],p[4],p[5]);
      batch.uv.push(p[6]??0,p[7]??0);
    }
  }
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const name=mesh.name.replace(/_?\d+$/,'');
    if(name==='Specimen_registration')return;
    const source=mesh.material;
    if(!materials.has(source)){
      const m=source.clone();
      m.name=label[m.name]??m.name;
      materials.set(source,m);
    }
    const mat=materials.get(source);
    const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    const {position:p,normal:n,uv}=geometry.attributes;
    const v=Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),uv?.getX(i)??0,uv?.getY(i)??0]);
    const index=geometry.index;
    for(let i=0;i<(index?.count??p.count);i+=3){
      const tri=[i,i+1,i+2].map(j=>v[index?index.getX(j):j]);
      const [x,,z]=tri[0];
      let joint='';
      if(wheel.test(name)){
        const axle=x>0?1.2295:-1.3485;
        const track=x>0?.765:.776;
        joint='wheel:'+axle+':0.315:'+Math.sign(z)*track;
      }
      if(joint)emit(mat,joint,tri);
      else panels(name,tri,(part,face)=>{
        if(part&&['Wing_and_side_skin','Bonnet_and_shoulder','Tailgate'].includes(name))edges.add(part,face);
        emit(mat,part,face);
      });
    }
    geometry.dispose();
  });
  const enamel=[...materials.values()].find(m=>m.name==='enamel');
  edges.close((joint,face)=>emit(enamel,joint,face));
  for(const {positions,normals,uv,material,joint} of batches.values()){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const mesh=new T.Mesh(geometry,material);
    mesh.name=material.name;
    mesh.userData.joint=joint;
    mesh.castShadow=mesh.receiveShadow=true;
    body.add(mesh);
  }
  return body;
}
