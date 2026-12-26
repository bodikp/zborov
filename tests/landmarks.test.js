import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {registerLandmarks,neighbourhood} from '../tools/landmark-register.mjs';
import {place,cameraRecord,parishGrade} from '../apps/asset-lab/landmark-view.js';
import {siteIndex,bearing,clamp,gridPoint,localPoint,project,refine,residuals} from '../apps/asset-lab/landmark-camera.js';
import {at,grid} from '../packages/world/atlas.js';
import {frames} from '../packages/world/heritage.js';

const records=registerLandmarks();
const mean=r=>residuals(r).reduce((sum,d)=>sum+Math.hypot(...d),0)/r.points.length/r.width;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

test('the register covers all four catalogues, including items without a defensible position',()=>{
  assert.equal(new Set(records.map(r=>r.id)).size,records.length);
  assert.equal(records.filter(r=>r.site==='sophia').length,69);
  assert.equal(records.filter(r=>r.site==='manor').length,34);
  assert.equal(records.filter(r=>r.photo&&['sophia','manor'].includes(r.site)).length,96);
  for(const [site,index] of [['margaret',2],['chapel',3]]){
    assert.equal(siteIndex(site),index);
    assert.equal(records.filter(r=>r.site===site&&!r.interior&&r.photo&&r.points?.length>=6).length,3);
  }
  assert.throws(()=>siteIndex('unknown'));
  assert.ok(records.filter(r=>r.points).length>=38);
  for(const r of records){
    assert.ok(r.title && r.date && r.credit && r.aspect>0,r.id);
    assert.equal(r.reviewEra,['margaret','chapel'].includes(r.site)?'2000+':'2026',r.id);
    assert.equal(new URL(r.source).protocol,'https:');
    if(!r.pose){assert.equal(r.points,undefined);continue}
    assert.equal(r.pose.length,8);
    r.pose.forEach((n,i)=>assert.equal(clamp(n,i),n,r.id));
    if(r.points){
      assert.ok(r.points.length>=6 && r.width>0,r.id);
      for(const [x,y,z,u,v] of r.points){
        assert.ok([x,y,z,u,v].every(Number.isFinite));
        assert.ok(u>=0 && v>=0 && u<=r.width && v<=r.width/r.aspect,r.id);
      }
    }
  }
  const {buildings,roads}=neighbourhood();
  assert.ok(buildings.length && roads.length);
});

test('map stations, bearings and registered pixels agree with the shared Three.js camera',()=>{
  const camera=new PerspectiveCamera(40,1,.055,450);
  for(const {site,pose,width,aspect,points=[]} of records.filter(r=>r.pose)){
    const i=siteIndex(site);
    const shot=place(camera,i,pose,aspect);
    assert.equal(shot.pipeline,'zborov/1');
    const [u,v]=grid(shot.eye[0],shot.eye[2]);
    const [x,z]=localPoint(i,u,v);
    near(x,pose[0]);near(z,pose[2]);
    near(shot.eye[1],frames[i][2]+pose[1]);
    const [a,b]=grid(shot.target[0],shot.target[2]);
    near((Math.atan2(a-u,v-b)*180/Math.PI+360)%360,bearing(i,pose[3]));
    for(const p of points){
      const [X,Z]=at(...gridPoint(i,p[0],p[2]));
      const ndc=new Vector3(X,frames[i][2]+p[1],Z).project(camera);
      const [left,top]=project(pose,p,width,aspect);
      near(left,(1+ndc.x)*width/2);
      near(top,(1-ndc.y)*width/2/aspect);
    }
  }
});

test('landmark corners stay aligned, and local fitting improves a displaced camera',()=>{
  for(const [id,max] of Object.entries({R38:.011,R36:.026,S21:.016,S22:.018,R50:.019,M01:.024,M02:.013,M03:.014,'LM-153':.009,'LM-155':.010,'LM-158':.014,'LM-159':.020,'LM-ANNE-08':.015})){
    const r=records.find(r=>r.id===id);
    assert.ok(mean(r)<max,id);
    const shifted=structuredClone(r);
    shifted.pose[3]+=4;
    const pose=refine(shifted);
    assert.ok(pose && mean({...r,pose})<mean(shifted),id);
    assert.equal(refine({...r,points:r.points.slice(0,5)}),null);
    const reverse=r.pose.slice();reverse[3]+=180;
    assert.equal(refine({...r,pose:reverse}),null);
  }
});

