import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3,Ray,DoubleSide} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import cameras from '../places/sk/localities/bardejov/worlds/2026/cameras.json' with {type:'json'};
import {resolveWorld} from '../tools/reconstruction.mjs';
import {visitorPlan} from '../tools/visitor-plan.mjs';
import {partAt} from '../assets/architecture/batch.js';
import {distance,add,perp,unit,sub,mix} from '../assets/architecture/site-plan.js';
import {compose} from '../assets/scenes/bardejov.js';
import {route,streetGround,grade,level} from '../packages/world/bardejov.js';
import {pedestrian} from '../packages/renderer/street-ground.js';
import vergeTrees from '../places/sk/localities/bardejov/avenue.json' with {type:'json'};
import survey from '../places/sk/localities/bardejov/survey.json' with {type:'json'};
import {houses} from '../places/sk/localities/bardejov/houses.js';

test('Bardejov survey assigns every footprint once and keeps both house runs',()=>{
  const rows=[...survey.fronts,...survey.lots];
  assert.equal(rows.length,250);
  assert.equal(new Set(rows.map(r=>r.id)).size,250);
  assert.equal(survey.context.length,7);
  assert.equal(new Set([...rows,...survey.context].map(r=>r.id)).size,257);
  assert.ok(survey.context.every(r=>r.level==='L1'));
  const custom=rows.filter(r=>r.level==='L2');
  assert.equal(custom.length,17);
  assert.deepEqual(custom.filter(r=>r.street==='Kpt. Nálepku').map(r=>r.no).sort(),Object.keys(houses).sort());
});

function surfaceSamples(){
  const measurements=readFileSync(new URL('../places/sk/localities/bardejov/surface.csv',import.meta.url),'utf8')
    .trim().split('\n').slice(1).map(line=>line.split(','));
  const samples=new Map(measurements.map(([id,...row])=>[id,row.map(Number)]));
  assert.equal(samples.size,measurements.length);
  return samples;
}

test('Bardejov surface survey covers every lot and agrees on both paving controls',()=>{
  const samples=surfaceSamples();
  for(const {id,level} of [...survey.fronts,...survey.lots,...survey.context]){
    assert.ok(samples.has(id),id);
    if(level!=='L2')continue;
    const [count,ground,top,p10,median,p95]=samples.get(id);
    assert.ok(count>50&&ground<top&&0<p10&&p10<=median&&median<=p95,id);
  }
  for(const {street,level,id,at} of survey.lots){
    if(street==='Kpt. Nálepku'&&level==='L2'){
      const [,terrain]=samples.get(id);
      assert.ok(Math.abs(grade(...at)+287.75-terrain)<.5,'lot datum '+id);
    }
  }
  for(const id of ['west','east']){
    const [count,,,,median]=samples.get(id);
    assert.ok(count>=150&&Math.abs(median)<.1,id);
  }
});

test('Bardejov follows the measured longitudinal and cross-street rises',()=>{
  const samples=readFileSync(new URL('../places/sk/localities/bardejov/ground.csv',import.meta.url),'utf8')
    .trim().split('\n').slice(1).filter(line=>line.startsWith('walk,'));
  assert.equal(samples.length,route.length);
  let total=0;
  for(const line of samples){
    const [,i,x,z,h]=line.split(',').map(Number);
    assert.deepEqual(route[i],[x,z]);
    // Compare the landing profile at the deck, not the ditch below.
    const y=i>=10&&i<=13?level(z):grade(x,z);
    const error=Math.abs(y+287.75-h);
    assert.ok(error<.9,'route station '+i);
    total+=error;
  }
  assert.ok(total/samples.length<.3);
  // The square looks across the low ground north of the basilica.
  // A synthetic ridge used to project above the nave.
  assert.equal(grade(0,-600)+287.75,269);
  assert.ok(grade(-600,-1000)>grade(0,-600)+40);
});

