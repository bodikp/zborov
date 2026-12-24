import {Group} from 'three';
import {assembly,defaults} from '../household/catalog.js';
import {buildTree} from '../vegetation/growth.js';
import {createMaterials} from '../vegetation/materials.js';
import {buildPatch} from '../ground/index.js';
import {landmarks} from './landmarks.js';

// Fictional validation layer. Never registers historical or collision features.
export function homestead(at,height){
  const {u,v}=landmarks.find(l=>l.id==='homestead');
  const [x,z]=at(u,v),y=height(x,z);
  const root=new Group();
  root.name='Lab · homestead';
  root.position.set(x,y,z);
  function place(node,dx,dz){
    node.position.set(dx,height(x+dx,z+dz)-y,dz);
    root.add(node);
  }
  const house=assembly('H1',defaults('H1'),defaults,true);
  place(house.root,0,-4);
  for(const [species,dx,dz,variant] of [['apple',-7,4,0],['pear',6,5,1],['cherry',-2,9,2]]){
    const tree=buildTree(species,'small',createMaterials(species),variant);
    place(tree.root,dx,dz);
  }
  place(buildPatch('yard',{seed:25}).root,1,5);
  place(buildPatch('fescue',{seed:26}).root,-5,6);
  return root;
}
