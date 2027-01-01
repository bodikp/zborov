import test from 'node:test';
import assert from 'node:assert/strict';
import {streetNetwork,streetStrip,surfaceBands,pavementRuns,buildPavements,stripeCrossings,walkContact} from '../assets/ground/streets.js';
import {segment} from '../assets/architecture/site-plan.js';
import {construction} from '../assets/architecture/batch.js';
import {finishCarriageways} from '../assets/ground/street-wear.js';
import {Group} from 'three';

const points=[[0,0],[100,0]];
const main={id:'main',kind:'residential',width:6,points,name:'Main'};
const atHeight=([x,z],y)=>[x,y,z];

test('resolved sections keep measured widths, surface evidence and explicit replacements',()=>{
  const source=[{...main,points:[[0,0],[50,0],[100,0]],widths:[5,7],surface:'sett'},
    {id:'track',points,kind:'track'},{id:'walk',points,kind:'footway',surface:'paving_stones'},
    {id:'bridge',points,kind:'footway'},{id:'water',points,width:4,kind:'stream'}];
  const {streets,lanes,walks,water}=streetNetwork(source,{widths:{residential:9},
    overrides:{bridge:{exclude:true},track:{surface:'concrete'}}});
  assert.deepEqual(lanes.map(q=>q.r),[2.5,3.5,1.4]);
  assert.deepEqual(streets.slice(0,3).map(w=>w.material),['court','paving','crossing']);
  assert.equal(source[1].surface,undefined);
  assert.equal(walks.length,1);
  assert.equal(water.length,1);
  assert.throws(()=>streetNetwork([{...main,widths:[3,5]}]),/main/);
  const bands=[];
  streets.forEach(w=>surfaceBands(w,(line,width,y,m)=>bands.push(m)));
  assert.deepEqual(bands,['gravel','court','gravel','paving','crossing']);
});

test('a bend shares its two edge points and its lane paint follows the same mitre',()=>{
  const line=[[0,0],[12,0],[12,10]];
  const quads=[];
  streetStrip(line,4,0,'asphalt',0,(m,c,...q)=>quads.push(q),{step:20});
  assert.deepEqual(quads[0].slice(2).reverse(),quads[1].slice(0,2));
  assert.deepEqual(quads[1].slice(0,2),[[14,0,-2],[10,0,2]]);
  const bands=[];
  surfaceBands(streetNetwork([main]).streets[0],(...args)=>bands.push(args),{markings:[-2.7,0,2.7]});
  assert.deepEqual(bands.slice(2).map(b=>b[5]),[-2.7,0,2.7]);
  assert(bands.slice(2).every(b=>b[2]>bands[1][2]&&b[3]==='stripe'));
});

test('a fitted sidewalk or surveyed verge takes priority over a proposed corridor',()=>{
  const {streets}=streetNetwork([main]);
  const proposal={main:[{width:1.35,points:[[0,4],[100,4]]}]};
  const fixed={way:'main',side:-1,width:1.6,origin:[0,0],start:1,end:15};
  const runs=pavementRuns(streets,proposal,[fixed]);
  assert.equal(runs.length,1);
  assert.equal(runs[0].side,-1);
  assert.equal(pavementRuns(streets,proposal,[],()=>true).length,0);
  const verge=streetNetwork([main],{overrides:{main:{inferSidewalk:false}}});
  assert.equal(pavementRuns(verge.streets,proposal).length,0);
});

test('kerbs drop at drives and inferred paving stops at junctions, walls and terrain breaks',()=>{
  const {streets}=streetNetwork([main]);
  const runs=pavementRuns(streets,{main:[{width:1.35,points:[[0,4],[100,4]]}]});
  const walks=[],tops=[];
  const footways=buildPavements(runs,{walks,paths:[segment([12,0],[12,10],1.7)],
    walls:[segment([88,0],[88,9],.5)],roads:[segment([35,-30],[35,30],3,1)],
    atHeight:([x,z],h)=>[x,h+(x>=60?1:0),z],quad:()=>{},top:(...face)=>tops.push(...face)});
  assert.equal(footways.length,3);
  assert(walks.every(q=>q.a[1]>3&&q.b[1]>3&&q.b[0]<88&&
    (q.b[0]<32||q.a[0]>38)&&(q.b[0]<60||q.a[0]>=60)));
  assert(tops.some(([x,y])=>Math.abs(x-12)<.4&&y<.04));
  assert(tops.some(([x,y])=>Math.abs(x-19)<.4&&y>.1));
});

