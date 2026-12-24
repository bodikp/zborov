import * as T from 'three';
import {shot} from '../../packages/renderer/shot.js';
import {makeHeight, landMesh, H} from '../../packages/world/land.js';
import {makeCastle} from '../../packages/world/ruin.js';
import {choose} from '../../packages/world/fabric.js';
import {castle} from '../../packages/world/fortress.js';
import {settlement} from '../../packages/world/valley.js';
import {at,grid} from '../../packages/world/atlas.js';
import {roadField} from '../../packages/world/roads.js';
import {buildTree} from '../../assets/vegetation/growth.js';
import {createMaterials} from '../../assets/vegetation/materials.js';
export const presets=[
 ['Zborov · 2026',0,212,2140,2026],['Námestie · 2026',54,89,260,2026],
 ['Hlavná · 2026',149,154,94,2026],['Makovica · 2026',0,0,205,2026],
 ['Makovica · 1680',0,0,196,1680],['Zborov · 1955',34,94,685,1955],
];
export function createScene(arrays){
 globalThis.assets={};
 for(const [i,key] of ['ground','valley'].entries()){
   const bytes=new Uint8Array(arrays[i]);let b='';
   for(let k=0;k<bytes.length;k+=8192)b+=String.fromCharCode(...bytes.subarray(k,k+8192));
   globalThis.assets[key+'.bin']=','+btoa(b);
 }
 makeHeight(arrays[2]);
 const scene=new T.Scene(),light=new T.DirectionalLight(0xffefd4,2.6);
 light.position.set(320,540,200);scene.background=new T.Color(0xc2d8dc);
 scene.fog=new T.FogExp2(0xc2d8dc,.000235);
 scene.add(light,new T.HemisphereLight(0xf5f6f0,0xbeb49a,1.77));
 const stone=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xb4a389});
 makeCastle(scene,stone,stone);castle({});
 const field=roadField(),ground=new T.MeshStandardMaterial({color:0x94a96a,side:T.DoubleSide});
 const hill=landMesh(T,ground),uv=hill.geometry.attributes.uv,xyz=hill.geometry.attributes.position;
 for(let i=0;i<uv.count;i++){
  const [u,v]=grid(xyz.getX(i),xyz.getZ(i));uv.setXY(i,(u+1000)/2000,(v+900)/2304);
 }
 ground.onBeforeCompile=s=>{
  s.uniforms.roadMask={value:field.tex};
  s.vertexShader='varying vec2 villageUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvillageUV=uv;');
  s.fragmentShader='varying vec2 villageUV;uniform sampler2D roadMask;\n'+s.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\n float f=texture2D(roadMask,clamp(villageUV,0.,1.)).r; if(all(greaterThan(villageUV,vec2(0.))) && all(lessThan(villageUV,vec2(1.)))) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.30,.28),smoothstep(.1,.76,f));');
 };
 scene.add(hill);
 const town=settlement(scene,{surveyOnly:true},{clear:field.clear,paint(l,year){
  field.build(l.layout,year);l.gardens.visible=false;
  if(l.crowns)return;
  // One survey point per crown. The nearest square tree uses the Lab's oak recipe.
  const crown=l.crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial(),l.groves.length);
  const obj=new T.Object3D();l.parent.add(crown);
  const near=l.groves.reduce((a,g,i)=>Math.hypot(g[0]-54,g[1]-89)<Math.hypot(l.groves[a][0]-54,l.groves[a][1]-89)?i:a,0);
  let count=0;
  for(const [i,[u,v,h]] of l.groves.entries()){
   const [x,z]=at(u,v),y=H(x,z);
   if(year===2026 && i===near){
    const tree=buildTree('oak','small',createMaterials('oak'));
    tree.root.scale.setScalar(h/tree.info.height);tree.root.position.set(x,y,z);l.parent.add(tree.root);continue;
   }
   obj.position.set(x,y+h*.59,z);obj.scale.set(h*.315,h*.42,h*.345);obj.rotation.y=i*2.4;
   obj.updateMatrix();crown.setMatrixAt(count,obj.matrix);
   crown.setColorAt(count++,new T.Color().setHSL(.212+.048*Math.sin(i*3.7),.29,.28+.06*Math.sin(i*1.7)));
  }
  crown.count=count;
 }});
 return {scene,hill,field,select(i,aspect){
   let [name,u,v,w,year]=presets[i],isCastle=i===3||i===4;
   town.select(isCastle?1680:year);choose(year);
   const [x,z]=isCastle?[0,0]:at(u,v),y=isCastle?5:H(x,z)+3;
   const d=w*Math.max(1,1/aspect);
   return shot({eye:[x+d*.32,y+d*.85,z+d*.72],target:[x,y,z],fov:46,aspect});
 }};
}
