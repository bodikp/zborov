import test from 'node:test';
import assert from 'node:assert/strict';
import {construction} from '../assets/architecture/batch.js';
import {segment,intersects,nearby,segmentSearch,streetEdges,distance} from '../assets/architecture/site-plan.js';
import {residentialFronts} from '../assets/scenes/town.js';
import {accessPlan,kerbRuns} from '../assets/scenes/property-edge.js';
import {streetPlot} from '../assets/scenes/neighbourhood.js';
import {settlementCover} from '../assets/ground/settlement.js';

const height=(x,z)=>.08*x+.015*z;
const door={point:[0,.46,0],toe:[0,.09,1],out:[0,.09,2],width:1.02,steps:3};
const plot=streetPlot(['one',-6.5,11.65,11.5,11.65,1,'wire','hedge',-2.5],
  (x,y,z)=>[x,height(x,z)+y,z],()=>false);
const lane=segment([-30,15],[30,15],2,'street');
const network=options=>residentialFronts({batch:construction(),pavedHeight:height,roads:[lane],...options});

test('inferred paths and garden boundaries retain their owner without changing the geometry',()=>{
  function build(identifyFronts){
    const batch=construction(),fronts=network({batch,identifyFronts});
    batch.part('previous');
    fronts.opening({id:'one'},door,false);
    fronts.assemble();
    const meshes=[];
    batch.finish({add:mesh=>meshes.push(mesh)});
    return meshes.map(({geometry})=>geometry);
  }
  const before=build(false),after=build(true);
  assert.equal(before.length,after.length);
  const parts=geometries=>new Set(geometries.flatMap(g=>g.userData.parts.map(p=>p.id)));
  assert.deepEqual(parts(before),new Set(['previous']));
  assert.deepEqual(parts(after),new Set(['one.path','one.garden']));
  for(const [i,g] of after.entries()){
    assert.deepEqual(g.index.array,before[i].index.array);
    for(const name of Object.keys(g.attributes))
      assert.deepEqual(g.attributes[name].array,before[i].attributes[name].array);
  }
});

test('the same street facing a house can be inferred or constrained to an actual gate',()=>{
  const free=network({});
  free.opening({id:'one'},door,false);
  free.assemble();
  assert.deepEqual(free.access[0].centre,[0,15]);
  assert(free.borders.length);
  const surface=[];
  const fixed=network({recordPaving(id,...quad){if(id==='one')surface.push(...quad)}});
  fixed.connectPlots([plot],new Map([['one',door]]));
  fixed.assemble();
  const [entry]=fixed.access;
  assert.deepEqual(entry.toe,[0,1]);
  assert.deepEqual(entry.line.at(-1),[0,10]);
  assert.equal(entry.w,plot.plan.roads[0].width);
  assert.equal(fixed.borders.length,plot.plan.spans.length+plot.planted.length);
  assert.equal(fixed.planted.length,0);
  assert(fixed.blocked([0,5],.01));
  assert(!fixed.blocked([0,11.65],.01));
  for(const [x,y,z] of plot.landing)
    assert(surface.some(([u,v,w])=>Math.hypot(u-x,v-y,w-z)<1e-6));
  const shaded=[];
  fixed.shadeGround((a,b)=>shaded.push([a,b]));
  assert.equal(shaded.length,fixed.borders.length+fixed.paths.length);
});

test('a side door detours around its own wall and stays inside the gate',()=>{
  const house={id:'one',at:[-2,0],width:4,depth:6,yaw:0};
  const f=network({lots:[house]});
  f.connectPlots([plot],new Map([['one',{...door,toe:[1,.09,0],out:[2,.09,0]}]]));
  f.assemble();
  const [e]=f.access;
  assert(e.line.length>2);
  assert(e.line[1][0]>e.toe[0]);
  assert.deepEqual(e.line.at(-1),e.gate.end);
  for(const path of f.paths){
    assert(path.b[1]<=e.gate.end[1]);
    assert(!f.local.get('one').edges.some(edge=>intersects(path,edge)));
  }
});

test('an unreachable gate never silently connects to the nearest other street',()=>{
  const barrier=segment([-40,6],[40,6],.1,'wall');
  for(const [entry,reason] of [[null,'missing-door'],[{...door,drive:true},'vehicle-only'],
      [{...door,point:[0,0,-30]},'too-far'],[{...door,toe:[0,0,11]},'short-setback'],[door,'obstructed']]){
    const f=network({walls:[barrier],roads:[segment([-12,3],[12,3],1,'closer')]});
    f.connectPlots([plot],new Map([['one',entry]]));
    f.assemble();
    assert.equal(f.access[0].reason,reason);
    assert.equal(f.paths.length,0);
  }
});

