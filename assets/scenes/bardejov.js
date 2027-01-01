import {finishCarriageways} from '../ground/street-wear.js';
import {streetNetwork,streetStrip,surfaceBands,finishSidewalks,walkContact} from '../ground/streets.js';
import sidewalks from '../../places/sk/localities/bardejov/worlds/2026/sidewalks.json' with {type:'json'};
import {propertyGenerator} from '../architecture/property-generator.js';
import {completeYards} from './property-yards.js';
import sitePlans from '../../places/sk/localities/bardejov/worlds/2026/properties.json' with {type:'json'};
import accessPlans from '../../places/sk/localities/bardejov/worlds/2026/access.json' with {type:'json'};
import * as T from 'three';
import {townAssembly,residentialFronts} from './town.js';
import {seats,canopy} from '../architecture/cafe.js';
import {buildFront} from '../architecture/townhouse.js';
import {frontageRow,bed} from './urban.js';
import {vehicle} from '../vehicles/transport.js';
import {finishes} from '../vehicles/options.js';
import {utility} from './exterior.js';
import {streetPlot,utilityLine} from './neighbourhood.js';
import {construction} from '../architecture/batch.js';
import {streetLamp} from '../architecture/street-lamp.js';
import {frame} from '../architecture/components.js';
import {secondary} from '../architecture/secondary.js';
import {segment,streetEdges,unit,dot,perp,mix,add,sub,project,distance} from '../architecture/site-plan.js';
import {buildProperties} from '../architecture/property.js';
import {basilica,hall,arcade,bridge,exitRoof,powderTower,stairEnclosure,terraceHouse} from '../architecture/bardejov.js';
import {civicLibrary} from '../materials/civic.js';
import {treePlacement} from '../vegetation/tree-placement.js';
import {treeLayer} from '../vegetation/tree-layer.js';
import {settlementCover,terrainSampler} from '../ground/settlement.js';
import {settlementVisibility} from '../materials/ground-visibility.js';
import {architecturalDetail} from '../../packages/renderer/architectural-detail.js';
import {grade,level,lowerWalk,nearest,avenue,route} from '../../packages/world/bardejov.js';
import vergeTrees from '../../places/sk/localities/bardejov/avenue.json' with {type:'json'};
import park from '../../places/sk/localities/bardejov/park.json' with {type:'json'};
import survey from '../../places/sk/localities/bardejov/survey.json' with {type:'json'};
import {houses,junctionRow,puskinova} from '../../places/sk/localities/bardejov/houses.js';

const {min,max,abs,hypot,cos,sin,PI}=Math;
const ground=(x,y,z)=>[x,grade(x,z)+y,z];
const widths={primary:8,secondary:7,tertiary:7,residential:5.6,service:3.7,footway:1.8,pedestrian:6};
// The attached L1 continuation has party walls where a detached template
// would put its side entrance. Use the common fitted shell and the longest
// street-facing edge. Keep its dimensions independent of the L2 treatments.
const attached=l=>l.street==='Kpt. Nálepku'&&l.at[0]>0&&l.at[1]>425&&l.at[1]<505;
// Detached east plots have room for the shared gate and garden assembly.
// Keep the short west approaches and the split frontage on 6/6A separate.
const gated=l=>l.street==='Puškinova'&&['5','7','8','9','10'].includes(l.no);
const plots=survey.lots.filter(l=>l.street==='Puškinova'?puskinova[l.no]:
  l.street==='Kpt. Nálepku'&&(l.level==='L2'||junctionRow[l.no]||attached(l)));
const fits=Object.fromEntries(plots.map(l=>{
  if(l.street==='Puškinova'){
    const [edge,tone,ridge,rise,entry]=puskinova[l.no];
    const narrow=l.width<9;
    const surveyed={edge,tone,ridge,rise,entry,bays:narrow?2:l.no==='11'?4:3};
    return [l.id,{template:narrow?'loft':'triple',eave:l.no==='11'?4.25:3.64,surveyed}];
  }
  if(junctionRow[l.no]){
    const [edge,tone,ridge,rise]=junctionRow[l.no];
    const upper=l.levels===2,corner=l.no==='3';
    const surveyed={edge,tone,ridge,rise,bays:corner?7:upper?4:3,entry:upper||corner?'centre':Number(l.id)%2?'left':'right'};
    return [l.id,{template:upper?'ironwork':'triple',eave:upper?6.78:corner?4.1:3.72,surveyed}];
  }
  if(attached(l)){
    const lengths=l.ring.map((a,i)=>{
      const [dx,dz]=sub(l.ring[(i+1)%l.ring.length],a);
      return dz>abs(dx)?dz:0;
    });
    const edge=lengths.indexOf(max(...lengths));
    const narrow=lengths[edge]<7,seed=Number(l.id);
    const red=Number(l.no)>=35,flat=l.no==='30';
    const surveyed={edge,bays:narrow?2:3,entry:seed%2?'left':'right',
      ridge:['x',0,0,50],rise:flat?.35:red?2.7:1.74,
      tone:flat?0xbdbab0:red?0xb76244:seed%2?0x637580:0x808788};
    return [l.id,{template:narrow?'loft':'triple',eave:3.62+seed%4*.16,surveyed}];
  }
  const {template,eave,paint}=houses[l.no];
  return [l.id,{template,eave,paint,surveyed:houses[l.no],source:'Regional finish · MP-167 plan · MP-182 and MP-183 roof profile'}];
}));
const civic={'188074579':b=>basilica(b,level(-108)),'42146740':b=>hall(b,level(-26.5)),'113553360':b=>arcade(b,level(110)),
  '113552842':b=>terraceHouse(b,level(223)+.095),'113553265':b=>powderTower(b,level(186)+.095),'1234309544':b=>stairEnclosure(b,level(202)+.095,survey.lots.find(l=>l.id==='1234309544').ring)};

