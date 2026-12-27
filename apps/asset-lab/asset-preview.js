// Lazily loaded. One on-demand WebGL context, shared by every expanded row.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {houseInput} from './packages/catalogue/bindings.js';
import {construction} from './assets/architecture/batch.js';
import {resolveHouse} from './assets/architecture/resolve.js';
import {buildHouse} from './assets/architecture/house.js';
import {frame} from './assets/architecture/components.js';
import {buildFront} from './assets/architecture/townhouse.js';
import {finishLibrary} from './assets/materials/architecture.js';
import {civicLibrary,civicTile} from './assets/materials/civic.js';
import {makeTile} from './assets/materials/tile.js';
import {surfaceMaps} from './assets/materials/mesh.js';
import {gardenShrub} from './assets/vegetation/garden.js';
import {bladeLevels} from './assets/vegetation/leaf-clusters.js';
import {buildTree} from './assets/vegetation/growth.js';
import {createMaterials} from './assets/vegetation/materials.js';
import {variants} from './assets/vegetation/catalog.js';
import {buildPatch} from './assets/ground/index.js';
import {createAsset} from './assets/household/catalog.js';
import {furnish} from './assets/household/households.js';
import {surface,enableTextures} from './assets/household/surfaces.js';

function subject(api,selection){
  const {asset,parameters:p}=api.resolve(selection);
  const {entry:{export:builder,key},era}=api.get(asset);
  const root=new T.Group();
  if(builder==='buildTree'){
    const tree=buildTree(key,p.size,createMaterials(key),variants.indexOf(p.shape));
    const g=tree.leaves.geometry,{position,uv}=g.attributes;
    // The same coarse leaf mesh as distant street trees. Preserve every attachment.
    if(!tree.info.conifer){
      const lod=bladeLevels(position.array,uv.array,g.index.array)[0];
      g.setIndex(Array.from(lod.index,i=>lod.keep[i]));
      g.scale(lod.stretch,1,1);
    }
    return tree;
  }
  if(builder==='buildPatch')return buildPatch(key,p);
  if(builder==='createAsset'){
    enableTextures();
    const {style,...config}=p;
    return style==null?{root:createAsset(key,config)}:furnish(key,config,style);
  }
  if(['buildHouse','buildFront','gardenShrub'].includes(builder)){
    const batch=construction();
    if(builder==='buildHouse'){
      const [spec,opts]=houseInput(api,selection,{id:'study',year:Number(era),source:'preview'});
      buildHouse(batch,resolveHouse(spec,opts));
    }else if(builder==='buildFront')buildFront(batch,{...p,type:key,line:[[-8,0],[8,0]]});
    else gardenShrub(frame(batch),'study',key,p);
    const lib=builder==='buildFront'?civicLibrary():finishLibrary();
    batch.finish(root,lib.regular??lib);
    if(lib.regular)lib.apply(root);
    return {root,dispose:()=>lib.dispose()};
  }
  const wall=builder!=='makeTile',plane=new T.PlaneGeometry(1.2,1.2);
  plane.userData.metric=true;
  const material=builder==='surface'?(enableTextures(),surface(p.name)):new T.MeshStandardMaterial({side:T.DoubleSide});
  const mesh=new T.Mesh(plane,material);
  let lib;
  if(builder==='finishMaps'){
    lib=finishLibrary();
    material.color.setHex(0xceb99e);
    lib.apply(mesh,key,p);
  }else if(builder==='makeTile'){
    const partner=p.partner?api.get(p.partner).entry.key:null;
    Object.assign(material,surfaceMaps(makeTile(key,{...p,partner})));
  }else if(builder==='civicTile'){
    Object.assign(material,surfaceMaps(civicTile(key,512)));
  }
  if(!wall)mesh.rotation.x=-Math.PI/2;
  root.add(mesh);
  return {root,plane:wall?'vertical':'horizontal',dispose:()=>lib?.dispose()};
}

let renderer;
export function prepare(container){
  renderer??=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.1;
  const canvas=renderer.domElement;
  container.replaceChildren(canvas);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.01,500);
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;
  const sun=new T.DirectionalLight(0xfff2d2,2.6);
  sun.position.set(-4,7,5);
  scene.add(sun,new T.HemisphereLight(0xd5ebff,0xf6ebd2,1.85));
  let frameId;
  const render=()=>{
    if(frameId!=null)return;
    frameId=requestAnimationFrame(()=>{frameId=null;renderer.render(scene,camera)});
  };
  controls.addEventListener('change',render);
  function resize(){
    const {clientWidth:w,clientHeight:h}=container;
    if(!w||!h)return;
    if(camera.aspect===w/h&&renderer.getSize(new T.Vector2()).equals(new T.Vector2(w,h)))return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    render();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(container);
  let current;
  function clear(){
    if(!current)return;
    current.root.removeFromParent();
    current.root.traverse(o=>{
      o.geometry?.dispose();
      if(o.isInstancedMesh)o.dispose();
      if(o.material)for(const m of [o.material].flat()){
        for(const tex of new Set(Object.values(m)))if(tex?.isTexture)tex.dispose();
        m.dispose();
      }
    });
    current.dispose?.();
    current=null;
  }
  function show(api,selection){
    const next=subject(api,selection);
    clear();
    current=next;
    scene.add(next.root);
    resize();
    const box=new T.Box3().setFromObject(next.root);
    if(box.isEmpty())throw Error('Empty model');
    const size=box.getSize(new T.Vector3()),target=box.getCenter(new T.Vector3());
    const direction=next.plane==='vertical'?[.12,.13,1]:next.plane?[.12,1,.24]:[.57,.36,1];
    const axis=new T.Vector3(...direction).normalize();
    const scale=Math.max(size.x,size.y,size.z);
    controls.target.copy(target);
    camera.position.copy(target).addScaledVector(axis,scale*3);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    const t=Math.tan(T.MathUtils.degToRad(camera.fov/2));
    let d=0;
    const inv=camera.quaternion.clone().invert();
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
      const v=new T.Vector3(x,y,z).sub(target).applyQuaternion(inv);
      d=Math.max(d,v.z+Math.max(Math.abs(v.x)/camera.aspect,Math.abs(v.y))/t);
    }
    camera.near=scale*.001;camera.far=scale*50;
    camera.position.copy(target).addScaledVector(axis,d*1.09);
    camera.updateProjectionMatrix();
    controls.minDistance=scale*.04;controls.maxDistance=d*4;
    controls.update();controls.saveState();render();
  }
  return {show,reset:()=>controls.reset(),dispose(){
    observer.disconnect();cancelAnimationFrame(frameId);controls.dispose();clear();canvas.remove();
  }};
}
