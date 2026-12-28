import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {course,tests,duration,pose} from './assets/vehicles/course.js';
import {rig} from './assets/vehicles/rig.js';

const $=id=>document.getElementById(id);
const lineup=[
  ['rto','Škoda 706 RTO',1,-75,-62],
  ['ro','Škoda 706 RO',1,75,-62],
  ['c734','Karosa C 734',1,-75,20],
  ['tr14','Škoda 14Tr',1,75,20],
  ['s1203','Škoda 1203',.68,-92,90],
  ['wagon','Farm wagon',.48,-2,90],
  ['roadster','Roadster bicycle',.36,64,90],
  ['handcart','Handcart',.19,110,90]
];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.04,1100);
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const controls=new OrbitControls(camera,renderer.domElement);
controls.enablePan=false;
controls.maxPolarAngle=1.52;
scene.background=new T.Color(0xc6dce3);
scene.fog=new T.FogExp2(0xc6dce3,.006);
const sun=new T.DirectionalLight(0xffedd3,2.1);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{near:1,far:105});
sun.shadow.normalBias=.014;
scene.add(sun,sun.target,new T.HemisphereLight(0xe1f3ff,0xcebd9d,1.76));
function texture(w,h,paint){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  paint(c.getContext('2d'));
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
  return tex;
}
scene.environment=texture(512,256,c=>{
  const g=c.createLinearGradient(0,0,0,256);
  for(const [u,col] of [[0,'#81a2c2'],[.48,'#fcffff'],[.52,'#575c42'],[1,'#71736a']])g.addColorStop(u,col);
  c.fillStyle=g;c.fillRect(0,0,512,256);
  c.fillStyle='#213729';
  for(let i=0;i<512;i+=13)c.fillRect(i,107+12*Math.sin(i),10,34);
});
scene.environment.mapping=T.EquirectangularReflectionMapping;
scene.environmentIntensity=.65;
function plane(parent,w,h,y,material){
  const item=new T.Mesh(new T.PlaneGeometry(w,h),material);
  item.rotation.x=-Math.PI/2;item.position.y=y;
  item.receiveShadow=true;parent.add(item);
  return item;
}
plane(scene,1300,1300,-.04,new T.MeshStandardMaterial({color:0x88915e}));
const shadow=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,22,64,64,64);
  g.addColorStop(0,'#11160ee0');g.addColorStop(1,'#11160e00');
  c.fillStyle=g;c.fillRect(0,0,128,128);
});
const track=course();
const surface=texture(3072,1664,c=>{
  c.scale(3072/144,1664/78);c.translate(72,39);
  c.fillStyle='#777a77';c.fillRect(-72,-39,144,78);
  c.beginPath();
  for(const p of track.samples)c.lineTo(p.x,p.z);
  c.closePath();
  for(const [width,col] of [[10,'#e7dfc8'],[9.65,'#626665'],[.13,'#ebe9d9']]){
    if(width<1)c.setLineDash([2.2,2.8]);
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  c.setLineDash([]);
  c.strokeStyle='#f8c353';c.lineWidth=.24;
  c.strokeRect(-70,-37,140,74);
  const bay=pose(track,41);
  c.save();c.translate(bay.x,bay.z);c.rotate(bay.a);
  c.strokeRect(-5,-2.7,15,5.4);
  c.fillStyle='#f8c353';c.font='bold 3px sans-serif';c.fillText('P',-8,1);
  c.restore();
  c.fillStyle='#f6f2dc';
  for(let i=0;i<10;i++)c.fillRect(-27+(i%2)*.5,-2.5+i*.5,.5,.5);
  const pixels=c.getImageData(0,0,3072,1664);
  let seed=71;
  for(let i=0;i<pixels.data.length;i+=4){
    seed=Math.imul(1664525,seed)+1013904223>>>0;
    const noise=26*(seed/4294967296-.5);
    for(let j=0;j<3;j++)pixels.data[i+j]+=noise;
  }
  c.putImageData(pixels,0,0);
});
const asphalt=new T.MeshStandardMaterial({map:surface,roughness:.94});
function posts(geometry,color,points){
  const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color}),points.length);
  points.forEach(([x,y,z,s],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeScale(s,s,s).setPosition(x,y,z)));
  mesh.castShadow=true;scene.add(mesh);
}
const trees=[],cones=[];
for(let i=0;i<170;i++){
  const a=i*2.4,r=1.05+.15*Math.cos(i*14);
  trees.push([211*r*Math.cos(a),4,171*r*Math.sin(a),.7+.3*Math.cos(i*19)]);
}
posts(new T.ConeGeometry(6,21,9),0x405940,trees);
const cars=[];
for(const [key,name,s,x,z] of lineup){
  $('loading').textContent='Preparing '+name+' · '+(cars.length+1)+' / 8';
  await new Promise(resolve=>setTimeout(resolve,16));
  $('model').add(new Option(name,key));
  const pad=new T.Group();pad.position.set(x,0,z);scene.add(pad);
  plane(pad,144*s,78*s,0,asphalt);
  for(let j=-6;j<=6;j++)for(const side of [-1,1])cones.push([x+10*j*s,.35*s,z+side*33*s,s]);
  const path=course(s),car=rig(key,path);
  pad.add(car.root);
  const contact=plane(car.root,car.length*1.4,car.length*.6,.012,
    new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}));
  contact.position.x=-car.rear;
  cars.push({...car,pad,s,key});
}
posts(new T.ConeGeometry(.23,.7,16),0xe16f28,cones);
posts(new T.CylinderGeometry(.077,.119,.13,16),0xfff8ea,cones.map(([x,y,z,s])=>[x,y+.07*s,z,s]));
$('model').disabled=false;
tests.forEach(([name],i)=>$('phase').add(new Option(name,i)));

