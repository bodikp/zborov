// Clip static panels to a steered tyre's axial slab. The minimum distance
// to the axle in that slab is the projected polygon's distance to (0,0).
import assert from 'node:assert/strict';
import {parked} from './parked.mjs';
import {course} from '../../../assets/vehicles/course.js';
import {types} from '../../../assets/vehicles/types.js';

function clip(poly,side,h){
  if(!poly.length)return [];
  const out=[];
  let a=poly.at(-1);
  for(const b of poly){
    if((a[2]*side>h)!==(b[2]*side>h)){
      const t=(side*h-a[2])/(b[2]-a[2]);
      out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),side*h]);
    }
    if(b[2]*side<=h)out.push(b);
    a=b;
  }
  return out;
}

function distance(poly){
  if(!poly.length)return Infinity;
  let min=Infinity,lo=Infinity,hi=-Infinity,a=poly.at(-1);
  for(const b of poly){
    const x=b[0]-a[0],y=b[1]-a[1],det=a[0]*y-a[1]*x;
    lo=Math.min(lo,det);
    hi=Math.max(hi,det);
    const t=Math.min(1,Math.max(0,-(a[0]*x+a[1]*y)/(x*x+y*y||1)));
    min=Math.min(min,Math.hypot(a[0]+x*t,a[1]+y*t));
    a=b;
  }
  return lo>0||hi<0?0:min;
}
assert.equal(distance([[1,1],[0,-1],[-1,1]]),0);
assert.equal(distance([]),Infinity);
assert.equal(distance([[1,2],[1,-2],[2,0]]),1);
assert.equal(clip([[0,0,1],[0,1,1],[1,0,1]],1,.1).length,0);

const report={};
for(const key of (process.env.ONLY?[process.env.ONLY]:['fabia','kodiaq','sprinter','t5'])){
  const car=parked(process.argv[2],key);
  const B=Number(process.env.TEST_WHEELBASE ?? types[key].B);
  // Sidewall rings may be separate meshes. Use every tyre vertex,
  // and check the swept envelope once per physical hub.
  const wheels=new Map();
  for(const m of car.children.filter(m=>m.material.name==='tyres')){
    const id=m.userData.joint;
    assert.ok(id?.startsWith('wheel:'));
    if(!wheels.has(id))wheels.set(id,[]);
    wheels.get(id).push(m.geometry.attributes.position);
  }
  assert.equal(wheels.size,4);
  report[key]=[];
  for(const [joint,parts] of wheels){
    const [,x,r,z]=joint.split(':').map(Number);
    const limit=Math.ceil(Math.max(...course().samples.map(p=>Math.abs(Math.atan2(B*p.k,1-z*p.k))))*180/Math.PI);
    const lock=x>0?Math.max(30,limit):0;
    let half=0;
    for(const tyre of parts)for(let i=0;i<tyre.count;i++){
      half=Math.max(half,Math.abs(tyre.getZ(i)-z));
      assert.ok(Math.hypot(tyre.getX(i)-x,tyre.getY(i)-r)<r+1e-5);
    }
    const panels=[];
    for(const m of car.children){
      if(m.userData.joint?.startsWith('wheel:'))continue;
      const p=m.geometry.attributes.position,index=m.geometry.index;
      function point(i){
        if(index)i=index.getX(i);
        return [p.getX(i)-x,p.getY(i)-r,p.getZ(i)-z];
      }
      for(let i=0;i<(index?.count??p.count);i+=3){
        const tri=[point(i),point(i+1),point(i+2)];
        if([0,1,2].some(j=>tri.every(a=>a[j]>r+.12)||tri.every(a=>a[j]<-r-.12)))continue;
        // The central steel axle intentionally enters the hub.
        if(m.material.name==='steel'&&tri.every(a=>Math.hypot(a[0],a[1])<.09))continue;
        panels.push([m.material.name,tri]);
      }
    }
    let min=Infinity,at,part,courseGap=Infinity;
    for(let angle=-lock;angle<=lock;angle++){
      const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);
      for(const [name,tri] of panels){
        const turned=tri.map(([a,b,h])=>[c*a-s*h,b,s*a+c*h]);
        const d=distance(clip(clip(turned,1,half),-1,half))-r;
        if(Math.abs(angle)<=limit)courseGap=Math.min(courseGap,d);
        if(d<min){min=d;part=name;at=angle;}
      }
    }
    report[key].push({x,z,lock,at,part,courseLimit:x>0?limit:0,courseGapMm:+(courseGap*1000).toFixed(2),radialGapMm:+(min*1000).toFixed(2)});
    if(min<=0)process.exitCode=1;
  }
}
console.log(JSON.stringify(report,null,1));
