import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,PerspectiveCamera,Ray,Triangle,Vector3} from 'three';
import {applyView} from '../packages/renderer/shot.js';
import {at,k,angle} from '../packages/world/atlas.js';
import {frames} from '../packages/world/heritage.js';
import {entranceMarks,figureMarks,parishGeometry,vaultProfiles} from '../packages/world/parishReconstruction.js';
import {parishCameras,portalChecks,site,sculptureAudit,sculptureChecks,vaultChecks} from '../tools/parish-cameras.mjs';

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

test('both banks of backs remain separate and the arch stays below the nave web',()=>{
  const rows=[-1.75,1.63].map(x=>({
    ray:new Ray(new Vector3(x,.68,-4.38),new Vector3(0,0,-1)),hits:[]
  }));
  // Three rays at each section. Trace the transverse arch from the
  // springing toward the crown and compare the web on either side.
  const ceiling=[];
  for(const x of [-2,-1,0,1,2])for(const z of [-12.6,-12.39,-12.17]){
    ceiling.push({ray:new Ray(new Vector3(x,3,z),new Vector3(0,1,0)),height:Infinity});
  }
  const hit=new Vector3();
  for(const {role,vertices,faces} of parishGeometry()){
    if(role!=='church')continue;
    const points=[];
    for(let i=0;i<vertices.length;i+=3)points.push(survey(vertices[i],vertices[i+1],vertices[i+2]));
    for(let i=0;i<faces.length;i+=3){
      const a=points[faces[i]],b=points[faces[i+1]],c=points[faces[i+2]];
      const front=Math.max(a.z,b.z,c.z),back=Math.min(a.z,b.z,c.z);
      if(front< -19||back> -4.38)continue;
      if(Math.min(a.y,b.y,c.y)<=.68&&Math.max(a.y,b.y,c.y)>=.68){
        for(const row of rows){
          if(row.ray.intersectTriangle(a,b,c,false,hit)&&hit.z> -19)row.hits.push(-hit.z);
        }
      }
      if(Math.max(a.y,b.y,c.y)>5&&back< -12&&front> -13){
        for(const p of ceiling){
          if(p.ray.intersectTriangle(a,b,c,false,hit))p.height=Math.min(p.height,hit.y);
        }
      }
    }
  }
  for(const [i,{hits}] of rows.entries()){
    // Group front and back faces of a single backrest.
    const backs=hits.sort((a,b)=>a-b).filter((h,j,l)=>!j||h-l[j-1]>.25);
    assert.equal(backs.length,i===0?14:10,'backrests on '+(i===0?'left':'right'));
    if(i===1)assert.ok(backs[3]-backs[2]>2,'right cross aisle');
  }
  assert.ok(ceiling.every(p=>Number.isFinite(p.height)));
  for(let i=0;i<ceiling.length;i+=3){
    assert.ok(ceiling[i+1].height+.04<Math.min(ceiling[i].height,ceiling[i+2].height),
      'interrupted arch at x='+ceiling[i].ray.origin.x);
  }
});