test('M02 near trial reduces the chapel error without replacing the tower fit',()=>{
  const view=records.find(r=>r.id==='M02');
  const {pose,eaves}=view.joint;
  assert.equal(view.points.length,20);
  assert.equal(eaves.length,2);
  assert.ok(pose[1]>.7);
  const original=mean({...view,points:eaves});
  const trial=mean({...view,pose,points:eaves});
  assert.ok(trial<.07 && trial<original/4);
  assert.ok(mean({...view,pose})<.043);
});

test('camera downloads preserve angle, survey coordinates, door state and measurements',()=>{
  const cameras=records.filter(r=>r.pose);
  assert.ok(cameras.length>=75);
  for(const r of cameras){
    const {id,pose,aspect,points=[],width=1000}=r;
    const row={id,pose,aspect,width,points};
    const view=cameraRecord(r,row,points.length?'Fitted':'Estimated');
    const {grid:station,camera}=view;
    const [u,v]=grid(camera.eye[0],camera.eye[2]);
    assert.equal(station.epsg,8353);
    assert.ok(Math.abs(station.east-(u-255840))<.00001);
    assert.ok(Math.abs(station.north-(-1167770-v))<.00001);
    assert.ok(Math.abs(station.bearing-bearing(siteIndex(r.site),pose[3]))<.00001);
    assert.equal(station.heightAboveSite,pose[1]);
    assert.deepEqual([camera.fov,camera.shift,camera.roll],pose.slice(5));
    assert.deepEqual(view.points,points);
    if(r.site==='margaret')assert.equal(view.closed,id==='LM-155',id);
    if(r.site==='chapel')assert.equal(view.closed,true,id);
    assert.equal(cameraRecord(r,{...row,closed:!view.closed},'User').closed,!view.closed);
    if(points.length)assert.ok(mean(r)<.055,id);
  }
  for(let n=46;n<=59;n++)assert.ok(cameras.find(r=>r.id==='R'+n).points.length>=6);
});

test('the 2011 interior photographs keep two fitted poses and one supporting estimate',()=>{
  for(const [id,n] of [['LM-153',12],['LM-154',0],['LM-155',13]]){
    const r=records.find(r=>r.id===id);
    assert.ok(r.interior&&r.site==='margaret'&&r.pose,id);
    assert.match(r.date,/2011/);
    assert.equal(new URL(r.photo).hostname,'upload.wikimedia.org');
    assert.equal(r.points?.length??0,n);
    assert.equal(r.flash,undefined);
  }
});

test('the parish reserves seven image marks for checking the fit and keeps their original crop',()=>{
  for(const [id,count,error] of [['LM-153',4,'1.63'],['LM-155',3,'0.30']]){
    const r=records.find(r=>r.id===id);
    const {checks,points,pose,aspect,width}=r;
    assert.equal(checks.length,count);
    assert.ok(checks.every(p=>!points.some(q=>q[3]===p[3]&&q[4]===p[4])));
    assert.equal((100*mean({...r,points:checks})).toFixed(2),error);
    const view=cameraRecord(r,{id,points,pose,aspect,width},'Fitted');
    assert.equal(view.reviewEra,'2000+');
    assert.deepEqual(view.checks,checks);
    assert.deepEqual(view.points,points);
    assert.equal(cameraRecord(r,{...view,aspect:1},'Edited').checks,undefined);
  }
});

test('shared parish grade meets the two distinct surveyed thresholds',()=>{
  const {points,indices}=parishGrade();
  assert.equal(indices.length,18);
  for(const [n,i] of [[2,2],[3,4]]){
    const [u,v,h]=frames[n],[x,z]=at(u,v);
    for(const point of [points[i],points[i+1]])near(point[1],h-.02);
    const centre=points[i].map((p,j)=>(p+points[i+1][j])/2);
    assert.ok(Math.hypot(centre[0]-x,centre[2]-z)<7);
  }
});
