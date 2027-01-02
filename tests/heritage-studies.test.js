import test from 'node:test';
import assert from 'node:assert/strict';
import {Group, PerspectiveCamera, Raycaster, Triangle, Vector3} from 'three';
import {studies,buildZborovHeritageStudy,setStudyCamera,projectMarks} from '../assets/scenes/heritage.js';
import {wayside} from '../assets/architecture/wayside.js';
import {construction} from '../assets/architecture/batch.js';
import {parts,identity} from '../assets/architecture/landmarkParts.js';
import {finishLibrary} from '../assets/materials/architecture.js';
import {span} from '../assets/materials/catalog.js';
import {readPairs} from '../research/find.mjs';

test('study cameras point at their study and have traceable sources',()=>{
  const sources=new Map(readPairs().map(({en})=>[en.id,en.links.map(l=>l.url)]));
  const ids=new Set();
  for(const study of studies){
    const model=buildZborovHeritageStudy(study);
    const [eye,target,fov]=study.overview;
    for(const ref of [{eye,target,fov,aspect:1.48},...study.views]){
      const c=new PerspectiveCamera(ref.fov,ref.aspect,.045,450);
      setStudyCamera(c,ref);
      assert(ref.fov>0&&ref.fov<100&&ref.aspect>0);
      const centre=new Vector3(...ref.target).project(c);
      assert(Math.abs(centre.x)<1e-6&&Math.abs(centre.y+2*(ref.shift??0))<1e-6&&Math.abs(centre.z)<1);
      // G05 frames the belfry in the left half. BEL-02 uses the right.
      const ray=new Raycaster();
      assert([0,-.15,.15,-.5,.5].some(x=>{
        ray.setFromCamera({x,y:0},c);
        return ray.intersectObject(model).some(hit=>hit.point.y>.3);
      }),ref.id??study.id);
      if(!ref.id)continue;
      assert(!ids.has(ref.id));
      ids.add(ref.id);
      assert(sources.get(ref.id).some(u=>u===ref.source||u===ref.photo),ref.id);
      if(ref.crop){
        const [x,y,w,h,W,H]=ref.crop;
        assert(x>=0&&x+w<=W&&y>=0&&y+h<=H&&w/h===ref.aspect);
      }
    }
  }
  assert.equal(ids.size,9);
});

test('the 1910 entrance opens through the connecting range and has solid jambs',()=>{
  const model=buildZborovHeritageStudy(studies.find(s=>s.id==='rakoczi'));
  const hit=(x,y)=>new Raycaster(new Vector3(x,y,0),new Vector3(0,0,-1),0,25)
    .intersectObject(model).length;
  assert.equal(hit(-4.1,1.8),0);
  assert(hit(-4.1,3.9)&&hit(-6,1.8)&&hit(-2.2,1.8));
  // The approach stops at the far tower and leaves the gable visible.
  const door=new Raycaster(new Vector3(-24,2,-12.8),new Vector3(-1,0,0));
  assert(door.intersectObject(model)[0].point.x < -34);
});

test('only the two modern monuments supply contacts, leaving the belfry centre clear',()=>{
  assert.deepEqual(wayside.map(s=>[s.id,s.year]),[['belfry',2026],['nepomuk',2026]]);
  for(const site of wayside){
    const contacts=[];
    site.build(construction(),identity,(...bounds)=>contacts.push(bounds));
    const blocks=(X,Z)=>contacts.some(([x,y,z,w,h,d])=>
      y+h/2>0&&y-h/2<1.75&&Math.abs(X-x)<w/2&&Math.abs(Z-z)<d/2);
    assert.equal(blocks(0,0),site.id==='nepomuk');
    if(site.id==='belfry'){
      for(const x of [-1.69,1.69])for(const z of [-1.69,1.69])assert(blocks(x,z));
      assert(!blocks(0,-1.38));
      assert(blocks(0,-2.56));
    }
  }
});

