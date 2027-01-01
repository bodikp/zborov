import test from 'node:test';
import assert from 'node:assert/strict';
import {streetNetwork,streetStrip,surfaceBands,pavementRuns,buildPavements,stripeCrossings} from '../assets/ground/streets.js';
import {segment} from '../assets/architecture/site-plan.js';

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
