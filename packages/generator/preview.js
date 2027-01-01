// The review page reads only the generated layout. Camera sampling is independent of fitting.
import * as T from 'three';
import {construction} from '../../assets/architecture/batch.js';
import {entryCanopy} from '../../assets/architecture/entry-canopy.js';
import {finishLibrary} from '../../assets/materials/architecture.js';
import {frame,facade,downpipe} from '../../assets/architecture/components.js';
import {surveyedRoof} from '../../assets/architecture/footprint.js';
import {inferredWallTone} from '../../assets/architecture/resolve.js';
import {margins,canopy} from './planting.js';
import {ground,decks} from './ground.js';
const {min,max,cos,sin,atan2,hypot,ceil,abs,floor}=Math;
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const library=finishLibrary(true);
const mix=(a,b,t)=>a+(b-a)*t;
const dist=([x,z],[u,v])=>hypot(x-u,z-v);
const interpolate=([x,z],[u,v],t)=>[mix(x,u,t),mix(z,v,t)];
const colors=[0x854b34,0x713a30,0x585a56,0x565453,0x84422d,0x855542,0x515352,0x978d80];

function elevation(g){
  const data=new Int16Array(bytes(g.cm).buffer);
  return (x,z)=>{
    const u=max(0,min(g.w-1.001,(x-g.x)/g.step)),v=max(0,min(g.h-1.001,(z-g.z)/g.step));
    const i=floor(u),j=floor(v),k=j*g.w+i;
    return mix(mix(data[k],data[k+1],u-i),mix(data[k+g.w],data[k+g.w+1],u-i),v-j)*.01;
  };
}

