import {contactShadow} from './vehicle-light.js';
import {sunSky,displaySize,createRenderer,present} from './rendering.js';
import * as T from 'three';
import {urbanSky} from './urban-sky.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {streets,envelope} from './assets/scenes/traffic.js';
import {finishes} from './assets/vehicles/options.js';
import {types} from './assets/vehicles/types.js';
import {rig} from './assets/vehicles/rig.js';
import {course} from './assets/vehicles/course.js';

export async function town3D(context,base,year){
  const canvas=context.canvas,scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.05,1400);
  const renderer=createRenderer(T,'outdoor',{canvas,context,antialias:true});
  const orbit=new OrbitControls(camera,canvas);
  orbit.maxPolarAngle=Math.PI/2-.014;orbit.minDistance=2;orbit.maxDistance=620;
  const {sun:light,hemi:sky}=sunSky(scene,{color:0xffebcd,strength:2,sky:0xeaf6ff,ground:0xb69d7c,fill:1.5,shadows:false});
    light.position.set(-64,90,-44);

  urbanSky().then(sky=>scene.environment=sky);
  const ground=new T.CanvasTexture(base.surface);ground.colorSpace=T.SRGBColorSpace;ground.anisotropy=8;
  const plane=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({map:ground}));
  plane.rotation.x=-Math.PI/2;scene.add(plane);
  const parts=new Map(),boxGeo=new T.BoxGeometry(),treeGeo=new T.IcosahedronGeometry(1,1),
    spire=new T.ConeGeometry(1,1,4).rotateY(Math.PI/4);
  const normal=new T.MeshStandardMaterial({roughness:.83}),lit=new T.MeshStandardMaterial({color:0x8ea1a3});
  function instance(g,x,y,z,w,h,d,col,roll=0,mat=normal){
    const key=g.uuid+mat.uuid;
    if(!parts.has(key))parts.set(key,{g,mat,rows:[]});
    const m=new T.Matrix4().makeRotationZ(roll).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
    parts.get(key).rows.push([m,new T.Color(col)]);
  }
  function box(...args){instance(boxGeo,...args)}
  for(const {x,z,w,d,h,wall,roof,church} of base.buildings){
    box(x,h/2,z,w,h,d,wall);box(x,.27,z,w+.2,.54,d+.2,0x807568);
    const slope=church?.61:year===1910?.57:.42;
    for(const s of [-1,1]){
      box(x+s*w/4,h+w*Math.tan(slope)/4,z,w*.55/Math.cos(slope),.32,d+1.2,roof,-s*slope);
      for(let j=0;j<7;j++)box(x,h+j*w*Math.tan(slope)/14,z,w*(1-j/7),w*Math.tan(slope)/7,d,wall);
      for(let floor=0;floor<Math.floor(h/2.9);floor++){
        for(let j=-1;j<=1;j++){
          const X=x+j*w*.307,Z=z+s*(d*.5+.05),Y=2+floor*2.82;
          if(!floor&&!j){
            box(X,1.22,Z,1.49,2.44,.136,0x634c36);
            box(X,1.75,Z+.09*s,.96,.703,.083,0x49636e);
          }else{
            box(X,Y,Z,1.68,1.72,.084,0xebe4d6);
            box(X,Y,Z+.054*s,1.45,1.47,.082,0x53616d,0,lit);
            box(X,Y,Z+.104*s,.059,1.47,.066,0xece4d8);
          }
          box(x+s*(w*.5+.03),Y,z+j*d*.3,.09,1.37,1.46,0x526471,0,lit);
        }
      }
    }
    box(x+w*.24,h+1.4,z-2,.67,3,.84,0x985e47);
    if(church){
      box(x,8.5,z+10,5.6,17,5.6,wall);
      instance(spire,x,22,z+10,4.6,10,4.6,roof);
      box(x,27,z+10,.17,3,.17,0x674733);box(x,27.6,z+10,1.56,.17,.17,0x674733);
      for(const s of [-1,1])box(x,14,z+10+s*2.82,1.62,3.48,.13,0x3c4040);
    }
  }
  for(const {x,z,r} of base.trees){
    box(x,2,z,.4,4,.4,0x584938);
    instance(treeGeo,x,3+r,z,r,r*1.24,r,0x52713d);
    instance(treeGeo,x-.55,3.9+r,z-.6,r*.79,r,r*.79,0x78934e);
  }
  for(const x of streets)for(const z of [-119,-80,-20,22,83,122]){
    box(x+6.43,3,z,.14,6,.14,0x49463d);
    box(x+6.1,6,z,.83,.25,.37,0xeeedda,0,lit);
  }
  for(const x of [44,56])box(x,.61,186,.25,1.22,22,0x8c8981);
  for(let i=-2;i<=2;i++){
    box(i*9,.6,19,5,1.2,2.5,0x866649);
    box(i*9,2.84,19,6,.25,4,i%2?0x944737:0xe9e0cd);
    for(const s of [-1,1])box(i*9+s*2.4,1.5,19,.12,3,.12,0x795636);
  }
  for(const {g,mat,rows} of parts.values()){
    const mesh=new T.InstancedMesh(g,mat,rows.length);
    rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
    scene.add(mesh);
  }
  const horse=year===1910?await new GLTFLoader().loadAsync('./assets/life/cast/horse.glb'):null;
  const track=course(),live=new Map(),sources=new Map();
  const dummy=new T.Object3D();
  const units=new T.InstancedMesh(boxGeo,normal,1200);
  units.frustumCulled=false;scene.add(units);
  let dirty=true,w=0,h=0;
  function clear(){
    for(const obj of live.values())scene.remove(obj.root);
    live.clear();
  }
  // Cache one contact mask per model. The moving rig is centred on its
  // rear axle, whereas the stored wheel coordinates use the body origin.
  const shadows=new Map();
  function detailed(c,p,selected,dt,night){
    let obj=live.get(c);
    if(!obj){
      // Only the selected vehicle needs independently posed parts.
      if(selected){
        obj=rig(c.key,track);
        obj.kit.finish(c.style,.12,c.custom);
      }else{
        if(!sources.has(c.key))sources.set(c.key,rig(c.key,track));
        const source=sources.get(c.key);
        obj={root:source.root.clone(),rear:source.rear};
        obj.root.traverse(child=>{
          if(child.material?.name==='enamel'){
            child.material=child.material.clone();
            child.material.color.setHex(finishes(c.key)[c.style].hex);
          }
        });
      }
      if(shadows.has(c.key)){
        const mask=shadows.get(c.key);
        if(mask)obj.root.add(mask.clone());
      }else{
        const mask=contactShadow(obj.root,c.key,-obj.rear);
        if(mask)mask.position.y=.012;
        shadows.set(c.key,mask);
      }
      if(c.horse&&horse){
        const animal=clone(horse.scene);animal.rotation.y=Math.PI/2;
        animal.position.x=c.L/2+2.02+obj.rear;
        obj.root.add(animal);
        obj.mixer=new T.AnimationMixer(animal);
        obj.mixer.clipAction(horse.animations.find(clip=>clip.name==='Walk')).play();
      }
      live.set(c,obj);scene.add(obj.root);
    }
    const rear=obj.rear;
    obj.root.position.set(p.x+rear*Math.cos(p.a),0,p.z+rear*Math.sin(p.a));
    obj.root.rotation.y=-p.a;
    obj.mixer?.update(dt*c.speed*.5);
    if(obj.kit){
      const after=c.pose?c.route.sample(c.s+.4):p;
      const k=Math.sin(after.a-p.a)/.4;
      for(const {joint,r,z,b} of obj.wheels){
        joint.rotation.z=-(c.s??0)/r;
        if(b&&!obj.joints.axle&&!obj.joints.fork)joint.rotation.y=-Math.atan2(b*k,1-z*k);
      }
      if(obj.joints.axle)obj.joints.axle.rotation.y=-Math.atan(obj.base*k);
      obj.kit.set('Headlights',night?1:0);
      obj.kit.set('Brake lights',c.brake?1:0);
      obj.kit.set('Indicators',c.turn&&Math.floor((c.s??0)*.55)%2?1:0);
      obj.kit.set('Doors',c.bus&&c.hold>.6&&c.hold<6.5?1:0);
    }
  }
  function draw(sim,subject,mode,night,dt){
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth;h=canvas.clientHeight;
      if(!w||!h)return;
      displaySize(renderer,w,h);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;
    }
    const p=subject.pose?subject.pose():subject;
    const [L]=envelope(subject.key),height=types[subject.key]?.H??(subject.bus?3:1.6);
    const cos=Math.cos(p.a),sin=Math.sin(p.a);
    const eye=(dist,y,z=0)=>new T.Vector3(p.x+dist*cos-z*sin,y,p.z+dist*sin+z*cos);
    const free=mode==='free'||mode==='air';
    orbit.enabled=free;
    if(dirty){
      clear();
      if(mode==='air'){camera.position.set(0,443,171);orbit.target.set(0,0,0)}
      if(mode==='free'){camera.position.copy(eye(-20,14,10));orbit.target.copy(eye(0,1))}
      dirty=false;
    }
    if(free)orbit.update();
    else if(mode==='cab'){
      camera.position.copy(eye(L*(subject.bus?.39:.013),height*.81,-.28));camera.lookAt(eye(23,1));
    }else if(mode==='walk'){
      camera.position.copy(eye(6,1.68,6));camera.lookAt(eye(0,1));
    }else{
      camera.position.copy(eye(-Math.max(8,L*1.72),Math.max(4,L*.69),2.88));
      camera.lookAt(eye(1.21,height*.48));
    }
    const haze=[0xc9dfe5,0xeab78c,0x253647][night];
    scene.background=new T.Color(haze);scene.fog=new T.Fog(haze,free?260:78,free?1050:265);
    scene.environmentIntensity=[.67,.34,.096][night];
    sky.intensity=[1.76,1.18,.38][night];light.intensity=[2.13,1.27,.17][night];
    lit.emissive.setHex(night?0xffbf6d:0);
    let i=0;
    const shown=new Set();
    function put(c,p,selected){
      const [length,width]=envelope(c.key);
      const h=types[c.key]?.H??(c.bus?3:1.5);
      const color=finishes(c.key)[c.style??0].hex;
      const part=(x,y,z,a,b,d,col)=>{
        dummy.position.set(p.x+x*Math.cos(p.a)-z*Math.sin(p.a),y,p.z+x*Math.sin(p.a)+z*Math.cos(p.a));
        dummy.rotation.y=-p.a;dummy.scale.set(a,b,d);dummy.updateMatrix();
        units.setMatrixAt(i,dummy.matrix);units.setColorAt(i++,new T.Color(col));
      };
      if(selected||Math.hypot(camera.position.x-p.x,camera.position.z-p.z,camera.position.y)<24){
        detailed(c,p,selected,dt,night);shown.add(c);
        if(shadows.get(c.key))return;
        part(0,.016,0,length,.017,width*.92,0x47433d);
        return;
      }
      part(0,.016,0,length,.017,width*.92,0x47433d);
      part(0,h*.39,0,length,h*.48,width,color);
      part(-length*.097,h*.79,0,length*.684,h*.346,width*.91,0x405362);
      part(-length*.097,h*.963,0,length*.684,.094,width*.92,color);
      for(const s of [-1,1])for(const z of [-1,1])part(s*length*.31,.31,z*width*.442,.61,.61,.223,0x242323);
    }
    for(const c of [...sim.cars,...sim.lots]){
      put(c,c.pose?c.pose():c,c===subject);
      if(c.tail){c.towed??={key:'trailer',style:0};put(c.towed,c.tail,false)}
    }
    if(sim.yard)put(sim.yard,sim.yard.pose(),sim.yard===subject);
    for(const [c,obj] of live)obj.root.visible=shown.has(c);
    units.count=i;units.instanceMatrix.needsUpdate=true;units.instanceColor.needsUpdate=true;
    present(renderer,scene,camera);
  }
  return {draw,clear,focus(){dirty=true}};
}
