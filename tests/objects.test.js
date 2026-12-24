import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAsset, defaults, study} from '../assets/household/catalog.js';

const make=(id,v,patch={})=>createAsset(id,{...defaults(id,v),...patch});
const limit=(id,high)=>Object.fromEntries(Object.entries(study(id).params).map(([k,d])=>[k,d[high?4:3]]));
const get=(root,key,i=0)=>root.getObjectByName(i?key+'_'+i:key);
const pos=(root,key,i=0)=>get(root,key,i).getWorldPosition(new T.Vector3());
const box=obj=>new T.Box3().setFromObject(obj,true);
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
const ends=m=>[-1,1].map(d=>m.localToWorld(new T.Vector3(0,d*m.geometry.parameters.height/2,0)));
function vertices(obj){
  const p=obj.geometry.attributes.position;
  return Array.from({length:p.count},(_,i)=>obj.localToWorld(new T.Vector3().fromBufferAttribute(p,i)));
}

function touches(obj,point,radius){
  const verts=vertices(obj), indices=obj.geometry.index.array;
  const tri=new T.Triangle(), q=new T.Vector3();
  for(let j=0;j<indices.length;j+=3){
    tri.set(verts[indices[j]],verts[indices[j+1]],verts[indices[j+2]]);
    if(tri.closestPointToPoint(point,q).distanceTo(point)<radius)return true;
  }
  return false;
}

test('09/10 • sleeve meets its plane and the cast door turns about both fixed pins',()=>{
  for(const id of ['09','10'])for(const high of [false,true]){
    const shut=make(id,2,{...limit(id,high),door:0});
    const open=make(id,2,{...limit(id,high),door:study(id).params.door[4]});
    const {position:[x,y,z],diameter}=open.userData.port, sleeve=get(open,'wall sleeve');
    near(pos(open,'wall sleeve').x,x);
    near(pos(open,'wall sleeve').y,y);
    near(box(sleeve).min.z,z);
    near(sleeve.geometry.parameters.radiusTop*2,diameter);
    for(const i of [0,1])near(pos(open,'hinge',i).distanceTo(pos(shut,'hinge pin',i)),0);
    const axis=pos(shut,'hinged cast door');
    near(axis.distanceTo(pos(shut,'handle')),axis.distanceTo(pos(open,'handle')));
    assert.ok(pos(open,'handle').z>pos(shut,'handle').z);
    assert.ok(box(open).max.z<(id==='09'?.63:.9));
  }
});

test('10/11 • every burner ring is flush with the cap, supporting the pot foot',()=>{
  for(let v=0;v<3;v++){
    const range=make('10',v,{rings:6,width:84,depth:49});
    const y=box(get(range,'removable plate')).max.y;
    for(let i=0;i<12;i++)near(box(get(range,'ring',i)).max.y,y);
    const pot=make('11',v,{diameter:32});
    const foot=vertices(get(pot,'hollow body')).filter(q=>Math.abs(q.y)<1e-7);
    const r=get(range,'burner seat').geometry.parameters.radiusTop;
    assert.ok(foot.length && foot.every(q=>Math.hypot(q.x,q.z)<r));
    pot.position.copy(pos(range,'removable plate'));pot.position.y=y;
    near(box(pot).min.y,y);
  }
});

test('11/16 • hollow mouths, fitted lid travel and grip joints at size limits',()=>{
  for(const high of [false,true]){
    const config=limit('11',high), seat=make('11',2,{...config,lid:0}), lift=make('11',2,{...config,lid:16});
    near(pos(lift,'lid knob').y-pos(seat,'lid knob').y,.16);
    near(pos(seat,'fitted lid').y,box(get(seat,'hollow body')).max.y);
    assert.equal(get(seat,'lid assembly').userData.detached,false);
    assert.equal(get(lift,'lid assembly').userData.detached,true);
    for(const id of ['11','16'])for(let v=0;v<3;v++){
      const obj=make(id,v,limit(id,high)), body=get(obj,'hollow body'), h=box(body).max.y;
      const rim=vertices(body).filter(q=>Math.abs(q.y-h)<1e-6).map(q=>Math.hypot(q.x,q.z));
      assert.ok(Math.min(...rim)>.012 && Math.max(...rim)-Math.min(...rim)>.002);
      if(id==='16'){
        const {path,radius}=get(obj,'loop grip').geometry.parameters;
        for(const t of [0,1])assert.ok(touches(body,path.getPoint(t),radius));
        assert.ok(box(get(obj,'loop grip')).max.x-box(body).max.x>.045);
      }
    }
  }
});