function building(t,b,height,d){
  const {ring,seed,center:[x,z]}=b,base=height(x,z),e=base+b.peak-b.rise;
  const a=b.angle*Math.PI/180,c=cos(a),s=sin(a);
  const local=ring.map(([u,v])=>[(u-x)*c+(v-z)*s,(v-z)*c-(u-x)*s]);
  const roof=t.at(x,0,z,-a),hip=b.square?16:b.estimate!=='profile'&&seed%3===0?27:0;
  const tone=b.square?[0xa35f45,0xae6746,0x874933,0xb17650][seed%4]:colors[seed%colors.length],paint=inferredWallTone(b.id,2026,'render');
  const covering=b.square||seed%3===0?'clay':seed%3===1?'concreteTile':'standing';
  const wallFinish=b.square?'limewash':seed%3===1?'roughcast':'render';
  const level=surveyedRoof((key,...p)=>roof.quad(key==='wall'?'render':key,...p),local,
    {eave:e,rise:b.rise,ridge:['x',hip,hip,50],material:covering,tone,wall:paint});
  if(d<85&&b.rise>1.3&&b.type==='main'&&seed%5){
    const top=level([0,0]);
    roof.box('brick',0xa77759,0,top+.42,0,.64,1.38,.47);
    roof.box('concreteTile',0x645448,0,top+1.14,0,.74,.1,.57);
  }
  const near=d<125;
  for(let i=0;i<ring.length;i++){
    const A=ring[i],B=ring[(i+1)%ring.length],w=dist(A,B),[u,v]=interpolate(A,B,.5);
    if(w<.02)continue;
    const wall=t.at(u,0,v,atan2(A[1]-B[1],B[0]-A[0]));
    const low=min(height(...A),height(...B),height(u,v),base)-1;
    const sill=min(height(u,v)+(b.flush?.055:.2+(seed%3)*.11),e-2.35);
    const grade=k=>{const [x,,z]=wall.point(k,0,0);return height(x,z)};
    const levels=max(1,min(b.floors,floor((e-sill)/2.36)));
    const storey=min(b.square?5:3.7,(e-sill)/levels);
    const windowY=k=>sill+storey*(k+.54);
    const gutter=abs((B[0]-A[0])*c+(B[1]-A[1])*s)>.88*w;
    if(w>1.5&&d<68&&gutter){
      wall.box('joinery',0x574939,0,e-.1,.1,w,.19,.32);
      wall.box('enamel',0x544f48,0,e-.088,.29,w,.147,.142);
      if(w>4&&d<36){
        const end=w/2-.19;
        downpipe(wall.at(0,grade(end),0),end,e-grade(end),.3,0x62594c);
      }
    }
    if(d>65||w<1.95){
      wall.pane('render',paint,0,(e+low)/2,0,w,e-low);
      if(near&&w>2.8&&b.type==='main'){
        const bays=floor(w/2.8);
        for(let j=0;j<bays;j++)for(let k=0;k<levels&&windowY(k)+.7<e;k++){
          wall.pane('plain',0x565456,w*((j+.5)/bays-.5),windowY(k),.06,1.24,1.35);
        }
      }
      continue;
    }
    const service=b.type==='service',door=i===b.front;
    if(b.square&&w>3.5){
      const cornice=0xe8d9bc;
      wall.box('render',cornice,0,e-.2,.12,w,.29,.3);
      wall.box('render',cornice,0,e-.39,.07,w,.11,.15);
      for(const x of [-w/2+.23,w/2-.23])wall.box('render',cornice,x,(e+sill)/2,.055,.36,e-sill,.13);
      if(e-sill>5.1)wall.box('render',cornice,0,sill+storey,.08,w,.17,.19);
    }
    const holes=[];
    if(door&&b.tag!=='garage'&&w>2.5&&b.connected&&!b.square){
      const steps=max(1,ceil((sill-height(u,v))/.17));
      for(let j=0;j<steps;j++){
        const y=sill-j*.16;
        wall.box('slab',0xb9ad96,0,y-.25,.2+.29*j,1.29,.49,.42);
      }
      if(e-sill>2.52&&seed%5!==1)
        entryCanopy(wall.at(0,sill+2.05,0),{span:1.72,depth:.97,clearance:e-sill-2.13,tone});
    }
    if(!gutter&&b.rise>1.8&&w>4&&d<44){
      const a=local[i],b2=local[(i+1)%local.length];
      if(level(interpolate(a,b2,.5))-e>1.4){
        wall.box('plain',0xe1d4b9,0,e+.54,.04,.93,.84,.08);
        wall.box('glass',0x474849,0,e+.54,.095,.76,.68,.06);
        wall.box('plain',0xe1d4b9,0,e+.54,.14,.055,.68,.04);
      }
    }
    if(door&&(b.flush||b.square))wall.box('slab',0xb9ad96,0,sill-.11,.11,1.23,.21,.23);
    if(door)holes.push({kind:b.tag==='garage'?'garage':'door',x:0,y:sill+1.025,w:b.tag==='garage'?min(2.5,w-.4):1.03,h:2.05,frame:0x67412b});
    const count=max(1,floor(w/(b.square?3.0:2.65)));
    if(!service)for(let j=0;j<count;j++)for(let k=0;k<levels;k++){
      const wx=w*((j+.5)/count-.5),y=windowY(k);
      if((door&&k===0&&abs(wx)<1.42)||y+.8>e-.08)continue;
      if(b.square){
        wall.box('render',0xe6d7bb,wx,y+.99,.12,1.64,.14,.26);
        for(const side of [-1,1])wall.box('render',0xeddcc4,wx+side*.68,y,.045,.16,1.87,.11);
      }
      holes.push({x:wx,y,w:min(w/count-.48,b.square?1.18:1.23+seed%3*.19),h:b.square?1.62:1.38,frame:seed%4?'white':'oak',kind:'window',depth:.13,doubleGlazed:true});
    }
    facade(wall,w,low,e,holes,{wall:wallFinish,color:paint,base:sill,grade,exterior:d<33,detail:d<32,seed:b.id+'/'+i,weatherSpacing:.6});
  }
}

