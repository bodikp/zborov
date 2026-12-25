// Reference-scale context for the exterior studies. These are estimated
// plantings, separate from the survey and excluded from camera picking.
import * as T from 'three';
import {buildTree} from '../../assets/vegetation/growth.js';
import {frames} from '../../packages/world/heritage.js';
import {angle,at,k} from '../../packages/world/atlas.js';

function specimen(kind){
  const wood=new T.MeshStandardMaterial({color:0x403839,vertexColors:true});
  const foliage=new T.MeshStandardMaterial({color:0x465946,side:T.DoubleSide,roughness:1});
  const {root,leaves,info}=buildTree(kind,'small',{bark:wood,wood,foliage});
  // Keep the source branches and shoot transforms. The reference views see
  // the trees from tens of metres away so a tapered spray replaces each tuft.
  leaves.geometry.dispose();
  if(kind==='spruce'){
    const spray=new T.BufferGeometry();
    spray.setAttribute('position',new T.Float32BufferAttribute([
      -.24,0,0,.24,0,0,0,1.12,.08, 0,0,-.22,0,0,.22,.07,1.12,0],3));
    spray.computeVertexNormals();
    leaves.geometry=spray;
  }else root.remove(leaves);
  return {root,h:info.height};
}

export function grounds(){
  const cache=new Map(),plots=[];
  function plot(index){
    const [u,v,y,a]=frames[index],[x,z]=at(u,v),root=new T.Group();
    root.rotation.y=a+angle;
    root.scale.set(1/Math.sqrt(k),1,1/Math.sqrt(k));
    root.position.set(x,y,z);
    const paint=new Map();
    function item(geo,color,x,h,z){
      if(!paint.has(color))paint.set(color,new T.MeshStandardMaterial({color}));
      const m=new T.Mesh(geo,paint.get(color));
      m.castShadow=m.receiveShadow=true;m.position.set(x,h,z);
      root.add(m);
      return m;
    }
    function shade(x,z,w,d){
      const c=document.createElement('canvas');c.width=c.height=64;
      const ctx=c.getContext('2d'),radial=ctx.createRadialGradient(32,32,1,32,32,32);
      radial.addColorStop(0,'rgba(19,23,12,.72)');radial.addColorStop(1,'rgba(30,37,22,0)');
      ctx.fillStyle=radial;ctx.fillRect(0,0,64,64);
      const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
      const m=new T.Mesh(new T.PlaneGeometry(w,d),mat);
      m.position.set(x,0,z);m.rotation.x=-Math.PI/2;root.add(m);
    }
    function tree(kind,x,z,h,width=1){
      if(!cache.has(kind))cache.set(kind,specimen(kind));
      const t=cache.get(kind),m=t.root.clone();
      m.position.set(x,-.05,z);m.scale.set(width,1,width).multiplyScalar(h/t.h);m.rotation.y=x*3+z;
      root.add(m);shade(x,z,h*.85,h*.75);
    }
    function lamp(x,z,h){
      item(new T.CylinderGeometry(.047,.089,h,10),0x5f676a,x,h/2,z);
      item(new T.SphereGeometry(.34,16,8),0x454845,x,h,z+.2).scale.set(.65,.28,1);
    }
    if(index){
      // R38, two narrow evergreens behind the low wall and a bare tree.
      tree('spruce',-16,4.4,7.6,.61);tree('spruce',-16,8.9,7.2,.54);
      tree('oak',-12,33.6,14.5,1.18);
      tree('birch',11,16,9.3);
      tree('birch',-4,-25,12);
      lamp(-30,8.1,9.5);
      const wall=new T.InstancedMesh(new T.BoxGeometry(.44,.241,.598),new T.MeshStandardMaterial(),104);
      const stone=new T.Matrix4(),tone=new T.Color();
      for(let j=0;j<4;j++)for(let i=0;i<26;i++){
        const q=Math.sin(i*13+j*29);
        wall.setMatrixAt(j*26+i,stone.makeTranslation(-22+.024*q,.12+j*.242,5.38+.6*i+j%2*.29));
        wall.setColorAt(j*26+i,tone.set(0x806246).multiplyScalar(.84+.34*q));
      }
      wall.receiveShadow=wall.castShadow=true;
      root.add(wall);
      shade(-22,13,2.2,24);
    }else{
      // S21 and S22 are opposite obliques of this same entrance.
      tree('spruce',1.7,17.6,16);
      tree('spruce',-14.6,-17.9,9.4);
      tree('oak',-15,-16.4,13);
      tree('birch',-12.5,-17.3,10);
      tree('birch',16,15,11.5);
      lamp(-17.4,9.5,5.6);
      lamp(-20,-10.35,6);
      for(const z of [-11,-8.75]){
        for(const s of [-1,1])item(new T.BoxGeometry(.043,1.81,.044),0x53565a,-19,.905,z+s*.53);
        item(new T.BoxGeometry(.086,.91,1.2),z===-11?0x535465:0xb4b4aa,-19,1.33,z);
        for(let i=0;i<5;i++)item(new T.BoxGeometry(.01,.022,.77-i*.038),
          z===-11?0x8c8a95:0x838382,-19.045,1.65-.073*i,z);
      }
    }
    return root;
  }
  const root=new T.Group();
  return {root,show(i,visible){
    root.visible=visible;
    if(!visible)return;
    if(!plots[i])root.add(plots[i]=plot(i));
    plots.forEach((p,j)=>p.visible=i===j);
  }};
}