test('12 • the bail stays outside the rim throughout its swing, with a peg under the grip',()=>{
  for(let v=0;v<3;v++)for(const swing of [0,45,90]){
    const obj=make('12',v,{swing,diameter:24,height:18});
    const pivot=pos(obj,'bail hinge');
    const rim=Math.hypot(.12+.004,.18-pivot.y);
    for(const name of ['iron bail','grip'])for(const q of vertices(get(obj,name))){
      assert.ok(q.distanceTo(pivot)>rim);
    }
    for(let i=0;i<2;i++){
      const c=pos(obj,'eye',i);
      near(c.y,pivot.y);
      near(c.z,pivot.z);
      for(const q of vertices(get(obj,'eye',i)))assert.ok(Math.abs(q.x-c.x)<.00401);
    }
    if(!swing){
      const pegTop=box(get(obj,'grip')).min.y;
      assert.ok(pegTop-.02>.18);
      near(pos(obj,'grip').z,0);
    }
  }
});

test('15 • three plates rest on the wells below, hanging plate has rear wires',()=>{
  for(const diameter of [17,32])for(const v of [0,2]){
    const obj=make('15',v,{diameter,count:3});
    for(let j=1;j<3;j++){
      const dish=get(obj,'dish',j-1), floor=box(get(obj,'dish',j)).min.y;
      const center=vertices(dish).filter(p=>Math.hypot(p.x,p.z)<.001);
      near(floor,Math.max(...center.map(p=>p.y)));
    }
    const hung=make('15',1,{diameter});
    for(let j=0;j<2;j++)assert.ok(box(get(hung,'wire mount',j)).min.z<box(get(hung,'dish')).min.z);
  }
});

test('17/18 • chimney thickness, wick, socket joints and unchanged pendant geometry when switched',()=>{
  for(let v=0;v<3;v++){
    const oil=make('17',v,{flame:8,lit:1,chimney:18}), glass=get(oil,'chimney');
    const section=glass.geometry.parameters.points;
    for(let i=0;i<section.length/2;i++){
      near(section[i].x-section.at(-1-i).x,.0018);
      near(section[i].y,section.at(-1-i).y);
    }
    near(pos(oil,'wick').x,pos(oil,'burner').x);
    assert.ok(box(get(oil,'flame')).max.y<box(glass).max.y);
    assert.ok(!get(make('17',v,{lit:0}),'flame'));
    const on=make('18',v,{lit:1}), off=make('18',v,{lit:0});
    on.traverse(m=>{
      if(m.geometry)assert.deepEqual(m.geometry.attributes.position.array,get(off,m.name).geometry.attributes.position.array);
    });
    assert.notEqual(get(on,'filament').material,get(off,'filament').material);
    const start=box(get(on,'socket')).max.y,end=box(get(on,'ceiling rose')).min.y;
    if(v===1){
      const path=get(on,'braided cord').geometry.parameters.path;
      near(path.getPoint(0).y,start);near(path.getPoint(1).y,end);
    }else{
      near(box(get(on,'cord')).min.y,start);near(box(get(on,'cord')).max.y,end);
    }
  }
});