function terrain(town){
  const axis=(n,start)=>Array.from({length:n+1},(_,i)=>start+i*2+min(0,i-14)*68+max(0,i-n+14)*68);
  // Add vertices at the lower portal to keep the cut clear of the path.
  const refine=(values,lo,hi)=>values.flatMap(u=>u>=lo&&u<hi?[u,u+.5,u+1,u+1.5]:[u]);
  const xs=refine(axis(286,-280),40,54),zs=refine(refine(axis(414,-214),206,216),234,242);
  const mesh=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1).rotateX(-PI/2);
  const position=mesh.attributes.position,colors=[],c=new T.Color();
  for(let i=0;i<position.count;i++){
    const x=xs[i%xs.length],z=zs[Math.floor(i/xs.length)],h=grade(x,z);
    position.setXYZ(i,x,h,z);
    c.set(h>20?0x3e5749:0x869452).multiplyScalar(.9+.07*sin(.18*x+.03*z)+.043*cos(.093*z));
    colors.push(...c.toArray());
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.computeVertexNormals();
  const lawn=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true}));
  lawn.name='Bardejov · turf';lawn.receiveShadow=true;
  town.group.add(lawn);
  return {height:terrainSampler(xs,zs,position),lawn};
}

// Absolute ground and ridge (Bpv), relative eaves, estimated roof tone.
// MP-182/183 constrain the envelopes. Openings and finishes are L1.
const northProfiles={
  1:[272,9.8,284.2,0xb16753],2:[274.5,9.6,287.5,0xb56745],
  3:[277.4,10,294.8,0x9f5441],4:[278.2,9.3,293.5,0x795b51],
  5:[278.6,10.1,294.5,0xc47c56],6:[279,10.3,294.7,0x955942],
  49:[277.3,9.25,291,0xb05e35],50:[272.6,19,292,0x99988f]
};
function northSpec(row,paint){
  const {id,no,ring}=row,[ground,eave,crest,roof]=northProfiles[no];
  const block=no==='50',shop=no==='2';
  const [line,rearLine,depth]=block?[[ring[2],ring[1]],[ring[18],ring[0]],28]:
    no==='49'?[[[37.81,-139.42],[57.13,-141.65]],[[34.87,-149.54],[52.34,-155.04]],13.5]:
    [row.line,row.rearLine,row.depth];
  const pitch=Math.atan((crest-ground-eave)/Math.min(depth/2,7))*180/PI;
  return {...row,line,rearLine,depth,seed:Number(id),type:block?'plain':'merchant',
    base:ground-287.75,plinth:3,ground:eave/row.levels,storey:eave/row.levels-.62/(row.levels-1),
    paint,roof,pitch,bays:Math.round(hypot(...sub(...line))/3.3),shop,groundSashes:!shop,
    recessed:true,returnWall:no==='2'?1:no==='3'?-1:0};
}
function westWing(batch,front,spec,{ring}){
  buildFront(batch,{...spec,line:[ring[12],ring[3]],rearLine:[ring[13],ring[19]],
    depth:21,levels:4,bays:15,base:-15.5,ground:3.9,storey:3.3,pitch:2});
}

function rowSpec(row){
  const {line:[[x,z],[u,v]],no,street,id}=row,w=hypot(x-u,z-v),seed=Number(id);
  const square=street==='Radničné námestie',corner=id==='113553119';
  const palette=[0xe6ba7e,0xd6ccad,0xefddc7,0xe7ab8a,0xf0d295,0xc2d2c3,0xf2deba,0xd9a58d];
  if(row.rearLine||id==='113552934')return northSpec(row,palette[seed%8]);
  // The return lies below the square. Anchor each threshold to the
  // cross-street slope, keeping the long church range on a deep base.
  const west=street==='Františkánov'||street==='Kláštorská';
  const base=west?grade((x+u)/2,(z+v)/2):level((z+v)/2);
  return {...row,seed,base:base+.05,plinth:west?2.6:1.45,
    type:square?'merchant':'plain',bays:Math.max(2,Math.round(w/3.35)),
    ground:corner?4.24:3.68+seed%5*.14,storey:3.4+seed%7*.13,pitch:corner?34:29+seed%9,
    depth:corner?22.65:row.depth,siteRoof:corner,
    rearLine:id==='113553203'?[[103.39,-104.19],[105,-94.2]]:id==='113553081'?[row.ring[2],row.ring[1]]:undefined,
    roofLights:corner?0:seed%4,roof:corner?0xab5941:[0xa55436,0x963c2b,0xba6941,0xb75c36][seed%4],
    paint:corner?0xe5bc89:palette[seed%8],recessed:true,number:no,
    shop:square&&no!=='16'&&seed%5!==1,groundSashes:!square,
    frieze:corner||seed%7===0,pediment:!corner&&seed%8===2,returnWall:corner?1:0,
    awning:square&&seed%4===1?0x884231:undefined};
}