test('Bardejov connects both sides of the square, bridge and residential loop in both directions',()=>{
  const {routes,parts}=resolveWorld('sk.bardejov@2026');
  assert.equal(parts[0].id,routes[0].part);
  assert.equal(visitorPlan('sk.bardejov').start.place,'egidia');
  const model=compose({textured:false});
  try{
    const ground=streetGround(model);
    for(const {at,id} of routes[0].stops)assert.notEqual(ground(...at),null,id);
    assert.equal(ground(51,-26),null);
    assert.equal(ground(-100,0),null);
    assert.equal(ground(51.55,213.28),null);
    assert.ok(Math.abs(grade(46,224)+7.07)<.02);
    assert.ok(Math.abs(grade(40,216)+3.38)<.02);
    assert.ok(ground(-12,245.6)-grade(-12,245.6)>5);
    for(const [x,z] of route.slice(13,18)){
      assert.ok(Math.abs(ground(x,z)-grade(x,z))<.2,'unsupported western path '+[x,z]);
    }
    model.group.updateMatrixWorld();
    // Check identity independently of height. A 1 m peak cell can
    // include a chimney or a tree, and cannot set the roof by itself.
    const samples=surfaceSamples();
    for(const {id,street,level} of [...survey.fronts,...survey.lots]){
      if(level!=='L2'&&street!=='Puškinova'&&!['113553265','113552842','1234309544'].includes(id))continue;
      const [,,,,,,x,z]=samples.get(id);
      const hit=new Raycaster(new Vector3(x,100,z),new Vector3(0,-1,0)).intersectObject(model.group)[0];
      assert.ok(hit,id);
      assert.equal(partAt(hit),id,'surface peak over '+id);
    }
    // The basilica roof is continuous across the change of width.
    // Sample the measured cells on both sides and the two actual
    // cross tips separately. A raster maximum can miss the thin shaft.
    for(const key of ['nave-axis','choir-axis']){
      const [,,peak,,,,x,z]=samples.get(key);
      const hit=new Raycaster(new Vector3(x,80,z),new Vector3(0,-1,0)).intersectObject(model.group)[0];
      assert.equal(partAt(hit),'188074579');
      assert.ok(Math.abs(hit.point.y+287.75-peak)<1,key);
    }
    const square=cameras['Namestie-01'];
    for(const [x,y,z] of [square.points[7],square.checks[1]]){
      const hit=new Raycaster(new Vector3(x,80,z),new Vector3(0,-1,0)).intersectObject(model.group)[0];
      assert.equal(partAt(hit),'188074579');
      assert.ok(Math.abs(hit.point.y-y)<.01,'spire control');
    }
    // MP-183 cell centres in the two fitted rows. Sample both
    // sections of the return at 15 and the main span over its entry.
    for(const [no,x,z,bpv] of [
      ['15',-27.63,394.99,300.04],['15',-15.60,395.39,303.47],['15',-8.56,396.03,304.72],
      ['14',37.11,368.72,299.47],['14',31.12,369.02,296.07],
      ['17',-9.95,408.11,303.75],['19',-12.4,419.25,302.60]
    ]){
      const hit=new Raycaster(new Vector3(x,40,z),new Vector3(0,-1,0)).intersectObject(model.group)[0];
      assert.equal(partAt(hit),survey.lots.find(l=>l.street==='Kpt. Nálepku'&&l.no===no).id);
      const delta=hit.point.y+287.75-bpv;
      assert.ok(Math.abs(delta)<1,'Nálepku '+no+' at '+x+','+z+' residual '+delta);
    }
    // No. 27 narrows behind the square. Its return has a roof to the
    // west and leaves the eastern part of the courtyard open.
    const above=(x,z)=>new Raycaster(new Vector3(x,20,z),new Vector3(0,-1,0),0,14)
      .intersectObject(model.group)[0]?.point.y;
    assert.ok(above(46,123)-level(108)>7,'gap at the party wall between 26 and 27');
    assert.ok(above(37.5,133)-level(108)>10,'missing rear wing of No. 27');
    assert.equal(above(43,133),undefined,'filled courtyard of No. 27');
    // Check the visible surfaces as well as the pedestrian path. A
    // single sloping road quad once covered most of the west zebra.
    const surface=(x,z)=>new Raycaster(new Vector3(x,40,z),new Vector3(0,-1,0))
      .intersectObject(model.group)[0];
    for(const {id,line,rearLine,ring,no} of survey.context){
      const corners=no==='50'?[ring[2],ring[1],ring[18],ring[0]]:[...line,...rearLine];
      const [x,z]=[0,1].map(i=>corners.reduce((s,p)=>s+p[i]/4,0));
      const hit=surface(x,z);
      assert.equal(partAt(hit),id);
      const [,base,,,median,p95]=samples.get(id),height=hit.point.y+287.75-base;
      assert.ok(height>=median-1&&height<=p95+1.2,id+' ridge '+height);
    }
    assert.equal(partAt(surface(-25,-178)),'113552873');
    assert.equal(partAt(surface(46,-147)),'113552934');
    for(const [x,z,id,min,max] of [[7.18,186.2,'113553265',26,28],
      [30,205,'1234309544',3.6,3.9],[12,223,'113552842',7.5,9.5]]){
      const hit=surface(x,z);
      assert.equal(partAt(hit),id);
      assert.ok(hit.point.y>min&&hit.point.y<max,id);
    }
    // The two photographed posts belong beside the high path.
    // Keep the change of material separate from the walkable route.
    for(const [x,z] of [[31.78,190.27],[30.04,189.87]]){
      const hit=surface(x,z);
      assert.equal(partAt(hit),'1191363875/threshold');
      assert.ok(Math.abs(hit.point.y-level(z)-.664)<.01);
    }
    assert.match(surface(31,189).object.name,/flags$/);
    assert.match(surface(23,191).object.name,/graniteSetts$/);
    assert.notEqual(ground(23,191),null);
    assert.equal(partAt(surface(48,212)),'1191363872');
    assert.equal(partAt(surface(43.26,210.44)),'1271291052');
    const rimEye=new Vector3(...cameras['Barbakan-01'].pose.slice(0,3));
    assert.ok(Math.abs(rimEye.y-grade(rimEye.x,rimEye.z)-1.6)<.2);
    const fork=new Vector3(51.55,-6.65,213.28).sub(rimEye);
    const sightline=new Raycaster(rimEye,fork.clone().normalize(),0,fork.length()-1);
    assert.equal(sightline.intersectObject(model.group).length,0);
    const approach=new Vector3(51.55,-5.18,213.28);
    const direction=new Vector3(43.26,-5.2,210.44).sub(approach);
    const recess=new Raycaster(approach,direction.clone().normalize()).intersectObject(model.group)[0];
    assert.equal(partAt(recess),'1271291052');
    assert.ok(recess.distance>direction.length());
    // From the Jiráskova side an apron once painted over the bend.
    assert.match(surface(-135,360.9).object.name,/asphalt$/);
    for(const s of [-1,1])for(const d of [1.86,3.58,5.3]){
      const k=d*s/Math.hypot(8.09,11.68);
      const hit=surface(-9.485-8.09*k,300.63+11.68*k);
      assert.equal(partAt(hit),'1268140431');
      assert.match(hit.object.name,/stripe$/);
    }
    // Each split refuge leaves the full crossing open at pavement level.
    for(const id of ['1268140431','1271159557','1271159558']){
      const {points}=survey.ways.find(w=>w.id===id);
      const [x,z]=points[0],[u,v]=points.at(-1);
      for(const d of [-2.5,-1.45,0,1.45,2.5]){
        const k=d/Math.hypot(u-x,v-z);
        const a=(x+u)/2-(v-z)*k,b=(z+v)/2+(u-x)*k;
        const hit=surface(a,b),bed=Math.abs(d)>1.5;
        assert.equal(partAt(hit),id);
        assert.match(hit.object.name,bed?/verge$/:/paving$/);
        assert.ok(Math.abs(hit.point.y-grade(a,b)-(bed?.17:.12))<.02);
      }
    }
    // The two fans used to leave grass between the zebra and the houses.
    for(let i=19;i<23;i++){
      const a=route[i],b=route[i+1],side=perp(unit(sub(a,b)));
      for(const f of [.25,.5,.75]){
        const p=mix(a,b,f);
        assert.match(surface(...p).object.name,/paving$/);
        const kerb=surface(...add(p,side,.97));
        assert.equal(partAt(kerb),i<22?'387797069':'1271163190');
        assert.match(kerb.object.name,/bandStone$/);
        for(const d of [1.5,2,2.5,3])
          assert.match(surface(...add(p,side,d)).object.name,/asphalt$/);
      }
    }
    // The apron turns uphill between these two painted dashes.
    for(const [x,z] of [[.088,317.414],[1.049,318.693]])
      assert.match(surface(x,z).object.name,/stripe$/);
    // The former shortcut drew asphalt diagonally through the park.
    // Follow the three mapped zebras and the footway beneath the trees.
    for(const id of ['1268140438','1077217310','1268140444']){
      const {points}=survey.ways.find(w=>w.id===id);
      const [x,z]=points[0],[u,v]=points.at(-1);
      const k=1.7/Math.hypot(u-x,v-z);
      const hit=surface(x+k*(u-x),z+k*(v-z));
      assert.equal(partAt(hit),id);
      assert.match(hit.object.name,/stripe$/);
      for(const [a,b] of points){
        // The north kerb on Františkánov is tight against No. 5.
        const tolerance=id==='1268140444'&&b===105.75?.55:.02;
        assert.ok(route.some(([i,j])=>Math.hypot(i-a,j-b)<tolerance),id);
      }
    }
    assert.equal(partAt(surface(-149.84,144.87)),'387644614');
    assert.equal(ground(-165.21,187.32),null);
    // A passing deck test previously hid walls across two arch mouths.
    for(const [name,side] of [['Most-01',1],['Most-02',-1]]){
      const eye=new Vector3(...cameras[name].pose.slice(0,3));
      assert.ok((eye.z-245.585)*side>3.5&&eye.y-grade(eye.x,eye.z)>1,name);
      for(let i=-2;i<=2;i++){
        const offset=i*6.35;
        const mouth=new Vector3(-11.905+offset+side*.062,-2.2,245.585+side*2.925-offset*.02126);
        const ray=new Raycaster(eye,mouth.clone().sub(eye).normalize(),0,eye.distanceTo(mouth)+.2);
        assert.equal(ray.intersectObject(model.group).length,0,name+' blocked arch '+i);
      }
    }
    // At the hall the stair climbs from the south. The landing must
    // remain open beneath the glazed room when seen from the square.
    const hallBase=level(-26.5),angle=-Math.PI/2+.079;
    const local=(u,y,v)=>new Vector3(51.6+u*Math.cos(angle)+v*Math.sin(angle),
      hallBase+y,-26.5-u*Math.sin(angle)+v*Math.cos(angle));
    const testBay=(u,y)=>{
      const eye=local(u,y,-11),toward=local(u,y,-6.85).sub(eye).normalize();
      const hits=new Raycaster(eye,toward,0,3.72).intersectObject(model.group);
      assert.ok(hits.every(h=>partAt(h)==='42146740'));
      return hits.length;
    };
    assert.ok(testBay(2.2,2)>0,'missing plinth');
    assert.equal(testBay(2.2,4.28),0,'solid wall across the oriel landing');
    assert.ok(testBay(2.2,6.1)>0,'missing upper oriel');
    const tread=u=>new Raycaster(local(u,4,-7.87),new Vector3(0,-1,0),0,4)
      .intersectObject(model.group)[0]?.point.y-hallBase;
    assert.ok(tread(4.2)>tread(6.5)+1,'stair should climb north');
    // The lane is banked relative to the parked vehicles' local axes.
    // Check all twelve tyre heights and ray-check the strip under each car.
    // No turf seam across the parking apron, kerb in the opening
    // or utility pole in a bay. The adjoining pavement stays distinct.
    const nearGround=(x,z)=>new Raycaster(new Vector3(x,grade(x,z)+1,z),new Vector3(0,-1,0),0,1.1)
      .intersectObject(model.group)[0];
    for(const z of [434,437,439,441,444,447]){
      for(const x of [13,15,16,17.5]){
        const hit=nearGround(x,z);
        assert.equal(partAt(hit),'Nálepku parking',[x,z].join(','));
        assert.match(hit.object.name,/court$/);
      }
      const x=z<438?19.9+.17*(438-z):19.9-2.8*(z-438)/22;
      assert.equal(partAt(nearGround(x,z)),'Nálepku east pavement');
    }
    const parked=model.parts['Kpt. Nálepku · parking'].children;
    assert.deepEqual(parked.map(c=>c.userData.assetId),['object.vehicle.fabia','object.vehicle.t5']);
    const road=model.group.children.filter(m=>m.isMesh&&m.name.endsWith(' · asphalt'));
    const [corner]=model.parts['Puškinova · parking'].children;
    assert.equal(corner.userData.placement,'241746959/380.6');
    assert.equal(ground(corner.position.x,corner.position.z),null);
    for(const car of [...parked,corner]){
      const gaps=[Infinity,Infinity,Infinity,Infinity],tyres=[],p=new Vector3();
      for(const mesh of car.children.filter(m=>m.material.name==='tyres')){
        const vertices=mesh.geometry.attributes.position;
        for(let i=0;i<vertices.count;i++){
          p.fromBufferAttribute(vertices,i);
          const wheel=(p.x<0?2:0)+(p.z<0?1:0);
          p.applyMatrix4(mesh.matrixWorld);
          const gap=p.y-grade(p.x,p.z);
          if(gap<gaps[wheel]){gaps[wheel]=gap;tyres[wheel]=p.clone()}
        }
      }
      assert.equal(tyres.filter(Boolean).length,4);
      for(const {x,y,z} of [car.position,...tyres]){
        const lane=new Raycaster(new Vector3(x,y+.1,z),new Vector3(0,-1,0)).intersectObjects(road)[0];
        assert.ok(lane&&Math.abs(lane.point.y-y)<.002,car.userData.placement+' asphalt contact at '+[x,z]);
      }
    }
    const west=survey.ways.find(w=>w.id==='1271163190').points;
    // Reconcile the surveyed crowns with the final assembly. Clearance
    // filters previously removed four west-side placements silently.
    assert.equal(vergeTrees.length,18);
    const sites=new Set();
    for(const [x,z,h] of vergeTrees){
      const id='bj/'+x+'/'+z;
      assert.ok(!sites.has(id),id);
      sites.add(id);
      const match=model.trees.filter(t=>t.id===id);
      assert.equal(match.length,1,id);
      const [tree]=match;
      assert.deepEqual([tree.x,tree.z,tree.h,tree.kind],[x,z,h,'lime']);
      assert.equal(ground(x,z),null,'walkable trunk '+id);
      for(const {line} of model.access)for(let i=1;i<line.length;i++)
        assert.ok(distance([x,z],line[i-1],line[i])>.44,'trunk on entrance '+id);
    }
    // A path clearance filter once removed the entire western canopy.
    const verge=model.trees.filter(t=>t.z>365&&t.z<447&&t.x>-2&&t.x<24);
    assert.ok(verge.filter(t=>t.x<5).length>=2,'west trees');
    assert.ok(verge.filter(t=>t.x>14).length>=3,'east trees');
    const southernTrees=model.trees.filter(t=>t.z>449&&t.z<499&&t.x>3&&t.x<16);
    assert.equal(southernTrees.length,3,'duplicate crown candidates or missing verge trees');
    const east=[[26.6,315],[26.45,326],[25.9,344],[25.9,361],[26.2,383],[26.1,393],[21.6,428],
      [19.9,438],[17.1,460],[15.9,475],[13.5,492],[11.95,504]];
    // The deep wings at 9, 10 and 12 formerly fell back to doorless
    // blocks. Frontage orientation also matters for the short pair at 5/7.
    const junction=['3','4','5','6','7','8','9','10','11','12'];
    const row=['26','28','30','32','34','35','36','37','38','39'];
    for(const no of [...junction,...row]){
      const lot=survey.lots.find(l=>l.street==='Kpt. Nálepku'&&l.no===no);
      assert.equal(lot.level,'L1');
      const entries=model.access.filter(e=>e.id===lot.id);
      assert.equal(entries.length,1,no);
      const [{door,normal,line,reason,publicFront}]=entries;
      if(['5','7'].includes(no))assert.ok(publicFront,no+' fenced across forecourt');
      assert.ok(!reason,no+' '+reason);
      assert.ok(lot.ring.some((a,i,r)=>distance(door,a,r[(i+1)%r.length])<.01),no+' door off wall');
      const right=lot.at[0]>0,walk=right?east:west;
      assert.ok((right?-1:1)*normal[0]>.95,no+' faces the wrong way');
      assert.ok(walk.slice(1).some((b,i)=>distance(line.at(-1),walk[i],b)<=(right?.99:.91)),no+' misses walk');
      assert.ok(Math.abs(line.at(-1)[1]-door[1])<(no==='3'?5:1),no+' indirect path');
    }
    assert.equal(above(-20,335),undefined,'Nálepku 3 fills the yard');
    assert.ok(above(-11,335)>6,'Nálepku 3 missing street range');
    for(const [x,z] of [[32,348],[32,359]])assert.ok(above(x,z)-grade(x,z)>6,'lost upper storey at '+z);
    // Intersect the emitted paths and lawn independently. A smooth survey
    // sample missed the last exposed strip below Nos. 21 and 23.
    const turf=new MeshBVH(model.group.children[0].geometry,{indirect:true});
    const paths=model.group.children.filter(o=>o.geometry?.userData.parts?.some(p=>p.id.endsWith('.path')));
    for(const {id,ring,no,at} of survey.lots.filter(l=>l.street==='Kpt. Nálepku'&&l.level==='L2')){
      const openings=model.access.filter(e=>e.id===id);
      assert.equal(openings.length,1,no);
      const [{reason,door,normal,line}]=openings;
      const {edge}=houses[no];
      assert.ok(!reason,no+' '+reason);
      assert.ok(distance(door,ring[edge],ring[(edge+1)%ring.length])<.01,no);
      assert.ok(normal[0]*at[0]<0,no+' faces away from the street');
      assert.ok(line.length>=2&&line.flat().every(Number.isFinite),no);
      // A short apron may meet the higher public pavement before
      // its midpoint. The paving below must still identify this plot.
      const [x,z]=mix(line[0],line[1],.5);
      const hits=new Raycaster(new Vector3(x,grade(x,z)+.7,z),new Vector3(0,-1,0),0,1)
        .intersectObject(model.group);
      assert.ok(hits.some(hit=>partAt(hit)===id+'.path'),no+' lost path identity');
      if(['15','17','19','21','23'].includes(no)){
        const [a,b]=line,L=Math.hypot(...sub(a,b));
        const surface=d=>{
          const [x,z]=mix(a,b,d/L),p=new Vector3(x,grade(x,z)+1,z),down=new Vector3(0,-1,0);
          const ray=new Raycaster(p,down,0,2);
          const paving=ray.intersectObjects(paths).find(hit=>partAt(hit)===id+'.path');
          const lawn=turf.raycastFirst(new Ray(p,down),DoubleSide);
          assert.ok(paving?.point.y>lawn.point.y,no+' path buried at '+d);
          return paving.point.y;
        };
        const start=surface(.04);
        assert.ok(Math.abs(start-openings[0].ground)<.02,no+' landing');
        assert.ok(Math.abs(start-surface(1.04))<.22,no+' steep ramp below stairs');
        for(let d=L-.12;d>Math.max(0,L-2);d-=.16)surface(d);
      }
      const walk=at[0]>0?east:west;
      const radius=at[0]>0?.98:.9;
      assert.ok(walk.slice(1).some((b,i)=>distance(line.at(-1),walk[i],b)<=radius+.01),no+' misses pavement');
    }
    const walks=['1271163191','1271163192'].map(id=>survey.ways.find(w=>w.id===id).points);
    const plots=survey.lots.filter(l=>l.street==='Puškinova');
    assert.equal(plots.length,13);
    for(const {id,ring,no} of plots){
      const openings=model.access.filter(e=>e.id===id);
      assert.equal(openings.length,1,no);
      const [{door,normal,line,reason,privateYard,gate}]=openings;
      assert.ok(!reason,no+' '+reason);
      assert.ok(ring.some((a,i,r)=>distance(door,a,r[(i+1)%r.length])<.01),no+' door off wall');
      const westSide=Number(no)>=11&&Number(no)<=14;
      assert.ok((westSide?1:-1)*normal[0]>.95,no+' faces away from approach');
      const end=line.at(-1);
      if(no==='31'||no==='32'){
        assert.ok(privateYard&&!gate,no+' incorrectly assigned a street gate');
        assert.equal(ground(...end),null);
        assert.ok(distance(end,[-93,335],[-95.7,351.5])<1.33);
      }else if(westSide||no==='6A'||no==='6'){
        assert.ok(!gate&&distance(end,...walks[westSide?1:0])<.91,no+' misses pavement');
      }else{
        assert.ok(gate&&line.length===2,no+' blocked garden path');
      }
    }
    // The old return followed the carriageway while the stop pointed
    // downhill. Walk from the Sv. Jakuba corner along the east pavement.
    const stop=routes[0].stops.find(s=>s.id==='puskinova');
    assert.ok(distance(stop.at,...walks[0])<.02);
    for(let z=375;z<489;z+=2){
      const [[x0,z0],[x1,z1]]=walks[0],x=x0+(x1-x0)*(z-z0)/(z1-z0);
      assert.ok(Math.abs(ground(x,z)-grade(x,z))<.18,'pavement at '+z);
      assert.equal(ground(x-4,z),null,'carriageway at '+z);
    }
    assert.deepEqual(route[0],route.at(-1));
    const body=pedestrian(ground,route[0]);
    for(const [x,z] of [...route,...route.slice().reverse()]){
      const [a,,b]=body.eye;
      body.move(x-a,z-b);
      const [u,,v]=body.eye;
      assert.ok(Math.hypot(u-x,v-z)<.001,'Blocked from '+[a,b]+' to '+[x,z]+' at '+[u,v]);
    }
  }finally{model.dispose()}
});
