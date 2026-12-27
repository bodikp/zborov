import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readPairs} from '../research/find.mjs';
import {survey} from '../tools/template-survey.mjs';
import {propertyStudies} from '../tools/discovery/properties.mjs';
import {plans,resolveBuilding,buildResidential} from '../assets/architecture/residential.js';
import {construction} from '../assets/architecture/batch.js';
import {frame} from '../assets/architecture/components.js';
import {steps} from '../assets/architecture/modern.js';
import {familyById} from '../assets/architecture/catalog.js';
import {residentialFinishes} from '../assets/materials/residential.js';
import {gardenForms} from '../assets/vegetation/garden.js';
import {propertyPlan} from '../assets/scenes/property.js';
import {examples,studies,assemble} from '../assets/scenes/property-studies.js';
import {studies as previous} from '../assets/scenes/survey.js';
import {accessPlan,boundaries,mechanisms} from '../assets/scenes/property-edge.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const keys=o=>new Set(Object.keys(o));

test('property cameras use registered development examples or the three existing SNP views',()=>{
  const {development,validation}=survey(),{properties,propertyExamples}=propertyStudies();
  const register=new Map(readPairs().map(p=>[p.en.id,p]));
  const used=new Set(properties.flatMap(v=>v.exampleIds));
  assert.equal(properties.length,12);
  assert.deepEqual(new Set(properties.map(v=>v.id)),keys(studies));
  assert.deepEqual(new Set(Object.values(studies).map(v=>v.site)),keys(examples));
  assert.deepEqual(used,new Set([...keys(propertyExamples),'G7-01','G7-01-2','G7-01-3']));
  assert(Object.values(plans).flatMap(p=>p.sources).every(id=>used.has(id)));
  const evidence=readFileSync(new URL('../assets/buildings/residential-plot/evidence.md',import.meta.url),'utf8');
  assert.deepEqual(new Set(evidence.match(/BJ-(?:WM|FM|PX)-[a-z0-9]+|G7-01(?:-[23])?/g)),used);
  assert(properties.every(v=>!previous[v.id]&&v.name&&v.seen&&v.limits&&v.inputs));
  for(const id of used){
    const row=development.find(r=>r.id===id);
    assert(!validation.some(t=>t.id===id));
    const pair=register.get(id);
    assert(pair,id);
    for(const doc of [pair.en,pair.sk]){
      assert(!/google(\.com| street view)|googleapis|ggpht/i.test(JSON.stringify(doc)),id);
      if(id.startsWith('BJ-')){
        assert(row&&row.date===doc.date&&doc.links.some(l=>l.url===row.sourceUrl||
          row.references.some(v=>v.url===l.url)),id);
        assert.equal(propertyExamples[id].note,row.review.note);
      }
    }
  }
});

test('six plans reuse current identities, reject incompatible choices and preserve sparse evidence',()=>{
  assert.equal(Object.keys(plans).length,6);
  for(const [family,p] of Object.entries(plans)){
    const h=resolveBuilding({id:'x',family});
    assert.equal(h.template,p.template);
    assert.equal(familyById.get(h.template).year,2026);
    assert.equal(h.year,2026);
    assert.equal(h.origin.wall,'inferred/v1');
    assert.deepEqual(h.sources,p.sources);
    assert.deepEqual(keys(h.palette),keys(residentialFinishes));
    for(const scale of [.91,1.14]){
      const next=resolveBuilding({id:'x',family,width:p.width*scale,depth:p.depth*scale});
      const result=buildResidential(frame(construction()),next);
      assert(next.parts.service?result.aprons.length:result.entrance.apron);
    }
  }
  const spec={id:'same',family:'end',width:8.2,values:{clip:.3},finishes:{roof:'standing'},
    sources:{clip:'district comparison',width:'survey test'}};
  const first=resolveBuilding(spec),second=resolveBuilding({...spec,finishes:{roof:'clay'}});
  assert.equal(first.origin.clip,'district comparison');
  assert.equal(first.origin.width,'survey test');
  assert.equal(second.origin.roof,'inferred/v1');
  assert.equal(second.parts.material,'clay');
  assert.equal(second.template,first.template);
  assert.equal(second.wallTone,first.wallTone);
  for(const v of [{id:''},{family:'house'},{family:'toString'},{year:1955},{width:NaN},{width:2},
    {sources:{depth:'unknown'}},{sources:{width:''}},{values:{loft:'bad'}},{values:{levels:3}},
    {values:{balcony:true}},{values:{base:1}},{values:{wing:1}},{finishes:{roof:'pavers'}},
    {doors:2},{family:'garage',doors:2,width:4},{family:'barn',attached:true}])
    assert.throws(()=>resolveBuilding({family:'end',id:'x',...v}),RangeError);
});

