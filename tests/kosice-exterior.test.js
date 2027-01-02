import test from 'node:test';
import assert from 'node:assert/strict';
import {buildStElisabethCathedral,elisabeth} from '../assets/architecture/ke-elisabeth.js';
import {Group,Ray,Raycaster,Vector3} from 'three';
import {choirStairs} from '../assets/architecture/ke-elisabeth-stairs.js';
import {sacristy} from '../assets/architecture/ke-elisabeth-sacristy.js';
import {construction} from '../assets/architecture/batch.js';
import {southSteps,landingEdges} from '../assets/architecture/ke-elisabeth-steps.js';
import {elisabethRoof} from '../assets/materials/elisabeth-roof.js';

test('the east street meets the foot of the pierced rail above the lower court',()=>{
  const batch=construction(),group=new Group();
  southSteps(batch);
  landingEdges(batch);
  batch.finish(group);
  group.updateMatrixWorld();
  const x=75.19,z=.87,dx=2.43,dz=9.52,length=Math.hypot(dx,dz);
  const ray=(t,y,d,dir)=>new Raycaster(
    new Vector3(x+t*dx+d*dz/length,y,z+t*dz-d*dx/length),dir,0,2
  ).intersectObject(group);
  const down=new Vector3(0,-1,0),inward=new Vector3(-dz/length,0,dx/length);
  for(const i of [3,10,17]){
    const t=(i+.5)/21;
    assert(Math.abs(ray(t,1,.46,down)[0].point.y)<.001);
    assert(Math.abs(ray(t,1,-.46,down)[0].point.y+.9)<.001);
    assert(ray(t,.84,.46,inward).length);
    assert.equal(ray(t,.38,.46,inward).length,0);
    assert(ray(t,-.39,.46,inward).length);
  }
});

test('the cross and three-dot shield alternate on the same course',()=>{
  const n=512,field=()=>new Uint8ClampedArray(n*n*4);
  const {rgb}=elisabethRoof({n,rgb:field(),normal:field(),ormh:field()});
  const sample=(u,v)=>{
    const i=4*(Math.round(n*(v+.51)/60)*n+Math.round(n*(u+(v%2)*.5)/96));
    return rgb.slice(i,i+3);
  };
  for(const [u,v] of [[0,24],[0,31],[2,33],[3,29]])assert(Math.min(...sample(u,v))>140);
  const [r,,b]=sample(48,31);
  assert(b>r);
  const [gold,,blue]=sample(46,32);
  assert(gold>blue*2);
});

test('cathedral ashlar keeps the original tower lining independent',async()=>{
  const {civicLibrary}=await import('../assets/materials/civic.js');
  const {partAt}=await import('../assets/architecture/batch.js');
  const batch=construction({exteriorFinishes:name=>name==='dressedCourse'});
  const wall=(path,z)=>{
    batch.part('cathedral.'+path);
    batch.quad('dressedCourse',0xffffff,[0,0,z],[4.8,0,z],[4.8,4,z],[0,4,z]);
  };
  wall('exterior.apse',0);
  wall('interior.tower.sigismund',1);
  wall('exterior.west',2);
  const group=new Group(),library=civicLibrary();
  group.name='St Elisabeth';
  batch.finish(group);
  try{
    library.apply(group);
    const [outer,inner]=group.children;
    assert.equal(group.children.length,2);
    assert.equal(partAt({object:outer,faceIndex:2}),'cathedral.exterior.west');
    assert.equal(partAt({object:inner,faceIndex:0}),'cathedral.interior.tower.sigismund');
    assert.notEqual(outer.material.map,inner.material.map);
    assert.equal(inner.material.map.image.width,512);
    for(const [m,repeat] of [[outer,.25],[inner,1]]){
      assert.equal(m.geometry.attributes.uv.getX(1),repeat);
    }
  }finally{
    library.dispose();
  }
});