// MP-167 sheet 3-8, centre of the planted bed and outer edges of the
// three refuges. Approach widths and kerb rises are approximate.
function junction(batch,t,strip){
  const paved=[segment([9.26,308.72],[9.26,308.72],14)];
  batch.part('276195322');
  const island=t.at(9.26,0,308.72),slate=0x5a6160;
  // Annuli share vertices so the apron follows the approach grade.
  const radial=(a,r,h)=>[r*cos(a),h,r*sin(a)];
  for(let i=0;i<64;i++){
    const a=i*PI/32,b=(i+1)*PI/32;
    const band=(r,y,s,h,m,c)=>island.quad(m,c,radial(a,r,y),radial(b,r,y),radial(b,s,h),radial(a,s,h));
    // The southern road starts climbing at z=318. A single chord
    // across the slope change covers the dashes beside the pavement.
    const rise=angle=>sin(angle)>0?min(13.75,(318-308.72)/sin(angle)):13.75;
    const road=(angle,r)=>radial(angle,r,.079);
    const u=rise(a),v=rise(b);
    island.quad('asphalt',0x646263,road(a,7.83),road(b,7.83),road(b,v),road(a,u));
    if(u<13.75||v<13.75)
      island.quad('asphalt',0x646263,road(a,u),road(b,v),road(b,13.75),road(a,13.75));
    band(7.63,.086,7.82,.086,'stripe',0xdad6cb);
    band(7.42,.075,7.42,.175,'bandStone',0xb7afa2);
    band(5.63,.195,7.42,.175,'paving',0xb18270);
    band(5.3,.23,5.63,.195,'bandStone',0xb1ada3);
    band(0,.31,5.3,.23,'verge',0x657538);
    if(i%2===0){
      const site=island.at(0,.24,0,a).at(0,0,3.98);
      bed(batch,(x,y,z)=>site.point(x,y*.64,z),'276195322/bed/'+i,'bank',{count:2,shoots:72});
    }
  }
  // A dark central base is still visible in 2025. The upright and
  // pole are approximate silhouettes from BJ-FM-674878.
  island.box('courses',0x575343,0,.53,0,1.8,.52,1.75);
  island.pipe('boards',0x89613b,[0,.76,0],[.24,4.3,0],.32,8,.09);
  island.pipe('boards',0x735033,[.05,1.44,0],[-.74,2.37,0],.29,7,.15);
  const lamp=t.at(23.35,0,297.7);
  lamp.pipe('metal',slate,[0,.1,0],[0,11.5,0],.112,8,.058);
  lamp.pipe('metal',slate,[0,11.5,0],[-1.29,11.9,0],.054);
  lamp.box('enamel',0x7b7d7e,-1.46,11.92,0,.68,.21,.29);
  // Fan each surveyed road out to both sides of its splitter island.
  for(const [id,start,end,tip,base] of [
    ['1268140431',[-5.44,294.79],[-13.53,306.47],[-4.45,303.94],[-21.4,289.92]],
    ['1271159557',[5.97,329.16],[21.56,325.7],[11.45,322.04],[14.02,339.25]],
    ['1271159558',[23.65,292.15],[30.14,304.17],[22.46,299.96],[38,289.79]]
  ]){
    batch.part(id);
    const direction=unit(sub(end,start)),length=hypot(...sub(end,start));
    const middle=mix(start,end,.5);
    const axis=unit(sub(base,tip)),side=perp(axis);
    const edge=(p,w,y)=>[-w,w].map(s=>{const [x,z]=add(p,side,s);return [x,y,z]});
    const span=(a,b,w,v,y,m,c)=>{
      // Short cells across as well as along the crown keep the painted
      // surface clear at the break in grade on the Jiráskova arm.
      const [A,B]=edge(a,w,y),[C,D]=edge(b,v,y);
      const length=Math.ceil(hypot(...sub(a,b))),width=Math.ceil(2*max(w,v));
      const cell=(i,j)=>mix3(mix3(A,B,i/width),mix3(C,D,i/width),j/length);
      function mix3(P,Q,u){return P.map((p,k)=>p+(Q[k]-p)*u)}
      for(let j=0;j<length;j++)for(let i=0;i<width;i++)
        t.quad(m,c,cell(i,j),cell(i+1,j),cell(i+1,j+1),cell(i,j+1));
    };
    // Keep the whole road below the painted crossing.
    const lip=add(tip,axis,-4.5);
    span(lip,base,8.5,3.5,.073,'asphalt',0x646263);
    // Ground cover needs the flared apron as well as the OSM centreline.
    for(let j=0;j<5;j++)paved.push(segment(mix(lip,base,j/5),mix(lip,base,(j+1)/5),8.5-j,id));
    span(tip,base,1.83,.19,.087,'stripe',0xe2dbce);
    // MP-167 3-8. Square off both beds parallel to the crossing.
    // The zebra runs through the gap at paving level.
    const normal=perp(direction),outward=dot(normal,axis)>0?normal:normal.map(d=>-d);
    function refuge(inner,outer,w,v){
      const at=(p,d)=>add(p,direction,d);
      const corners=[at(inner,-w),at(inner,w),at(outer,v),at(outer,-v)];
      const lift=([x,z],h)=>[x,h,z];
      const n=Math.ceil(hypot(...sub(inner,outer)));
      for(let i=0;i<n;i++){
        const edge=k=>[0,1].map(j=>lift(mix(corners[j],corners[3-j],k/n),.17));
        const [a,b]=edge(i),[c,d]=edge(i+1);
        t.quad('verge',0x858859,a,b,d,c);
      }
      for(let i=0;i<4;i++){
        const a=corners[i],b=corners[(i+1)%4];
        strip([a,b],.16,.196,'bandStone',0xbab4a6);
        const count=Math.ceil(hypot(...sub(a,b)));
        for(let j=0;j<count;j++){
          const p=mix(a,b,j/count),q=mix(a,b,(j+1)/count);
          t.quad('bandStone',0xaaa597,lift(p,.077),lift(q,.077),lift(q,.196),lift(p,.196));
        }
      }
    }
    refuge(add(middle,outward,-1.67),add(tip,axis,.48),1.19,1.49);
    refuge(add(middle,outward,1.67),add(base,axis,-.92),.95,.16);
    strip([start,end],3.17,.12,'paving',0xb39b85);
    for(let i=1.86;i<length/2-.92;i+=.86)for(const sign of [-1,1]){
      const p=add(middle,direction,sign*i);
      strip([add(p,normal,-1.49),add(p,normal,1.49)],.41,.134,'stripe',0xdedbd1);
    }
  }
  // The west pavement and carriageway share an edge around the bend
  // (MP-167 3-8). Join the road fans under the edge, then pick out the
  // short white dashes. Leave both pedestrian landings flush.
  const walk=route.slice(19,24);
  const normals=walk.slice(1).map((b,i)=>perp(unit(sub(walk[i],b))));
  const parallel=d=>walk.map((p,i)=>{
    const a=normals[i-1]??normals[i],b=normals[i]??a;
    return add(p,add(a,b),d/(1+dot(a,b)));
  });
  const lane=parallel(2.8),stone=parallel(.97),line=parallel(1.24);
  for(let i=1;i<walk.length;i++){
    const id=i<4?'387797069':'1271163190';
    batch.part(id);
    const a=lane[i-1],b=lane[i];
    strip([a,b],4.6,.066,'asphalt',0x646263);
    paved.push(segment(a,b,2.3,id));
    const len=hypot(...sub(line[i],line[i-1]));
    const start=i===1?1.8:i===4?1.6:0,end=i===3?len-1.6:len;
    const at=(points,d)=>mix(points[i-1],points[i],d/len);
    strip([at(stone,start),at(stone,end)],.16,.108,'bandStone',0xbab4a6);
    for(let d=start;d<end;d+=1.6)
      strip([at(line,d),at(line,min(d+1.15,end))],.115,.098,'stripe',0xe3ded1);
  }
  return paved;
}

