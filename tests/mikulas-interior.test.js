import assert from 'node:assert/strict';
import {test} from 'node:test';
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {buildStNicholasCoCathedral} from '../assets/architecture/po-mikulas.js';
import {stNicholasFrame} from '../assets/architecture/mikulas-frame.js';
import {levels} from '../assets/architecture/mikulas-tower.js';
import {wall} from '../assets/architecture/stonework.js';

const project=wall(0,-2.95,-.096);

test('the street, calibrated points and batched church export share one frame',()=>{
  const local=[[-20.66,46.24,0],[-5.27,0,17.63],[4.6,17.7,-14]];
  const site=local.map(p=>project(...p));
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(site.flat(),3));
  stNicholasFrame.toLocalGeometry(geometry);
  for(const [i,point] of local.entries()){
    assert.deepEqual(stNicholasFrame.toSite(...point),site[i]);
    const target=new Vector3(...point);
    assert.ok(new Vector3(...stNicholasFrame.toLocal(...site[i])).distanceTo(target)<1e-10);
    assert.ok(new Vector3().fromBufferAttribute(geometry.attributes.position,i).distanceTo(target)<1e-5);
  }
});

function study(southDoorOpen){
  const byPart=new Map();
  let current;
  buildStNicholasCoCathedral({
    part(id){
      current=id.replace('landmark.sk.presov.mikulas.','');
      if(!byPart.has(current))byPart.set(current,[]);
    },
    quad(m,color,a,b,c,d){
      byPart.get(current).push(...a,...b,...c,...a,...c,...d);
    }
  },{southDoorOpen});
  const mat=new MeshBasicMaterial({side:DoubleSide});
  const objects=Array.from(byPart,([name,data])=>{
    const geo=new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(data,3));
    geo.computeBoundingBox();
    const obj=new Mesh(geo,mat);
    obj.name=name;
    return obj;
  });
  return {objects,byPart};
}
const {objects,byPart}=study(false);
function first(start,finish,meshes=objects){
  const a=new Vector3(...project(...start)),b=new Vector3(...project(...finish));
  const ray=new Raycaster(a,b.sub(a).normalize(),.005,Math.hypot(...start.map((x,i)=>x-finish[i])));
  return ray.intersectObjects(meshes,false)[0]?.object.name;
}
test('St Nicholas has a continuous nave to the sanctuary and west passage',()=>{
  assert.equal(first([-12,1.74,0],[8,1.74,0]),undefined);
  assert.equal(first([-12,1.74,0],[-24.99,1.74,0]),undefined);
  assert.equal(first([1.3,1.7,0],[1.3,18,0]),'vault.3.1');
  assert.equal(first([0,1.7,0],[0,0,0]),'pavement');
  for(const side of ['north','south'])for(let i=1;i<=5;i++)assert.ok(byPart.get('pier.'+side+'.'+i).length);
});
test('The upper tower flights have treads, clear headroom and landings',()=>{
  for(let i=1;i<levels.length;i++){
    const n=[0,29,28,29,31,27][i],sign=i%2?-1:1;
    const x=-20.66-sign*2.62;
    for(let j=1;j<=n;j++){
      const y=levels[i-1]+j*(levels[i]-levels[i-1])/n,z=sign*5.12*((j-.5)/n-.5);
      assert.equal(first([x,y+.1,z],[x,y-.1,z]),'tower.level.'+(i+1));
      assert.equal(first([x,y+.01,z],[x,y+1.92,z]),undefined,'flight '+i+' step '+j);
    }
  }
});
test('Spiral treads have standing clearance',()=>{
  for(let i=1;i<=56;i++){
    const a=Math.PI/2+(i-.5)*Math.PI/8,x=-20.15+.74*Math.cos(a),z=5.11+.74*Math.sin(a);
    const y=.24+(levels[0]-.24)*i/56;
    assert.equal(first([x,y+.06,z],[x,y-.07,z]),'tower.spiral','tread '+i);
    assert.equal(first([x,y+.02,z],[x,y+1.89,z]),undefined,'spiral step '+i);
  }
});