test('each study has complete metric geometry, exposed finishes and transparent case panes',()=>{
  const library=finishLibrary(true);
  for(const study of studies){
    const model=buildZborovHeritageStudy(study,library);
    for(const {geometry:g,material:m,name} of model.children){
      const n=g.attributes.position.count;
      assert(g.index.count>0&&g.index.array.every(i=>i<n));
      for(const a of Object.values(g.attributes))assert(a.count===n&&a.array.every(Number.isFinite),name);
      const key=name.split(' · ')[1];
      if(key==='glazing'){
        assert.equal(n,16);
        assert(m.transparent&&!m.depthWrite&&m.opacity<.5);
      }else if(!['metal','glass','plain'].includes(key)){
        assert(m.map&&m.normalMap&&m.roughnessMap&&m.aoMap,name);
      }
      if(key==='limewash'){
        assert(m.userData.continuousMineral);
        if(study.year===1910)assert(g.attributes.sillRange.array.some((v,i)=>i%4===2&&v>0));
      }
    }
  }
  library.dispose();
});

test('timber grain follows a leaning member in a rotated frame',()=>{
  const b=construction();
  parts(b).sub(2,0,1,.72).beam('weatherboard',0x513a27,[0,0,0],[1,3,-1],.15);
  const uv=b.finish(new Group()).children[0].geometry.attributes.uv;
  for(let i=0;i<16;i+=4){
    assert(Math.abs(uv.getX(i+3)-uv.getX(i)-Math.sqrt(11)*1000/span)<1e-5);
    assert(Math.abs(uv.getY(i+3)-uv.getY(i))<1e-5);
  }
});

test('fitted views reproduce photo and check points after switching cameras',()=>{
  // Limits on mean error in % of source width. Leave the oblique view
  // separate so improving the front cannot hide a bad rear projection.
  const limits=new Map(Object.entries({
    'RK-01':[.91,1.2],R04:[.98,1.2],K25:[1.74,1.65],
    G05:[.26,.48],'BEL-01':[.43,.65],'BEL-02':[.56,.62]
  }));
  const camera=new PerspectiveCamera();
  for(const {views} of studies)for(const v of views){
    setStudyCamera(camera,v);
    if(!limits.has(v.id)){
      assert(!v.points&&!camera.view?.enabled&&camera.up.equals(new Vector3(0,1,0)));
      continue;
    }
    const [w,h]=v.size,marks=projectMarks(camera,v);
    assert.equal(w/h,v.aspect);
    assert.equal(new Set(marks.map(p=>p.name)).size,marks.length);
    for(const p of marks){
      assert(p.u>=0&&p.u<w&&p.v>=0&&p.v<h&&p.visible&&p.error<3.3,v.id+' '+p.name);
    }
    for(const check of [false,true]){
      const group=marks.filter(p=>p.check===check);
      assert(group.length>=(check?4:6));
      const mean=group.reduce((sum,p)=>sum+p.error,0)/group.length;
      assert(mean<limits.get(v.id)[+check],v.id+' mean '+mean);
    }
    limits.delete(v.id);
  }
  assert.equal(limits.size,0);
});

test('the registered features still lie on the built landmarks',()=>{
  const triangle=new Triangle(),nearest=new Vector3();
  for(const study of studies){
    const model=buildZborovHeritageStudy(study);
    const meshes=model.children.filter(m=>!/(courtyard|turf)$/.test(m.name));
    for(const v of study.views)for(const [name,x,y,z] of v.points??[]){
      const mark=new Vector3(x,y,z);
      // R04 marks the axes of the two lanterns. Check the opposite edges
      // of each circular moulding instead of looking for a solid centre.
      const samples=name.endsWith(' cap')?[-1.27,1.27]:[0];
      for(const dx of samples){
        mark.x=x+dx;
        const onSurface=meshes.some(({geometry:g})=>{
          const indices=g.index.array;
          for(let i=0;i<indices.length;i+=3){
            triangle.setFromAttributeAndIndices(g.attributes.position,indices[i],indices[i+1],indices[i+2]);
            triangle.closestPointToPoint(mark,nearest);
            // Allow for pier centres, pane setback and curved mouldings.
            if(mark.distanceToSquared(nearest)<.15**2)return true;
          }
          return false;
        });
        assert(onSurface,v.id+' · '+name+' moved away from the mesh');
      }
    }
  }
});