// MP-167 3-8 and BJ-FM-674877. The kerb and markings locate the bays.
// Stationary examples only. No assignment of a vehicle to an address.
const nalepku=[[13.36,350],[11.39,372.03],[7.6,428.43],[3.67,499]];
const parkingHeight=.049;
// Separate overlapping road finishes by the same amount at placement.
const surfaceHeight=(id,base=.042)=>base+Number(id)%13*.00031;
function parking(town){
  // Rotate each vehicle onto the local tangent plane. The Puškinova
  // crossfall changes with station and is significant at the kerb.
  function place(group,model,paint,placement,x,z,dx,dz,height){
    const gx=(grade(x+1,z)-grade(x-1,z))/2,gz=(grade(x,z+1)-grade(x,z-1))/2;
    const up=new T.Vector3(-gx,1,-gz).normalize();
    const nose=new T.Vector3(dx,dx*gx+dz*gz,dz).normalize();
    const car=vehicle(model,false);
    car.userData.assetId='object.vehicle.'+model;
    car.userData.placement=placement;
    car.position.set(x,grade(x,z)+height,z);
    car.setRotationFromMatrix(new T.Matrix4().makeBasis(nose,up,nose.clone().cross(up)));
    if(paint)for(const mesh of car.children){
      if(mesh.material.name==='enamel')mesh.material.color.setHex(finishes(model)[paint].hex);
    }
    group.add(car);
  }
  const group=town.section('Kpt. Nálepku · parking');
  const [a,b]=nalepku.slice(1);
  for(const [model,station,paint] of [['fabia',393,3],['t5',374.9,0]]){
    const x=mix(a,b,(station-a[1])/(b[1]-a[1]))[0]+4.36;
    place(group,model,paint,'374850897/'+station,x,station+.30,a[0]-b[0],a[1]-b[1],parkingHeight);
  }
  // MP-167 3-8 shows parked cars on the west side below the bend.
  const west=town.section('Puškinova · parking');
  place(west,'fabia',3,'241746959/380.6',-118.1,380.6,14.77,-122.37,surfaceHeight('241746959'));
}

function verge(batch,t){
  // Box, hedge ends and crossing wires are visible in BJ-FM-674877.
  // Approximate stations between the parking pockets, off the footway.
  batch.part('Nálepku utilities');
  const cabinet=t.at(15.65,0,405.6,-Math.PI/2+.067);
  cabinet.box('masonryBase',0x97968b,0,.2,0,.77,.47,.45);
  cabinet.box('enamel',0xb7b9ad,0,.86,0,.74,.89,.42);
  cabinet.box('enamel',0x848b80,0,1.32,0,.79,.05,.46);
  cabinet.box('enamel',0x606962,0,.86,.213,.018,.84,.01);
  cabinet.box('metal',0x444d46,.055,.86,.221,.036,.092,.02);
  const west=[-1.5,376],east=[19.35,413.5],mid=mix(west,east,.5),height=9.6;
  utilityLine(batch,[[22.5,348],[21.8,374],east,[15.5,450],[13,480]],ground,height);
  const span=t.at(mid[0],0,mid[1],-Math.atan2(east[1]-west[1],east[0]-west[0]));
  const length=hypot(...sub(east,west));
  span.pipe('masonryBase',0x98968c,[-length/2,0,0],[-length/2,height,0],.15,10,.095);
  span.box('enamel',0x454d48,-length/2,height-.28,0,.075,.085,1.66);
  utility(span,length,height,false);
  for(const [i,[x,z,count]] of [[18,383,4],[17.7,390,6],[16.9,406.8,4],
    [16.45,412,6],[15.25,422.3,7],[14.5,431,5]].entries()){
    const id='Nálepku verge/'+i;
    batch.part(id);
    const hedge=t.at(x,0,z,Math.PI/2-.067);
    bed(batch,(u,y,v)=>hedge.point(u,y*.78,v),id,'hedge',{count,shoots:62});
  }
}

// BJ-FM-511841. Set the posts and flagstone band off the return of
// wall 1191363875. The pedestrian line passes west of this entrance.
function terraceEntry(batch,flat){
  batch.part('1191363875/threshold');
  flat.box('flags',0xc8a777,30.35,.082,188.91,6.95,.06,1.88);
  for(const [x,z] of [[31.78,190.27],[30.04,189.87]]){
    const post=flat.at(x,.094,z);
    post.pipe('metal',0x343235,[0,0,0],[0,.54,0],.106,14);
    post.pipe('enamel',0xc64136,[0,.41,0],[0,.47,0],.11,14);
    post.pipe('metal',0x686665,[0,.54,0],[0,.57,0],.109,14,.082);
  }
  const sign=flat.at(33.69,.095,188.02,-1.69);
  sign.pipe('metal',0x92897d,[0,0,0],[0,2.73,0],.039);
  sign.pipe('metal',0x8b8b80,[0,2.74,0],[0,2.74,.06],.36,32);
  sign.pipe('enamel',0xb6362b,[0,2.74,.06],[0,2.74,.07],.35,32);
  sign.box('enamel',0xf3efe4,0,2.74,.077,.53,.115,.016);
  // A ground-only projection at z=196.38 obstructs the nearer
  // Schody-01 camera. Keep the bin on the same ray at the near edge.
  const bin=flat.at(33.12,.094,194.23);
  bin.pipe('metal',0x534d44,[0,0,0],[0,.93,0],.195,16);
  bin.pipe('metal',0x756960,[0,.89,0],[0,.96,0],.215,16);
  bin.pipe('metal',0x211f1c,[0,.96,0],[0,.967,0],.153,16);
}

