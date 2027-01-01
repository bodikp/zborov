import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3,Raycaster} from 'three';
import {kosicePhotos,readKosice} from '../places/sk/localities/kosice/inventory.mjs';
import {cathedralViews,registerCathedral,meanError} from '../places/sk/localities/kosice/register.mjs';
import {crossingHeights,heightTable} from '../places/sk/localities/kosice/crossing-height.mjs';
import {stability,stabilityTable} from '../places/sk/localities/kosice/camera-stability.mjs';
import {partAt} from '../assets/architecture/batch.js';
import {cathedralId} from '../assets/architecture/ke-elisabeth-parts.js';
import {compose,shots} from '../assets/scenes/kosice.js';
import {cameraRecord,place} from '../apps/asset-lab/landmark-view.js';
import {cathedral,clamp,siteIndex,project,refine} from '../apps/asset-lab/landmark-camera.js';

const views=registerCathedral();
// Freeze the two historic comparison manifests. Later cameras cannot be
// counted as inspected by a review made before they were measured.
const firstStudies=[
  'WM-192132','WM-11372359','WM-8189793','WM-11119443','WM-11314642','WM-11395408',
  'WM-192136','WM-11083245','FM-335231','FM-335233','WM-62898223','WM-43599052',
  'WM-43591043','WM-130153898','WM-41185467','WM-81303443','FM-335215','FM-335230','WM-11314964'
].map(k=>'KE-'+k);
const addedAngles={
  'KE-WM-73485574':[648,1000],
  'KE-WM-41185465':[2136,3216], // Portrait once the browser applies EXIF orientation.
  'KE-WM-11243155':[2816,2112],
  'KE-WM-57758781':[4896,3672]
};
test('cathedral camera measurements and independent marks use the uncropped image and metre frame',()=>{
  const {sets,ids}=readKosice();
  assert.deepEqual(sets.find(s=>s.name==='Cathedral · camera studies').ids,views.map(v=>v.id));
  assert(views.filter(v=>v.interior).length>=20);
  assert(views.filter(v=>!v.interior).length>=20);
  const camera=new PerspectiveCamera();
  for(const v of views){
    const {id,site,points,checks,width,height,aspect,pose}=v;
    assert(!['KE-WM-130153898','KE-WM-41185467'].includes(id));
    assert.equal(v.photo,ids.get(id).imageUrl);
    assert.equal(siteIndex(site),cathedral);
    assert(points.length>=6&&checks.length>=1,id);
    assert(meanError(v)<3.5&&meanError(v,checks)<9,id);
    assert(meanError(v)<meanError({...v,pose:v.start}),id);
    assert(refine(v)?.every(Number.isFinite),id);
    const view=place(camera,siteIndex(site),pose,aspect);
    const record=cameraRecord(v,v,'Fitted');
    assert.deepEqual(record.camera.eye,pose.slice(0,3));
    assert.equal(record.grid.frame,'ke-square');
    assert.equal(record.assetId,cathedralId);
    assert.equal(record.partId,v.partId);
    assert.equal(cameraRecord(v,{pose,aspect,width},'User').partId,v.partId);
    assert(v.partId.startsWith(cathedralId+(v.interior?'.interior.':'.exterior.')),id);
    assert.equal(record.grid.epsg,undefined);
    assert.equal(view.aspect,width/height);
    const used=new Set();
    for(const p of [...points,...checks]){
      const key=p.slice(0,3).join(' ');
      assert(!used.has(key),id+' duplicate corner '+key);
      used.add(key);
      assert(p.length===5&&p.every(Number.isFinite)&&p[3]>=0&&p[3]<width&&p[4]>=0&&p[4]<height,id);
      const [x,y]=project(pose,p,width,aspect,site);
      const q=new Vector3(...p).project(camera);
      assert(Math.hypot(x-(1+q.x)*width/2,y-(1-q.y)*height/2)<1e-6,id);
    }
  }
});

test('the skyline test omits the tip, saved pose and all separate checks from each refit',()=>{
  const rows=crossingHeights(views);
  assert.equal(rows.length,8);
  assert.equal(rows.filter(v=>v.omitted).length,6);
  assert(rows.every(v=>v.marks>=6&&Number.isFinite(v.height)));
  const altered=views.map(v=>({...v,pose:[],checks:[[NaN]],points:v.points.map(p=>
    p[1]>42&&p[2]===-9.5?[p[0],p[1]+5,p[2],p[3],p[4]]:p)}));
  assert.deepEqual(crossingHeights(altered),rows);
  const worse=rows.filter(p=>Math.abs(p.revised)>=Math.abs(p.vertical));
  assert.deepEqual(worse.map(row=>row.id),['KE-WM-73485574']);
  for(const id of ['KE-WM-11314642','KE-WM-11395408']){
    const {points}=views.find(v=>v.id===id);
    assert(points.some(([x,y,z])=>x===-6.93&&y===0&&z===-11.16));
  }
  const doc=readFileSync(new URL('../places/sk/localities/kosice/research/cathedral-survey.md',import.meta.url),'utf8');
  assert(doc.includes(heightTable(rows)));
});

test('camera stability reuses only fit controls and restarts each trial from the recorded seed',()=>{
  const doc=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/stability.md',import.meta.url),'utf8');
  assert.equal(doc.slice(doc.indexOf('| Photo |')).trim(),stabilityTable(views));
  const close=views.find(v=>v.id==='KE-WM-11083245');
  assert.deepEqual(stability({...close,checks:[[NaN]]}),stability(close));
  assert.equal(stability({...close,points:close.points.slice(0,6)}),null);
  const trial=stability(close);
  assert.equal(trial.worst.mark,6);
  assert.equal(trial.drift.mark,6);
});