test('both sanctuary lights open through the wall, with no gaps above the arches',()=>{
  const {checks,roles,camera}=cameras['LM-153'];
  const origin=survey(...camera.eye);
  const probes=[];
  function probe(label,from,to,wall,interior=false){
    // An exterior ray should stop just inside the splay. The retable
    // legitimately overlaps the foot of the window beyond the wall.
    const end=interior?-24:-26.78;
    probes.push({label,ray:new Ray(from,to.sub(from).normalize()),end,wall,hit:false});
  }
  const marks=checks.controls.slice(1,3).map(([x,y,z])=>new Vector3(x,y,z));
  const distance=[Infinity,Infinity];
  for(const {x,y,z} of marks){
    // View past the shoulders of the retable from the actual nave camera.
    for(const depth of [.12,.28]){
      probe('nave '+x+' '+depth,origin,new Vector3(x,y-depth,z),false,true);
    }
    // Also probe from outside. A twisted jamb could hide behind an
    // apparently clear opening or leave a triangular hole at the eaves.
    for(const [dx,dy,wall] of [
      [0,-.4,false],[.074,-1,false],[-.074,-1,false],[0,-2,false],
      [.28,-.5,true],[-.28,-.5,true],[0,.16,true],[0,.87,true],
      [.21,.87,true],[-.21,.87,true],[0,-2.68,true]
    ]){
      const p=new Vector3(x+dx,y+dy,-31);
      probe('outside '+x+' '+dx+' '+dy,p,new Vector3(p.x,p.y,z),wall);
    }
  }
  const hit=new Vector3();
  for(const {role,vertices,faces} of parishGeometry()){
    if(!roles.includes(role))continue;
    const points=[];
    for(let i=0;i<vertices.length;i+=3)points.push(survey(vertices[i],vertices[i+1],vertices[i+2]));
    for(let i=0;i<faces.length;i+=3){
      const a=points[faces[i]],b=points[faces[i+1]],c=points[faces[i+2]];
      if(Math.min(a.z,b.z,c.z)>-24||Math.max(a.y,b.y,c.y)<2.5)continue;
      for(const p of [a,b,c])marks.forEach((m,j)=>{distance[j]=Math.min(distance[j],p.distanceTo(m));});
      for(const q of probes){
        if(!q.hit&&q.ray.intersectTriangle(a,b,c,false,hit)&&hit.z<q.end)q.hit=true;
      }
    }
  }
  assert.ok(distance.every(d=>d<.001),'photographic check points must remain on the window heads');
  for(const {label,wall,hit} of probes)assert.equal(hit,wall,label);
});

test('a folded door is the same leaf swung inward, with all panels intact',()=>{
  const parts=parishGeometry();
  for(const name of ['right','left','inner']){
    const posed=suffix=>parts.filter(p=>p.role===name+suffix);
    const open=posed('Folded'),closed=posed('Shut');
    assert.ok(open.length>0&&open.length===closed.length);
    assert.ok(open.some(p=>p.name.endsWith('· glass')));
    for(const [i,shut] of closed.entries()){
      const leaf=open[i],a=shut.vertices,b=leaf.vertices;
      assert.equal(a.length,b.length);
      assert.deepEqual(leaf.faces,shut.faces);
      for(let j=0;j<a.length;j+=3){
        assert.equal(a[j+1],b[j+1]);
        // A quarter turn in the horizontal plane preserves the distance
        // between every vertex and the first corner of the component.
        const radius=v=>Math.hypot(v[j]-v[0],v[j+2]-v[2]);
        assert.ok(Math.abs(radius(a)-radius(b))<1e-8);
      }
    }
  }
});

test('thumbnail observations are rescaled on both axes with no dropped marks',()=>{
  const baseline=JSON.parse(readFileSync(new URL('accuracy/base14/stations.json',site)));
  for(const [id,w,h] of [['LM-153',2304,3072],['LM-154',3072,2304],['LM-155',2421,2298]]){
    const v=cameras[id],b=baseline[id];
    assert.deepEqual([v.width,v.height],[w,h]);
    for(const name of ['points','checks']){
      const old=b[name],current=v[name];
      assert.ok(current.pass);
      old.controls.forEach(([,,,x,y],i)=>{
        assert.ok(Math.abs(x/b.width-current.controls[i][3]/w)<1e-10);
        assert.ok(Math.abs(y/Math.round(b.width/b.camera.aspect)-current.controls[i][4]/h)<1e-10);
      });
    }
  }
});