function streets(batch){
  const t=frame(batch,ground),flat=frame(batch,(x,y,z)=>[x,level(z)+y,z]);
  // The measured square, bridge return and park bend have their own
  // pavement polygons below. Retain station order for the property solver.
  const plan=streetNetwork(survey.ways.map(w=>({...w,
    exclude:w.name==='Radničné námestie'||['543108450','1271159542','1191363873'].includes(w.id)
  })),{widths,overrides:{
    // MP-167 3-8. Two asphalt zebras on the Jiráskova return,
    // then a short crossing on setts outside the park.
    '1268140438':{width:3.4,surface:'asphalt',crossing:{}},
    '1077217310':{width:3.4,surface:'asphalt',crossing:{refuge:true}},
    '1268140444':{width:3.4,surface:'sett',color:0xaea18e,crossing:{}}
  }});
  const {lanes,walks}=plan;
  // Interpolate on short sections so that paving follows the local grade.
  function strip(line,width,y,material,color,tools=t){
    let previous;
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],length=hypot(...sub(b,a));
      if(length<.01)continue;
      const normal=perp(unit(sub(b,a))),n=Math.ceil(length/1.65);
      const edge=p=>[-1,1].map(s=>{const [x,z]=add(p,normal,s*width/2);return [x,y,z]});
      const start=edge(a);
      if(previous)tools.quad(material,color,previous[0],previous[1],start[1],start[0]);
      previous=start;
      for(let j=1;j<=n;j++){
        const end=edge(mix(a,b,j/n));
        tools.quad(material,color,previous[0],previous[1],end[1],end[0]);
        previous=end;
      }
    }
  }
  for(const way of plan.streets){
    if(way.exclude)continue;
    const {id,foot,points,material}=way;
    batch.part(id);
    if(['276195322','1268140431','1271159557','1271159558'].includes(id))continue;
    if(id==='1191363872'){
      strip(points,1.88,.08,'paving',0x999487,frame(batch,(x,y,z)=>[x,lowerWalk(x)+y,z]));
      continue;
    }
    if(id==='1268140436')continue; // unmarked, asphalt road surface
    const height=surfaceHeight(id,foot ? .079 : material==='court' ? .057 : .042);
    surfaceBands({...way,height},(line,w,y,m,c)=>streetStrip(line,w,y,m,c,t.quad,{step:1.65,joins:plan.joins,
      raised:way.kind==='footway'&&!way.crossing}),
      {shoulder:.55,base:.028,gravel:0xa69e91});
  }
  // Pale centre dashes and the east parking edge in MP-167 and
  // BJ-FM-674877. Stop short of the roundabout and southern crossing.
  batch.part('374850897');
  const centre=nalepku;
  const east=centre.map(([x,z])=>[x+3.36,z+.23]);
  const bays=east.map(([x,z])=>[x+1,z+.07]);
  strip(bays,2.2,parkingHeight,'asphalt',0x74716e);
  for(let i=1;i<bays.length;i++)walks.push(segment(bays[i-1],bays[i],1.1,'parking'));
  // Setts along the outer lip. Leave flush gaps at the perpendicular bays.
  for(const [from,to] of [[352,378.35],[381.65,397.35],[403.65,433.35],[448.45,474.95],[481.25,499]]){
    const curb=[];
    for(let i=1;i<bays.length;i++){
      const a=bays[i-1],b=bays[i];
      if(b[1]<from||a[1]>to)continue;
      for(const z of [max(from,a[1]),min(to,b[1])]){
        if(curb.at(-1)?.[1]===z)continue;
        curb.push([mix(a,b,(z-a[1])/(b[1]-a[1]))[0]+1.1,z]);
      }
    }
    strip(curb,.16,.079,'bandStone',0xbab4a6);
  }
  strip(east,.115,.065,'stripe',0xd4cdbb);
  let next=0;
  for(let i=1;i<centre.length;i++){
    const a=centre[i-1],b=centre[i],len=hypot(...sub(b,a));
    for(;next<len;next+=6)strip([mix(a,b,next/len),mix(a,b,(next+3)/len)],.12,.06,'stripe',0xdad4c4);
    next-=len;
  }
  // MP-167 shows a second pavement along the attached frontages.
  const eastWalk=[[26.6,315],[26.45,326],[25.9,344],[25.9,361],[26.2,383],[26.1,393],[21.6,428],
    [19.9,438],[17.1,460],[15.9,475],[13.5,492],[11.95,504]];
  batch.part('Nálepku east pavement');
  strip(eastWalk,1.96,.089,'paving',0xbdb5ab);
  for(let i=1;i<eastWalk.length;i++)walks.push(segment(eastWalk[i-1],eastWalk[i],.98,'eastWalk'));
  // Link the east landing to the paved strip along the attached houses.
  // The paved area in front of 5 and 7 includes the bays visible on MP-167.
  for(const [a,b,w] of [[[21.56,325.7],[26.45,326],3.17],[[3.65,346.9],[2.54,367.6],9.5]]){
    strip([a,b],w,.058,'gravel',0xbdb9af);
    walks.push(segment(a,b,w/2,'forecourt'));
  }
  // Breaks between tree crowns on the east verge in MP-167.
  // These are paved parking pockets, not inferred vehicle entrances.
  batch.part('Nálepku parking');
  for(const [x,z] of [[20,380],[18.9,399],[18.6,402],[12.65,476.6],[12.48,479.6]]){
    const line=[[x-5,z-.34],[x+2.4,z+.16]];
    strip(line,2.87,.063,'gravel',0xb1aba0);
    walks.push(segment(...line,1.44,'parking'));
  }
  // MP-167 3-8 shows one continuous hard surface south of No. 24.
  // Follow the kerb on one side and the narrowing pavement on the other.
  // The transverse seams are visible, but the bay markings are uncertain.
  const bayEdge=z=>{
    const [[x,a],[u,b]]=nalepku.slice(-2);
    const kerb=x+(u-x)*(z-a)/(b-a)+5.46;
    const i=eastWalk.findIndex(p=>p[1]>=z);
    const [p,q]=eastWalk[i-1],[r,s]=eastWalk[i];
    const walk=p+(r-p)*(z-q)/(s-q)-.94;
    return [[kerb,.063,z],[walk,.063,z]];
  };
  const joints=[433.35,436.35,439.4,442.4,445.4,448.45];
  for(let i=1;i<joints.length;i++){
    const a=joints[i-1],b=joints[i];
    const [l,r]=bayEdge(a),[u,v]=bayEdge(b);
    t.quad('court',i===1?0x969696:0xb6ac96,l,r,v,u);
    const centre=([x,,z],[p])=>[(x+p)/2,z];
    walks.push(segment(centre(l,r),centre(u,v),max(r[0]-l[0],v[0]-u[0])/2,'parking'));
  }
  // MP-167 3-8. Keep the shared forecourt of 1528/31 and 1528/32
  // separate from both public footways and the road at the dogleg.
  batch.part('Puškinova 1528 · yard');
  const court=[[-93,335],[-95.7,351.5]];
  strip(court,2.65,.043,'gravel',0xb7b1a5);
  walks.push(segment(...court,1.325,'yard'));
  const parkingRow=[[-111.5,335.2],[-94.9,340.3]];
  strip(parkingRow,11.5,.04,'gravel',0xb7b1a5);
  walks.push(segment(...parkingRow,5.75,'yardParking'));
  // The western apron and the hard standing at the bend meet the road.
  batch.part('Puškinova · aprons');
  for(const [a,b,w] of [[[-120.75,370.8],[-122.1,381.2],3.5],
    [[-135,364.8],[-134,360.5],7],[[-106.6,390],[-108,398],4.5]]){
    strip([a,b],w,.036,'gravel',0xb5afa5);
    walks.push(segment(a,b,w/2,'apron'));
  }
  batch.part('square');
  flat.box('court',0xbaad98,50,.024,4.5,90,.097,208);
  for(let x=6;x<83;x+=2)strip([[x,-99.5],[x,-116.5]],2,.073,'court',0xbaad98);
  // Continue the paving down the slope on the mapped northern approach.
  for(const id of ['71907222','368802151']){
    batch.part(id);
    const {points}=survey.ways.find(w=>w.id===id);
    const line=id==='71907222'?points.slice(-4):[...points,[47.57,-217.87]];
    for(let i=-4;i<=5;i++){
      const band=line.map(([x,z])=>[x+2*i,z]);
      strip(band,2.05,.055,'paving',0xc5bba8);
    }
    strip(line,8,.088,'court',0xa99e8d);
  }
  batch.part('square');
  for(const side of [-1,1]){
    const row=side===1?[[82,-100],[86,14],[80,97]]:[[9,-100],[14,-43],[24,96]];
    strip(row,7.8,.084,'paving',0xc5bba8);
  }
  strip(survey.ways.find(w=>w.id==='241746956').points,8.1,.087,'court',0xb1a18a);
  batch.part('1271291055');
  strip([[29.5,98],[27.4,188]],14.6,.082,'graniteSetts',0x888b92);
  batch.part('543108450');
  // Follow the exposed rim of the terrace over the lower approach.
  // A rectangular slab projects beyond the curve at the tunnel mouth.
  const rim=survey.walls.find(w=>w.id==='113560492').points;
  flat.polygon('graniteSetts',0xa19e99,[[8,183],[8,213],
    ...rim.slice(0,8),[42.39,183]].map(([x,z])=>[x,.093,z]));
  terraceEntry(batch,flat);
  batch.part('543108450');
  strip([[23,199],[19.8,214],[17,244],[6,245]],5.5,.101,'graniteSetts',0xa19e99,flat);
  strip(route.slice(12,18),2.4,.094,'paving',0xbeb19e,flat);
  // The measured pavement continues around the corner onto 1271163191.
  // Follow the visible bend into the service lane, leaving the adjoining
  // parking area north of the dogleg outside the walking corridor.
  const bend=route.findIndex(([x,z])=>x===-111.04&&z===371.5);
  if(bend<0)throw Error('Missing Puškinova pavement endpoint');
  strip(route.slice(19,bend+1),1.98,.094,'paving',0xb9af9e);
  // Join the end of the pavement to the road. Use the mapped asphalt
  // for the two mapped ways 368753500 and 276195323.
  strip(route.slice(bend,bend+3),3.3,.092,'asphalt',0x676666);

  // MP-167 and BJ-WM-198052320. Only the lower path at the mouth
  // and the eastern bend are visible. Keep these outside the high walk.
  batch.part('1191363873');
  const lowerPaths=survey.ways.filter(w=>w.id==='1191363873');
  const bendPath=[...lowerPaths.find(w=>w.points[0][0]<0).points.slice(11,-1),
    ...lowerPaths.find(w=>w.points[0][0]>40).points];
  strip(bendPath,1.85,.11,'paving',0x999487);
  for(let i=1;i<bendPath.length;i++)walks.push(segment(bendPath[i-1],bendPath[i],.925,'1191363873'));
  batch.part('1271291052');
  const portal=frame(batch).at(43.26,lowerWalk(43.26),210.44,Math.atan2(8.29,2.84));
  portal.box('masonryBase',0x9d9c94,0,2.47,-.43,2.5,.29,1.04);
  portal.box('masonryBase',0x494a47,0,1.19,-1.39,2.22,2.38,.1);
  portal.box('paving',0x78756e,0,.025,-.68,2.1,.11,1.4);
  for(const side of [-1,1]){
    portal.box('masonryBase',0x777872,side*1.1,1.14,-.68,.22,2.4,1.4);
    const x=side*1.02;
    portal.quad('masonryBase',0xaaa99e,[x,0,0],[x,2.34,0],[x,.26,1.66],[x,0,1.66]);
    const edge=x*1.19;
    portal.quad('masonryBase',0x928e82,[edge,0,1.66],[edge,.26,1.66],[edge,2.34,0],[edge,0,0]);
    portal.quad('masonryBase',0xbebdaf,[x,2.34,0],[x*1.19,2.34,0],[x*1.19,.26,1.66],[x,.26,1.66]);
  }
  const apron=junction(batch,t,strip);
  batch.part('543108449');bridge(batch,level(245));
  // MP-183 surface maxima above the local datum along the eastern
  // ditch. Blend back into the street profile beyond the survey patch.
  const crest=[null,null,null,level(230.04)+1.19,-1.24,-1.16,-1.12,-.8,-.57,-.65,level(271.15)+1.19];
  for(const {id,points} of survey.walls){
    batch.part(id);
    for(let i=1;i<points.length;i++){
      // The mapped parapet follows the deck over the eastern openings.
      // Its upper edge is already in bridge(). A full wall plugs two vaults.
      if(id==='543109385'&&i<=2)continue;
      const a=points[i-1],b=points[i],len=hypot(...sub(b,a));
      const north=a[1]<-110,n=north?Math.ceil(len/2):1;
      let base=north?t:flat;
      if(id==='543108451'&&i>=4&&i<crest.length){
        base=frame(batch,(x,y,z)=>{
          const u=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(len*len);
          return [x,crest[i-1]+u*(crest[i]-crest[i-1])-1.19+y,z];
        });
      }
      const tall=id==='542989633'||id==='113560492'&&i>6;
      const h=tall?2.45:1.04;
      for(let j=0;j<n;j++){
        const [x,z]=mix(a,b,(j+.5)/n);
        const wall=base.at(x,0,z,-Math.atan2(b[1]-a[1],b[0]-a[0]));
        const gate=id==='113560492'&&i<=7;
        wall.box(gate?'fieldstone':'courses',gate?0x9f998b:0xb5a182,0,h-3.5,0,len/n+.25,7,.84);
        wall.box('ashlar',0xc5b598,0,h+.06,0,len/n+.29,.18,.96);
      }
    }
  }
  // The aerial shows three canopies beside the tower.
  for(const [i,[x,z]] of [[14,188.4],[17.6,189.2],[16.4,193.55]].entries()){
    batch.part('113553265/terrace/'+i);
    const table=flat.at(x,0,z,.19);
    canopy(table,0,0xf1e1bc);
    seats(batch,table.point,0);
  }
  // Inferred positions between tree pits, clear of walking lines.
  batch.part('lamps');
  for(const [x,z] of [...avenue.filter(([,z])=>(z+78)%28===0).map(([x,z])=>[x,z+6]),
    [32,119],[32,151],[12,240],[-33,243]]){
    if(nearest(x,z).d<1.6)continue;
    const lift=([a,y,b])=>[a,y+level(z)+.08,b];
    streetLamp({quad:(m,c,a,b,d,e,...args)=>batch.quad(m,c,lift(a),lift(b),lift(d),lift(e),...args)},x,z,4.6);
  }
  verge(batch,t);
  return {lanes,walks,apron,plan};
}