test('the two gallery trials keep their original marks and stay outside the scored comparison set',()=>{
  const trials=JSON.parse(readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/visibility-trials.json',import.meta.url)));
  for(const [id,n,blocked,visible] of [['KE-DSA-21',12,[1.882,3.271],[2.032,3.661]],
    ['KE-DSA-06',9,[1.662,1.460],[1.700,1.830]]]){
    const trial=trials[id];
    assert.equal(trial.points.length,n);
    assert.equal(trial.checks.length,3);
    assert(!cathedralViews().some(camera=>camera.id===id));
    for(const [key,expected] of [['blocked',blocked],['visible',visible]]){
      const view={...trial,...trial[key],site:cathedral,pose:trial[key].start,aspect:trial.width/trial.height};
      view.pose=refine(view);
      assert.deepEqual([meanError(view),meanError(view,view.checks)].map(error=>+error.toFixed(3)),expected);
    }
  }
});

test('both south porch solutions miss the targets and remain unscored',()=>{
  const trial=JSON.parse(readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/porch-trials.json',import.meta.url)));
  assert.equal(trial.id,'KE-WM-11118786');
  assert.equal(trial.points.length,10);
  assert.equal(trial.checks.length,3);
  assert(!cathedralViews().some(camera=>camera.id===trial.id));
  for(const [name,fit,check] of [['high',1.268,3.472],['eye',2.783,3.683]]){
    const {prior,pose}=trial.trials[name];
    const view={...trial,prior,pose:trial.start,site:cathedral,aspect:trial.width/trial.height};
    view.pose=refine(view);
    assert.deepEqual(view.pose,pose);
    assert.equal(+meanError(view).toFixed(3),fit);
    assert.equal(+meanError(view,view.checks).toFixed(3),check);
  }
});

test('the published eye, direction, link and errors describe each current photo camera',()=>{
  const doc=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/registration.md',import.meta.url),'utf8');
  const table=doc.split('### All camera positions and directions')[1].split(/^## /m,1)[0];
  const rows=table.split('\n').filter(row=>row.startsWith('| [KE-')).map(row=>row.slice(2,-2).split(' | '));
  const all=cathedralViews();
  assert.equal(rows.length,all.length);
  for(const v of all){
    const key='['+v.id+'](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#'+v.id+')';
    const row=rows.find(([link])=>link===key);
    assert(row,v.id);
    const [eye,direction,field,shift,roll]=row.slice(1,6);
    const actual=[...eye.split(', '),...direction.split(', '),field,shift,roll].map(Number);
    const pose=v.pose.slice();
    pose[3]=(pose[3]+360)%360;
    assert.equal(actual.length,pose.length);
    pose.forEach((n,i)=>assert(Math.abs(n-actual[i])<=(i===6 ? .000051 : .00501),v.id+' pose '+i));
    if(!v.points){
      assert.deepEqual(row.slice(6),['—','—','—','Estimate']);
      continue;
    }
    const fit=meanError(v),check=meanError(v,v.checks);
    const status=fit>=1?(check>=2?'Both high':'Fit high'):(check>=2?'Check high':'Within limits');
    assert.deepEqual(row.slice(6),[v.points.length+' + '+v.checks.length,fit.toFixed(3),check.toFixed(3),status],v.id);
  }
});

test('the overhead portrait preserves the crossing piers’ vertical vanishing point',()=>{
  for(const sign of [-1,1]){
    assert.equal(clamp(sign*180,7,cathedral),sign*180);
    assert.equal(clamp(sign*90,7,'chapel'),sign*45);
  }
  const v=views.find(v=>v.id==='KE-FM-335227');
  // Four straight shaft arrises measured in the full 683 × 1024 photograph.
  // Test a direction, independently of the chandelier and the organ checks.
  const [x,y,z]=v.pose;
  const [u,w]=project(v.pose,[x,y+1e6,z],v.width,v.aspect,v.site);
  assert(Math.hypot(u-318.91,w-503.44)<2);
});

test('registered sightlines clear neighbouring buildings and the main slopes follow DMP sections',()=>{
  const {group,parts,dispose}=compose({materials:false});
  group.updateMatrixWorld(true);
  try{
    const church=parts['St Elisabeth'],paths=new Set();
    assert.equal(church.userData.assetId,cathedralId);
    const tints=new Set();
    let pavingVertices=0;
    for(const object of church.children){
      const g=object.geometry,runs=g.userData.parts;
      for(const [name,attribute] of Object.entries(g.attributes))
        assert.ok(attribute.array.every(Number.isFinite),object.name+" "+name);
      if(object.name.endsWith(' · diagonalFlags')){
        const {normal,position,color}=g.attributes;
        for(let i=0;i<position.count;i++){
          if(Math.abs(normal.getY(i))<.999||position.getY(i)<.05)continue;
          tints.add([color.getX(i),color.getY(i),color.getZ(i)].join(','));
          pavingVertices++;
        }
      }
      g.computeBoundingSphere();
      assert.ok(Number.isFinite(g.boundingSphere.radius),object.name);
      assert.equal(runs?.[0]?.first,0,object.name);
      for(const [i,run] of runs.entries()){
        const next=runs[i+1]?.first??g.index.count/3;
        assert(next>run.first&&Number.isInteger(next));
        assert.equal(partAt({object,faceIndex:next-1}),run.id);
        assert.match(run.id,/^landmark\.sk\.kosice\.ke-elisabeth\.(interior|exterior)(\.[a-z][a-z-]*)+$/);
        paths.add(run.id);
      }
    }
    assert(pavingVertices>20,'Missing choir and nave paving');
    assert.equal(tints.size,1,'Continuous tiles should keep one tint across the arcade');
    for(const v of cathedralViews())assert(paths.has(v.partId),v.id+' · '+v.partId);
    for(const [name,count] of [['north-section',18],['west-stair-and-pulpit',32],['west-gallery',25]]){
      const guide=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/'+name+'.md',import.meta.url),'utf8');
      const links=[...guide.matchAll(/\[`([a-z.-]+)`\]\(([^)]+)\)/g)];
      assert.equal(new Set(links.map(m=>m[1])).size,count);
      for(const [,suffix,href] of links){
        const id=cathedralId+'.'+suffix;
        assert(paths.has(id),id);
        assert.equal(href,'https://zborov-lab.bodikp.chatgpt.site/reviews.html?open='+cathedralId+'&q='+id);
      }
    }
    for(const v of views){
      const {eye,target}=cameraRecord(v,v,'Fitted').camera;
      const p=new Vector3(...eye);
      const [hit]=new Raycaster(p,new Vector3(...target).sub(p).normalize()).intersectObject(group,true);
      assert(hit?.object.parent===church,v.id);
      assert(paths.has(partAt(hit)),v.id);
      assert(hit.distance>2,v.id);
    }
    // Both leaves reach the sill. The transom is a transparent pane, with
    // physical returns behind it. Keep the door and glass independently selectable.
    const gallery=cathedralId+'.interior.gallery.west';
    const fromAisle=(u,y)=>new Raycaster(new Vector3(26,y,-9.5-u),new Vector3(-1,0,0))
      .intersectObject(church);
    for(const u of [-.35,.35]){
      for(const y of [.061,.596])assert.equal(partAt(fromAisle(u,y)[0]),gallery+'.vestibule.doors');
      const [pane,back]=fromAisle(u,3.42);
      assert.equal(partAt(pane),gallery+'.vestibule.fanlight');
      assert.equal(pane.object.material.opacity,.17);
      assert(back.point.x<23.68);
    }
    assert.equal(partAt(fromAisle(-3.79,3.93)[0]),gallery+'.vestibule.cross');
    assert.notEqual(partAt(fromAisle(3.79,3.93)[0]),gallery+'.vestibule.cross');
    for(const [key,h,x] of [['upper',20.758,18.95],['lower',11.531,18.55]]){
      const [light]=fromAisle(.05,h);
      assert.equal(partAt(light),gallery+'.windows.'+key);
      assert(Math.abs(light.point.x-x)<.01);
      assert(light.object.name.endsWith(' · leadedLight'));
    }
    // Each mouth has a single recessed pane. Count from semantic parts
    // without depending on the tessellation of the bent metal.
    const metal=church.children.find(o=>o.name.endsWith(' · metal')).geometry;
    const runs=metal.userData.parts;
    const mouths=path=>runs.reduce((n,p,i)=>p.id===gallery+'.organ.pipes.'+path?
      n+((runs[i+1]?.first??metal.index.count/3)-p.first)/2:n,0);
    assert.equal(mouths('bridge'),18);
    for(const side of ['north','south']){
      for(const [which,count] of [['principal',10],['flat',10],['outer',5]])
        assert.equal(mouths(side+'.'+which),count);
      assert(paths.has(gallery+'.organ.'+side+'.angels'));
    }
    // A short run of additional shops and paving covers cameras outside
    // the core. These stations still look through to the west façade.
    const west=views.filter(v=>v.pose[0]<-56);
    assert(west.length>=3);
    for(const v of west){
      const station=new Vector3(...v.pose.slice(0,3));
      const [hit]=new Raycaster(station,new Vector3(0,-1,0)).intersectObject(group,true);
      assert.equal(hit?.object.parent,parts['Alžbetina · context'],v.id);
      assert(Math.abs(hit.point.y)<.08,v.id);
    }
    // The north clerestory has three blind arches. On the opposite
    // elevation, a sightline at the same level reaches the glass.
    for(const x of [47.067,52.8,58.533]){
      for(const sign of [-1,1]){
        const p=new Vector3(x,17,-9.5+sign*6.4);
        const [hit]=new Raycaster(p,new Vector3(0,0,-sign)).intersectObject(church);
        const suffix=sign<0?'clerestory.north.blind':'clerestory';
        assert.equal(partAt(hit),cathedralId+'.exterior.nave.'+suffix);
      }
    }
    // The narrow window belongs to the projecting south porch. The
    // main transept light sits farther out, over the centre of the vault.
    for(const sign of [-1,1]){
      const sideAt=z=>new Raycaster(new Vector3(38+sign*8,17.28,z),new Vector3(-sign,0,0))
        .intersectObject(church)[0];
      const porch=sideAt(9.47),arm=sideAt(1.205);
      for(const pane of [porch,arm]){
        assert.equal(partAt(pane),cathedralId+'.exterior.transept.south.clerestory');
        assert.match(pane.object.name,/ · glass$/);
      }
      assert(sign*(arm.point.x-porch.point.x)>1.4);
      assert.match(sideAt(3.71).object.name,/ · dressedCourse$/);
    }
    // Solid western half beside the stair. The dividing buttress
    // projects as far south as the one on the first turn of the apse.
    const choirFace=(x,y)=>new Raycaster(new Vector3(x,y,0),new Vector3(0,0,-1))
      .intersectObject(church)[0];
    // MP-180 way 972572156. Check the two surveyed wall lines away
    // from the ends of the projecting buttresses.
    assert.match(choirFace(62.98,13).object.name,/ · dressedCourse$/);
    assert(Math.abs(choirFace(62.98,13).point.z+3.58)<.002);
    const angle=(4.30-3.76)/(70.04-67.71);
    assert(Math.abs(choirFace(68.83,2.4).point.z+3.76+angle*(68.83-67.71))<.002);
    assert.match(choirFace(65.33,13).object.name,/ · glass$/);
    for(const x of [63.75,67.06])assert(Math.abs(choirFace(x,2).point.z+1.95)<.12);
    // West elevation in KE-WM-57760237. Four lights alternate with
    // three mullions. The four arches above them have masonry behind.
    const atWestFront=(u,y)=>new Raycaster(new Vector3(12,y,-9.5+u),new Vector3(1,0,0),0,6)
      .intersectObject(church)[0];
    for(let i=-3;i<=3;i++){
      const hit=atWestFront(i*.555,17.13);
      assert.equal(partAt(hit),cathedralId+'.exterior.west.window');
      assert.match(hit.object.name,i%2?/ · glass$/:/ · carvedStone$/);
      assert(hit.point.x>16.3);
    }
    for(const u of [-3.12,-1.1,1.1,3.12]){
      const hit=atWestFront(u,25.013);
      assert.equal(partAt(hit),cathedralId+'.exterior.west.gable');
      assert.match(hit.object.name,/ · dressedCourse$/);
    }
    // The low north dial projects beyond the tower. The two stages on
    // each side of the west gable must remain open through the wall.
    const clock=new Raycaster(new Vector3(20,13.786,-32),new Vector3(0,0,1)).intersectObject(church);
    const dial=clock.find(hit=>hit.object.name.endsWith(' · bandStone'));
    assert(clock[0].object.name.endsWith(' · metal'));
    assert(dial.point.z-clock[0].point.z>.05&&dial.point.z-clock[0].point.z<.15);
    assert(dial.point.z < -27.4 && dial.point.z > -27.8);
    for(const y of [16.1,21.2])for(const s of [-1,1]){
      const through=new Raycaster(new Vector3(13,y,-9.5+s*6.53),new Vector3(1,0,0),0,4.5);
      assert.equal(through.intersectObject(church).length,0,'Blocked west gallery bay');
    }
    // From the two western stations these rays used to hit interior
    // plaster. The rear wall remains beyond the open arcade in both tiers.
    for(const id of ['KE-WM-11314642','KE-WM-11395408']){
      const eye=new Vector3(...views.find(v=>v.id===id).pose.slice(0,3));
      for(const y of [15.28,16.71,20.54,22.03]){
        const dir=new Vector3(16,y,-9.5+6.53).sub(eye).normalize();
        const north=new Vector3(16,y,-9.5-6.53).sub(eye).normalize();
        const [tower]=new Raycaster(eye,north).intersectObject(group);
        assert.equal(partAt(tower),cathedralId+'.exterior.tower.sigismund',id);
        const [wall,lining]=new Raycaster(eye,dir).intersectObject(group);
        assert.equal(partAt(wall),cathedralId+'.exterior.west.gallery.south.return',id);
        assert(wall.point.x>18&&wall.point.x<20,id);
        assert.equal(partAt(lining),cathedralId+'.interior.gallery.west',id);
      }
    }
    // Look through the same full frame as the Lab. Reproducing a centre
    // ray alone can miss both framing piers, an exposed roof or a candle
    // in front of the Calvary door. The widths below are inspection widths.
    const probe=new PerspectiveCamera(),ray=new Raycaster();
    // Two coplanar stone faces along the high window jambs used to
    // cast a black line across these pixels in the production frames.
    for(const [key,x,side] of [['nave',243,'north.clerestory.east'],
      ['nave',1036,'south.clerestory.east'],['organ',247,'south.clerestory.west']]){
      const {eye,target,fov}=shots[key];
      probe.position.set(...eye);
      probe.lookAt(...target);
      probe.fov=fov;
      probe.aspect=4/3;
      probe.updateProjectionMatrix();
      probe.updateMatrixWorld();
      ray.setFromCamera({x:2*(x+.5)/1280-1,y:1-2*76.5/960},probe);
      const [jamb,back]=ray.intersectObject(church);
      assert.equal(partAt(jamb),cathedralId+'.interior.transept.'+side);
      assert(jamb.object.name.endsWith(' · carvedStone'));
      assert(back.distance-jamb.distance>.06,side+' has a second face on the reveal');
    }
    // The plaster at the springing protruded through the lower panes
    // of two adjoining windows in the view from the tram street.
    const southeast=views.find(v=>v.id==='KE-WM-54777435');
    place(probe,cathedral,southeast.pose,southeast.aspect);
    probe.updateMatrixWorld();
    for(const [x,y] of [[392,354],[391,354],[347,366]]){
      ray.setFromCamera({x:2*x/850-1,y:1-2*y*southeast.aspect/850},probe);
      const [hit]=ray.intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.exterior.nave.clerestory');
      assert.match(hit.object.name,/glass$/);
    }
    const sightlines=(photo,width,marks)=>{
      const view=views.find(v=>v.id==='KE-'+photo);
      place(probe,cathedral,view.pose,view.aspect);
      probe.updateMatrixWorld();
      for(const [x,y,suffix] of marks){
        ray.setFromCamera({x:2*x/width-1,y:1-2*y*view.aspect/width},probe);
        const [hit]=ray.intersectObject(church);
        assert.equal(partAt(hit),cathedralId+'.interior.'+suffix,photo+' at '+x+', '+y);
      }
    };
    sightlines('FM-335227',683,[
      [127,505,'transept.south.vault.star'],[509,505,'transept.north.vault.star'],
      [81,391,'transept.south.clerestory.east'],[68,631,'transept.south.clerestory.west'],
      [550,397,'transept.north.clerestory.east'],[587,624,'transept.north.clerestory.west'],
      [337,514,'crossing.chandelier.finial']
    ]);
    sightlines('FM-335227',568,[[49,450,'gallery.south.canopy'],[55,450,'gallery.south.canopy']]);
    sightlines('FM-335234',640,[[595,386,'aisle.north']]);
    sightlines('WM-41185465',240,[[22,282,'gallery.south.entrance'],[19,41,'transept.south']]);
    // The upper stair opening once exposed dressed exterior stone
    // through the wall. Also guard the figure and grille on the return.
    sightlines('WM-41185465',347,[
      [232,88,'gallery.south.canopy'],[239,72,'gallery.south.canopy'],
      [292,224,'gallery.south.west-return.statue'],[303,319,'gallery.south.west-return.screen']
    ]);
    sightlines('DSA-09',316,[
      [11,265,'nave.arcades'],[11,380,'nave.arcades'],[253,228,'nave.arcades'],[225,313,'crossing.south-shrine.retable']
    ]);
    sightlines('DSA-07',265,[[58,279,'crossing.south-shrine.retable.reverse']]);
    sightlines('WM-43591043',310,[[285,314,'crossing.south-shrine']]);
    // The unlined north wall used to show exterior masonry through
    // the pulpit views. Verify the same parts from the wall study and
    // from both fitted approaches to the basket.
    sightlines('WM-43743100',580,[
      [252,133,'transept.north.window'],[317,252,'transept.north.paintings.frieze'],
      [284,365,'transept.north.paintings.procession'],[264,482,'transept.north.paintings.lunette'],
      [316,604,'transept.north.portal.doors'],[450,653,'transept.north.portal.cross'],
      [423,764,'transept.north.portal.vestibule'],[108,773,'transept.north.portal.vestibule']
    ]);
    for(const [id,x,y] of [['FM-335234',109,416],['WM-131361300',116,371]])
      sightlines(id,640,[[x,y,'transept.north.paintings.frieze']]);
    const wallView=views.find(v=>v.id==='KE-WM-43743100');
    place(probe,cathedral,wallView.pose,wallView.aspect);
    probe.updateMatrixWorld();
    ray.setFromCamera({x:2*252/580-1,y:1-2*133*wallView.aspect/580},probe);
    assert(ray.intersectObject(church)[0].object.name.endsWith(' · heraldicLight'));
    // Dark holes in overlapping painted hems and adjacent frieze
    // panels in the 640 px Cycles study. Keep the pigment layers apart.
    for(const [x,y] of [[491,514],[498,575],[463,574],[232,281],[402,280]]){
      ray.setFromCamera({x:2*(x+.5)/640-1,y:1-2*(y+.5)*wallView.aspect/640},probe);
      const [front,behind]=ray.intersectObject(church);
      assert(behind.distance-front.distance>.002,'duplicate mural face at '+x+','+y);
    }
    // The paired figures and middle trumeau should align at chest height
    // in the close study. A single lintel joins both shallow arches.
    const north=(id,width,marks)=>{
      const view=views.find(v=>v.id==='KE-WM-'+id);
      place(probe,cathedral,view.pose,view.aspect);
      probe.updateMatrixWorld();
      assert(meanError(view)<1&&meanError(view,view.checks)<2);
      for(const [x,y,suffix] of marks){
        ray.setFromCamera({x:2*x/width-1,y:1-2*y*view.aspect/width},probe);
        const [hit]=ray.intersectObject(church);
        assert.equal(partAt(hit),cathedralId+'.exterior.transept.north.'+suffix,id+' at '+x+', '+y);
      }
    };
    north('11083245',510,[
      ...[130,156,277,392,423].map(x=>[x,482,'portal.jambs']),
      [275,365,'portal.doors'],[153,268,'portal.panels'],[252,311,'portal.tympanum']
    ]);
    north('53024365',620,[
      [308,41,'window'],[310,200,'window.tracery'],[309,271,'gallery'],[254,277,'gallery.spouts']
    ]);
    // A visibility check from the provisional KE-WM-41185513 eye,
    // kept outside the set of fitted comparison cameras.
    const oblique=new Vector3(54.892,1.748,-37.735);
    for(const [u,depth] of [[-2.481,.594],[-2.077,.392],[0,.621],[2.077,.392],[2.481,.594]]){
      const target=new Vector3(38.7-u,2.92,-25.4-depth);
      const [hit]=new Raycaster(oblique,target.sub(oblique).normalize()).intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.exterior.transept.north.'+(u<0?'buttresses':'portal.jambs'));
    }
    for(const [x,y,name] of [[20.976,1.4,'entrance'],[19.556,7.55,'slits'],[20,13.78,'dial']]){
      const [hit]=new Raycaster(new Vector3(x,y,-35),new Vector3(0,0,1)).intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.exterior.tower.sigismund.north.'+name);
    }
    // The ball, arm and tip are separate from the crossing lantern.
    for(const [h,dz,name] of [[.11,0,'socket'],[.67,.2,'ball'],[2.28,-.55,'cross'],[3.01,0,'cross']]){
      const [hit]=new Raycaster(new Vector3(78,33.25+h,-9.5+dz),new Vector3(-1,0,0)).intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.exterior.apse.roof.finial.'+name);
    }
    // The south screen used to float above a bare wall. A horizontal
    // ray must find each shaft and its upper stages must step back.
    const southPart=(u,y,name)=>{
      const [hit]=new Raycaster(new Vector3(38.6+u,y,15),new Vector3(0,0,-1)).intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.exterior.transept.south.'+name);
      return hit.point.z-11.9;
    };
    for(const sign of [-1,1]){
      const depths=[8.878,14.37,18.25,21.98].map(y=>southPart(sign*3.383,y,'buttresses'));
      assert(depths.every((d,i)=>d>.71&&(!i||d<depths[i-1])));
      assert(southPart(sign*3.946,14.25,'buttresses')>.55);
      assert(southPart(sign*1.54,12.29,'gallery')>.62);
      southPart(sign*1.412,13.961,'gallery.parapet');
      const glass=southPart(sign*.264,17.3,'window.glass');
      assert(southPart(sign*.021,17.92,'window.tracery')>glass+.1);
      southPart(sign*1.03,23.319,'gable.tracery');
      southPart(sign*1.542,24.51,'gable.pinnacles');
    }
    southPart(.02,25.76,'gable.statue');
    // Look straight up at the pendant and at each pair of tiercerons.
    // A rib should project below its web with a clear field beside it.
    const vault=(u,v,y=7.32)=>new Raycaster(new Vector3(38.6+u*2.74,y,9.265+v*2.635),
      new Vector3(0,1,0)).intersectObject(church);
    const vaultKey=cathedralId+'.exterior.transept.south.portal.vault';
    // The door canopies project below the rear pair. Probe that
    // obstruction from below, then start above them to test the web.
    for(const s of [-1,1])assert.equal(partAt(vault(s*.32,-.784,3)[0]),
      cathedralId+'.exterior.transept.south.portal.doors.canopies');
    const [boss]=vault(0,0,3);
    assert.equal(partAt(boss),vaultKey+'.pendant');
    assert(boss.point.y>6.7&&boss.point.y<6.8);
    for(const side of [-1,1])for(const end of [-1,1]){
      for(const [u,v] of [[.784,.32],[.32,.784]]){
        const [rib,web]=vault(side*u,end*v);
        assert.equal(partAt(rib),vaultKey+'.ribs');
        assert.equal(partAt(web),vaultKey);
        assert(web.point.y-rib.point.y>.1&&web.point.y-rib.point.y<.23);
      }
      assert.equal(partAt(vault(.44*side,.69*end)[0]),vaultKey);
    }
    // The steep pair reaches the porch arch on either side of centre.
    for(const s of [-1,1]){
      const [rib]=vault(s*.326*.59**2,.59);
      assert.equal(partAt(rib),vaultKey+'.ribs.front');
    }
    // A second, lower flight faces west. Check the actual door and
    // glazing, as a solid buttress could otherwise satisfy a path check.
    const westStair=cathedralId+'.exterior.tower.sigismund.west.stair';
    for(const [y,part,finish] of [[1.433,'.entrance','joinery'],[4.175,'.slit','glass'],
      [7.57,'','bandStone'],[9.956,'.roof','standing']]){
      const [hit]=new Raycaster(new Vector3(10,y,-23.09),new Vector3(1,0,0)).intersectObject(church);
      assert.equal(partAt(hit),westStair+part);
      assert.equal(hit.object.name,'St Elisabeth · '+finish);
    }
    const frontal=views.find(v=>v.id==='KE-WM-11395408');
    const eye=new Vector3(...frontal.pose.slice(0,3));
    const direction=new Vector3(14.05,1.433,-23.09).sub(eye).normalize();
    const [door]=new Raycaster(eye,direction).intersectObject(group,true);
    assert.equal(partAt(door),westStair+'.entrance');
    assert(door.object.name.endsWith(' · joinery'));
    const barred=new Vector3(15.463,3.12,-21.106).sub(eye).normalize();
    const [opening]=new Raycaster(eye,barred).intersectObject(group,true);
    assert.equal(partAt(opening),cathedralId+'.exterior.tower.sigismund.west');
    assert(opening.object.name.endsWith(' · glass'));
    // The closest standard belongs on the right, away from the two
    // west gallery openings. Check its actual glass from the refit.
    const lantern=new Vector3(-56.35,4.52,23.92);
    const [lamp]=new Raycaster(eye,lantern.clone().sub(eye).normalize()).intersectObject(group,true);
    assert.equal(partAt(lamp),'sk.kosice.cathedral-square.alzbetina.south.lamps');
    assert(lamp.object.name.endsWith(' · enamel'));
    const [x]=project(frontal.pose,lantern.toArray(),100,frontal.aspect,frontal.site);
    assert(x>80&&x<88);
    // See glazing at both shoulders of the upper grille and between
    // the bars below it. Bars have to stand proud of the panes.
    for(const [y,z,finish] of [[6.64,-21.81,'glass'],[6.64,-20.81,'glass'],[6.63,-21.41,'metal'],
      [3.12,-21.106,'glass'],[3.24,-21.211,'metal']]){
      const [hit]=new Raycaster(new Vector3(10,y,z),new Vector3(1,0,0)).intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.exterior.tower.sigismund.west');
      assert(hit.object.name.endsWith(' · '+finish));
      assert(finish==='glass'?hit.point.x>15.62:hit.point.x<15.54);
    }
    // From the northwest the same west door, slit and near half of
    // the tall light should disappear. Keep the far half and the thin
    // side strip of the stair visible in both obliques.
    for(const id of ['KE-WM-192136','KE-WM-139698967']){
      const origin=new Vector3(...views.find(v=>v.id===id).pose.slice(0,3));
      for(const [x,y,z,suffix] of [[14.051,1.433,-23.09,'.buttresses'],[13.88,4.175,-23.09,'.buttresses'],
        [15.7,13.21,-22.22,'.buttresses'],[15.7,13.21,-21.41,''],[13.765,7.57,-22.48,'.stair']]){
        const target=new Vector3(x,y,z).sub(origin).normalize();
        const [hit]=new Raycaster(origin,target).intersectObject(group,true);
        assert.equal(partAt(hit),cathedralId+'.exterior.tower.sigismund.west'+suffix,id);
        if(!suffix)assert(hit.object.name.endsWith(' · glass'));
      }
    }
    // The blind upper bay is directly opposite the glazed east head.
    for(const sign of [-1,1]){
      const [hit]=new Raycaster(new Vector3(38.7+sign*9,18.23,-19.612),new Vector3(-sign,0,0)).intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.exterior.transept.north.clerestory.'+(sign<0?'west':'east'));
      assert.equal(hit.object.name.endsWith(' · glass'),sign>0);
    }
    // Look between the bars on both faces. The glazing sits behind
    // the jamb and in front of the interior lining at all four lights.
    for(const i of [-1.5,-.5,.5,1.5]){
      const z=-19.88+i*.745;
      for(const sign of [-1,1]){
        const [hit]=new Raycaster(new Vector3(44+sign,18.36,z),new Vector3(-sign,0,0)).intersectObject(church);
        assert.equal(partAt(hit),cathedralId+(sign>0?'.exterior.':'.interior.')+'transept.north.clerestory.east');
        assert(hit.object.name.endsWith(sign>0?' · glass':' · leadedLight'));
        assert(hit.point.x<44.1&&hit.point.x>43.60);
      }
    }
    for(const name of ['exterior.roof.crossing-spire','exterior.roof.crossing-spire.lantern',
      'exterior.roof.crossing-spire.pinnacles','interior.crossing.chairs',
      'interior.crossing.chandelier','interior.crossing.chandelier.upper-crown',
      'interior.crossing.chandelier.lower-crown','interior.nave.pulpit.canopy.soffit']){
      assert(paths.has(cathedralId+'.'+name),name);
    }
    // From the gap over the basket, the bird hangs below the central
    // field, the bosses project below the inner band and the larger
    // panels sit farther back. All share the existing soffit path.
    const soffit=cathedralId+'.interior.nave.pulpit.canopy.soffit';
    for(const [u,v,suffix,y] of [[.002,.019,'.medallion.dove',5.94],[.118,.117,'.medallion',6.02],
      [.007,.64,'.bosses',6.05],[.098,.403,'.spandrels',6.16],[.128,.756,'.panels',6.27],[.095,1.34,'',6.24]]){
      const origin=new Vector3(44+u,5.05,-13.7+v);
      const [hit]=new Raycaster(origin,new Vector3(0,1,0)).intersectObject(church);
      assert.equal(partAt(hit),soffit+suffix);
      assert(Math.abs(hit.point.y-y)<.012,suffix);
    }
    // A turn around the shaft has to leave an open entry through the
    // basket and clear headroom above each step. Probe across the run
    // as well as down it. This checks the inferred stair, not its date.
    const pulpit=cathedralId+'.interior.nave.pulpit';
    const steps=[
      [45.144,-13.839,0.056],[45.269,-14.013,0.169],[45.394,-14.181,0.281],
      [45.522,-14.342,0.394],[45.651,-14.498,0.506],[45.784,-14.649,0.618],
      [45.921,-14.794,0.731],[46.036,-14.917,0.905],[46.108,-15.035,1.141],
      [46.15,-15.166,1.377],[46.161,-15.304,1.613],[46.135,-15.456,1.816],
      [46.073,-15.702,1.816],[46.012,-15.949,1.816],[45.94,-16.236,1.816]
    ];
    for(const [i,[u,v,a]] of steps.entries()){
      const y=2.82-2.634*i/14;
      for(const d of [-.2,0,.2]){
        const x=u+d*Math.sin(a),z=v+d*Math.cos(a);
        const [hit]=new Raycaster(new Vector3(x,y+1.9,z),new Vector3(0,-1,0)).intersectObject(church);
        assert.equal(partAt(hit),pulpit+'.stair.treads','tread '+i+' at offset '+d);
        assert(Math.abs(hit.point.y-y)<.002);
      }
    }
    for(const y of [2.97,3.28,3.75,4.25]){
      const ray=new Raycaster(new Vector3(44.56,y,-13.7),new Vector3(1,0,0),0,.74);
      assert.equal(ray.intersectObject(church).length,0,'blocked landing at '+y);
    }
    // Two bays flank each side of the porch. The narrow return against
    // Matthias stays blind. The other sills sit above the plinth course.
    const atSouthWall=(x,y)=>new Raycaster(new Vector3(x,y,15),new Vector3(0,0,-1))
      .intersectObject(church)[0];
    for(const x of [26.51,31.6,44.63,48.7]){
      const plinth=atSouthWall(x,3),light=atSouthWall(x,6.13);
      assert.match(plinth.object.name,/ · dressedCourse$/);
      assert.match(light.object.name,/ · glass$/);
      assert(plinth.point.z-light.point.z>.4);
    }
    assert.match(atSouthWall(23.86,6.13).object.name,/ · dressedCourse$/);
    for(const [x,z] of [[28.8,13.29],[46.53,13.18]])assert(Math.abs(atSouthWall(x,3).point.z-z)<.02);
    // The vault once broke through the southeast wall. At the original
    // three pixels we now see the stair turret and a carved pier in front.
    const south=views.find(v=>v.id==='KE-WM-192132'),lens=new PerspectiveCamera();
    place(lens,cathedral,south.pose,south.aspect);
    for(const [x,y,part] of [[595,379,'apse.stair-turrets'],[587,377,'aisles'],[590,381,'aisles']]){
      const ray=new Raycaster();
      ray.setFromCamera({x:2*x/704-1,y:1-2*y/528},lens);
      const [hit]=ray.intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.exterior.'+part);
      assert.match(hit.object.name,/dressedCourse|bandStone|carvedStone/);
    }
    // The sloping aisle roof used to enter the oratory bay. The upper
    // doorway should see the recessed tympanum, and a ray through the
    // open stair screen should reach the back lining beyond the winders.
    const stair=views.find(v=>v.id==='KE-WM-41185465');
    place(lens,cathedral,stair.pose,stair.aspect);
    for(const [x,y,suffix] of [[91,98,'.canopy'],[110,375,'.entrance'],
      [288,338,'.stair.screen'],[151,154,'.calvary'],[260,423,'']]){
      const ray=new Raycaster();
      ray.setFromCamera({x:2*x/369-1,y:1-2*y*stair.aspect/369},lens);
      const [hit]=ray.intersectObject(church);
      assert.equal(partAt(hit),cathedralId+'.interior.gallery.south'+suffix);
      if(!suffix)assert(hit.point.z>5);
    }
    // Sample both directions clear of the crossing, turrets and eaves.
    for(const x of [28,53])for(const sign of [-1,1])for(const run of [1,2,3,4]){
      const p=new Vector3(x,65,-9.5+sign*run);
      const [hit]=new Raycaster(p,new Vector3(0,-1,0)).intersectObject(parts['St Elisabeth'],true);
      assert(hit.face.normal.y>0,'main roof slopes must face up on both sides of each valley');
      const intercept=x<33&&sign===1?33.66:33.2;
      assert(Math.abs(hit.point.y-(intercept-1.94*run))<.5);
    }
  }finally{dispose()}
});

test('software preview decodes packed architecture colours like float colours',async()=>{
  const {createCanvas}=await import('@napi-rs/canvas');
  const {softwareRenderer}=await import('../apps/asset-lab/software.js');
  const {PlaneGeometry,MeshBasicMaterial,Mesh,Scene,DirectionalLight,Uint8BufferAttribute,Float32BufferAttribute}=await import('three');
  const canvas=createCanvas(16,16);
  const oldDocument=globalThis.document;
  let renderer;
  try{
    globalThis.document={createElement:()=>createCanvas(16,16)};
    renderer=softwareRenderer(canvas,new DirectionalLight(),{wind:0});
  }finally{
    if(oldDocument===undefined)delete globalThis.document;
    else globalThis.document=oldDocument;
  }
  renderer.setSize(16,16);
  const scene=new Scene(),camera=new PerspectiveCamera(60,1,.05,10);
  const geometry=new PlaneGeometry(1,1);
  const mesh=new Mesh(geometry,new MeshBasicMaterial({vertexColors:true}));
  mesh.position.z=-1;
  scene.add(mesh);
  const render=colors=>{
    geometry.setAttribute('color',colors);
    renderer.render(scene,camera);
    return [...canvas.getContext('2d').getImageData(8,8,1,1).data];
  };
  const rgb=[32,96,180],values=[...rgb,...rgb,...rgb,...rgb];
  const packed=render(new Uint8BufferAttribute(values,3,true));
  assert(packed[0]>0&&packed[0]<packed[1]&&packed[1]<packed[2]&&packed[2]<255);
  assert.deepEqual(packed,render(new Float32BufferAttribute(values.map(v=>v/255),3)));
  geometry.dispose();
  mesh.material.dispose();
});

test('cathedral coverage includes every tagged, named, selected and cited reference',()=>{
  const {rows,sets,review}=readKosice();
  const expected=new Set(rows.filter(r=>r.tags.includes('cathedral')||
    /Dóm(?:u)? sv|cathedral|Elisabeth|Elizabeth|Alžbet[yē]|székesegyház|dóm\b/iu.test(r.title)).map(r=>r.id));
  for(const s of sets){
    if(!s.name.startsWith('Cathedral · ')||s.name==='Cathedral · all reviewed')continue;
    for(const id of s.ids)expected.add(id);
  }
  const inventory=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/evidence.md',import.meta.url),'utf8');
  for(const [,id] of inventory.matchAll(/\[(KE-[A-Z]+-\w+)\]/g))expected.add(id);
  assert.deepEqual(new Set(review.keys()),expected);
  const published=kosicePhotos();
  const seen=published.rows.filter(r=>r.review.note);
  assert.equal(seen.length,review.size);
  for(const r of seen){
    assert.equal(r.review.use,'Thumbnail',r.id);
    assert.equal(r.review.note,review.get(r.id).note,r.id);
  }
  const other=seen.find(r=>r.id==='KE-WM-2960506');
  assert(!other.tags.includes('cathedral'));
  assert.equal(other.review.group,'other church');
});

test('estimated studies use real inventory IDs, independent poses and the same visible cathedral',()=>{
  const {ids}=readKosice(),all=cathedralViews(),unfitted=all.filter(v=>!v.points);
  assert.equal(new Set(all.map(v=>v.id)).size,all.length);
  assert.deepEqual(all.filter(v=>v.points),views);
  for(const id of ['KE-WM-41185467','KE-WM-130153898','KE-WM-11314964'])
    assert(unfitted.some(v=>v.id===id),id);
  for(const [id,[width,height]] of Object.entries(addedAngles)){
    const study=views.find(v=>v.id===id);
    assert(study,id);
    assert.equal(study.aspect,width/height,id);
    assert(study.checks.length>=2,id);
  }
  const {group,parts,dispose}=compose({materials:false});
  group.updateMatrixWorld(true);
  try{
    for(const v of unfitted){
      const {id,site,pose}=v;
      const {camera,kind,checks,grid}=cameraRecord(v,v,'Estimated');
      assert.equal(kind,'Estimated');
      assert.equal(checks,undefined);
      assert.equal(grid.frame,'ke-square');
      assert.equal(v.photo,ids.get(id).imageUrl);
      assert.equal(pose.length,8);
      assert(pose.every((n,i)=>Number.isFinite(n)&&clamp(n,i,site)===n));
      const p=new Vector3(...camera.eye);
      const ray=new Raycaster(p,new Vector3(...camera.target).sub(p).normalize());
      const [hit]=ray.intersectObject(group,true);
      assert.equal(hit?.object.parent,parts['St Elisabeth'],id);
      assert(hit.distance>1,id);
    }
    const down=new Vector3(0,-1,0);
    const church=parts['St Elisabeth'];
    for(const id of ['KE-WM-11243155','KE-WM-81303443']){
      const eye=views.find(v=>v.id===id).pose;
      const [floor]=new Raycaster(new Vector3(...eye),down).intersectObject(church);
      assert(floor.object.name.endsWith('limestoneFlags'),id);
      assert(Math.abs(floor.point.y+5.1)<.01,id);
    }
    // Look for holes where the paired stair meets the shared landings.
    for(let j=0;j<5;j++)for(const dx of [-.23,.21]){
      const y=.069+1.92*j;
      const [step]=new Raycaster(new Vector3(38.6+dx,y+.08,3.91),down,0,.1).intersectObject(church);
      assert(step&&Math.abs(step.point.y-y)<.01,'Missing landing '+j);
    }
    const crypt=views.find(v=>v.id==='KE-WM-81303443');
    assert(crypt.pose[1]<0);
    assert(clamp(crypt.pose[1],1)>0,'preserve village limits');
    for(const direction of [-1,1]){
      const [hit]=new Raycaster(new Vector3(...crypt.pose),new Vector3(0,direction,0)).intersectObject(group,true);
      assert.equal(hit?.object.parent,parts['St Elisabeth'],'crypt clear of the street slab');
    }
  }finally{dispose()}
});

test('the nave keeps a clear central passage from the gallery to the altar steps',()=>{
  const {group,parts,dispose}=compose({materials:false});
  group.updateMatrixWorld(true);
  try{
    const church=parts['St Elisabeth'];
    const along=new Vector3(1,0,0),down=new Vector3(0,-1,0);
    for(const z of [-10.1,-9.5,-8.9]){
      for(const y of [.22,1,1.65,2.05]){
        const hits=new Raycaster(new Vector3(25.6,y,z),along,0,29.9).intersectObject(church);
        assert.equal(hits.length,0,'Obstacle along the nave at height '+y+' and z '+z);
      }
    }
    for(const x of [26,31,36,41,46,51,55]){
      const [floor]=new Raycaster(new Vector3(x,1.65,-9.5),down).intersectObject(church);
      assert(Math.abs(floor.point.y-.055)<.01,'Floor at station '+x);
    }
  }finally{dispose()}
});

function checkReview(round,ids){
  const expected=ids.flatMap(id=>['Cycles','WebGL'].map(output=>id+' '+output)).sort();
  const verdicts=['Pass','Partial','Fail','Unverified'],results=[];
  for(const line of round.split('\n')){
    const [,id,output,realism,detail,resemblance,issue]=line.split('|').map(s=>s.trim());
    if(!['WebGL','Cycles'].includes(output))continue;
    assert(verdicts.includes(realism)&&verdicts.includes(resemblance)&&detail&&issue,id);
    results.push(id+' '+output);
  }
  assert.deepEqual(results.sort(),expected);
}

test('both judgments survive for every camera and renderer of the two original reviews',()=>{
  const report=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/review-2026.md',import.meta.url),'utf8');
  const ids=[...Object.keys(shots),...firstStudies];
  const phases=report.split(/^## Phase \d+ · /m).slice(1);
  assert.equal(phases.length,2);
  for(const phase of phases)checkReview(phase,ids);
});

test('five prior cathedral rounds compare both renderers and end with all 23 original studies',()=>{
  const report=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/rounds-2026.md',import.meta.url),'utf8');
  const rounds=report.split(/^## Round \d+ · /m).slice(1);
  const views=[...firstStudies,...Object.keys(addedAngles)];
  const focus=[
    ['WM-192136','WM-11372359','WM-130153898','WM-11314642'],
    ['WM-11083245','WM-11119443','WM-8189793','WM-192136','WM-11314642'],
    ['WM-43599052','WM-62898223','WM-43591043','FM-335231','FM-335233'],
    ['WM-11314964','WM-41185465','WM-81303443','WM-11243155','FM-335215','WM-57758781',
      'FM-335230','FM-335233','WM-43591043','WM-62898223']
  ];
  assert.equal(rounds.length,5);
  focus.forEach((keys,i)=>checkReview(rounds[i],keys.map(key=>'KE-'+key)));
  checkReview(rounds[4],[...Object.keys(shots),...views]);
});

test('all 676 audit decisions map to sources, independent frames stay out of the solver',()=>{
  const register=readKosice();
  const audit=readFileSync(new URL('../places/sk/localities/kosice/evidence/kosice/cathedral-audit.tsv',import.meta.url),'utf8')
    .trim().split('\n').slice(1).map(row=>row.split('\t'));
  assert.deepEqual(audit.map(([id])=>id),[...register.review.keys()]);
  const check=new Set(audit.filter(r=>r[2]==='independent check').map(r=>r[0]));
  assert.equal(check.size,10);
  const more=readFileSync(new URL('../places/sk/localities/kosice/evidence/kosice/cathedral-validation.tsv',import.meta.url),'utf8')
    .trim().split('\n').slice(1).map(row=>row.split('\t'));
  assert.equal(more.length,10);
  for(const side of ['interior','exterior'])assert.equal(more.filter(row=>row[1]===side).length,5);
  for(const [id,,date,history,limits] of more){
    assert(register.review.has(id)&&date&&history&&limits,id);
    assert(!check.has(id),id);
    check.add(id);
  }
  assert.equal(check.size,20);
  for(const {id} of cathedralViews())assert(!check.has(id),id);
  const assigned=JSON.parse(readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/evidence.json',import.meta.url)));
  assert.deepEqual(new Set(assigned.sources.filter(s=>s.use==='independent-check').map(s=>s.id)),check);
  assert.deepEqual(new Set(assigned.sources.filter(s=>s.use==='compare').map(s=>s.camera)),new Set(views.map(v=>v.id)));
});


test('crossing and gallery rounds keep both outputs for each inspected comparison',()=>{
  const review=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/crossing-rounds.md',import.meta.url),'utf8');
  const focus=[
    ['FM-335227','DSA-34'],
    ['FM-335227','DSA-09','WM-41185465','DSA-07','WM-43591043'],
    ['FM-335227','WM-43591043','WM-41185472','FM-335231','DSA-07','DSA-09'],
    ['WM-43591043','DSA-09','WM-41185465','DSA-07','FM-335227'],
    ['DSA-09','WM-43591043','DSA-07','WM-41185465','FM-335227'],
    ['WM-41185465','DSA-07','DSA-09','FM-335234','FM-335227','WM-43591043','WM-41185472']
  ];
  const rounds=review.split(/^## (?:19|2[0-4]) · /m).slice(1);
  assert.equal(rounds.length,focus.length);
  focus.forEach((ids,i)=>checkReview(rounds[i],ids.map(id=>'KE-'+id)));
});

test('the six northern and oratory studies retain individual judgments in each renderer',()=>{
  const review=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/north-rounds.md',import.meta.url),'utf8');
  const portal=['WM-53024365','WM-41185511','WM-11083245','WM-139698967','WM-80649081','WM-192136'];
  const focus=[portal,portal,portal,portal,
    ['WM-41185465','WM-11314964','FM-335227','DSA-34','DSA-09','WM-41185472'],
    [...portal.filter(id=>id!=='WM-11083245'),'FM-335227','DSA-34']
  ];
  const rounds=review.split(/^## (?:2[6-9]|3[01]) · /m).slice(1);
  assert.equal(rounds.length,focus.length);
  focus.forEach((ids,i)=>checkReview(rounds[i],ids.map(id=>'KE-'+id)));
  assert(!cathedralViews().some(v=>v.id==='KE-WM-41185513'),'Provisional support cannot count as a comparison');
});

test('the skyline, porch and street inspections retain every pair and isolate the trial cameras',()=>{
  const review=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/skyline-rounds.md',import.meta.url),'utf8');
  const ids=[
    'WM-25282218 WM-10959273 WM-73485574 WM-11314642 WM-11395408 WM-11372359 WM-192132 WM-8189793 WM-80649081 WM-54777435',
    'WM-73485574 WM-25282218 WM-192132 WM-11119443 WM-8189793 WM-11372359 WM-11083245',
    'WM-11119443 WM-73485574 WM-25282218 WM-192132 WM-8189793 WM-11372359 WM-8540696',
    'WM-73485574 WM-11119443 WM-25282218 WM-192132 WM-8189793 WM-8540696',
    'WM-11314642 WM-11395408 WM-192136 WM-139698967 WM-93843435 WM-192132 WM-8189793 Eye High',
    'WM-11395408 WM-11314642 WM-93843435 DSA-21 WM-192136 WM-139698967',
    'WM-11119443 WM-73485574 WM-25282218 WM-192132 WM-8189793 WM-8540696 Eye High',
    'WM-11314642 WM-11395408 WM-73485574 WM-192132 WM-192136 WM-93843435 WM-11119443 WM-80649081 WM-43591043 Eye',
    'WM-54777435 WM-80649081 WM-8189793 WM-3915086 WM-53530624 WM-10959273 WM-192132',
    'WM-11395408 WM-11314642 WM-93843435 WM-192136 WM-139698967 Alz3 Alz7 Alz4 Alz8',
    'WM-93843435 WM-11395408 WM-11314642 WM-192136 WM-139698967 WM-25282218 WM-10959273',
    'WM-93843435 WM-11314642 WM-11395408 Alz3 Alz8 Mouth Bocna',
    'WM-11314642 WM-11395408 WM-93843435 Alz10 Alz11 Alz13 Mouth Bocna Alz8',
    'WM-93843435 WM-11314642 WM-11395408 Alz13 Alz8 Mouth Bocna',
    'WM-11119443 WM-73485574 WM-192132 WM-25282218 WM-8189793 WM-8540696 Eye High Mouth Bocna'
  ];
  const rounds=review.split(/^## (?:4[2-9]|5[0-6]) · /m).slice(1);
  assert.equal(rounds.length,ids.length);
  const fits=new Set(views.map(v=>v.id));
  let count=0;
  for(const [i,keys] of ids.entries()){
    const round=rounds[i];
    checkReview(round,keys.split(' ').map(k=>k.includes('-')?'KE-'+k:k));
    for(const line of round.split('\n')){
      const [,id,out,,,,,accuracy,realism]=line.split('|').map(x=>x.trim());
      if(!['WebGL','Cycles'].includes(out))continue;
      count++;
      if(fits.has(id))assert([accuracy,realism].every(n=>['1','2','3'].includes(n)),id);
      else assert.deepEqual([accuracy,realism],['null','null'],id);
    }
  }
  assert.equal(count,238);
});

test('the west stair, pulpit and north wall have paired reviews and separate unscored trials',()=>{
  const review=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/west-rounds.md',import.meta.url),'utf8');
  const west=['DSA-21','WM-11395408','WM-11314642','WM-192136','WM-139698967','WM-93843435'];
  const common=['DSA-06','FM-335234','WM-131361300','FM-335227'];
  const pulpit=[...common,'WM-41185467','FM-335231'];
  const north=['WM-43743100',...common,'DSA-09','WM-41185472'];
  const focus=[west,pulpit,west,pulpit,pulpit,north,north,[...pulpit,'WM-43743100']];
  const rounds=review.split(/^## (?:3[3-9]|40) · /m).slice(1);
  assert.equal(rounds.length,focus.length);
  focus.forEach((ids,i)=>checkReview(rounds[i],ids.map(id=>'KE-'+id)));
  for(const row of review.split('\n').filter(row=>/^\| KE-.*? \| (WebGL|Cycles) \|/.test(row))){
    const id=row.split('|')[1].trim();
    const trial=['KE-DSA-06','KE-DSA-21','KE-WM-41185467'].includes(id);
    assert.equal(row.endsWith('| null | null |'),trial,id);
  }
});

test('each full cathedral checkpoint accounts for every earlier view and the twenty reserved photos',()=>{
  const read=name=>readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/'+name+'.md',import.meta.url),'utf8');
  const prior=read('acceptance');
  const views=[...prior.matchAll(/^\| ([^| ]+) \| WebGL \|/gm)].map(m=>m[1]);
  assert.equal(new Set(views).size,52);
  checkReview(prior,views);
  for(const n of [18,25,32])checkReview(read('checkpoint-'+n),views);
  const current=[...views,'KE-WM-43743100'];
  assert.equal(new Set(current).size,53);
  for(const n of [41,57,70])checkReview(read('checkpoint-'+n),current);

  const audit=readFileSync(new URL('../places/sk/localities/kosice/evidence/kosice/cathedral-audit.tsv',import.meta.url),'utf8');
  const ids=audit.trim().split('\n').slice(1).map(row=>row.split('\t'));
  assert.equal(new Set(ids.map(([id])=>id)).size,ids.length);
  const extra=readFileSync(new URL('../places/sk/localities/kosice/evidence/kosice/cathedral-validation.tsv',import.meta.url),'utf8');
  const reserved=[...ids.filter(row=>row[2]==='independent check').map(row=>row[0]),
    ...extra.trim().split('\n').slice(1).map(row=>row.split('\t')[0])];
  assert.equal(new Set(reserved).size,20);
  for(const id of reserved)assert(!current.includes(id),id);
  for(const n of [18,25,32,41,57,70]){
    const verification=read('validation-'+n);
    checkReview(verification,reserved);
    for(const row of verification.split('\n').filter(row=>/^\| KE-.*? \| (WebGL|Cycles) \|/.test(row)))
      assert(row.endsWith('| null | null |'),row);
  }
});

for(const [round,count] of [[32,40],[41,41],[57,41],[70,41]])test('the round '+round+' review covers all plates and scores only fitted views',()=>{
  const report=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/checkpoint-'+round+'.md',import.meta.url),'utf8');
  const plates=report.split('## Production views')[1].split('## Additional and historical photographs')[0];
  const verdicts='(Pass|Fail|Partial|Unverified)';
  const pattern=new RegExp('^\\| ([a-z]+) \\| '+verdicts+' \\| '+verdicts+' \\| .+ \\|$','gm');
  const keys=Array.from(plates.matchAll(pattern),m=>m[1]);
  assert.deepEqual(keys.sort(),['east','market','nave','organ','palace','south','square','west']);
  const estimates=['KE-WM-130153898','KE-WM-41185467','KE-FM-335230','KE-WM-11314964'];
  const scored=[];
  for(const line of report.split('\n')){
    const [,id,renderer,,,,,accuracy,realism]=line.split('|').map(s=>s.trim());
    if(!['WebGL','Cycles'].includes(renderer))continue;
    if(keys.includes(id)||estimates.includes(id))assert.deepEqual([accuracy,realism],['null','null'],id);
    else{
      assert([accuracy,realism].every(score=>['1','2','3'].includes(score)),id);
      scored.push(id+' '+renderer);
    }
  }
  assert.equal(new Set(scored).size,2*count);
  if(round>=41){
    const rows=report.split('## Additional and historical photographs')[1];
    const evidence=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/evidence.json',import.meta.url),'utf8');
    const support=JSON.parse(evidence).sources.filter(s=>s.use==='support'||s.use==='context');
    // These details first entered the selection after checkpoint 70.
    const later=['KE-WM-27300315','KE-WM-56577812','KE-WM-57760237','KE-WM-43629211'];
    for(const id of later)assert(support.some(s=>s.id===id&&s.use==='support'),id);
    const reviewed=support.filter(s=>s.id.startsWith('KE-')&&!later.includes(s.id));
    assert.equal(reviewed.length,57);
    for(const {id} of reviewed)assert(rows.includes(id),id);
  }
});

test('the nave reflection preserves shifted framing and clips geometry under the flags',async()=>{
  const {reflectView}=await import('../apps/asset-lab/polished-floor.js');
  const y=.055;
  for(const id of ['KE-FM-335231','KE-FM-335233','KE-WM-43591043','KE-DSA-09']){
    const v=views.find(v=>v.id===id),lens=new PerspectiveCamera(48,1,.055,460);
    place(lens,v.site,v.pose,v.aspect);
    const projection=lens.projectionMatrix.clone();
    const mirror=new PerspectiveCamera();
    assert(reflectView(lens,mirror,y),id);
    assert.deepEqual(lens.projectionMatrix,projection);
    assert(Math.abs(mirror.position.y+lens.position.y-2*y)<1e-6);
    // Project a cap and its reflected position through the two cameras.
    // Reflection reverses the horizontal coordinate around the shifted
    // optical centre. The vertical image coordinate must be unchanged.
    const x=lens.position.x<39?48:32;
    const cap=new Vector3(x,1.13,-10.8);
    const reflected=cap.clone().project(mirror);
    const virtual=cap.clone().setY(2*y-cap.y).project(lens);
    assert(Math.abs(reflected.x+virtual.x+2*projection.elements[8])<1e-6,id);
    assert(Math.abs(reflected.y-virtual.y)<1e-6,id);
    assert(reflected.z>-1&&reflected.z<1,id);
    assert(cap.clone().setY(-.12).project(mirror).z<-1,id);
  }
});

test('independent nave and gallery inspections cover every view in both renderers',()=>{
  const report=readFileSync(new URL('../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/reviews/nave-rounds.md',import.meta.url),'utf8');
  const rounds=report.split(/^## (?:5[89]|6[0-9]) · /m).slice(1);
  assert.equal(rounds.length,12);
  const aisle=['KE-FM-335233','KE-WM-43591043','KE-FM-335231','KE-DSA-09','nave','organ'];
  const loft=['KE-FM-335233','KE-WM-41185472','KE-WM-62898223','KE-WM-43599052','KE-FM-335231','organ'];
  const fits=new Set(views.map(v=>v.id));
  let scored=0;
  for(const [i,round] of rounds.entries()){
    checkReview(round,i<6?aisle:loft);
    for(const line of round.split('\n')){
      const [,id,output,,,,,accuracy,realism]=line.split('|').map(x=>x.trim());
      if(!['WebGL','Cycles'].includes(output))continue;
      if(fits.has(id)){
        assert([accuracy,realism].every(n=>['1','2','3'].includes(n)),id);
        scored++;
      }else assert.deepEqual([accuracy,realism],['null','null'],id);
    }
  }
  assert.equal(scored,108);
});

test('south approach reproduces the round 70 discrepancy without touching the current fits',async()=>{
  const {checkApproach}=await import('../places/sk/localities/kosice/south-approach.mjs');
  // Freeze these historical rays only. Further fits may correct the discrepancy.
  const old={
    'KE-WM-25282218':[30.76492,1.69217,54.95846,7.09714,11.60913,42.71741,.18417,.45737],
    'KE-WM-73485574':[34.72079,1.51884,39.07883,5.82072,7.08618,56.88528,.29283,-2.01573]
  };
  const records=views.filter(v=>old[v.id]).map(v=>({...v,pose:old[v.id]}));
  const originals=structuredClone(records);
  const rows=checkApproach(records);
  assert.equal(rows.length,6);
  for(const {id,column,seen,rows:predicted,offset} of rows){
    const {points,checks,height}=views.find(v=>v.id===id);
    assert(seen.every(y=>y>=0&&y<height));
    assert([...points,...checks].every(p=>p[3]!==column||!seen.includes(p[4])));
    assert(predicted.every((y,i)=>Number.isFinite(y)&&(!i||y>predicted[i-1])));
    if(id==='KE-WM-73485574')assert(offset<0&&offset>-7);
    else{
      assert.equal(id,'KE-WM-25282218');
      assert.equal(seen.length,5);
      assert(predicted[0]>height&&offset>90&&offset<100);
    }
  }
  assert.deepEqual(records,originals);
});
