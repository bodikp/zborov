import {sunSky,displaySize,createRenderer,displayProfile,present} from './rendering.js';
import {heritageBuilder,zborovBuilder} from './asset-views.js';
import {applyView} from './renderer/shot.js';
import {cameraShot} from './photo-fit.js';
import {vehicle} from './assets/vehicles/transport.js';
import {setVehiclePose} from './assets/vehicles/options.js';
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

async function subject(api,selection,context){
  const {view}=context;
  const {asset,parameters:p}=api.resolve(selection);
  const {entry,era}=api.get(asset);
  const {export:builder,key}=entry;
  const root=new T.Group();
  if(builder===zborovBuilder){
    // This module is bundled by build-world along with the survey's painter.
    const {landmarkAsset}=await import('./landmark-asset.js');
    return landmarkAsset({...context,entry:{id:key,year:entry.year??era}});
  }
  if([heritageBuilder,'person','hen','frame','gateway','buildEdge'].includes(builder)){
    const {specimen}=await import('./specimen.js');
    return specimen(builder,key,p,root,context);
  }
  if(entry.module){
    const mod=await import('./'+entry.module);
    if(mod.assembleLandmark)return mod.assembleLandmark(root,{redraw:context.notify});
    const b=construction(),lib=civicLibrary();
    const draw=mod[builder];
    if(typeof draw!=='function')throw Error('Missing model builder '+builder);
    const presov=asset.startsWith('landmark.sk.presov.');
    const batch=presov?(await import('./assets/architecture/wall-weathering.js')).weathered(b):b;
    draw(batch);
    b.finish(root,lib.regular,{label:key});
    lib.apply(root);
    let finishes;
    if(presov){
      const {mineralSurfaces}=await import('./assets/materials/mineral-surfaces.js');
      const {applyPresovGlass}=await import('./assets/materials/presov.js');
      finishes=mineralSurfaces();
      finishes.apply(root);
      applyPresovGlass(root,asset);
    }
    return {root,dispose(){finishes?.dispose();lib.dispose()}};
  }
  if(builder==='cast'){
    const {loadCast}=await import('./cast-view.js');
    const {cast}=await import('./assets/life/cast.js');
    const entry=cast.flatMap(f=>f.entries).find(e=>e.id===key);
    const body=await loadCast({...context,entry,options:p});
    body.setup(view==='model'?'body':view);
    return body;
  }
  if(builder==='buildTree'){
    const tree=buildTree(key,p.size,createMaterials(key),variants.indexOf(p.shape));
    const g=tree.leaves.geometry,{position,uv}=g.attributes;
    // Keep every attachment. Close inspections use the original leaf mesh.
    if(!tree.info.conifer&&view==='model'){
      const lod=bladeLevels(position.array,uv.array,g.index.array)[0];
      g.setIndex(Array.from(lod.index,i=>lod.keep[i]));
      g.scale(lod.stretch,1,1);
    }
    return tree;
  }
  if(builder==='vehicle'){
    const body=vehicle(key,!!context.match,context.match?.subject??{});
    if(context.match?.subject)body.traverse(m=>{
      if(m.material?.name==='enamel')m.material.color.set(context.match.subject.paint);
    });
    setVehiclePose(body,context.match?.actions);
    return {root:body};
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
  if(!['makeTile','civicTile','finishMaps','surface'].includes(builder))throw Error('Unsupported model '+builder);
  const wall=builder!=='makeTile';
  const solid=['sphere','block'].includes(view);
  const plane=view==='sphere'?new T.SphereGeometry(.68,80,48):
    view==='block'?new T.BoxGeometry(1.15,1.15,1.15):new T.PlaneGeometry(1.2,1.2);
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
  if(!wall&&!solid)mesh.rotation.x=-Math.PI/2;
  root.add(mesh);
  return {root,plane:solid?null:wall?'vertical':'horizontal',dispose:()=>lib?.dispose()};
}

let renderer;
export function prepare(container,match=null){
  renderer??=createRenderer(T,'outdoor',{antialias:true,alpha:true});
  displayProfile(renderer,T,1.1);
  const canvas=renderer.domElement;
  container.replaceChildren(canvas);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.01,500);
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;
  controls.enabled=!match;
  const {sun,hemi:fill}=sunSky(scene,{color:0xfff2d2,strength:2.6,sky:0xd5ebff,ground:0xf6ebd2,fill:1.85,shadows:false});
  sun.position.set(-4,7,5);

  let frameId,current,tick,sequence=0,closed=false;
  const render=()=>{
    if(closed||frameId!=null)return;
    frameId=requestAnimationFrame(now=>{
      frameId=null;
      const dt=Math.min(.06,(now-(tick??now))/1000);
      tick=now;
      if(current?.draw)current.draw(dt);
      else{
        current?.update?.(dt);
        present(renderer,scene,camera);
      }
      if(current?.playing)render();
    });
  };
  controls.addEventListener('change',render);
  function resize(){
    const {clientWidth:w,clientHeight:h}=container;
    if(!w||!h)return;
    if(camera.aspect===w/h&&renderer.getSize(new T.Vector2()).equals(new T.Vector2(w,h)))return;
    displaySize(renderer,w,h);
    if(match){
      const {width,height}=match;
      applyView(camera,cameraShot(match),width,height);
    }else{
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    render();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(container);
  function release(model){
    if(!model)return;
    if(model.draw){model.dispose();return}
    model.root.removeFromParent();
    model.root.traverse(o=>{
      o.geometry?.dispose();
      o.skeleton?.dispose();
      if(o.isInstancedMesh)o.dispose();
      if(o.material)for(const m of [o.material].flat()){
        for(const tex of new Set(Object.values(m)))if(tex?.isTexture)tex.dispose();
        m.dispose();
      }
    });
    model.dispose?.();
  }
  async function show(api,selection,view='model'){
    const token=++sequence;
    const nav={set(){},orbit:controls};
    const next=await subject(api,selection,{scene,camera,renderer,nav,notify:render,view,match});
    if(closed||token!==sequence){release(next);return}
    release(current);
    current=next;
    tick=null;
    camera.fov=36;
    camera.near=.01;camera.far=1000;
    controls.minDistance=.01;controls.maxDistance=2000;
    scene.add(next.root);
    resize();
    if(match){
      if(next.draw||next.start)throw Error('A custom camera adapter is needed for this builder');
      if(api.get(selection.asset).entry.export==='vehicle'){
        const {streetLight,vehicleGround,streetGlass,vehicleVisibility,applyVisibility}=await import('./vehicle-light.js');
        const key=api.get(selection.asset).entry.key;
        const [env,visibility]=await Promise.all([streetLight(),vehicleVisibility(key)]);
        if(closed||token!==sequence){env?.dispose();return}
        const shaded=applyVisibility(next.root,visibility);
        const size=new T.Box3().setFromObject(next.root,true).getSize(new T.Vector3());
        const {enabled,type}=renderer.shadowMap;
        const ground=vehicleGround(scene,renderer,sun,next.root,key,size,render);
        if(match.subject){
          ground.visible=false;
          for(const child of next.root.children)if(child.userData.contactShadow)child.visible=false;
        }
        sun.color.setHex(0xffefd6);
        fill.color.setHex(0xf1faff);
        fill.groundColor.setHex(0xefdccb);
        if(env){
          fill.intensity=.55;
          sun.intensity=1.7;
          if(ground.material.isShadowMaterial)ground.material.opacity=.14;
          displayProfile(renderer,T,1,shaded?T.AgXToneMapping:T.NeutralToneMapping);
        }
        streetGlass(next.root,key,env);
        scene.environment=env;
        scene.environmentRotation.y=T.MathUtils.degToRad(match.environmentYaw??0);
        scene.environmentIntensity=.79;
        next.dispose=()=>{
          scene.environmentRotation.y=0;
          ground.removeFromParent();
          ground.material.map?.dispose();
          ground.geometry.dispose();
          ground.material.dispose();
          sun.shadow.dispose();
          Object.assign(renderer.shadowMap,{enabled,type});
        };
      }
      render();
      return next;
    }
    if(next.start){
      next.start();next.frame();controls.saveState();render();
      return next;
    }
    const box=new T.Box3().setFromObject(next.root);
    if(box.isEmpty())throw Error('Empty model');
    const size=box.getSize(new T.Vector3()),target=box.getCenter(new T.Vector3());
    const axisViews={front:[0,.01,1],side:[1,.01,0],top:[0,1,.001]};
    const direction=axisViews[view]??(next.plane==='vertical'?[.12,.13,1]:next.plane?[.12,1,.24]:[.57,.36,1]);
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
    // Focus on the real mesh. The orbit target remains on the chosen detail.
    if(view==='crown'||view==='trunk'){
      target.y=box.min.y+size.y*(view==='crown'?.74:.2);
      controls.target.copy(target);
      d*=view==='crown'?.41:.28;
    }
    camera.near=scale*.001;camera.far=scale*50;
    camera.position.copy(target).addScaledVector(axis,d*1.09);
    camera.updateProjectionMatrix();
    controls.minDistance=scale*.04;controls.maxDistance=d*4;
    controls.update();controls.saveState();render();
    return next;
  }
  return {show,reset:()=>controls.reset(),
    pose:()=>({eye:camera.position.clone(),target:controls.target.clone(),fov:camera.fov}),
    restore({eye,target,fov}){
      camera.fov=fov;camera.position.copy(eye);controls.target.copy(target);
      camera.updateProjectionMatrix();controls.update();render();
    },
    dispose(){
    closed=true;observer.disconnect();cancelAnimationFrame(frameId);controls.dispose();scene.environment?.dispose();release(current);canvas.remove();
  }};
}