test('the wide west bay beside the south porch ends in an unpaired light',async()=>{
  const {southAisleBay}=await import('../assets/architecture/ke-elisabeth-bays.js');
  const {elevation,wall}=await import('../assets/architecture/stonework.js');
  const batch=construction(),group=new Group(),width=Math.hypot(5.62,.11);
  southAisleBay(elevation(batch),elevation(batch,wall(0,-1,Math.PI)),width,3);
  batch.finish(group);
  group.updateMatrixWorld();
  const probe=u=>new Raycaster(new Vector3(width*(u/5-.5),12.94,1),new Vector3(0,0,-1),0,1.2)
    .intersectObject(group);
  assert(probe(2).length&&probe(4).length);
  for(let j=0;j<5;j++)assert.equal(probe(j+.5).length,0);
});

test('the axial choir window carries fourteen panels and thirteen saddle bars on each light',async()=>{
  const {choirFacet}=await import('../assets/architecture/ke-elisabeth-choir.js');
  const {elevation}=await import('../assets/architecture/stonework.js');
  const batch=construction(),group=new Group();
  batch.part('cathedral.exterior.apse');
  choirFacet(batch,elevation(batch),4,3.54,73.4,-11.27);
  batch.finish(group);
  const probe=(x,y)=>new Raycaster(new Vector3(x,y,1),new Vector3(0,0,-1),0,2)
    .intersectObject(group)[0];
  const h=(19.948-2.375-5.02)/14;
  for(let j=0;j<14;j++){
    for(const k of [-1,0,1]){
      const x=.679*k;
      assert.match(probe(x,5.02+h*(j+.5)).object.name,/ · glass$/);
      if(j)assert.match(probe(x,5.02+h*j).object.name,/ · metal$/);
    }
  }
  assert.match(probe(0,4.76).object.name,/ · bandStone$/);
});

test('choir stair faces follow the mapped plans and carry open lanterns under solid caps',()=>{
  const batch=construction(),group=new Group();
  choirStairs(batch);
  batch.finish(group);
  group.updateMatrixWorld();
  for(const [x,z,X,Z] of [[62.71,-15.18,62.16,-14.29],[61.52,-4.19,62.41,-4.17],
    [62.44,-2.79,61.62,-2.38],[62.91,-3.58,62.44,-2.79]]){
    const inward=new Vector3(z-Z,0,X-x).normalize();
    const probe=y=>new Raycaster(new Vector3((x+X)/2,y,(z+Z)/2)
      .addScaledVector(inward,-.5),inward,0,.9).intersectObject(group);
    if(x===62.91)for(const height of [9.55,16.94,22.419]){
      const [hit]=probe(height+.057);
      assert.match(hit.object.name,/glass$/);
      assert(Math.abs(hit.distance-.642)<.001);
    }
    // The shaft retains the five millimetre bend under the wide lancet.
    const offset=x===62.44?.005*inward.z:0;
    assert(Math.abs(probe(14)[0].distance-.5+offset)<.001);
    assert.equal(probe(24).length,0);
    for(const sign of [-1,1]){
      const origin=new Vector3((x+X)/2,24,(z+Z)/2).addScaledVector(inward,.43);
      assert(new Raycaster(origin,new Vector3(0,sign,0),0,1.5).intersectObject(group).length);
    }
  }
});

test('the blocked sacristy bays have two vents below six open arches',()=>{
  const batch=construction(),group=new Group();
  sacristy(batch);
  batch.finish(group);
  group.updateMatrixWorld();
  const posts=[[68.54,-21.14],[64.55,-21.09],[60.055,-21.165]];
  for(let i=1;i<posts.length;i++){
    const [x,z]=posts[i-1],[X,Z]=posts[i],width=Math.hypot(X-x,Z-z);
    const ray=(u,y)=>new Raycaster(new Vector3((x+X)/2-u,y,-24),new Vector3(0,0,1),0,4)
      .intersectObject(group);
    assert.match(ray(0,8.22)[0].object.name,/metal$/);
    assert.match(ray(0,7.75)[0].object.name,/dressedCourse$/);
    const pitch=(width-.67)/3;
    for(const j of [-1,0,1])assert.equal(ray(j*pitch,12.45).length,0);
    for(const j of [-.5,.5])assert(ray(j*pitch,12.45).length);
  }
});