test('The choir arch has thickness over the beam, seats on its piers and admits a visitor',()=>{
  assert.equal(first([4.4,12.1,.05],[4.4,16.1,.05]),'choir.arch');
  assert.equal(first([4.6,2.15,0],[4.6,10.21,0]),'calvary');
  for(const [side,z] of [['north',-4.3],['south',4.3]]){
    assert.equal(first([4.6,10.1,z],[4.6,9.73,z]),'pier.'+side+'.3');
    assert.equal(first([4.6,9.92,0],[4.6,9.92,z]),'choir.arch');
    assert.equal(first([4.6,9.53,0],[4.6,9.53,z]),'pier.'+side+'.3');
  }
});

test('The nave has two rows of seating framing a continuous aisle',()=>{
  for(const z of [-.59,0,.59])for(const y of [.38,1.04,2.06])
    assert.equal(first([-12,y,z],[5.25,y,z]),undefined);
  for(const z of [-1.44,1.44])for(const x of [-10.62,-6.7,-4.6,1.28])
    assert.equal(first([x,1.9,z],[x,.31,z]),'pews');
  assert.equal(first([-4.26,4.9,0],[-4.26,8,0]),'lamps');
});

test('A visitor sees the St Joseph roundel separately from the pulpit',()=>{
  for(const eye of [[-14.05,1.8,0],[-15.22,2.11,-.226],[-11.69,1.6,-1.065]]){
    for(const dz of [-.29,0,.29])
      assert.equal(first(eye,[3.7,4.96,-4.32+dz]),'joseph');
    assert.equal(first(eye,[3.59,2.56,-2.797]),'pulpit');
  }
  // Count both flanks of the sanctuary seating and check aisle clearance.
  for(const sign of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const x=2.37+.892*j,z=sign*(1.318+.54*i);
    assert.equal(first([x,1.65,z],[x,.496,z]),'chairs');
    assert.equal(first([x,.85,sign*.91],[x,.85,0]),undefined);
  }
});

test('The aisle inlays and cross band stay level with adjacent paving',()=>{
  for(const x of [-11.28,-11.02,-10.15,-8.59,3.891]){
    for(const z of [-.68,-.132,0,.132,.68]){
      assert.equal(first([x,.261,z],[x,.236,z]),'pavement',x+' / '+z);
      assert.equal(first([x,.268,z],[x,.241,z]),undefined);
    }
  }
});

test('The south entrance opens from the nave into the porch beneath a pierced oratory',()=>{
  const folded=study(true).objects;
  // Both openings share a screen. The near right leaf swings clear in H05.
  for(const x of [-6.45,-6.04,-5.63])for(const y of [.315,1.47,2.24]){
    const start=[x,y,11.37],finish=[x,y,16.45];
    assert.equal(first(start,finish),'south.threshold');
    assert.equal(first(start,finish,folded),undefined);
  }
  // The outer leaf now folds back into the porch near the west jamb.
  // The central part of the aisle clears both openings up to the street.
  for(const x of [-6.04,-5.74,-5.63])for(const y of [.41,1.47,2.24]){
    assert.equal(first([x,y,11.37],[x,y,18.27],folded),undefined);
    assert.equal(first([x,y,16.45],[x,y,18.27]),'porch.leaves');
  }
  assert.equal(first([-6.45,1.47,11.37],[-6.45,1.47,16.9],folded),'porch.leaves');
  for(const mesh of [objects,folded]){
    for(const x of [-5.27,-4.5])assert.equal(first([x,1.65,11.4],[x,1.65,16.9],mesh),'south.threshold');
    // The open volume above the oratory floor continues to the glass.
    for(const dx of [-1.276,-.638,0,.638,1.276]){
      const x=-5.27+dx;
      assert.equal(first([x,10,11.2],[x,10,17.27],mesh),undefined);
      assert.equal(first([x,10,11.2],[x,10,17.7],mesh),'porch');
    }
    for(const dx of [-1.6,-.8,0,.8,1.6]){
      const x=-5.27+dx;
      assert.equal(first([x,6.95,11.63],[x,6.95,16.6],mesh),undefined);
      assert.equal(first([x,7.21,11.63],[x,7.21,16.6],mesh),'south.oratory');
    }
    for(const z of [12.01,14.51,16.86])
      assert.equal(first([-5.27,4.94,z],[-5.27,7.02,z],mesh),'south.oratory');
  }
});