test('large-site lookups retain original survey order and include long segments only once',()=>{
  const spans=[lane,segment([-100,33],[90,6]),segment([9,20],[9,21]),segment([-22,-19],[-44,-17])];
  const query=segmentSearch(spans);
  for(const p of [[0,0],[-21,-20],[19,23],[120,30]])for(const r of [2,11,53])
    assert.deepEqual(query(p,r),nearby(p,spans,r));
});

test('the same skew kerb sets the verge and both crossing lengths, without moving the fence',()=>{
  const road=segment([-30,6],[30,8],2,'high-street');
  const make=streetEdge=>streetPlot(['one',-9,0,9,0,1,'steel','hedge',-3],(x,y,z)=>[x,y,z],()=>false,{streetEdge});
  const standard=make(),fitted=make(streetEdges([road]));
  assert.equal(fitted.edge.way,'high-street');
  assert.deepEqual(fitted.landing,standard.landing);
  assert.deepEqual(fitted.planted,standard.planted);
  const cover=settlementCover({height:()=>0,verges:[fitted.verge],beds:[[0,0]]});
  assert.equal(cover(0,1).cover,'verge');
  assert.ok(cover(0,-1).cover);
  for(const {path,width} of fitted.plan.roads){
    const [x,y,z]=path.at(-1);
    for(const q of [-1,0,.75*z]){
      const [u,,v]=fitted.point(x,0,q);
      assert.equal(cover(u,v).cover,undefined,'grass on a gate crossing');
    }
    for(const side of [-1,1]){
      const [u,,v]=fitted.point(x+side*width/2,y,z);
      assert(Math.abs(distance([u,v],road.a,road.b)-road.r)<1e-6);
    }
  }
  assert(!make(streetEdges([road],[segment([-20,3],[20,3],.85)])).edge);
  assert(!make(streetEdges([segment([-30,7],[2,7],2,'dead-end')])).edge);
});

test('inferred gate widths follow the actual garage and steps, even with the garage on the left',()=>{
  const opening=(x,drive)=>({point:[x,.15,-9],toe:[x,.1,-8],out:[x,.1,-7],drive,width:drive?2.7:1.02});
  const entrance={...opening(4,false),garage:opening(-3,true)};
  const make=walk=>streetPlot(['front',-9,0,9,0,1,'wire','loose',walk],
    (x,y,z)=>[x,y,z],()=>false,{entrance});
  const fit=make();
  assert.deepEqual(fit.plan.roads.map(r=>r.x),[4,-3]);
  const f=network({pavedHeight:()=>0});
  f.connectPlots([fit],new Map([['front',entrance]]));
  f.assemble();
  assert.deepEqual(f.access.map(e=>e.gate.centre),[[4,0],[-3,0]]);
  assert(f.access.every(e=>e.line.length===2));
  assert(!intersects(...f.paths));
  assert.equal(make(-4).plan.roads[0].x,-4);
  assert(!make(-4).driveLanding);
  entrance.garage=opening(3,true);
  assert(!make().driveLanding);
});

test('a shared L1 entrance reserves one slab, while fixed walks and garages take precedence',()=>{
  const row=['one',-8,11,8,11,1,'steel','hedge'];
  const proposal={drive:[[3,14],[3,3]],width:3.6,shared:true,tracks:false};
  const make=(data,entrance)=>streetPlot(data,(x,y,z)=>[x,y,z],()=>false,{entrance,proposal});
  const merged=make(row,door);
  assert.equal(merged.plan.shared,true);
  assert.equal(merged.plan.roads.length,1);
  assert.equal(merged.plan.roads[0].width,3.6);
  const f=network({});
  f.connectPlots([merged],new Map([['one',door]]));
  f.assemble();
  assert.deepEqual(f.access[0].line.at(-1),[3,6.4]);
  const fixed=make([...row,-3],door);
  assert.deepEqual(fixed.plan.roads.map(r=>r.x),[-3,3]);
  const garage={...door,toe:[-4,0,1],out:[-4,0,2],drive:true};
  const paired=make(row,{...door,garage});
  assert.equal(paired.plan.roads[1].x,-4);
  assert.equal(paired.plan.shared,false);
});