test('portal audit excludes repeated imposts and keeps the declared corners distinct from the lip',()=>{
  const v=cameras['LM-MARG-08'],pose=v.pose.slice();
  const {declared,visibleLipDiagnostic,repeats}=portalChecks(v);
  assert.deepEqual(v.pose,pose);
  assert.equal(v.points.controls.length,17);
  for(const {fitIndex,xyz} of repeats){
    assert.ok(new Vector3(...xyz).distanceTo(new Vector3(...v.points.controls[fitIndex]))<1e-8);
  }
  const view=applyView(new PerspectiveCamera(),v.camera,v.width,v.height);
  for(const set of [declared,visibleLipDiagnostic]){
    assert.equal(set.controls.length,4);
    const errors=set.controls.map(([x,y,z,U,V],i)=>{
      assert.deepEqual([U,V],declared.controls[i].slice(3));
      assert.ok(!v.points.controls.some(p=>new Vector3(...p).distanceTo(new Vector3(x,y,z))<1e-8));
      const p=world(x,y,z).project(view);
      return 100*Math.hypot((1+p.x)*v.width/2-U,(1-p.y)*v.height/2-V)/v.width;
    });
    assert.ok(Math.abs(set.max-Math.max(...errors))<.0001);
    assert.ok(Math.abs(set.mean-errors.reduce((a,b)=>a+b)/errors.length)<.0001);
    assert.equal(set.pass,set.mean<=.5&&set.max<=1);
  }
  // The historical audit failed the mean alone. Later geometry should
  // be free to improve without having to reproduce that failure.
  const audit=JSON.parse(readFileSync(new URL('accuracy/vestibule/portal-checks.json',site)));
  assert.ok(audit.declared.mean>.5&&audit.declared.max<1&&!audit.declared.pass);
  assert.ok(audit.visibleLipDiagnostic.pass);
});

test('the vault edges share a crown and follow mesh vertices in both photo projections',()=>{
  const profiles=vaultProfiles();
  assert.deepEqual(profiles[0][0],profiles[1][0]);
  const controls=profiles.flat(2).map(p=>new Vector3(...p));
  const nearest=controls.map(()=>Infinity);
  for(const {role,name,vertices} of parishGeometry()){
    if(role!=='church'||!name.endsWith('· wall'))continue;
    for(let j=0;j<vertices.length;j+=3){
      const point=survey(vertices[j],vertices[j+1],vertices[j+2]);
      if(point.y>1.95&&point.y<4.2&&point.z>0&&point.z<2){
        for(let i=0;i<controls.length;i++)nearest[i]=Math.min(nearest[i],point.distanceToSquared(controls[i]));
      }
    }
  }
  // World coordinates in these vertex buffers are float32.
  const worst=Math.sqrt(Math.max(...nearest));
  assert.ok(worst<.0002,'Furthest vault point from a plaster vertex '+worst);
  const checks=vaultChecks(cameras);
  assert.equal(checks.length,39);
  for(const {id,edge,photo,model:[x,y],pixels} of checks){
    const {width,height}=cameras[id];
    assert.ok(x>=0&&x<=width&&y>=0&&y<=height);
    assert.ok(Math.abs(Math.hypot(photo[0]-x,photo[1]-y)-pixels)<.02);
    // A development guard on local shape, separate from pose validation.
    assert.ok(pixels<width*.01,id+' '+edge+' at '+photo+' misses by '+pixels+' px');
  }
});

test('the two carvings share their wall positions and all close-up measurements with the wide shot',()=>{
  const wide=cameras['LM-155'];
  const view=applyView(new PerspectiveCamera(),wide.camera,wide.width,wide.height);
  const baseline=JSON.parse(readFileSync(new URL('accuracy/base14/stations.json',site)));
  const checks=sculptureChecks(cameras);
  assert.equal(checks.length,24);
  for(const id of ['LM-MARG-14','LM-MARG-15']){
    const group=id==='LM-MARG-15',marks=figureMarks(group);
    const close=cameras[id],old=baseline[id];
    const rows=checks.filter(m=>m.detail===id);
    assert.equal(rows.length,12);
    assert.equal(close.points.controls.length,10);
    assert.equal(close.checks.controls.length,2);
    for(const key of ['points','checks']){
      assert.ok(close[key].pass,id+' '+key);
      const pixels=set=>set.controls.map(c=>c.slice(3));
      assert.deepEqual(pixels(close[key]),pixels(old[key]),id);
    }
    const controls=[...close.points.controls,...close.checks.controls];
    marks.forEach((xyz,i)=>{
      const {photo:[u,v],model:[x,y],pixels,mark}=rows[i];
      assert.deepEqual(xyz,controls[i].slice(0,3));
      const p=world(...xyz).project(view);
      const X=(p.x+1)*wide.width/2,Y=(1-p.y)*wide.height/2;
      assert.ok(Math.hypot(X-x,Y-y)<.01);
      assert.ok(Math.abs(Math.hypot(u-X,v-Y)-pixels)<.01);
      assert.ok(group?X<wide.width*.15:X>wide.width*.85);
      // Development check only. A local displacement can break the
      // sculpture even if the vestibule camera still fits its arch.
      assert.ok(pixels<15,id+' '+mark+' misses by '+pixels+' px in LM-155');
    });
  }
});