function gardens(batch,detail,lanes,walks,rows,height,assembly){
  const walls=plots.flatMap(l=>l.ring.map((a,i)=>segment(a,l.ring[(i+1)%l.ring.length],.06,l.id)));
  const network={batch,identifyFronts:true,pavedHeight:height,walls,lots:survey.lots.filter(l=>!fits[l.id])};
  const pavements=walks.filter(l=>['eastWalk','1271163190','1271163191','1271163192'].includes(l.id));
  const fronts=residentialFronts({...network,roads:pavements});
  const yard=residentialFronts({...network,roads:walks.filter(l=>l.id==='yard')});
  const privateYard=l=>l.street==='Puškinova'&&(l.no==='31'||l.no==='32');
  const entries=buildProperties(rows,{assembly,terrain:grade,detail,
    frontage:lot=>fits[lot.id]&&(privateYard(lot)?yard:fronts),
    secondary:(b,p,l,h)=>secondary(frame(b,p),l,h)});
  const edge=streetEdges(lanes,[]),margins=[];
  const trunks=[...survey.trees,...vergeTrees].map(([x,z])=>segment([x,z],[x,z],.35));
  const obstacles=[lanes,walks,trunks];
  for(const lot of survey.lots){
    const {id,street,at,width,yaw}=lot;
    if(street==='Puškinova'&&fits[id]&&!gated(lot)){
      if(privateYard(lot)){
        const entry=yard.opening(lot,entries.get(id),false);
        entry.privateYard=true;
      }else{
        fronts.opening(lot,entries.get(id),lot.no==='11');
      }
      continue;
    }
    if(street==='Kpt. Nálepku'&&fits[id]){
      // A continuous paved edge on the east. On the west allow
      // garden returns beside the path where the measured gap permits.
      // MP-167 shows paving through the setback at 5 and 7.
      const paved=at[0]>0||lot.no==='5'||lot.no==='7';
      fronts.opening(lot,entries.get(id),paved);
      continue;
    }
    if(!['Puškinova','Kpt. Nálepku'].includes(street)||at[1]<340||at[1]>489)continue;
    const line=lanes.filter(l=>l.id===(street==='Puškinova'?'241746959':'374850897'));
    if(!line.length)continue;
    const lane=line.reduce((a,b)=>distance(at,a.a,a.b)<distance(at,b.a,b.b)?a:b);
    let axis=unit(sub(lane.b,lane.a));
    if(perp(axis)[0]*sin(yaw)<0)axis=axis.map(n=>-n);
    const anchor=add(project(at,lane.a,lane.b),perp(axis),-(lane.r+4.8));
    const w=max(8.6,min(11.7,width-.25));
    const row=[id,...add(anchor,axis,-w/2),...add(anchor,axis,w/2),1,'steel','hedge',1.5-w/2];
    const plot=streetPlot(row,(x,y,z)=>[x,height(x,z)+y,z],()=>false,{streetEdge:edge,obstacles,entrance:entries.get(id),proposal:assembly.sites.get(id).opening,shell:assembly.sites.get(id).ring});
    detail.add(anchor[0],grade(...anchor),anchor[1],plot.build);
    margins.push(plot);
  }
  fronts.connectPlots(margins,entries);
  fronts.assemble();
  yard.assemble();
  return {entries,access:[...fronts.access,...yard.access],paths:[...fronts.paths,...yard.paths],
    networks:[fronts,yard],margins,
    blocked:(p,r)=>fronts.blocked(p,r)||yard.blocked(p,r)};
}

