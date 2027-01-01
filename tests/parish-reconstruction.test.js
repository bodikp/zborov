import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,PerspectiveCamera,Ray,Triangle,Vector3} from 'three';
import {applyView} from '../packages/renderer/shot.js';
import {at,k,angle} from '../packages/world/atlas.js';
import {frames} from '../packages/world/heritage.js';
import {entranceMarks,parishGeometry} from '../packages/world/parishReconstruction.js';
import {parishCameras,site} from '../tools/parish-cameras.mjs';

const cameras=parishCameras();
const [u,v,h,a]=frames[2],[X,Z]=at(u,v);
const scale=Math.sqrt(k),c=Math.cos(a+angle),s=Math.sin(a+angle);
const survey=(x,y,z)=>new Vector3(((x-X)*c-(z-Z)*s)*scale,y-h,((x-X)*s+(z-Z)*c)*scale);
const world=(x,y,z)=>new Vector3(X+(x*c+z*s)/scale,y+h,Z+(z*c-x*s)/scale);

test('parish shots preserve every registered observation in the renderer',()=>{
  const target=readFileSync(new URL('target.md',site),'utf8').split('## Required cameras')[1].split('## Feature register')[0];
  const ids=[...target.matchAll(/^\| (\S+) \| \[/gm)].map(m=>m[1]);
  assert.deepEqual(Object.keys(cameras).sort(),ids.sort());
  const baseline=JSON.parse(readFileSync(new URL('accuracy/base14/stations.json',site)));
  for(const [id,{camera,width,height,roles,points,checks}] of Object.entries(cameras)){
    const view=applyView(new PerspectiveCamera(),camera,width,height);
    for(const part of ['left','right','inner']){
      assert.equal(roles.filter(r=>r.startsWith(part)).length,1,id);
    }
    for(const [key,set] of Object.entries({points,checks})){
      assert.equal(set?.controls.length,baseline[id][key]?.controls.length,id);
      if(!set)continue;
      const errors=set.controls.map(([x,y,z,U,V],i)=>{
        const p=world(x,y,z).project(view);
        const dx=(p.x+1)*width/2-U,dy=(1-p.y)*height/2-V;
        assert.ok(Math.hypot(dx-set.offsets[i][0],dy-set.offsets[i][1])<.01,id+' mark '+i);
        return 100*Math.hypot(dx,dy)/width;
      });
      const mean=errors.reduce((a,b)=>a+b)/errors.length;
      assert.equal(set.pass,mean<=.5&&Math.max(...errors)<=1,id);
      if(id==='LM-155'||id==='LM-MARG-08')assert.ok(set.pass,id);
    }
  }
});

test('west passage has real returns, levels and clearance with the leaves folded',()=>{
  const marks=entranceMarks().map(p=>new Vector3(...p)),distance=marks.map(()=>Infinity);
  const centre=marks[0].x;
  // A straight clear volume through both doors to the nave, in the site
  // frame. Check the narrower opening in the half-open state separately.
  const volume=(l,r)=>new Box3(new Vector3(centre+l,.21,-4.8),new Vector3(centre+r,1.91,5.3));
  const full=volume(-.302,.302),half=volume(-.55,-.045);
  const open=cameras['LM-153'].roles,partial=cameras['LM-MARG-08'].roles;
  const levels=[5.30,4.71,4.54,3.42,3.12,2.21,1.56,0,-3,-5];
  const rays=levels.map(z=>new Ray(new Vector3(centre,1,z),new Vector3(0,-1,0)));
  const floor=levels.map(()=>-Infinity);
  const point=new Vector3(),tri=new Triangle();
  let closed=false;
  for(const {role,name,vertices,faces} of parishGeometry()){
    const vs=[];
    for(let j=0;j<vertices.length;j+=3)vs.push(survey(vertices[j],vertices[j+1],vertices[j+2]));
    for(let j=0;j<faces.length;j+=3){
      tri.setFromPointsAndIndices(vs,faces[j],faces[j+1],faces[j+2]);
      if(Math.max(tri.a.z,tri.b.z,tri.c.z)<-5.01||Math.min(tri.a.y,tri.b.y,tri.c.y)>2.6)continue;
      if(partial.includes(role)&&half.intersectsTriangle(tri))assert.fail('Half-open obstruction '+name);
      if(role==='innerShut'&&full.intersectsTriangle(tri))closed=true;
      if(!open.includes(role))continue;
      if(full.intersectsTriangle(tri))assert.fail('Obstruction '+name);
      if(role==='church')marks.forEach((p,i)=>{
        distance[i]=Math.min(distance[i],tri.closestPointToPoint(p,point).distanceTo(p));
      });
      rays.forEach((ray,i)=>{
        if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,point))floor[i]=Math.max(floor[i],point.y);
      });
    }
  }
  assert.ok(closed,'The closed inner leaves must actually block the route');
  assert.ok(distance.every(d=>d<.0002),'Rebuilt opening controls must be on the mesh');
  assert.ok(floor.every(Number.isFinite));
  assert.ok(floor[0]<floor[1]&&floor[1]<floor[2]&&floor[2]<floor[3]);
  assert.ok(floor[3]>floor[4]&&floor[4]>floor[5]);
  assert.ok(Math.abs(floor[2]-floor[6])<.001);
});
