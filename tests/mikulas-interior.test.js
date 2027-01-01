import assert from 'node:assert/strict';
import {test} from 'node:test';
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {buildMikulasStudy} from '../assets/architecture/mikulas-study.js';
import {levels} from '../assets/architecture/mikulas-tower.js';
import {wall} from '../assets/architecture/stonework.js';

const project=wall(0,-2.95,-.096),byPart=new Map();
let current;
buildMikulasStudy({
  part(id){
    current=id.replace('landmark.sk.presov.mikulas.','');
    if(!byPart.has(current))byPart.set(current,[]);
  },
  quad(m,color,a,b,c,d){
    byPart.get(current).push(...a,...b,...c,...a,...c,...d);
  }
});
const mat=new MeshBasicMaterial({side:DoubleSide});
const objects=Array.from(byPart,([name,data])=>{
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(data,3));
  geo.computeBoundingBox();
  const obj=new Mesh(geo,mat);
  obj.name=name;
  return obj;
});
function first(start,finish){
  const a=new Vector3(...project(...start)),b=new Vector3(...project(...finish));
  const ray=new Raycaster(a,b.sub(a).normalize(),.005,Math.hypot(...start.map((x,i)=>x-finish[i])));
  return ray.intersectObjects(objects,false)[0]?.object.name;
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
