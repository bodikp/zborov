import {parishDoors} from '../../packages/world/parishReconstruction.js';
import {sunSky,createRenderer,present} from './rendering.js';
import * as T from 'three';
import {softwareRenderer} from './software.js';
import {finishes} from './landmark-materials.js';
import {grounds} from './landmark-grounds.js';
import {buildZborovLandmarks,closedDoors,frames} from '../../packages/world/heritage.js';
import {at,angle,k} from '../../packages/world/atlas.js';
import {bearing,gridPoint,siteIndex,cathedral} from './landmark-camera.js';
import {applyView,shot} from '../../packages/renderer/shot.js';

// Camera positions are in the exterior painter frame. Only horizontal distances
// use the survey scale. Pitch looks up, roll is clockwise in the image.
export function place(camera,index,pose,aspect){
  const [u,v,h,a]=index===cathedral?[0,0,0,-angle]:frames[index];
  const [X,Z]=index===cathedral?[0,0]:at(u,v);
  const scale=index===cathedral?1:Math.sqrt(k);
  const [x,y,z,yaw,pitch,fov,shift=0,roll=0]=pose;
  const rad=T.MathUtils.degToRad;
  const eye=new T.Vector3(x/scale,y,z/scale)
    .applyAxisAngle(new T.Vector3(0,1,0),a+angle).add(new T.Vector3(X,h,Z));
  const target=new T.Vector3(0,0,-8)
    .applyEuler(new T.Euler(rad(pitch),a+angle-rad(yaw),0,'YXZ')).add(eye);
  const view=shot({eye:eye.toArray(),target:target.toArray(),roll,shift,fov,aspect});
  applyView(camera,view,aspect,1);
  return view;
}

export const defaultClosed=r=>r.closed??(r.site!=='margaret'&&(!r.interior||r.id.startsWith('R')&&!['R28','R39'].includes(r.id)));

// Export both the survey station and a camera ready for the shared renderer.
export function cameraRecord(source,row,kind){
  const i=siteIndex(source.site),[x,y,z,yaw]=row.pose;
  const [u,v]=gridPoint(i,x,z);
  const camera=place(new T.PerspectiveCamera(),i,row.pose,row.aspect);
  // Trigonometric functions can differ in the last digit across JS engines.
  for(const key of ['eye','target'])camera[key]=camera[key].map(n=>+n.toFixed(7));
  // Withheld observations describe the registered frame, never a replacement crop.
  const checks=row.aspect===source.aspect&&row.width===source.width?source.checks:undefined;
  return {...row,...(source.assetId?{assetId:source.assetId,partId:source.partId}:{}),
    checks,reviewEra:source.reviewEra,closed:row.closed??defaultClosed(source),site:source.site,kind,source:source.source,camera,
    grid:i===cathedral?{frame:'ke-square',x,z,heightAboveSite:y,bearing:+bearing(i,yaw).toFixed(5)}:
      {epsg:8353,east:+(u-255840).toFixed(5),north:+(-1167770-v).toFixed(5),
      heightAboveSite:y,bearing:+bearing(i,yaw).toFixed(5)}};
}