test('only exterior carvings receive the shared Hlavná limestone at its 1.2 metre repeat',async()=>{
  const {civicLibrary}=await import('../assets/materials/civic.js');
  const {carvedLimestone}=await import('../assets/materials/mineral-relief.js');
  const batch=construction({exteriorFinishes:key=>key==='carvedStone'});
  for(const [z,side] of ['exterior','interior'].entries()){
    batch.part('cathedral.'+side+'.portal');
    batch.quad('carvedStone',0xffffff,[0,0,z],[1.2,0,z],[1.2,1,z],[0,1,z]);
  }
  const group=new Group(),library=civicLibrary();
  group.name='St Elisabeth';
  batch.finish(group);
  try{
    library.apply(group);
    const [outside,inside]=group.children,tile=carvedLimestone();
    assert.equal(outside.geometry.attributes.uv.getX(1),1);
    assert.equal(outside.material.normalScale.x,1.06);
    assert.equal(inside.material.normalScale.x,.42);
    for(const [map,channel] of [['normalMap','normal'],['map','rgb'],['roughnessMap','ormh']]){
      assert.equal(inside.material[map].image.width,256);
      assert(Buffer.from(outside.material[map].image.data).equals(Buffer.from(tile[channel])));
    }
  }finally{library.dispose()}
});

test('the north leaves have mirrored strap hinges but only the left leaf has a wicket',async()=>{
  const {doorStraps}=await import('../assets/architecture/ke-elisabeth-jambs.js');
  const {elevation}=await import('../assets/architecture/stonework.js');
  const batch=construction(),group=new Group(),face=elevation(batch);
  for(const side of [-1,1])doorStraps(face,side);
  batch.finish(group);
  const probe=(x,y)=>new Raycaster(new Vector3(x,y,1),new Vector3(0,0,-1))
    .intersectObject(group);
  for(const side of [-1,1]){
    for(const y of [.787,2.179,3.521])assert.match(probe(side*1.26,y)[0].object.name,/metal$/);
    const seam=probe(side*.741,2.624);
    if(side<0)assert.match(seam[0].object.name,/joinery$/);
    else assert.equal(seam.length,0);
  }
});

test('the projecting northeast corner has two vents, a solid return and a recessed crypt grille',async()=>{
  const {northProjection}=await import('../assets/architecture/ke-elisabeth-sacristy.js');
  const group=new Group(),batch=construction();
  northProjection(batch);
  batch.finish(group);
  for(const [x,z,dx,dz,low,high] of [
    [54.9325,-23.2975,-3.055,1.835,'metal','glass'],
    [52.4525,-25.4575,-1.265,3.125,'metal','glass'],
    [49.77,-25.81,.56,2.24,'dressedCourse','dressedCourse'],
    [46.35,-25.45,.16,4.6,'metal','glass']
  ]){
    const d=new Vector3(dx,0,dz).normalize();
    for(const [y,key] of [[.784,low],[7.18,high]]){
      const origin=new Vector3(x+d.z*.154,y,z-d.x*.154).addScaledVector(d,-3);
      const hit=new Raycaster(origin,d,0,4).intersectObject(group)[0];
      assert.equal(hit.object.name.split(' · ').at(-1),key);
      if(key==='glass')assert(Math.abs(hit.distance-3.387)<.001);
      if(x===46.35&&key==='metal')assert(hit.distance>3.22&&hit.distance<3.27);
    }
  }
});

test('the cast Rákóczi portrait projects above the mapped plaque site',async()=>{
  const {northProjection}=await import('../assets/architecture/ke-elisabeth-sacristy.js');
  const {rakocziPlaque:[x,z]}=await import('../places/sk/localities/kosice/plan.js');
  const group=new Group(),batch=construction();
  northProjection(batch);
  batch.finish(group);
  const hit=new Raycaster(new Vector3(x,2.17,z-1),new Vector3(0,0,1),0,2).intersectObject(group)[0];
  assert.match(hit.object.name,/castBronze$/);
  assert(hit.distance<.72&&hit.distance>.67);
});

