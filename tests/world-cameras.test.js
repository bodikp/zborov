import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {worldCameras,directViews,placeCamera} from '../tools/world-cameras.mjs';
import {projectPoint,fitPose} from '../apps/asset-lab/photo-fit.js';
import {measurements} from '../tools/photo-match.mjs';
import {wayside} from '../assets/architecture/wayside.js';
import {studies} from '../assets/scenes/heritage.js';
import {at,angle,k} from '../packages/world/atlas.js';
import {frames,landmarkIds} from '../packages/world/heritage.js';
import {registerLandmarks} from '../tools/landmark-register.mjs';
import photo from '../places/sk/localities/dlha-luka/worlds/2026/cameras.json' with {type:'json'};
import bardejov from '../places/sk/localities/bardejov/worlds/2026/cameras.json' with {type:'json'};
import road from '../places/sk/localities/zborov/worlds/2026/cameras.json' with {type:'json'};

test('a transferred lens preserves controlled and reserved pixels including shifts',()=>{
  const v={...photo['Kostolna-01'],shiftX:.025,scale:1.03};
  const placed=placeCamera(v,{x:300,z:42,yaw:.48,base:-140,scale:v.scale});
  const pixel=(v,p)=>projectPoint(v.pose,p,v.width,v.aspect,v.scale,v.shiftX);
  for(const set of ['points','checks'])v[set].forEach((p,i)=>{
    const a=pixel(v,p),b=pixel(placed,placed[set][i]);
    for(let j=0;j<2;j++)assert(Math.abs(b[j]-a[j])<1e-7);
  });
});