// Keep the ground clear of both thresholds. Only the building datums are
// measured here. The short connecting grade is an interpolation for studies.
export function parishGrade(){
  const [[u,v,h],[U,V,H]]=frames.slice(2),[x,z]=at(u,v),[X,Z]=at(U,V);
  const d=Math.hypot(X-x,Z-z),c=(X-x)/d,s=(Z-z)/d;
  const points=[],indices=[];
  for(const [run,y] of [[-220,h],[6.2,h],[d-4.5,H],[220,H]]){
    const i=points.length;
    for(const w of [-220,220])points.push([x+run*c-w*s,y-.02,z+run*s+w*c]);
    if(i)indices.push(i-2,i-1,i,i,i-1,i+1);
  }
  return {points,indices};
}
function parishPlane(index){
  const {points,indices}=parishGrade(),[u,v,h]=frames[index],[x,z]=at(u,v);
  const g=new T.BufferGeometry(),p=[],uv=[];
  for(const [X,Y,Z] of points){
    p.push(X-x,z-Z,Y-h+.02);
    uv.push((X-x)/1.2,(z-Z)/1.2);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export function study(canvas,redraw){
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.055,450);
  const groups=buildZborovLandmarks({year:2026});
  const materials=finishes(!context,redraw);
  groups.forEach(materials.apply);
  const setting=grounds();
  scene.add(setting.root);
  const panels=groups.map((g,i)=>closedDoors(frames[i],i));
  const folded=parishDoors(true);
  materials.door(panels[2],2);
  materials.door(folded,2);
  materials.door(panels[3],3);
  scene.add(...panels,folded);
    const {sun,hemi}=sunSky(scene,{color:0xfffbf0,strength:1.55,sky:0xf5faff,ground:0xd3d1c5,fill:2.4});

  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:120});
  sun.shadow.bias=-.00018;
  sun.shadow.normalBias=.025;
  const lamp=new T.PointLight(0xffe3c0,0,16,1.7);
  scene.add(...groups,lamp);
  // Warm practical lights on both sides of the nave and inside the manor hall.
  const lights=groups.map((g,i)=>{
    const [u,v,h,a]=frames[i],[X,Z]=at(u,v);
    if(i>=2)return [];
    const zList=i?[5.85,1.02,-3.81,-8.64]:[-4.75,-.8];
    const set=[];
    for(const side of [-1,1])for(const z of zList){
      const light=new T.PointLight(0xffd392,i?2.25:5.2,i?5.4:8,1.65);
      const p=i?[side*3.1,4.33,z]:[z,3.25,5.23+side*1.78];
      light.position.set(p[0]/Math.sqrt(k),p[1],p[2]/Math.sqrt(k))
        .applyAxisAngle(new T.Vector3(0,1,0),a+angle).add(new T.Vector3(X,h,Z));
      scene.add(light);
      set.push(light);
    }
    return set;
  });
  // The bake stores diffuse irradiance. Give the small, uncharted carving
  // and polished brass fixed sources at the vestibule and nave openings.
  // Neither light follows a camera. The chandelier itself stays unlit.
  const [east,south,datum,yaw]=frames[2],[cx,cz]=at(east,south);
  const parishPoint=(x,y,z)=>new T.Vector3(x/Math.sqrt(k),y,z/Math.sqrt(k))
    .applyAxisAngle(new T.Vector3(0,1,0),yaw+angle).add(new T.Vector3(cx,datum,cz));
  const apertures=[[.12,2.48,3.32,0xffecd3,5.1],[-1.56,2.89,-3.18,0xfff6e7,5.5]].map(([x,y,z,c,power])=>{
    const light=new T.PointLight(c,power,7,2);
    light.position.copy(parishPoint(x,y,z));
    scene.add(light);
    return light;
  });
  // Sample the room at the fixture and at the door. The panes look
  // back into the nave below the chandelier. Clip the nearest hardware
  // and recapture on a door change, never on an orbit or drag.
  const polished=[],panes=new Set();
  for(const root of [groups[2],panels[2],folded])root.traverse(o=>{
    if(o.isMesh&&/ · (gilt|glass)$/.test(o.name))polished.push(o.material);
  });
  for(const o of panels[2].children)if(o.name.endsWith(' · glass'))panes.add(o.material);
  let probe,entry,lastDoor;
  function reflectRoom(active,closed){
    if(!context||!materials.sky)return;
    if(active&&(!probe||lastDoor!==closed)){
      if(!probe){
        const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType;
        probe=new T.CubeCamera(.96,75,new T.WebGLCubeRenderTarget(128,{type}));
        probe.position.copy(parishPoint(0,3.51,0));
        entry=new T.CubeCamera(.32,75,new T.WebGLCubeRenderTarget(128,{type}));
        entry.position.copy(parishPoint(0,1.64,2.68));
      }
      for(const m of polished)if(m.envMap!==materials.sky){m.envMap=materials.sky;m.needsUpdate=true}
      probe.update(renderer,scene);
      if(closed)entry.update(renderer,scene);
      lastDoor=closed;
    }
    for(const m of polished){
      const map=active?(closed&&panes.has(m)?entry:probe).renderTarget.texture:materials.sky;
      if(m.envMap!==map){m.envMap=map;m.needsUpdate=true}
    }
  }
  const ground=new T.Mesh(new T.PlaneGeometry(290,290),new T.MeshStandardMaterial({
    color:0x64802e,...materials.library.get('turf')
  }));
  const flat=ground.geometry,grades=[parishPlane(2),parishPlane(3)];
  const uv=ground.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*290/1.2,uv.getY(i)*290/1.2);
  ground.rotation.x=-Math.PI/2;
  ground.receiveShadow=true;
  const grassSeed={value:new T.Vector3()};
  ground.material.onBeforeCompile=s=>{
    s.uniforms.site=grassSeed;
    s.vertexShader='varying vec2 yard;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nyard=position.xy;');
    s.fragmentShader='varying vec2 yard; uniform vec3 site;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=mat2(site.x,site.y,site.y,-site.x)*yard*1.028085;
      float fleck=fract(52.982*fract(dot(floor(yard*72.),vec2(.06711,.005837))));
      float patchiness=sin(yard.x*.71+sin(yard.y*1.2))*cos(yard.y*1.33+sin(yard.x*.12));
      float grass=.56+.21*fleck+.15*patchiness+.10*sin(yard.x*.37+yard.y*.55);
      float dist=site.z<.5?max(abs(p.x)-9.,abs(p.y)-9.):max(abs(p.x)-7.9,abs(p.y+2.88)-10.52);
      if(site.z<.5){
        dist=min(dist,max(abs(p.x+3.45)-5.55,abs(p.y-10.7)-1.7));
        dist=min(dist,max(abs(p.x+9.9)-1.14,abs(p.y-5.23)-1.75));
      }else dist=min(dist,max(abs(p.x)-9.45,abs(p.y-10.7)-3.2));
      float path=site.z<.5?min(abs(p.y-5.23)+step(-9.,p.x)*8.,abs(p.x+17.2)+.52):abs(p.x)+step(p.y,12.)*8.;
      if(site.z>1.5){
        vec2 q=abs(p);
        dist=site.z<2.5?min(max(q.x,q.y)-4.25,max(q.x-6.55,abs(p.y+13.73)-9.75)):
             max(max(q.x,q.y),.707107*(q.x+q.y))-3.5;
        path=abs(p.x)+step(p.y,3.)*8.+(site.z>2.5?.57:0.);
        dist+=.47;
      }
      float paving=min(dist+.68,path)+.11*(fleck-.5)+.038*patchiness;
      float stone=.69+.26*fleck+.05*patchiness;
      float edge=smoothstep(.02,.85,max(dist,0.));
      vec2 block=p*vec2(5.,9.);
      block.x+=.5*mod(floor(block.y),2.);
      float joint=min(abs(fract(block.x)-.5),abs(fract(block.y)-.5));
      float paved=1.-.22*(1.-smoothstep(.01,.085,joint))*(1.-smoothstep(.11,.9,fwidth(block.x)));
      vec3 surface=mix(vec3(.53,.49,.42),vec3(.25,.205,.18)*paved,smoothstep(1.,4.,dist));
      diffuseColor.rgb=mix(surface*stone,diffuseColor.rgb*grass,smoothstep(1.31,1.52,paving));
      diffuseColor.rgb*=.48+.52*edge;`);
  };
  scene.add(ground);
  const daylight=scene.background=new T.Color(0xe7eff1);
  const renderer=context ? createRenderer(T,'outdoor',{canvas,context}) : softwareRenderer(canvas,sun,{wind:0});
  if(context){
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
  }else{
    canvas.style.background='#e7eff1';
    ground.visible=false;
  }
  const draw=(index,pose,aspect,inside,width=900,closed=!inside,withGrounds=false,useBake=true)=>{
    const [u,v,h,a]=frames[index], [X,Z]=at(u,v);
    panels.forEach((g,i)=>g.visible=closed&&i===index);
    // The chapel masks part of the parish church in M01. Preserve the
    // surveyed separation, even if the shared sight line exposes a mismatch.
    const parish=index>=2&&withGrounds&&!inside&&!!context;
    groups.forEach((g,i)=>g.visible=i===index||(parish&&i>=2));
    folded.visible=groups[2].visible&&!panels[2].visible;
    if(parish)materials.lighting(index===2?3:2,useBake);
    grassSeed.value.set(Math.cos(a+angle),Math.sin(a+angle),index);
    ground.geometry=parish?grades[index-2]:flat;
    ground.position.set(X,h-.02,Z);
    sun.target.position.set(X,h+10,Z);
    sun.position.set(index===2?22:index===3?25:-26,40,index===2?42:16).applyAxisAngle(new T.Vector3(0,1,0),a+angle).add(sun.target.position);
    setting.show(index,index<2&&withGrounds&&!inside&&!!context);
    scene.background=inside?daylight:materials.sky||daylight;
    scene.backgroundIntensity=1.1;
    const baked=materials.lighting(index,useBake);
    materials.room.value=inside?1:0;
    sun.intensity=inside?0:baked?[.66,.66,4.53,1.32][index]:1.28;
    sun.castShadow=!inside;
    lights.forEach((set,i)=>set.forEach(light=>light.visible=inside&&i===index&&!baked));
    lamp.intensity=inside&&!baked?2.6:0;
    hemi.intensity=inside?(baked?1.19:index?1.38:1.88):2.45;
    const parishRoom=!!context&&index===2&&inside&&baked;
    // The outer leaves cut off direct portal light when the doors close.
    apertures.forEach((light,i)=>light.visible=parishRoom&&(i!==0||!closed));
    reflectRoom(parishRoom,closed);
    place(camera,index,pose,aspect);
    lamp.position.copy(camera.position);
    lamp.position.y+=1.65;
    renderer.setSize(width,Math.round(width/aspect),false);
    present(renderer,scene,camera);
  };

  draw.cpu=!!renderer.cpu;
  draw.baked=i=>materials.pages.has(i);
  draw.pick=(index,x,y)=>{
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*x-1,y:1-2*y},camera);
    const objects=panels[index].visible?[groups[index],panels[index]]:[groups[index]];
    if(index===2&&folded.visible)objects.push(folded);
    const [hit]=ray.intersectObjects(objects,true);
    if(!hit)return null;
    const [u,v,h,a]=frames[index], [X,Z]=at(u,v);
    const local=hit.point.sub(new T.Vector3(X,h,Z))
      .applyAxisAngle(new T.Vector3(0,1,0),-a-angle);
    return [local.x*Math.sqrt(k),local.y,local.z*Math.sqrt(k)].map(n=>+n.toFixed(4));
  };
  return draw;
}