test('the north clerestory has a recessed ashlar face and a separate ring of cut stone',async()=>{
  const {blindClerestory}=await import('../assets/architecture/ke-elisabeth-choir.js');
  const {elevation}=await import('../assets/architecture/stonework.js');
  const batch=construction(),group=new Group();
  blindClerestory(batch,elevation(batch),17.2/3,true);
  batch.finish(group);
  const probe=(x,y)=>new Raycaster(new Vector3(x,y,1),new Vector3(0,0,-1),0,2)
    .intersectObject(group)[0];
  assert(Math.abs(probe(.21,16.82).point.z+.173)<.001);
  assert(Math.abs(probe(2.39,16.82).point.z)<.001);
  assert.match(probe(.253,21.447).object.name,/bandStone$/);
  assert(!group.children.some(o=>/skim|glass/.test(o.name)));
});

test('entrance chains stay on their mapped sides of the north doors',async()=>{
  const {churchChains}=await import('../places/sk/localities/kosice/plan.js');
  const {chainFence}=await import('../assets/architecture/chain-fence.js');
  const batch=construction(),group=new Group();
  for(const run of churchChains)chainFence(batch,run);
  batch.finish(group);
  const probe=(x,z)=>new Raycaster(new Vector3(x,2,z),new Vector3(0,-1,0),0,2)
    .intersectObject(group);
  for(const [x,z] of churchChains.flat())assert(probe(x+.026,z)[0].point.y>1);
  for(let x=35;x<44;x+=.25)assert.equal(probe(x,-27.9).length,0);
  const [mesh]=group.children;
  mesh.geometry.computeBoundingBox();
  assert.equal(mesh.geometry.boundingBox.min.y,0);
});

test('the tiled mosaic uses its own roughness without changing shared glazed tiles',async()=>{
  const {civicLibrary}=await import('../assets/materials/civic.js');
  const library=civicLibrary();
  try{
    for(const [name,expected] of [['St Elisabeth',1],['Other roof',.59]]){
      const batch=construction(),group=new Group();
      group.name=name;
      batch.quad('glazedScale',0xffffff,[0,0,0],[1,0,0],[1,1,0],[0,1,0]);
      batch.finish(group);
      library.apply(group);
      const m=group.children[0].material;
      assert.equal(m.roughness,expected);
      if(name==='St Elisabeth'){
        const data=m.roughnessMap.image.data;
        let min=255,max=0;
        for(let i=1;i<data.length;i+=4){
          min=Math.min(min,data[i]);
          max=Math.max(max,data[i]);
        }
        assert(min>=199&&max<=237&&max-min>32);
      }
    }
  }finally{library.dispose()}
});

test('six even rises connect both halves of the east flight to the court',()=>{
  const group=new Group(),batch=construction();
  southSteps(batch);
  landingEdges(batch);
  batch.finish(group);
  const high=[[77.62,10.39],[78.35,13.9],[79.01,17.34]];
  const low=[[75.75,10.91],[76.73,14.35],[77.65,17.74]];
  const down=new Vector3(0,-1,0);
  for(const j of [0,1])for(const t of [.15,.5,.85]){
    for(let i=0;i<=5;i++){
      const pt=k=>high[k].map((v,a)=>v+(i+.5)*(low[k][a]-v)/5);
      const [x,z]=pt(j).map((v,a)=>v*(1-t)+pt(j+1)[a]*t);
      const hits=new Raycaster(new Vector3(x,1,z),down,0,2).intersectObject(group);
      assert(hits.length&&hits.every(h=>Math.abs(h.point.y+.15*(i+1))<.001),[x,z]);
    }
  }
});

test('embedded rails maintain gauge at bends with inward flangeways',async()=>{
  const {tramTrack}=await import('../assets/architecture/tram-track.js');
  const {tramLine}=await import('../places/sk/localities/kosice/plan.js');
  const batch=construction(),group=new Group();
  tramTrack(batch,tramLine,1.435);
  batch.finish(group);
  for(let j=1;j<tramLine.length;j++){
    const [a,b]=tramLine[j-1],[x,z]=tramLine[j],len=Math.hypot(x-a,z-b);
    for(const sign of [-1,1]){
      const probe=d=>{
        const r=sign*(.7175+d)/len;
        const eye=new Vector3((x+a)/2+r*(z-b),1,(z+b)/2-r*(x-a));
        return new Raycaster(eye,new Vector3(0,-1,0),0,2).intersectObject(group)[0];
      };
      const head=probe(.031);
      assert(head.face.normal.y>.99);
      assert(Math.abs(head.point.y-.016)<.0001);
      assert(Math.abs(probe(-.017).point.y-.002)<.0001);
    }
  }
});