test('The south screen meets both outer jambs up to the oratory floor',()=>{
  for(const dx of [-1.5,1.5])for(const y of [4.21,5.19]){
    const x=-5.27+dx;
    assert.equal(first([x,y,13.25],[x,y,14.13]),'south.threshold');
  }
});

test('The gallery has three columns on each return with paving under every base',()=>{
  for(const side of [-1,1])for(const [x,v] of [[-11.91,4.02],[-13.13,5.60],[-13.22,7.30]]){
    const z=side*v;
    assert.equal(first([x+.67,1.8,z],[x-.67,1.8,z]),'gallery.west');
    assert.equal(first([x,.25,z],[x,.235,z]),'pavement');
  }
  // Check the gap behind the north return, before the face of the confessional.
  for(const z of [-5.60,-7.19]){
    assert.equal(first([-13.45,1.8,z],[-13.421,1.8,z]),undefined);
    assert.equal(first([-13.45,1.8,z],[-13.93,1.8,z]),'confessional');
  }
});

test('The outer leaves close the passage without a masonry wall between their faces',()=>{
  for(const dx of [-.88,-.2,.2,.88])for(const y of [.37,1.61,2.8]){
    const x=-5.27+dx;
    assert.equal(first([x,y,16.84],[x,y,17.89]),'porch.leaves');
    assert.equal(first([x,y,17.54],[x,y,17.2]),undefined);
    assert.equal(first([x,y,17.701],[x,y,17.832]),undefined);
  }
  // Inspect the floor through the open leaf so the ray misses the leaf bottom.
  const folded=study(true).objects;
  for(const [z,part] of [[13.39,'pavement'],[13.51,'porch'],[17.08,'porch']]){
    const ray=new Raycaster(new Vector3(...project(-6.11,.29,z)),new Vector3(0,-1,0),0,.06);
    assert.deepEqual(ray.intersectObjects(folded,false).map(hit=>hit.object.name),[part]);
  }
});

test('The north portico has four planted shafts, a clear cross passage and a closed grille',()=>{
  for(const x of [8.5-2.69,8.5-2.04,8.5+2.04,8.5+2.69]){
    assert.equal(first([x,1.4,-17],[x,1.4,-16]),'north.arcade');
    assert.equal(first([x,.245,-16.32],[x,.19,-16.32]),'north.landing');
  }
  for(const y of [.31,1.83,2.31]){
    assert.equal(first([5.5,y,-15.04],[11.56,y,-15.04]),undefined);
    assert.equal(first([8.5,y,-18],[8.5,y,-14.44]),undefined);
  }
  assert.equal(first([8.5,1.71,-14.12],[8.5,1.71,-12.51]),'north.gate');
  assert.equal(first([8.5,1.71,-15.1],[8.5,5.04,-15.1]),'north.arcade');
  assert.equal(first([8.5,.61,-13.78],[8.5,.35,-13.78]),'north.landing');
});

test('Both side doors reach the same north vestibule and its inside reveal is clear',()=>{
  for(const s of [-1,1]){
    assert.equal(first([-5.56,1.71,-14.67],[-5.56+1.37*s,1.71,-14.67]),undefined);
    assert.equal(first([-5.56,1.71,-14.67],[-5.56+1.79*s,1.71,-14.67]),'north.west.entry');
  }
  assert.equal(first([-5.56,1.78,-8.18],[-5.56,1.78,-14.73]),undefined);
  assert.equal(first([20.315,1.72,-11],[20.315,1.72,-9.66]),'north.east.entry');
});

test('The tribune screens the choir beneath open arches and the side organ',()=>{
  assert.equal(first([13.45,3,0],[13.45,3,-5]),'tribune');
  assert.equal(first([13.45,8,0],[13.45,8,-5]),undefined);
  assert.equal(first([7.54,6.27,0],[7.54,6.27,-4.51]),'side.organ');
  assert.equal(first([4.1,2.51,-8.94],[4.71,2.51,-8.94]),'panel.display');
});