test('report off-surface controls without fitting away their error or treating a sphere centre as skin',()=>{
  const before=structuredClone(cameras);
  const meshes=parishGeometry(),rows=sculptureAudit(cameras,meshes);
  assert.deepEqual(cameras,before);
  assert.equal(rows.length,24);
  for(const {anchor,gapMm,over5mm,detailPhoto,nearestProjection,nearestErrorPx} of rows){
    if(anchor==='centre'){
      assert.ok(gapMm>18&&gapMm<28,'sphere centre gap '+gapMm);
      assert.equal(over5mm,null);
      assert.equal(nearestProjection,null);
      continue;
    }
    const [x,y]=nearestProjection,[u,v]=detailPhoto;
    assert.ok(Math.abs(Math.hypot(x-u,y-v)-nearestErrorPx)<.02);
    if(Math.abs(gapMm-5)>.005)assert.equal(over5mm,gapMm>5);
    if(anchor==='bevel intersection')assert.ok(gapMm<3.2);
    if(anchor==='seat')assert.ok(gapMm<.2);
  }
  // Test the detection itself by removing the carving from its
  // expected surface, leaving the camera and reference marks in place.
  const data=meshes.filter(g=>g.name.endsWith('· oak'));
  const missing=sculptureAudit(cameras,data);
  assert.ok(missing.find(r=>r.mark==='nose').over5mm);
});

test('photographed openings remain visible past the nearer masonry',()=>{
  // Trace from the registered cameras, including the leaf state in each
  // source. A projected mark can match while hidden by a nearer wall.
  const probes=[];
  function probe(id,x,y,surface,near,far){
    const {camera,width,height,roles}=cameras[id];
    const view=applyView(new PerspectiveCamera(),camera,width,height);
    const origin=survey(...camera.eye);
    const p=new Vector3(2*x/width-1,1-2*y/height,0).unproject(view);
    const ray=new Ray(origin,survey(p.x,p.y,p.z).sub(origin).normalize());
    probes.push({id,x,y,ray,roles,surface,near,far,distance:Infinity});
  }
  probe('M02',478,805,'west wings · wall',-.17,-.07);
  probe('M02',492,805,'west wings · plain',-.43,-.23);
  probe('M02',505,805,'west wings · wall',-.17,-.07);
  probe('M03',35,948,'west wings · oak',-6.44,-6.18);
  probe('M03',173,758,'west wings · wall',-2.4,-1.8);
  probe('LM-MARG-06',750,2214,'side entrance · wall',-8.9,-8.53);
  probe('LM-MARG-06',925,2202,'side entrance · oak',-9.2,-8.93);
  // A vertical scan through the soffit, sanctuary intrados and rear wall.
  probe('LM-153',1235,699,'trim · wall',-5.1,-4.5);
  probe('LM-153',1235,712,'St Margaret · wall',-21,-20);
  probe('LM-153',1235,727,'St Margaret · wall',-27,-26.6);
  const point=new Vector3();
  for(const {name,role,vertices,faces} of parishGeometry()){
    const active=probes.filter(p=>p.roles.includes(role));
    if(!active.length)continue;
    const vs=[];
    for(let j=0;j<vertices.length;j+=3)vs.push(survey(vertices[j],vertices[j+1],vertices[j+2]));
    for(let i=0;i<faces.length;i+=3){
      const a=vs[faces[i]],b=vs[faces[i+1]],c=vs[faces[i+2]];
      for(const p of active){
        if(!p.ray.intersectTriangle(a,b,c,false,point))continue;
        const d=point.distanceToSquared(p.ray.origin);
        if(d<p.distance)Object.assign(p,{distance:d,name,z:point.z});
      }
    }
  }
  for(const {id,x,y,surface,near,far,z,name} of probes){
    assert.ok(name?.endsWith(surface)&&near<z&&z<far,
      id+' ('+x+', '+y+') hit '+name+' at z='+z);
  }
});