test('19 • full wheel revolution retains belt tangency, crank linkage and pedal clearance',()=>{
  for(let v=0;v<3;v++){
    let length;
    for(let turn=0;turn<=360;turn+=30){
      const obj=make('19',v,{turn}), p=obj.userData.config;
      const wheel=get(obj,'wheel'), flyer=get(obj,'flyer');
      near(wheel.rotation.z*p.diameter,flyer.rotation.z*p.drive);
      assert.equal(wheel.children.filter(c=>/^spoke(_\d+)?$/.test(c.name)).length,p.spokes);
      for(let i=0;i<2;i++){
        const band=get(obj,'drive band',i), [a,b]=ends(band);
        const line=b.clone().sub(a).normalize();
        for(const [q,pulley,d] of [[a,wheel,p.diameter],[b,flyer,p.drive]]){
          const arm=q.clone().sub(pulley.position);arm.z=0;
          near(arm.length(),d/200+band.geometry.parameters.radiusTop);
          near(arm.dot(line),0);
        }
      }
      const rod=get(obj,'pitman'), [top,bottom]=ends(rod);
      length??=rod.geometry.parameters.height;
      near(top.distanceTo(bottom),length);
      near(top.distanceTo(pos(obj,'pitman eye')),0);
      near(bottom.distanceTo(pos(obj,'pitman eye',1)),0);
      near(get(obj,'treadle').worldToLocal(bottom).y,0);
      assert.ok(box(get(obj,'pedal')).min.y>.01);
      // Clearance gauge above the pedal, not an anthropometric measurement.
      const knee=new T.Box3().setFromCenterAndSize(
        new T.Vector3(pos(obj,'pedal').x,.46,.33),new T.Vector3(.18,.28,.18));
      obj.traverse(m=>{if(m.isMesh)assert.ok(!box(m).intersectsBox(knee));});
      const whorl=get(obj,'whorl');
      near(whorl.geometry.parameters.radiusTop,p.drive/200);
      assert.ok(get(obj,'rim').geometry.parameters.points.some(q=>
        Math.abs(q.x-p.diameter/200)<1e-7 && Math.abs(q.y-whorl.position.z)<1e-7));
    }
  }
});

test('20 • extreme aspect ratios preserve mitres and leave space for art, glass and wire',()=>{
  for(let v=0;v<3;v++)for(const [width,height] of [[23,71],[68,24]]){
    const obj=make('20',v,{width,height,rail:6,depth:3});
    for(let i=0;i<4;i++){
      const a=vertices(get(obj,'mitred moulding',i)), b=vertices(get(obj,'mitred moulding',(i+1)%4));
      for(let j=0;j<a.length;j+=2)near(a[j+1].distanceTo(b[j]),0);
    }
    const art=box(get(obj,'original artwork')), glass=box(get(obj,'picture glass'));
    assert.ok(art.max.z<glass.min.z);
    assert.ok(art.min.x>=glass.min.x-1e-6 && art.max.x<=glass.max.x+1e-6);
    assert.ok(art.min.y>=glass.min.y-1e-6 && art.max.y<=glass.max.y+1e-6);
    assert.ok(box(get(obj,'picture wire')).min.z>box(get(obj,'wall pad')).min.z);
  }
});

test('13/15 • decorated plates in two sizes fit the rack groove, retaining rail and dividers',()=>{
  for(const diameter of [18,29]){
    const rack=make('13',1,{samples:0,diameter,depth:20});
    const plate=make('15',1,{diameter,height:4});
    const [x,y]=rack.userData.plateSlots[1];
    plate.position.set(x,y-diameter/200,-.036);
    plate.updateMatrixWorld(true);
    const body=box(plate), shelf=box(get(rack,'shelf'));
    near(body.min.y,shelf.max.y);
    assert.ok(body.max.y<box(get(rack,'shelf',1)).min.y);
    assert.ok(body.max.z<box(get(rack,'retaining rail')).min.z);
    assert.ok(body.min.z>box(get(rack,'back rail')).max.z);
    rack.children.filter(m=>m.name.startsWith('divider peg')).forEach(m=>assert.ok(!body.intersectsBox(box(m))));
    const lips=[0,1].map(i=>box(get(rack,'plate groove',i))).sort((a,b)=>a.min.z-b.min.z);
    for(const mesh of ['dish','rim']){
      const verts=vertices(get(plate,mesh));
      const idx=get(plate,mesh).geometry.index.array;
      for(let j=0;j<idx.length;j+=3){
        const triangle=new T.Triangle(verts[idx[j]],verts[idx[j+1]],verts[idx[j+2]]);
        for(const lip of lips)assert.ok(!lip.intersectsTriangle(triangle));
      }
    }
  }
});