test('crossings leave the refuge clear and trim surveyed paint to the named carriageway',()=>{
  const way=streetNetwork([{id:'cross',kind:'footway',points:[[0,0],[10,0]],width:3.4,
    surface:'asphalt',crossing:{refuge:true}}]).streets[0];
  const bands=[];
  surfaceBands(way,(line,w,y,m)=>bands.push({line,m}));
  assert.equal(bands[1].m,'paving');
  assert(bands.length>6&&bands.slice(2).every(b=>Math.abs(b.line[0][0]-5)>=1.1));
  const stripes=[];
  stripeCrossings([['Main',[50,-6],[50,6],3,12,'faded']],{streets:[main],
    roads:[segment(...points,3,0)],atHeight,quad:(m,c,...face)=>stripes.push(...face.slice(0,4))});
  assert(stripes.length>0&&stripes.every(([x,y,z])=>Math.abs(z)<=2.881));
});

test('a path behind a verge stays on the observed side when the lane width changes',()=>{
  const {streets}=streetNetwork([{...main,points:[[0,0],[50,0],[100,0]],widths:[6,7]}]);
  const runs=pavementRuns(streets,{main:[{points:[[0,-5.25],[100,-5.75]],width:1.35,verge:1.55}]});
  const walks=[];
  const result=buildPavements(runs,{walks,paths:[],walls:[],roads:[],atHeight,quad:()=>{}});
  assert.equal(result.length,1);
  assert(walks.every(q=>q.a[1]<-5));
  assert(Math.abs(walks.at(-1).b[1]-walks[0].a[1]+.5)<.001);
});

test('split lanes and their markings have one end plane regardless of way direction',()=>{
  const turn={...main,id:'turn',points:[[100,0],[100,25]]};
  function seam(plan,w){
    const result=[];
    streetStrip(w.points,6,.04,'asphalt',0,(m,c,...q)=>result.push(...q),{step:110,joins:plan.joins});
    return result.filter(([x,y,z])=>x>94&&Math.abs(z)<6).sort((a,b)=>a[0]-b[0]);
  }
  for(const points of [turn.points,turn.points.slice().reverse()]){
    const plan=streetNetwork([main,{...turn,points}]);
    const [a,b]=plan.streets.map(w=>seam(plan,w));
    assert.deepEqual(a,b);
    assert.deepEqual(a,[[97,.04,3],[103,.04,-3]]);
  }
  assert.equal(streetNetwork([main,turn,{...main,id:'third',points:[[100,0],[140,0]]}]).joins.size,0);
  for(const extra of [{bridge:true},{width:4},{join:false},{exclude:true},{points:[[100,0],[100,1]]}])
    assert.equal(streetNetwork([main,{...turn,...extra}]).joins.size,0);
});

test('raised walks close both risers on grade without covering the existing verge',()=>{
  const faces=[];
  streetStrip([[0,0],[1,0]],1.8,.08,'paving',0,(m,c,...q)=>faces.push({m,q}),{raised:true});
  assert.deepEqual(faces.map(f=>f.m),['paving','masonryBase','masonryBase']);
  for(const {q} of faces.slice(1)){
    assert(q.every(p=>p[2]===q[0][2]&&Math.abs(p[2])===.9));
    assert.deepEqual(q.map(p=>p[1]),[.08,.08,-.04,-.04]);
  }
  const shades=[];
  walkContact([segment([0,0],[10,0],.9)]).shadeGround((a,b)=>shades.push(a[1]));
  assert.deepEqual(shades,[-.9,.9]);
});

test('weathering respects surface ownership even in one shared asphalt batch',()=>{
  const group=new Group(),batch=construction();
  const plan=streetNetwork([main,{id:'path',kind:'footway',surface:'asphalt',points}]);
  for(const id of ['private','main','path']){
    batch.part(id);
    streetStrip(points,6,.04,'asphalt',0x878787,batch.quad,{step:110});
  }
  batch.finish(group);
  finishCarriageways(group,plan);
  assert.equal(group.children.length,1);
  const {geometry:g}=group.children[0],a=g.attributes.streetSection;
  assert.deepEqual(Array.from({length:a.count},(_,i)=>a.getY(i)),[0,0,0,0,3,3,3,3,0,0,0,0]);
  assert.deepEqual([a.getX(4),a.getX(5)],[-3,3]);
});