let active=cars[0],mode='follow',seconds=0,lap=0,playing=true,resetView=true;
function view(next){
  mode=next;resetView=true;
  for(const id of ['all','follow','chase'])$(id).setAttribute('aria-pressed',id===mode);
  controls.enabled=mode!=='chase';
  const wide=mode==='all';
  scene.fog.density=wide?.00055:.006;
  sun.castShadow=!wide;
  const radius=active.length*1.55;
  Object.assign(sun.shadow.camera,{top:radius,bottom:-radius,left:-radius,right:radius});
  sun.shadow.camera.updateProjectionMatrix();
}
for(const id of ['all','follow','chase'])$(id).onclick=()=>view(id);
$('model').onchange=()=>{
  active=cars.find(car=>car.key===$('model').value);
  view(mode==='all'?'follow':mode);
};
function play(on){playing=on;$('play').textContent=on?'Pause':'Play'}
$('play').onclick=()=>play(!playing);
$('seek').oninput=()=>{seconds=+$('seek').value;play(false)};
$('reset').onclick=()=>{seconds=lap=0;resetView=true};
$('phase').onchange=()=>{seconds=tests[+$('phase').value][1]};
function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  resetView=true;
}
resize();window.addEventListener('resize',resize);
view('follow');
const target=new T.Vector3(),offset=new T.Vector3();
let last=performance.now();
function frame(now){
  if(playing)seconds+=Math.min(.2,(now-last)/1000)*parseFloat($('rate').value);
  last=now;
  if(seconds>=duration&&playing){seconds-=duration;lap++}
  for(const car of cars)car.p=car.drive(seconds,lap);
  const {p,body,length,s,key}=active;
  const wide=mode==='all',factor=Math.max(1,1/camera.aspect);
  if(wide)target.set(0,0,6);
  else body.localToWorld(target.set(0,key==='roadster'?.54:key==='handcart'?.58:1.45*s,0));
  if(resetView||mode==='chase'){
    if(wide)offset.set(0,456*factor,125*factor);
    else if(mode==='chase')offset.set(-1.43,.67,.24).applyAxisAngle(new T.Vector3(0,1,0),-p.a);
    else offset.set(1.02,.51,1.16);
    if(!wide)offset.multiplyScalar(length*factor);
    controls.minDistance=wide?60:length*.46;
    controls.maxDistance=wide?Math.max(900,500*factor):length*13;
    camera.position.copy(target).add(offset);
    resetView=false;
  }else camera.position.add(target).sub(controls.target);
  controls.target.copy(target);
  controls.update();
  sun.target.position.copy(target);
  sun.position.copy(target).add(new T.Vector3(22,39,-18));
  $('speed').value=Math.abs(p.speed*3.6).toFixed(1)+' km/h';
  const angle=Math.round((key==='handcart'?p.a:p.steer)*180/Math.PI);
  $('turn').value=key==='handcart'?angle+'° yaw':angle?Math.abs(angle)+'° '+(angle>0?'R':'L'):'Straight';
  $('state').value=Math.abs(p.speed)<.001?'Stopped':p.speed<0?'Reverse':p.braking?'Braking':'Forward';
  $('phase').value=p.phase;
  $('time').value=Math.floor(seconds)+' / 72 s';
  $('seek').value=seconds;
  renderer.render(scene,camera);
  $('loading').hidden=true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
