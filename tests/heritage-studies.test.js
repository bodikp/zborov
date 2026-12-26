import test from 'node:test';
import assert from 'node:assert/strict';
import {Group, PerspectiveCamera, Raycaster, Vector3} from 'three';
import {studies,buildStudy} from '../assets/scenes/heritage.js';
import {wayside} from '../assets/architecture/wayside.js';
import {construction} from '../assets/architecture/batch.js';
import {parts,identity} from '../assets/architecture/landmarkParts.js';
import {finishLibrary} from '../assets/materials/architecture.js';
import {span} from '../assets/materials/catalog.js';
import {readPairs} from '../research/find.mjs';

test('estimated cameras point at their study and have traceable sources',()=>{
  const sources=new Map(readPairs().map(({en})=>[en.id,en.links.map(l=>l.url)]));
  const ids=new Set();
  for(const study of studies){
    const model=buildStudy(study);
    const [eye,target,fov]=study.overview;
    for(const ref of [{eye,target,fov,aspect:1.48},...study.views]){
      const c=new PerspectiveCamera(ref.fov,ref.aspect,.045,450);
      c.position.fromArray(ref.eye);
      c.lookAt(...ref.target);c.updateMatrixWorld();
      assert(ref.fov>0&&ref.fov<100&&ref.aspect>0);
      assert(new Vector3(...ref.target).project(c).length()<1);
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
  assert.equal(ids.size,7);
});

test('the 1910 entrance opens through the connecting range and has solid jambs',()=>{
  const model=buildStudy(studies.find(s=>s.id==='rakoczi'));
  const hit=(x,y)=>new Raycaster(new Vector3(x,y,0),new Vector3(0,0,-1),0,25)
    .intersectObject(model).length;
  assert.equal(hit(-7.21,1.8),0);
  assert(hit(-7.21,3.9)&&hit(-9,1.8)&&hit(-5.4,1.8));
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
      assert(blocks(0,-1.38));
    }
  }
});

test('each study has complete metric geometry, exposed finishes and transparent case panes',()=>{
  const library=finishLibrary(true);
  for(const study of studies){
    const model=buildStudy(study,library);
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