test('the rail uprights start on the treads and the landing',()=>{
  for(const h of [.31,.55,.89]){
    const tops=[],bases=[];
    steps({
      box(m,c,x,y,z,w,h,d){if(m==='paving')tops.push({y:y+h/2,a:z-d/2,b:z+d/2})},
      pipe(m,c,[x,y,z],[u,v,w]){if(v-y>.89&&z===w)bases.push({y,z})}
    },0,h,1.24,true);
    assert.equal(bases.length,2*(tops.length+1));
    for(const {y,z} of bases)assert(tops.some(t=>Math.abs(y-t.y)<1e-6&&z>t.a+.04&&z<t.b-.04));
  }
});

test('unsupported properties and obstructed gates stay unassigned',()=>{
  const lot={id:'lot',...examples.cottage};
  for(const v of [{pattern:'missing'},{plant:'missing'},{attached:true},{service:'end'},
    {setback:1},{setback:Infinity},{verge:1},{plotWidth:9},{tracks:1}])
    assert.throws(()=>propertyPlan({...lot,...v}),RangeError);
  const plan={width:20,gateZ:10,roadZ:13,start:[1,0,3],drive:[-4,0,1]};
  for(const v of [{drive:[1,0,1]},{mechanism:'slide'},{width:10},{roadZ:11},{gateZ:NaN},
    {drainage:'missing'},{start:[1,0,11]},{mechanism:'invalid'}])
    assert.throws(()=>accessPlan({...plan,...v}),RangeError);
  assert.throws(()=>assemble('unknown'),RangeError);
});

function checkCourt(drive,aprons){
  // Sweep a 4.4 × 1.8 m rectangle along a smooth lane change between the
  // shared drive and each bay. This only tests the horizontal paved envelope.
  for(const [target,,z] of aprons){
    for(let i=0;i<=100;i++){
      const t=i/100,delta=drive.x-target;
      const u=target+delta*t*t*(3-2*t),v=z+2.2+9*t;
      const angle=Math.atan2(6*t*(1-t)*delta,9);
      for(const a of [-.9,.9])for(const b of [-2.2,0,2.2]){
        const x=u+a*Math.cos(angle)+b*Math.sin(angle);
        const d=v-a*Math.sin(angle)+b*Math.cos(angle)-z;
        const w=drive.width+(drive.court[0][3]-drive.width)*Math.max(0,Math.min(1,(10-d)/3.6));
        assert(d>=-1e-6&&Math.abs(x-drive.x)<w/2,'Vehicle leaves the paved court at '+[x,d]);
      }
    }
  }
}

test('each complete property connects the door and service bays to clear gates and street',()=>{
  const patterns=new Set(),plants=new Set(),gates=new Set(),types=new Set(),drains=new Set();
  for(const site of Object.keys(examples)){
    const {group,info:{edge,main,plot,supply,plants:bed}}=assemble(site,undefined,{},false);
    patterns.add(plot.pattern);gates.add(edge.mechanism);drains.add(edge.drainage);
    types.add(plot.home.family);types.add(plot.aux.family);
    const {entrance:e}=main,[walk,drive]=edge.roads;
    near(walk.path[0][0],e.apron[0]+(e.outward[0]?.56:0));
    near(walk.path[0][2],e.apron[2]+(e.outward[0]?.66:0));
    if(supply.aprons.length===2)checkCourt(drive,supply.aprons);
    else{
      near(drive.path[0][0],supply.aprons[0][0]);
      near(drive.path[0][2],supply.aprons[0][2]);
    }
    for(const r of edge.roads){
      assert(edge.spans.some(([a])=>Math.abs(a-r.x-r.gap/2)<1e-6));
      assert(edge.spans.some(([,b])=>Math.abs(b-r.x+r.gap/2)<1e-6));
      near(r.path[2][2],plot.gateZ);
      near(r.path[4][2],plot.roadZ);
      for(const [,y,z] of r.path)near(y,edge.grade(z));
      assert(!edge.clear(r.x+(r.tracks?.819:0),plot.gateZ));
      assert.equal(edge.clear(r.x,plot.gateZ-.5),r.tracks);
    }
    assert(bed.some(p=>p.form===plot.plant),site);
    for(const p of bed){
      plants.add(p.form);
      assert(edge.clear(p.x,p.z,p.width/2));
      assert(p.z+p.depth/2<plot.gateZ);
    }
    group.traverse(o=>{
      if(!o.isMesh)return;
      const {position,color,uv}=o.geometry.attributes;
      for(const attr of [position,uv,color])if(attr)assert(attr.array.every(Number.isFinite),o.name);
      o.geometry.dispose();o.material.dispose();
    });
  }
  assert.deepEqual(patterns,keys(boundaries));
  assert.deepEqual(gates,keys(mechanisms));
  assert.deepEqual(types,keys(plans));
  assert.deepEqual(drains,new Set(['grass','channel','ditch']));
  assert.deepEqual(plants,new Set(gardenForms.map(p=>p.id)));
});