test('assemblies keep their own photos, asset transfers and estimated positions distinct',()=>{
  const worlds=new Map(worldCameras().map(w=>[w.key,w]));
  const dl=worlds.get('sk.dlha-luka@2026').rows.find(r=>r.camera==='Kostolna-01');
  assert.equal(dl.kind,'world');
  assert.equal(dl.fit.count,7);
  assert.equal(dl.check.count,4);
  assert(dl.check.mean>dl.fit.mean);
  assert(dl.previewUrl.startsWith('https://backend.freemap.sk/'));
  const local=photo['Kostolna-01'];
  assert.deepEqual(fitPose(local),fitPose({...local,checks:[]}));
  const town=worlds.get('sk.bardejov@2026');
  for(const name of ['Rhodyho-01','Most-01','Most-02','Barbakan-01']){
    const match=town.rows.find(r=>r.camera===name),local=bardejov[name];
    assert.equal(match.kind,'world');
    assert.equal(match.id,local.source);
    assert.ok(match.fit.count>=6&&match.check.count>=3);
    assert.match(match.previewUrl,/^https:\/\/upload\.wikimedia\.org\//);
    assert.deepEqual(fitPose({...local,pose:local.start,checks:[]}),local.pose);
  }
  for(const [name,id,n,checks=4] of [['Namestie-01',9768,12],['Radnica-01',9835,11],
    ['Egidia-01',9352,12],['Terasa-01',511841,8,5]]){
    const view=bardejov[name],row=town.rows.find(r=>r.camera===name);
    assert.equal(row.kind,'world');
    assert.equal(row.id,'BJ-FM-'+id);
    assert.equal(row.fit.count,n);
    assert.equal(row.check.count,checks);
    assert.ok(row.previewUrl.endsWith('/'+id+'/image?width=600'));
    assert.deepEqual(fitPose({...view,pose:view.start,checks:[]}),view.pose);
  }
  const north=town.rows.find(r=>r.camera==='Nalepku-01');
  assert.equal(north.id,'BJ-FM-674877');
  assert.equal(north.check.count,4);
  assert.match(north.previewUrl,/674877\/image/);
  const avenue=bardejov[north.camera];
  assert.deepEqual(fitPose({...avenue,pose:avenue.start,checks:[]}),avenue.pose);
  const ke=worlds.get('sk.kosice@2026');
  assert(ke.rows.some(r=>r.placement==='cathedral'));
  assert(!ke.rows.some(r=>r.interior));
  assert(ke.excluded.some(r=>r.reason==='interior'));
  assert(worlds.get('sk.presov@2026').rows.some(r=>r.graded));
  for(const w of worlds.values()){
    assert.equal(w.rows.length,new Set(w.rows.map(r=>r.key)).size);
    assert(!w.excluded.some(r=>r.reason==='transform'),w.key);
    if(w.era!=='2026')assert(!w.rows.some(r=>r.asset?.endsWith('.2026')));
  }
  const z=worlds.get('sk.zborov@2026');
  for(const name of ['Duklianska-01','Duklianska-02']){
    const match=z.rows.find(r=>r.camera===name),local=road[name];
    assert.equal(match.kind,'world');
    assert.equal(match.id,local.source);
    assert.equal(match.credit,'czecko');
    assert.match(match.previewUrl,/^https:\/\/panoramax\.openstreetmap\.fr\/derivates\/.+\/sd\.jpg$/);
    assert(match.fit.count>=6&&match.check.count>=3);
    assert.deepEqual(fitPose({...local,pose:local.start,checks:[]}),local.pose);
  }
  const estimates=z.rows.filter(r=>r.kind==='estimate');
  assert(estimates.length&&estimates.every(r=>!r.fit&&!r.check&&!r.view.points));
  const village=registerLandmarks();
  for(const r of z.rows.filter(r=>r.kind==='landmark')){
    const waysideSite=wayside.find(s=>s.id===r.placement);
    if(waysideSite){
      const [u,w,a]=waysideSite.anchor,[X,Z]=at(u,w);
      const [x,,t]=studies.find(s=>s.id===r.placement).views.find(v=>v.id===r.camera).eye;
      assert(Math.abs(r.shot.eye[0]-X-(x*Math.cos(a+angle)+t*Math.sin(a+angle))/Math.sqrt(k))<1e-6);
      assert(Math.abs(r.shot.eye[2]-Z-(t*Math.cos(a+angle)-x*Math.sin(a+angle))/Math.sqrt(k))<1e-6);
      continue;
    }
    const v=village.find(v=>v.id===r.camera&&v.site===r.placement);
    assert(v,r.key);
    const [u,w,h,a]=frames[landmarkIds.indexOf(r.placement)];
    const [X,Z]=at(u,w),[x,y,t]=v.pose,[i,j,l]=r.shot.eye;
    assert(Math.abs(i-X-(x*Math.cos(a+angle)+t*Math.sin(a+angle))/Math.sqrt(k))<1e-6);
    assert(Math.abs(j-y-h)<1e-6);
    assert(Math.abs(l-Z-(t*Math.cos(a+angle)-x*Math.sin(a+angle))/Math.sqrt(k))<1e-6);
    assert(Math.abs(measurements({...v,scale:Math.sqrt(k)}).fit.mean-r.fit.mean)<1e-6);
  }
});

test('a fit cannot silently move to a different world or photograph',()=>{
  const folder=mkdtempSync(join(tmpdir(),'world-views-'));
  try{
    const source={id:'DL-FM-511738',camera:'Kostolna-01',use:'compare'};
    writeFileSync(join(folder,'cameras.json'),JSON.stringify(photo));
    writeFileSync(join(folder,'evidence.json'),JSON.stringify({sources:[source]}));
    const sources=new Map([[source.id,{row:{}}]]);
    assert.throws(()=>directViews('sk.dlha-luka@1955',folder,sources),/assignment/);
    source.id='other';
    writeFileSync(join(folder,'evidence.json'),JSON.stringify({sources:[source]}));
    assert.throws(()=>directViews('sk.dlha-luka@2026',folder,sources),/assignment/);
  }finally{rmSync(folder,{recursive:true,force:true})}
});