test('the western entry has recessed doors, a projecting relief and three lights',async()=>{
  const {westernEntry}=await import('../assets/architecture/ke-elisabeth-west-entry.js');
  const {elevation}=await import('../assets/architecture/stonework.js');
  const batch=construction(),group=new Group();
  westernEntry(batch,elevation(batch));
  batch.finish(group);
  const probe=(u,y)=>new Raycaster(new Vector3(u,y,2),new Vector3(0,0,-1),0,3)
    .intersectObject(group)[0];
  for(const side of [-1,1]){
    const door=probe(side*.52,2.32);
    assert.match(door.object.name,/joinery$/);
    assert(door.point.z<-.2);
    assert(probe(side*1.823,3.62).point.z>.75);
    assert.match(probe(side*.315,10.77).object.name,/carvedStone$/);
  }
  for(const u of [-.62,0,.62])assert.match(probe(u,10.77).object.name,/glass$/);
  assert(probe(.311,7.03).point.z>.7);
});

test('the north portal has a stone pier and two closed doors with no masonry behind them',()=>{
  const rays=[-1.03,0,1.03].map(x=>new Ray(new Vector3(38.7+x,1.61,-26.7),new Vector3(0,0,1)));
  const hits=rays.map(()=>new Set()),point=new Vector3();
  const samples=[];
  const below=(x,z,height,kind)=>samples.push({
    ray:new Ray(new Vector3(x,-.16,z),new Vector3(0,1,0)),height,kind,actual:Infinity
  });
  for(const side of [-1,1]){
    below(38.7+side*4.01,-27.58,0,'buttresses');
    below(38.7+side*4.29,-27.003,0,'buttresses');
    below(38.7+side*4.85,-27.11,0,'buttresses');
    for(const z of [-25.53,-25.22,-24.81])below(38.7+side*1.11,z,0,'portal.surround');
    below(38.7+1.971+side*.565,-24,.049,'portal.vestibule');
  }
  let part;
  // Intersect both sides of the raw triangles. A nearest-hit check would
  // miss plaster or stone hidden between the two visible door faces.
  buildStElisabethCathedral({
    part(id){part=id},
    quad(material,colour,a,b,c,d){
      if(part?.includes('.transept.north.')&&Math.min(a[1],b[1],c[1],d[1])<.21){
        const [A,B,C,D]=[a,b,c,d].map(v=>new Vector3(...v));
        for(const p of samples)if(part.endsWith(p.kind)){
          if(p.ray.intersectTriangle(A,B,C,false,point)||p.ray.intersectTriangle(A,C,D,false,point))
            p.actual=Math.min(p.actual,point.y);
        }
      }
      if(Math.min(a[2],b[2],c[2],d[2])>-24.45||Math.max(a[2],b[2],c[2],d[2])<-26.7||
         Math.min(a[1],b[1],c[1],d[1])>1.61||Math.max(a[1],b[1],c[1],d[1])<1.61)return;
      const [A,B,C,D]=[a,b,c,d].map(v=>new Vector3(...v));
      rays.forEach((ray,i)=>{
        if((ray.intersectTriangle(A,B,C,false,point)||ray.intersectTriangle(A,C,D,false,point))&&point.z<=-24.45)
          hits[i].add(part+' '+material);
      });
    }
  });
  const north=side=>elisabeth.assetId+'.'+side+'.transept.north.portal';
  const doors=new Set([north('interior')+'.doors joinery',north('exterior')+'.doors varnishedWood']);
  for(const i of [0,2])assert.deepEqual(hits[i],doors);
  assert(hits[1].has(north('exterior')+' dressedCourse'));
  for(const {actual,height,kind,ray} of samples)
    assert(Math.abs(actual-height)<.001,kind+' at '+ray.origin.toArray()+' begins at '+actual);
});
