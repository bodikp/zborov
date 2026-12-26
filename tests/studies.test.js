import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {buildPlan} from '../tools/discovery/survey.mjs';
import {compareStudies} from '../tools/discovery/review.mjs';
import {readImages} from '../tools/build-images.mjs';
import {families} from '../assets/architecture/catalog.js';
import {buildHouse} from '../assets/architecture/house.js';
import {resolveHouse,chooseFamily} from '../assets/architecture/resolve.js';
import {frame} from '../assets/architecture/components.js';
import {frontage} from '../assets/scenes/exterior.js';
import {familyViews} from '../assets/scenes/house-row.js';
import {studies,assemble} from '../assets/scenes/survey.js';
import {dimensions,snpViews} from '../assets/scenes/snp.js';
import {finishMaps} from '../assets/materials/architecture.js';

const houses=families.filter(t=>t.parts.study);
test('each G22 requirement has a view and photo comparison, keeping the extra groups separate',()=>{
  const rows=readImages(),plan=compareStudies(buildPlan(rows),rows);
  assert.equal(plan.checks.length,12);
  assert.equal(plan.views.length,3);
  assert.equal(houses.length,5);
  assert.deepEqual(Object.keys(studies).filter(k=>k==='end'||!Object.hasOwn(familyViews,k)).sort(),[...plan.items,...plan.views].map(v=>v.id).sort());
  for(const v of [...plan.items,...plan.views])assert.ok(v.seen&&v.limits);
  for(const {parts,sources} of houses)
    assert.deepEqual(sources.filter(id=>!id.startsWith('BJ-')),plan.items.find(v=>v.id===parts.study).exampleIds);
  for(const {id,photo,url} of plan.views){
    assert.equal(studies[id].site,'snp');
    assert.equal(plan.examples[photo].group,'snp-yard');
    assert.equal(url,rows.find(v=>v.id===photo).imageUrl);
  }
});

const variants={
  end:[{clip:0,loft:'bare'},{loft:'vents'},{loft:'rail',bays:3},{loft:'blank'}],
  eaves:[{join:false},{dormers:2}],
  hip:[{blinds:false},{bays:3}],
  projection:[{cap:'gable',wing:2.5},{offset:-.08,dormers:0}],
  upper:[{garage:false}]
};
test('G24 choices work at different widths and depths without changing the village sampler',()=>{
  for(const t of houses){
    const min=['end','hip'].includes(t.parts.study)?4:8;
    for(const width of [min,t.width,22])for(const depth of [4,t.depth,24]){
      for(const values of [{},...variants[t.parts.study]]){
        const h=resolveHouse({template:t.id,width,depth},{changes:[{values,source:'test',from:2026}]});
        let quads=0;
        const built=buildHouse({quad(m,c,...points){
          for(let i=0;i<4;i++)if(!points[i].every(Number.isFinite))assert.fail(t.id+' invalid '+m);
          quads++;
        }},h);
        assert.ok(quads>100&&built.entrance.apron.every(Number.isFinite));
        const selected=chooseFamily({...h,tag:'house',eave:built.eave,hip:t.parts.form==='hip',end:t.parts.form==='end'});
        assert.ok(!selected?.startsWith('g24-'));
      }
    }
    assert.throws(()=>resolveHouse({template:t.id,width:min-1,depth:8}));
    assert.throws(()=>resolveHouse({template:t.id,width:10,depth:10},{changes:[
      {values:{loft:'invented'},source:'test',from:2026}]}));
  }
});

