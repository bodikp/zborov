import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vehicle} from '../assets/vehicles/transport.js';
import {PerspectiveCamera,Vector3} from 'three';
import {applyView} from '../packages/renderer/shot.js';
import {at,angle,k} from '../packages/world/atlas.js';
import {frames} from '../packages/world/heritage.js';
import {studies,setStudyCamera} from '../assets/scenes/heritage.js';
import {place} from '../apps/asset-lab/landmark-view.js';
import {siteIndex,cathedral} from '../apps/asset-lab/landmark-camera.js';
import {cameraShot,measure,fitPose,projectPoint} from '../apps/asset-lab/photo-fit.js';
import {cameraView,measurements} from '../tools/photo-match.mjs';
import {registerLandmarks} from '../tools/landmark-register.mjs';
import {registerCathedral} from '../places/sk/localities/kosice/register.mjs';
import {reviewData} from '../tools/review-summary.mjs';

function compareProjection(v,camera,transform=p=>p){
  const {width,height=width/v.aspect}=v;
  for(const p of [...v.points,...v.checks??[]]){
    const world=transform(new Vector3(...p)).project(camera);
    const [x,y]=projectPoint(v.pose,p,width,v.aspect??width/height,v.scale,v.shiftX);
    assert(Math.abs(x-(1+world.x)*width/2)<1e-5);
    assert(Math.abs(y-(1-world.y)*height/2)<1e-5);
  }
}

// Include historical manor fits even where a newer state excludes the image.
test('every measured Zborov and Košice view agrees with the original Three.js survey camera',()=>{
  const rows=[...registerLandmarks(),...registerCathedral()].filter(v=>v.points?.length);
  assert(rows.length>=79);
  for(const v of rows){
    const camera=new PerspectiveCamera(),i=siteIndex(v.site);
    place(camera,i,v.pose,v.aspect);
    if(i===cathedral)compareProjection(v,camera);
    else{
      const [u,w,h,a]=frames[i],[x,z]=at(u,w),scale=Math.sqrt(k);
      compareProjection({...v,scale},camera,p=>p.multiply(new Vector3(1/scale,1,1/scale))
        .applyAxisAngle(new Vector3(0,1,0),a+angle).add(new Vector3(x,h,z)));
    }
  }
});

test('asset links reproduce survey fits, heritage views and Prešov control and check sets',()=>{
  const assets=reviewData().assets;
  let count=0;
  for(const a of assets.filter(a=>a.kind==='Landmarks'&&a.cameras.length)){
    const register=JSON.parse(readFileSync(a.dir+'/cameras.json'));
    for(const row of a.cameras){
      const v=cameraView(a.dir,register,row.id);
      assert(row.url && row.fit?.count===v.points.length);
      assert.equal(row.check?.count??0,v.checks?.length??0);
      if(row.url.startsWith('heritage.html')){
        const source=studies.find(s=>s.id===register.subject).views.find(c=>c.id===row.id);
        const camera=new PerspectiveCamera();
        setStudyCamera(camera,source);
        compareProjection(v,camera);
      }else if(v.fitPercent!=null){
        assert(Math.abs(v.fitPercent-row.fit.percent)<.0001);
        assert(Math.abs(v.checkPercent-row.check.percent)<.0001);
      }
      count++;
    }
  }
  assert(count>=90);
});

test('a local fit respects held-out points, crop shifts and the rendered projection',()=>{
  const view={frame:'asset',width:900,height:620,pose:[.4,1.6,6,2,1,43,.08,-2],shiftX:.13};
  const xyz=[[-2,0,0],[-2,2,1],[2,1,-1],[1,2,0],[1,1,1],[0,2,1],[0,0,1],[1,0,-1]];
  view.points=xyz.map(p=>[...p,...projectPoint(view.pose,p,900,900/620,1,view.shiftX)]);
  const input={...view,pose:[.2,1.4,6,1,0,42,.075,-1]};
  const pose=fitPose(input);
  assert.deepEqual(pose,fitPose({...input,checks:[[4,5,6,999,110]]}));
  assert(measure({...view,pose}).mean<.01);
  const camera=new PerspectiveCamera();
  applyView(camera,cameraShot(view),view.width,view.height);
  compareProjection(view,camera);
  assert.throws(()=>measurements({...view,crop:[0,0,999,1],original:[900,620]}),/crop/);
  assert.throws(()=>measurements({...view,points:[[0,0,0,null,null]]}),/marks/);
});