function draw(plan,center,height,overview){
  const scene=new T.Scene(),batch=construction(),t=frame(batch),g=plan.terrain;
  const radius=overview?max(g.w,g.h)*g.step:180;
  const near=p=>dist(center,p)<radius;
  const [X,Z]=center;
  ground(scene,plan,center,height,radius,overview);
  if(!overview){
    margins(t,plan,center,height);
    decks(t,plan.roads,height);
  }
  for(const b of plan.buildings)if(near(b.center))building(t,b,height,overview?1000:dist(center,b.center));
  batch.finish(scene,overview?undefined:library);
  canopy(scene,plan.trees.filter(near),center,height,overview);
  scene.background=new T.Color(0xb5d5eb);
  if(!overview){
    scene.fog=new T.FogExp2(0xc5d6de,.006);
    const sky=new T.Mesh(new T.SphereGeometry(1800,24,16),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 dir;
       void main(){
        vec3 d=normalize(dir);
        vec3 horizon=vec3(.74,.812,.85);
        vec3 sky=mix(horizon,vec3(.16,.415,.755),pow(max(0.,d.y),.57));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
       }`
    }));
    sky.position.set(X,height(X,Z),Z);scene.add(sky);
  }
  scene.add(new T.HemisphereLight(0xe4f1ff,0xd9c7a8,1.55));
  const sun=new T.DirectionalLight(0xfff0d4,2.18),y=height(X,Z);
  sun.position.set(X-60,y+86,Z+42);sun.target.position.set(X,y,Z);
  sun.castShadow=!overview;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{near:.5,far:230,left:-58,right:58,top:58,bottom:-58});
  sun.shadow.normalBias=.024;sun.shadow.bias=-.00018;scene.add(sun,sun.target);
  return scene;
}

function views(plan){
  const g=plan.terrain,center=[g.x+g.w,g.z+g.h];
  const stops=[];
  for(const r of plan.roads.filter(r=>['residential','tertiary'].includes(r.kind))){
    for(let j=1;j<r.points.length;j++){
      const a=r.points[j-1],b=r.points[j];
      if(dist(a,b)<16)continue;
      const mid=interpolate(a,b,.5);
      const count=plan.buildings.filter(h=>dist(h.center,mid)<52&&h.type==='main').length;
      if(count>=3)stops.push({mid,count,a,b});
    }
  }
  const list=[{center,eye:[center[0],max(g.w,g.h)*2.1,center[1]+1],target:center,overview:true}];
  for(const s of stops.sort((a,b)=>b.count-a.count)){
    if(list.slice(1).some(v=>dist(s.mid,v.center)<110))continue;
    const [x,z]=s.mid;
    const dest=interpolate(s.mid,s.b,17/dist(s.mid,s.b));
    list.push({center:s.mid,eye:[x,1.68,z],target:dest});
    if(list.length===2)list.push({center:s.mid,eye:[x+24,31,z+38],target:s.mid});
    if(list.length>=6)break;
  }
  const crossings=plan.roads.flatMap(r=>r.bridges.map(([lo,hi])=>({r,lo,hi})));
  const span=crossings.filter(c=>c.r.kind==='footway'&&c.hi-c.lo>6).sort((a,b)=>(b.hi-b.lo)-(a.hi-a.lo))[0];
  if(span){
    const {r,lo,hi}=span;
    let distance=(lo+hi)/2;
    for(let j=1;j<r.points.length;j++){
      const a=r.points[j-1],b=r.points[j],len=dist(a,b);
      if(distance<=len&&len>0){
        const mid=interpolate(a,b,distance/len);
        // Pick a clear sightline across the span using the measured canopy.
        const scores=[];
        for(const side of [-1,1])for(const shift of [.32,-.32,0]){
          const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
          const range=max(24,hi-lo);
          const eye=[mid[0]+range*(dx*shift-dz*side),mid[1]+range*(dz*shift+dx*side)];
          let cost=0;
          for(const [x,z,h] of plan.trees){
            const t=min(1,max(.1,((x-mid[0])*(eye[0]-mid[0])+(z-mid[1])*(eye[1]-mid[1]))/(range*range)));
            if(dist([x,z],interpolate(mid,eye,t))<h*.42+2)cost+=max(0,h-11*t);
          }
          scores.push({cost,eye});
        }
        const [x,z]=scores.sort((a,b)=>a.cost-b.cost)[0].eye;
        list.push({center:mid,eye:[x,12,z],target:mid,bridge:true});
        break;
      }
      distance-=len;
    }
  }
  return list;
}

async function start(){
  const stream=new Blob([bytes(document.querySelector('#plan').textContent)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const plan=await new Response(stream).json(),height=elevation(plan.terrain);
  const connections=new Set(plan.paths.map(p=>p.id));
  plan.buildings.forEach(b=>b.connected=connections.has(b.id));
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  document.body.append(renderer.domElement);
  const camera=new T.PerspectiveCamera(58,1,.15,9000),poses=views(plan);
  camera.rotation.order='YXZ';
  let scene,current;
  const hint=document.querySelector('small');
  // Keep the entire extent visible in either landscape or portrait.
  poses[0].eye[1]=max(poses[0].eye[1],plan.terrain.w*2/Math.min(1,innerWidth/innerHeight));
  const label={'dlha-luka':'Dlhá Lúka',bardejov:'Bardejov',zborov:'Zborov'}[plan.place]??plan.place;
  function render(){renderer.render(scene,camera)}
  function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(scene)render()}
  resize();onresize=resize;
  function show(i){
    const {center,eye:[x,y,z],target:[u,v],overview,span}=poses[i];
    if(scene)scene.traverse(m=>{m.geometry?.dispose();if(m.name==="terrain")m.material.map.dispose();m.material?.dispose();m.isInstancedMesh&&m.dispose();m.shadow?.dispose()});
    scene=draw(plan,center,height,overview);current=i;
    camera.position.set(x,height(x,z)+y,z);
    camera.lookAt(u,height(u,v)+(overview?0:2.25),v);
    if(span){
      // Registered plan view, north up, one local metre per span/width.
      const w=span/2,h=w/camera.aspect;
      scene.fog=null;
      const ortho=new T.OrthographicCamera(-w,w,h,-h,.1,1000);
      ortho.position.set(x,250,z);
      ortho.up.set(0,0,-1);ortho.lookAt(x,0,z);
      renderer.render(scene,ortho);
    }else render();
    document.querySelector('#caption').textContent=label+'   /   '+plan.buildings.length+' buildings';
    hint.textContent=overview?'Tap the map to visit a nearby street':'Drag to look · WASD to move · scroll to fly';
  }
  const controls=document.querySelector('#controls');
  for(let i=0;i<poses.length;i++){
    const button=document.createElement('button');button.textContent=poses[i].bridge?'Bridge':['Map','Street','Above','2','3','4'][i];
    button.onclick=()=>show(i);controls.append(button);
  }
  const canvas=renderer.domElement;
  canvas.onpointerdown=e=>{
    if(current!==0){canvas.setPointerCapture(e.pointerId);return}
    const ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
    const point=ray.intersectObject(scene.getObjectByName('terrain'))[0]?.point;
    if(!point)return;
    let best=Infinity,pose;
    for(const road of plan.roads)for(let i=1;i<road.points.length;i++){
      const a=road.points[i-1],b=road.points[i],l=dist(a,b);
      if(l<1)continue;
      const u=((point.x-a[0])*(b[0]-a[0])+(point.z-a[1])*(b[1]-a[1]))/(l*l);
      const p=interpolate(a,b,min(1,max(0,u))),d=dist(p,[point.x,point.z]);
      if(d>=best)continue;
      best=d;
      pose={center:p,eye:[p[0],1.68,p[1]],target:interpolate(p,u>.5?a:b,15/max(.1,dist(p,u>.5?a:b)))};
    }
    if(pose){poses[7]=pose;show(7)}
  };
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    camera.rotation.y-=e.movementX*.004;
    camera.rotation.x=max(-1.57,min(1.57,camera.rotation.x-e.movementY*.004));render();
  };
  canvas.onwheel=e=>{camera.translateZ(Math.sign(e.deltaY)*2);render()};
  onkeydown=e=>{
    const k=e.key.toLowerCase();
    if(!['a','d','w','s'].includes(k))return;
    if(current===0)return;
    camera.translateX(k==='a'?-1:k==='d'?1:0);camera.translateZ(k==='w'?-1:k==='s'?1:0);
    const p=[camera.position.x,camera.position.z];
    camera.position.y=height(...p)+1.68;
    if(dist(p,poses[current].center)>27){
      const dir=camera.getWorldDirection(new T.Vector3());
      poses[7]={center:p,eye:[p[0],1.68,p[1]],target:[p[0]+dir.x*17,p[1]+dir.z*17]};
      const rot=camera.rotation.clone();show(7);camera.rotation.copy(rot);
    }
    render();
  };
  const startIndex=Number(location.hash.slice(1)||1);
  show(poses[startIndex]?startIndex:0);
  window.review={show,poses};
}
start().catch(e=>{document.querySelector('#caption').textContent=e.message;throw e});