test('open parking is optional, checks the actual lane and never creates an extra door',()=>{
  const resolve=(x,options={})=>{
    const f=network({parking:{one:{drive:[[x,13],[x,5]],width:2.65}},...options});
    f.opening({id:'one'},door,false);
    f.assemble();
    assert.equal(f.access.length,1);
    assert.deepEqual(f.access[0].centre,[0,15]);
    return f.pads;
  };
  assert.equal(resolve(4).length,1);
  const half=segment([-30,15],[4,15],2,'a');
  assert.equal(resolve(4,{roads:[half,segment([4,15],[30,15],2,'b')]}).length,1);
  assert.equal(resolve(4,{roads:[half]}).length,0);
  assert.equal(resolve(0).length,0);
  assert.equal(resolve(4,{driveEnds:{one:[4,13]}}).length,0);
  assert.equal(resolve(4,{walls:[segment([2,7],[6,7],.1,'shed')]}).length,0);
  assert.equal(resolve(4,{obstructs:()=>true}).length,0);
});

test('the channel bed replaces the last strip of plot turf without widening the gate',()=>{
  for(const pattern of ['steel','wire']){
    const plot=streetPlot(['sample',-9,0,9,0,1,pattern,'hedge',-3],
      (x,y,z)=>[x,y,z],()=>false);
    const reaches={meadow:-Infinity,gravel:-Infinity};
    const batch=construction(),emit=batch.quad;
    batch.quad=(name,color,...args)=>{
      if(Object.hasOwn(reaches,name))
        reaches[name]=Math.max(reaches[name],...args.slice(0,4).map(p=>p[2]));
      emit(name,color,...args);
    };
    plot.build(batch);
    const withDrain=pattern==='steel';
    assert.equal(reaches.meadow,plot.plan.roadZ-(withDrain ? .39 : 0));
    if(withDrain)assert.equal(reaches.gravel,plot.plan.roadZ);
    for(const lane of plot.plan.roads)assert.equal(lane.path.at(-1)[2],plot.plan.roadZ);
  }
});

test('kerbs run down to the grate without narrowing single, paired or reversed openings',()=>{
  for(const [foot,car,shared] of [[-3,2,false],[3,-2,false],[1,1,true],[-1.8,1.1,false]]){
    const plan=accessPlan({width:14,gateZ:0,roadZ:3,start:[foot,0,-2],drive:[car,0,-4],shared});
    const rows=kerbRuns(plan);
    for(const [[a,h],[b,k]] of rows){
      assert(b>a&&b-a<=1&&h<=.03&&k<=.03);
      for(const {x,width} of plan.roads)assert(b<=x-width/2||a>=x+width/2);
    }
    for(const {x,width} of plan.roads)for(const sign of [-1,1]){
      const join=rows.flat().find(([u])=>Math.abs(u-(x+sign*width/2))<.01);
      assert(join&&Math.abs(join[1]-plan.grade(plan.roadZ)-.02)<1e-6);
    }
  }
});

test('a clear private drive can flare but the marker, clearances and path centre take priority',()=>{
  function resolve(options){
    const n=network({recordPaving(){},...options});
    n.opening({id:'one'},{...door,drive:true,width:2.8,steps:0},false);
    n.assemble();
    return n;
  }
  const free=resolve({});
  const [e]=free.access;
  const width=q=>Math.abs(q.apron[1][0]-q.apron[0][0]);
  assert(width(e)>e.w);
  for(const p of e.apron){
    assert(distance(p,lane.a,lane.b)<lane.r);
    assert(free.blocked(p,.05));
  }
  for(const opts of [{driveEnds:{one:[0,13]}},{obstructs:([x])=>x>1.6},
    {walls:[segment([1.86,12],[1.86,14],.04,'neighbor')]}]){
    const [fixed]=resolve(opts).access;
    assert.deepEqual(fixed.line,e.line);
    assert.equal(width(fixed),fixed.w);
  }
});

test('low planting fits only solid spans and retreats from a mapped pavement',()=>{
  const plot=walks=>streetPlot(['sample',-10,0,10,0,1,'iron','bank',-3],
    (x,y,z)=>[x,y,z],()=>false,{obstacles:[walks]});
  const open=plot([]);
  assert(open.low.length);
  assert.deepEqual(open.low,plot([]).low);
  for(const {p,width,run} of open.low){
    assert(open.plan.spans.some(([a,b])=>p-width/2>a&&p+width/2<b));
    assert.equal(open.verge.sample(run.x,run.z),'bed');
    assert.notEqual(open.verge.sample(run.x,-1),'bed');
  }
  assert.deepEqual(plot([segment([-12,.72],[12,.72],.57)]).low,[]);
});