test('wheel and body fits enter the ordinary asset comparison and keep specialized measurements',()=>{
  const assets=reviewData().assets;
  const rows=assets.flatMap(a=>a.cameras.filter(c=>c.local).map(c=>[a,c]));
  for(const [a,c] of rows){
    const u=new URL(c.url,'https://example.org/');
    assert.equal(u.pathname,'/asset.html');
    assert.equal(u.searchParams.get('id'),a.id);
    assert.equal(u.searchParams.get('view'),'compare');
    assert.equal(u.searchParams.get('camera'),c.id);
    const v=JSON.parse(readFileSync(a.dir+'/cameras.json'))[c.id];
    const camera=new PerspectiveCamera();
    applyView(camera,cameraShot(v),v.width,v.height);
    compareProjection(v,camera);
  }
  const get=(name,key)=>rows.find(([a,c])=>a.id==='object.vehicle.'+name&&c.id===key)[1];
  // Control residuals after the constrained silhouette pass, in camera pixels.
  for(const [camera,mean] of [['front','2.9'],['rear','4.2'],['profile','2.9']]){
    assert.equal(get('golf',camera).fit.mean.toFixed(1),mean);
  }
  assert.equal(get('octavia','rear').fit.mean.toFixed(1),'11.7');
  assert.equal(get('octavia','side').fit.mean.toFixed(1),'2.0');
  // A low wheel residual alone admits a viewpoint ahead of the visible rear plate.
  const side=JSON.parse(readFileSync('assets/object/vehicle/octavia/cameras.json')).side;
  const at=z=>projectPoint(side.pose,[-2.317,.694,z],side.width,side.width/side.height,1,side.shiftX)[0];
  assert.ok(side.pose[0]<-2.317);
  assert.ok(at(.2555)>at(-.2555));
  for(const key of ['front-high','front-low','front-left','rear-left'])assert.ok(get('octavia',key).fit.max<3.1);
  assert.equal(get('octavia','front-high').check.mean.toFixed(1),'9.5');
  assert.equal(get('octavia','front-low').check.mean.toFixed(1),'9.7');
  assert.equal(get('octavia','front-left').check.mean.toFixed(1),'15.3');
  assert.equal(get('octavia','rear-left').check.mean.toFixed(1),'16.2');
  assert.equal(get('octavia','rear-right').fit.mean.toFixed(1),'4.6');
  assert.equal(get('octavia','rear-right').check.mean.toFixed(1),'4.5');
  assert.equal(get('carriage','profile').fit.mean.toFixed(1),'3.0');
  assert.equal(get('carriage','profile').check.mean.toFixed(1),'1.9');
  assert.equal(get('ro','boarding').fit.mean.toFixed(1),'6.8');
  assert.equal(get('ro','boarding').check.mean.toFixed(1),'4.9');
  assert.equal(get('ro','street').fit.max.toFixed(1),'13.3');
});

test('Victoria apron binding follows the rolled corner in LS-VICTORIA-1',()=>{
  const {profile:v}=JSON.parse(readFileSync(new URL('../assets/object/vehicle/carriage/cameras.json',import.meta.url)));
  // Construction checks at quarter resolution. Use the actual trim mesh,
  // independent of its tessellation, without altering the wheel-only fit.
  const marks=[[640,244],[645,255],[643,271],[641,287]];
  const distance=marks.map(()=>Infinity);
  for(const mesh of vehicle('carriage').children){
    if(mesh.material.name!=='corded binding')continue;
    const pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      if(pos.getZ(i)>-.5)continue;
      const p=[pos.getX(i),pos.getY(i),pos.getZ(i)];
      const [x,y]=projectPoint(v.pose,p,v.width,v.width/v.height,1,v.shiftX);
      marks.forEach(([u,w],j)=>distance[j]=Math.min(distance[j],Math.hypot(x-u,y-w)));
    }
  }
  assert.ok(distance.every(d=>d<3),JSON.stringify(distance));
});

test('Montélimar diagnostic cameras share a lens and use only measured wheel controls',()=>{
  const folder=new URL('../evidence/collections/living-streets/',import.meta.url);
  const pair=JSON.parse(readFileSync(new URL('octavia-montelimar.json',folder)));
  const rows=JSON.parse(readFileSync(new URL('vehicle-traces.json',folder)));
  const focal=[];
  let count=0;
  for(const [name,v] of Object.entries(pair)){
    const row=rows.find(r=>r.camera===name);
    assert.equal(row.source,v.source);
    assert.deepEqual(row.size,[v.width,v.height]);
    focal.push(.5*v.height/Math.tan(v.pose[5]*Math.PI/360));
    for(const [x,y,z,u,w] of v.points){
      assert.ok(Math.abs(Math.abs(z)-.873)<.004);
      const image=projectPoint(v.pose,[x,y,z],v.width,v.width/v.height,1,v.shiftX);
      for(const [i,pick] of [u,w].entries()){
        if(pick===null)continue;
        assert.ok(Math.abs(image[i]-pick)<2,name+' '+image[i]+' vs '+pick);
        count++;
      }
    }
  }
  assert.ok(Math.abs(focal[0]-focal[1])<1e-6);
  assert.equal(count,23);
});