test('skewed paths share sections through sloping gate openings up to the lane',()=>{
  const access=[{start:[-.84,.18,3.15],gate:-1.54,end:-2,width:1.14,open:true},
    {start:[3.21,.05,1.1],gate:2.4,end:1.7,width:2.85,open:true}];
  const panels=[],t=frame({quad(m,c,...p){if(m==='crossing')panels.push(p.slice(0,4))}});
  const grade=(x,z)=>.04*x-.021*z;
  const spec={width:11,gateZ:7,roadZ:10.61,grade,access};
  const {spans,paths,openings}=frontage(t,spec);
  assert.equal(panels.length,8);
  paths.forEach((path,i)=>{
    const {start,gate,end,width}=access[i];
    assert.equal(path[0][0],start[0]);
    assert.ok(Math.abs(path[0][2]+spec.gateZ-start[2])<1e-6);
    assert.equal(path[2][0],gate);assert.equal(path[2][2],0);
    assert.equal(path.at(-1)[0],end);assert.equal(path.at(-1)[2]+spec.gateZ,spec.roadZ);
    for(const [a,b] of spans)assert.ok(a>=gate+width/2||b<=gate-width/2);
    assert.ok(openings[i].width>width);
    for(let k=i*4;k<i*4+3;k++){
      assert.deepEqual(panels[k][1],panels[k+1][0]);
      assert.deepEqual(panels[k][2],panels[k+1][3]);
    }
  });
  assert.throws(()=>frontage(t,{...spec,access:access.map(a=>({...a,gate:0}))}));
});

test('one deterministic plot per study, no camera-specific mesh replacements',()=>{
  for(const site of new Set(Object.values(studies).map(v=>v.site))){
    const {group,info}=assemble(site);
    if(site==='snp')assert.equal(info.dimensions,dimensions);
    if(info?.house)assert.equal(info.house.template,'g24-'+site);
    if(info?.layout){
      const [walk,drive]=info.layout.paths;
      const [x,,z]=info.entrance.apron;
      assert.ok(Math.abs(x-walk[0][0])<=.58);
      assert.ok(Math.abs(z-(info.house.depth/2+4.3+walk[0][2]))<=.69);
      if(info.garage)assert.equal(drive[0][0],info.garage[0]);
    }
    group.traverse(o=>{
      if(o.isMesh){
        o.geometry.computeBoundingSphere();
        assert.ok(Number.isFinite(o.geometry.boundingSphere.radius),site+' '+o.name);
      }
    });
  }
});

test('new finishes have physical scale, repeatable pixels and relief',()=>{
  for(const name of ['courses','enamel','pressed','court','ceramic']){
    const a=finishMaps(name,128),b=finishMaps(name,128);
    for(const key of ['map','normalMap','roughnessMap']){
      const pixels=a[key].image.data;
      assert.equal(pixels.length,128*128*4);
      assert.deepEqual(pixels,b[key].image.data);
      assert.ok(new Set(pixels).size>3);
    }
  }
});

// Loose camera regression against manually marked pixels in the 1024 × 768
// originals. Preserve the composition, without optimising a particular trim
// or interpreting pixel residuals as accuracy in metres.
test('one shell and return project into all three listing photographs',()=>{
  const {length:l,depth:d,ridge:r,peak:t,over:o,front:e,rear:b,line:a,porch:p,garage:g,height:h,fenceX:x,fenceZ:z}=dimensions;
  const ridge=[-o,t,r],edge=[-o,b,d+o],entry=[a,0,d+p],door=[a,2.24,d+p+.83*g];
  const refs={
    street:[[ridge,681,129],[edge,764,388],[[-o,e,-o],583,271],[[l+o,e,-o],290,343],[[x,0,z],733,574]],
    yard:[[ridge,134,158],[edge,207,354],[[0,0,d],232,486],[entry,595,461],[door,795,368],[[a,0,d+p+g],846,486]],
    porch:[[entry,774,572],[door,887,336],[[a,0,d+p*.48],470,686],[[a,0,d+p*.76],660,617],[[a,h-.13,d+p],774,191]]
  };
  for(const [id,points] of Object.entries(refs)){
    const {fov,eye,target}=snpViews[id];
    const camera=new PerspectiveCamera(fov,4/3,.036,220);
    camera.position.fromArray(eye);camera.lookAt(...target);camera.updateMatrixWorld();
    for(const [pt,u,v] of points){
      const {x,y,z}=new Vector3(...pt).project(camera);
      assert.ok(z>-1&&z<1);
      const distance=Math.hypot(512*(1+x)-u,384*(1-y)-v);
      assert.ok(distance<.04*1024,id+' '+distance);
    }
  }
});