export function compose({textured=true,placed}={}){
  const town=townAssembly(),{group}=town,batch=construction(),finishes=town.retain(textured?civicLibrary():null);
  const finish=(b,g)=>b.finish(g,finishes?.regular,{label:'Bardejov'});
  const detail=architecturalDetail(group,construction,finish,placed);
  const {height,lawn}=terrain(town);
  parking(town);
  const {lanes,walks,apron,plan}=streets(batch);
  const assembly=propertyGenerator(sitePlans,[...survey.lots,...survey.fronts,...survey.context],
    {opening:accessPlans,fits});
  for(const [id,build] of Object.entries(civic)){
    assembly.replacement(id,'civic',row=>{batch.part(row.id);build(batch)});
  }
  for(const row of [...survey.fronts,...survey.context]){
    if(civic[row.id])continue;
    const [x,z]=row.line[0];
    const {spec,ring}=assembly.streetRow(row,rowSpec);
    detail.add(x,grade(x,z),z,b=>frontageRow(b,[row],{resolve:()=>spec,
      finish:row.id==='113553119'?exitRoof:row.id==='113552873'?westWing:undefined}));
    assembly.built(row.id,'street-row',ring);
  }
  const rows=assembly.templates(survey.lots,{reserved:Object.keys(civic)});
  const fronts=gardens(batch,detail,lanes,walks,rows,height,assembly);
  const trees=[];
  function tree(x,z,h,kind){
    // MP-167 shows mown turf here. Dark grass in the parapet shadow
    // produced false crown candidates in the automatic vegetation pass.
    if(x>-31&&x<5&&z>229&&z<249)return;
    if(nearest(x,z).d<1.55||fronts.blocked([x,z],.44))return;
    if(z>360&&z<500&&walks.some(l=>distance([x,z],l.a,l.b)<l.r+.35))return;
    const id='bj/'+x+'/'+z;
    trees.push(treePlacement(id,x,grade(x,z)-.025,z,h,abs(sin(x*31+z*17))*.98,{kind}));
  }
  const canopy=new Map(park.map(([x,z,h])=>[x+'/'+z,h]));
  for(const [x,z,h] of survey.trees){
    const height=canopy.get(x+'/'+z);
    if(height!==undefined){
      if(height>=5)tree(x,z,height,'lime');
      continue;
    }
    if(x>4&&x<92&&z>-110&&z<102)continue;
    if(x>-2&&x<24&&z>330&&z<500)continue;
    tree(x,z,h);
  }
  for(const [x,z,h] of [[2.6,291,11.4],[-7.6,285.5,12],[-15,276,10]])tree(x,z,h,'lime');
  for(const [x,z] of [...avenue,[77,-91],[75,-106],[72,-119],[69,-132]]){
    tree(x,z,5.2);
    batch.part('pit/'+x);
    frame(batch,ground).box('verge',0x75834b,x,.089,z,3.5,.032,4.1);
  }
  batch.part('Nálepku forecourt tree pit');
  frame(batch,ground).box('verge',0x817e5d,5.25,.064,349,1.8,.018,2.5);
  // MP-167 controls crown presence. MP-183 minus MP-182 sets height.
  // The broadleaf form follows BJ-FM-674877. Species remains inferred.
  for(const [x,z,h] of vergeTrees)tree(x,z,h,'lime');
  const sites=assembly.finish();
  const yards=completeYards({sites,entrances:fronts.entries,batch,height,roads:lanes,trees,
    protectedIds:new Set([...Object.keys(fits),...fronts.margins.map(p=>p.id)]),
    existing:fronts.networks,obstacles:[...walks,...apron],
    reserved:([x,z])=>z<300||nearest(x,z).d<2.2});
  fronts.networks.push(yards);
  const added=finishSidewalks(plan,sidewalks,{batch,height:grade,sites,trees,
    paths:fronts.networks.flatMap(n=>n.paths),access:fronts.networks.flatMap(n=>n.access),
    obstacles:[...walks,...apron,...fronts.networks.flatMap(n=>n.borders)]});
  walks.push(...added.walks);
  detail.seal();finish(batch,group);
  if(textured)finishCarriageways(group,plan);
  // Preserve the existing plinths that also have a civic finish key.
  finishes?.apply({children:group.children.filter(m=>m.name.endsWith(' · graniteSetts'))});
  if(textured){
    const grid={width:1536,height:2048,x0:-384,z0:-320,scaleX:2,scaleZ:2};
    town.retain(settlementVisibility(lawn,grid,survey.lots,trees,[...fronts.networks,walkContact(walks)]));
  }
  const cover=settlementCover({height,trees,roads:[...lanes,...apron,...walks,...fronts.paths,...yards.paths],lots:survey.lots,
    verges:fronts.margins.map(plot=>plot.verge),blocked:({x,z})=>fronts.blocked([x,z],.19)||yards.blocked([x,z],.19)});
  const groundCover={parent:group,sample(x,z){
    if(x>3&&x<97&&z>-118&&z<112||x>8&&x<40&&z>=112&&z<213||nearest(x,z).d<2.2)return {height:grade(x,z)};
    return cover(x,z);
  }};
  return {group,detail,sites,yards,streets:plan.streets,footways:added.footways,access:fronts.access,margins:fronts.margins,groundCover,trees,createTrees:refresh=>treeLayer(trees,refresh),
    parts:town.parts,dispose:town.dispose};
}
