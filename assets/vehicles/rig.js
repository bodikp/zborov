import * as T from 'three';
import {vehicle} from './transport.js';
import {fleet} from './fleet.js';
import {types} from './types.js';
import {equipment} from './options.js';
import {pose} from './course.js';

export function rig(key,track,options){
  return rigBody(key,track,vehicle(key,true,options));
}

// An imported vehicle may provide the same parked body and joint metadata.
export function rigBody(key,track,body){
  const spec=types[key];
  const [length,,,base,over]=spec?[spec.L,spec.W,spec.H,spec.B,spec.O]:fleet[key]??({
    wagon:[3.2,0,0,2,.6],roadster:[2,0,0,1.076,.384],handcart:[1.4,0,0,0,.598]
  })[key];
  const rear=length/2-over-base;
  const root=new T.Group();
  root.add(body);
  const kit=equipment(body);
  body.position.x=-rear;
  function pivot(parent,x,y,z=0){
    const group=new T.Group();
    group.position.set(x,y,z);
    parent.add(group);
    return group;
  }
  const joints={},wheels=[],lights=[];
  const wagon=key==='wagon',bike=key==='roadster';
  // A carriage steers the whole front bolster and shafts about one kingpin.
  if(key==='carriage')joints.axle=pivot(body,length/2-over,spec.r);
  if(wagon){
    joints.axle=pivot(body,1,.41);
    joints.pole=pivot(joints.axle,0,.1);
    joints.pole.rotation.z=.24;
  }
  if(bike){
    root.rotation.order='YZX';
    joints.fork=pivot(body,.43,.8);
    joints.crank=pivot(body,0,.292);
  }
  if(key==='handcart'){
    body.rotation.z=-.092;
    body.position.copy(new T.Vector3(rear,.356,0).applyEuler(body.rotation).negate());
    body.position.y+=.356;
  }
  for(const mesh of [...body.children]){
    if(mesh.material?.name==='stop light')lights.push(mesh.material);
    const id=mesh.userData.joint;
    if(!id||(!joints[id]&&!id.startsWith('wheel:')))continue;
    if(!joints[id]){
      const [,x,r,z]=id.split(':').map(Number);
      const b=x>rear+.1?base:0;
      const parent=b&&(joints.axle||joints.fork)||body;
      const joint=joints[id]=pivot(parent,x,r,z);
      if(parent!==body)joint.position.sub(parent.position);
      joint.rotation.order='YZX';
      // Integrate each tyre's path separately so seeking and reversing
      // give the same angle as playing continuously.
      const arc=new Float64Array(track.samples.length);
      for(let i=1;i<arc.length;i++){
        const p=track.samples[i-1],q=track.samples[i],k=(p.k+q.k)/2;
        arc[i]=arc[i-1]+(q.d-p.d)*Math.hypot(1-z*k,b*k);
      }
      wheels.push({joint,r,z,b,arc});
    }
    const joint=joints[id];
    for(let j=joint;j!==body;j=j.parent)mesh.position.sub(j.position);
    joint.add(mesh);
  }
  function drive(seconds,lap=0){
    const p=pose(track,seconds);
    kit.set('Indicators',Math.abs(p.k)>.017&&seconds%1<.5?1:0);
    kit.set('Doors',Math.max(0,Math.min(1,(seconds-40)*2,(42.9-seconds)*2)));
    root.position.set(p.x,0,p.z);
    root.rotation.y=-p.a;
    const steer=Math.atan(base*p.k);
    if(joints.axle)joints.axle.rotation.y=-steer;
    if(bike){
      joints.fork.rotation.y=-steer;
      joints.crank.rotation.z=-(p.d+lap*track.end)*.043/(.35*.1);
      // Lean about the rear contact patch. Steering moves the front
      // hub sideways, so solve pitch against both rounded tyre treads.
      const lean=root.rotation.x=Math.atan(p.speed**2*p.k/9.81);
      const lead=.616-.43,dx=base-lead+lead*Math.cos(steer);
      const dy=-lead*Math.sin(steer)*Math.sin(lean);
      let pitch=0;
      for(let i=0;i<4;i++){
        const rearNormal=-Math.sin(lean)*Math.cos(pitch);
        const frontNormal=rearNormal*Math.cos(steer)-Math.sin(pitch)*Math.sin(steer);
        const height=n=>.33*Math.sqrt(1-n*n)+.02;
        root.position.y=height(rearNormal)-.35*Math.cos(lean)*Math.cos(pitch);
        pitch=Math.asin((height(frontNormal)-height(rearNormal)-dy*Math.cos(pitch))/dx);
      }
      root.rotation.z=pitch;
    }
    for(const {joint,r,z,b,arc} of wheels){
      const distance=T.MathUtils.lerp(arc[p.lo],arc[p.lo+1],p.fraction)+lap*arc.at(-1);
      joint.rotation.z=-distance/r;
      if(b&&!bike&&!joints.axle)joint.rotation.y=-Math.atan2(b*p.k,1-z*p.k);
    }
    const braking=p.acceleration*Math.sign(p.speed)<-.45*track.scale||Math.abs(p.speed)<.001;
    for(const lamp of lights)lamp.emissive.setHex(braking?0xfa1606:0);
    return {...p,steer,braking};
  }
  return {root,body,wheels,drive,length,rear,base,joints,kit};
}