test('Victoria bow follows the visible return below the leading edge',()=>{
  const rows=JSON.parse(readFileSync(new URL('../evidence/collections/living-streets/vehicle-traces.json',import.meta.url)));
  const row=rows.find(r=>r.key==='carriage'&&r.camera==='profile');
  const {profile:v}=JSON.parse(readFileSync(new URL('../assets/object/vehicle/carriage/cameras.json',import.meta.url)));
  const [,axis,marks]=row.edges.find(([name])=>name==='Bow return');
  assert.equal(axis,'left');
  const [lo,hi]=row.intervals['Bow return'];
  const edges=marks.map(()=>Infinity);
  // Intersect the projected leather triangles with each measured row.
  // The coach box at the left edge of the photo is outside this interval.
  for(const m of vehicle('carriage').children){
    if(m.material.name!=='hood leather')continue;
    const pos=m.geometry.attributes.position,index=m.geometry.index;
    const uv=Array.from({length:pos.count},(_,i)=>projectPoint(v.pose,
      [pos.getX(i),pos.getY(i),pos.getZ(i)],v.width,v.width/v.height,1,v.shiftX));
    const point=i=>uv[index?index.getX(i):i];
    for(let i=0;i<(index?.count??pos.count);i+=3){
      for(let j=0;j<3;j++){
        const [a,b]=point(i+j),[c,d]=point(i+(j+1)%3);
        if(b===d||Math.max(a,c)<lo||Math.min(a,c)>hi)continue;
        marks.forEach(([,y],k)=>{
          const u=(y-b)/(d-b);
          if(u<0||u>1)return;
          const x=a+u*(c-a);
          if(x>=lo&&x<hi)edges[k]=Math.min(edges[k],x);
        });
      }
    }
  }
  assert.equal(marks.length,16);
  for(const [i,[x,y]] of marks.entries())assert.ok(Math.abs(edges[i]-x)<3,'row '+y+' projects to '+edges[i]);
});

test('Victoria front rail and lamp stay registered in the palace oblique',()=>{
  const {palace:v}=JSON.parse(readFileSync('evidence/collections/living-streets/victoria-palace.json'));
  const marks=[['ash',342,105],['ash',437,109],['nickel fittings',210,109],['nickel fittings',349,111]];
  const best=marks.map(()=>Infinity);
  for(const mesh of vehicle('carriage',true).children){
    const p=mesh.geometry.attributes.position;
    for(const [j,[material,x,y]] of marks.entries()){
      if(mesh.material.name!==material||mesh.userData.joint)continue;
      for(let i=0;i<p.count;i++){
        if(p.getY(i)<1.42)continue;
        const q=projectPoint(v.pose,[p.getX(i),p.getY(i),p.getZ(i)],v.width,v.width/v.height,1,v.shiftX);
        best[j]=Math.min(best[j],Math.hypot(q[0]-x,q[1]-y));
      }
    }
  }
  assert.ok(best.every(n=>n<15),JSON.stringify(best));
});

test('Octavia far rear corner stays within the measured envelope on both flanks',()=>{
  const rows=JSON.parse(readFileSync('evidence/collections/living-streets/vehicle-traces.json'));
  const cameras=JSON.parse(readFileSync('assets/object/vehicle/octavia/cameras.json'));
  const car=vehicle('octavia',true);
  for(const key of ['rear-right','rear-left']){
    const v=cameras[key],row=rows.find(r=>r.key==='octavia'&&r.camera===key);
    assert.equal(v.source,row.source);
    const [,axis,marks]=row.edges.find(([name])=>name==='Far rear corner');
    const sign=axis==='left'?-1:1;
    const edges=marks.map(()=>-Infinity);
    // Test the far silhouette, including the exposed corners of the lamp.
    for(const mesh of car.children){
      if(!mesh.visible)continue;
      const pos=mesh.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        if(pos.getX(i)>-1.35)continue;
        const [x,y]=projectPoint(v.pose,[pos.getX(i),pos.getY(i),pos.getZ(i)],v.width,v.width/v.height,1,v.shiftX);
        marks.forEach(([,scan],j)=>{
          if(Math.abs(y-scan)<2.5)edges[j]=Math.max(edges[j],sign*x);
        });
      }
    }
    const errors=marks.map(([x],j)=>Math.abs(sign*x-edges[j])).sort((a,b)=>a-b);
    assert.ok(errors.every(Number.isFinite));
    const median=(errors[errors.length/2-1]+errors[errors.length/2])/2;
    assert.ok(median<13,key+' median absolute gap '+median+' px');
  }
});
