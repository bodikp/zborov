// Prešov, Hlavná. Y up, +X east, +Z south. See places/sk/localities/presov.
import * as T from 'three';
import {construction} from '../architecture/batch.js';
import {buildFront} from '../architecture/townhouse.js';
import {buildMikulas,buildPalac,buildTrojica,edge,museumReturns} from '../architecture/presov.js';
import {elevation,turn,wall} from '../architecture/stonework.js';
import {civicLibrary} from '../materials/civic.js';
import {shrub} from '../vegetation/shrubs.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {trees,promenade} from '../../places/sk/localities/presov/plan.js';
import {lines} from '../../places/sk/localities/presov/lines.js';

export const shots={
  overview:{title:'Hlavná',label:'The square from the south',eye:[66,95,127],target:[2,10,1],fov:52,ref:186115450},
  mikulas:{title:'Sv. Mikuláš',label:'A · From the park',eye:[25.2,1.68,68.8],target:[-5,26,2],fov:54,ref:186115445},
  palac:{title:'Rákociho palác',label:'B · Across Hlavná',eye:[31.6,1.68,-4],target:[48.3,6.56,-11.3],fov:48,ref:64027609},
  trojica:{title:'Svätá Trojica',label:'C · Looking north',eye:[37,1.68,-20.5],target:[4,12,-47],fov:49,ref:109479227},
  doorway:{title:'Sv. Mikuláš',label:'South entrance',eye:[-2.8,1.7,34.6],target:[-3.53,7.92,15],fov:54,ref:153985168},
  choir:{title:'Sv. Mikuláš',label:'Eastern chapels',eye:[54,1.68,25],target:[0,17,-4],fov:57,ref:116626982},
  attic:{title:'Rákociho palác',label:'Renaissance parapet',eye:[30,1.68,-19.1],target:[48,6.9,-10],fov:48,ref:86568983},
  lantern:{title:'Svätá Trojica',label:'From the school',eye:[-14.9,1.68,-19.42],target:[-1.2,11,-43.2],fov:64,ref:186273092},
  west:{title:'Sv. Mikuláš',label:'West entrance',eye:[-42,1.7,2],target:[-23,7,-.6],fov:59,ref:131418389},
  north:{title:'Sv. Mikuláš',label:'North aisle',eye:[-12,1.7,-32],target:[0,8,-15],fov:59,ref:165736058},
  south:{title:'Rákociho palác',label:'Towards No. 84',eye:[44,1.67,14],target:[49,6,-9.7],fov:42,ref:110097374},
  portal:{title:'Rákociho palác',label:'Museum entrance',eye:[41,1.68,-10.3],target:[47.7,3.27,-12.87],fov:61,ref:64027609},
  flank:{title:'Svätá Trojica',label:'North end',eye:[17,1.7,-76],target:[2,9,-56],fov:67,ref:109479227},
  passage:{title:'Medzi kostolmi',label:'Between the churches',eye:[36,1.7,-20.8],target:[-4,15,-24],fov:77,ref:165736058},
};

// One facade per designated street chord, infill beyond it kept at lower detail.
// The line comes from Prešov even when the building recipe is shared with Košice.
const tint=[0xe9d4a1,0xf1d6be,0xbcc6b5,0xe6a59a,0xf2e1bc,0xddd6bc,0xe6ba79];
export const fronts=[];
function front(number,line,type,bays,paint,options={}){
  fronts.push({id:'po-'+number,line,type,bays,paint,seed:fronts.length+1,depth:10,...options});
}
for(const [n,t,b,c] of [[81,'merchant',5,4],[83,'plain',3,2],[85,'merchant',3,3],[87,'tenement',3,1],
  [90,'merchant',5,0],[88,'plain',3,6],[84,'merchant',3,5],[82,'merchant',3,4]])
  front(n,lines[n].line,t,b,n===88?0xe8ddc3:n===84?0xefe8d7:tint[c],
    n===88?{levels:2,ground:4.68,storey:4.93}:{ground:n>87?4.75:4.12});
function row(ids,points,east){
  ids.forEach((n,i)=>{
    const line=points.slice(i,i+2),w=Math.hypot(line[1][0]-line[0][0],line[1][1]-line[0][1]);
    front(n,east?line:line.reverse(),['merchant','plain','tenement','merchant'][i%4],
      Math.max(3,Math.round(w/3.1)),tint[(i*5+(east?3:1))%7],{depth:8.5});
  });
}
// Generalised street-side endpoints, PO-OSM-HLAVNA © OpenStreetMap contributors.
row([98,96,94,92],[[17.6,-87.2],[20.5,-79.5],[25,-68.5],[29.4,-56.8],lines[90].line[0]],true);
row(['80A',80,78,76,74,72,70],[lines[82].line[1],[66.9,27],[75.7,46.2],[79.2,53.5],[82.4,60.6],[85.9,68.3],[91.8,84.1],[94.7,91.7]],true);
row([93,91],[[-60.5,-61.2],[-57.7,-44.8],[-56.2,-37.1]],false);
row([79,77,75,73,71,69],[lines[81].line[0],[-35.7,26.7],[-25.3,43.8],[-5.8,71.8],[4.8,88.4],[11.3,98],[16.1,104]],false);
front(139,[[-31,-36.1],[-15.8,-39.1]],'plain',5,0xe4c492,{depth:26.22,storey:4.17});

const iron=0x393c36;
function segment(b,a,q){
  return {f:elevation(b,edge(a,q)),w:Math.hypot(q[0]-a[0],q[1]-a[1])};
}

function garden(b){
  const outline=[[16,63],[49,46],[51,47],[80,115],[70,120],[56,125],[15,65]];
  const top=outline.map(([x,z])=>[x,.075,z]);
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),[]))
    b.quad('turf',0x88994f,top[i],top[k],top[j],top[j]);
  for(let j=1;j<promenade.length;j++){
    const {f,w}=segment(b,promenade[j-1],promenade[j]);
    f.box('graniteSetts',0xbcaa8f,w/2,.054,0,w+.49,.112+j*.0001,2.45);
  }
  for(const [x,z] of [[37,60],[59,82],[40,92],[58,115]]){
    const f=elevation(b,wall(x+1.45,z-1,-.57));
    for(let k=-2;k<=2;k++)f.box('boards',0x805032,0,.6,k*.11,1.93,.059,.096);
    for(const t of [-1,1]){
      f.box('metal',iron,.7*t,.36,0,.07,.5,.35);
      f.box('metal',iron,.7*t,.84,-.28,.052,.713,.064);
      f.box('boards',0x83512e,0,1+t*.09,-.23,1.96,.157,.05);
    }
  }
  // Location and extent only. The sculptural group is outside the study.
  turn(b,49.7,86.61,[[0,4.5],[.57,4.5,0xbdad95],[.65,4.6,0x938575],[.74,4.58,0xae9c86],
    [.74,4.16,0xd9c7ae],[.56,4.15,0x6e624e],[.56,0,0x517477,'glass']],48);
}

function street(b){
  const d=elevation(b,wall(0,0,-24*Math.PI/180));
  d.box('graniteSetts',0xb2a392,4,-.14,20,120,.28,200);
  for(const {line:[a,q]} of [...fronts,lines[86]]){
    const {f,w}=segment(b,a,q);
    f.box('paving',0xc9b6a9,w/2,.021,2.14,w,.045,4.32);
    f.box('bandStone',0x8d8175,w/2,.04,4.27,w,.045,.21);
  }
  garden(b);
  const gardenEdge=wall(-2.45,25.3,-.414);
  for(const u of [7,9.4,11.8,14.2,16.6,19,21.4,23.8,26.2]){
    shrub(b,(x,y,z)=>gardenEdge(x+u,y,z+11.2),'po-bed-'+u,'bank');
  }
  for(const [x,z] of [[57.6,22.6],[58.6,24.8],[59.6,27],[60.6,29.2],[61.6,31.4],[62.6,33.6]]){
    shrub(b,wall(x,z,1.17),'po-border-'+z,'hedge');
  }
  const path=[[-48,-62],[-43,-31],[-35,0],[-24,20],[7,62],[35,103]];
  for(let i=1;i<path.length;i++){
    const {f,w}=segment(b,path[i-1],path[i]);
    f.box('limestoneFlags',0xc7bca9,w/2,.009,0,w,.026,3.17);
    for(const s of [-1,1])f.box('bandStone',0x746b5f,w/2,.019,s*1.7,w,.01,.16);
  }
  for(const [x,z] of [[-3.9,-29.4],[.72,-30.3],[5.21,-31.17]]){
    const f=elevation(b,wall(x,z,-.21));
    for(const s of [-1,1]){
      f.box('metal',iron,s*.79,.262,0,.082,.524,.54);
      f.box('metal',iron,s*.79,.668,-.21,.066,.57,.075);
    }
    for(let i=0;i<4;i++)f.box('boards',0x846143,0,.53,i*.132-.185,2.12,.06,.12);
    for(let i=0;i<2;i++)f.box('boards',0x855c39,0,.72+i*.19,-.21,2.12,.16,.052);
  }
  for(const [x,z] of [[-19.9,19.1],[1.73,26.5],[18.4,31.1],[26.1,34.5],[28.5,34.98]]){
    turn(b,x,z,[[0,.265],[.23,.25,0x544c44],[.26,.17,iron],[.84,.123,iron],[.93,.159,iron],[1.02,0,iron]]);
  }
  // Continue the context across the horizon. No addresses or detailed
  // placement claims are made beyond the 120 × 200 m pavement.
  d.box('graniteSetts',0xa99b8a,4,-.33,20,315,.54,395);
  const road=[[-11.7,-136],[10.8,-77],[32,-21],[40,2],[50.5,30],[53,38],[83,108],[104,158]];
  for(let i=1;i<road.length;i++){
    const {f,w}=segment(b,road[i-1],road[i]),y=.016+i*.002;
    f.box('asphalt',0x777675,w/2,y,0,w+.42,.025,7.94);
    for(const s of [-1,1]){
      f.box('bandStone',0xa99d88,w/2,.048,4*s,w,.1,.24);
      f.box('skim',0xe7e0ce,w/2,.04,3.49*s,w,.014,.11);
      for(const pair of [-1,1])f.box('metal',iron,w/2,5.94,s*1.57+pair*.37,w,.027,.032);
      f.box('bandStone',0x988b80,w/2,.033,4.94*s,w,.046,.225);
    }
    if(i===4)for(let j=0;j<13;j++)f.box('skim',0xe7e4d9,w*.58,.047,(j-6)*.51,3.64,.014,.29);
    const n=Math.ceil(w/22);
    for(let j=0;j<n;j++){
      const u=(j+(i===3?.937:.24))*w/n;
      f.box('metal',iron,u,6.06,0,.029,.032,10.34);
      for(const s of [-1,1]){
        const z=s*5.1;
        f.box('metal',iron,u,3.21,z,.143,6.42,.143);
        f.box('metal',iron,u,.72,z,.264,1.44,.264);
        f.box('metal',iron,u,5.85,z-s*.51,.091,.09,1.15);
        f.box('glass',0xf6e6bd,u,5.59,z-s*1.08,.34,.53,.34);
        f.box('metal',iron,u,5.83,z-s*1.08,.48,.13,.48);
      }
    }
  }
}

// Broad wall panels share a vertical wash. Split the planes so runoff near
// arrises and splashback at the foot survive either renderer's interpolation.
function weathered(batch){
  function quad(m,c,a,b,d,e,s){
    const width=Math.hypot(b[0]-a[0],b[2]-a[2]),h=e[1]-a[1];
    if(!['render','dressedCourse','bandStone'].includes(m)||h<.85||width<.65||
      b[1]!==a[1]||e[0]!==a[0]||e[2]!==a[2]||d[0]!==b[0]||d[2]!==b[2])
      return batch.quad(m,c,a,b,d,e,s);
    const n=Math.ceil(width/.245);
    function sample(i,y){
      const u=i/n,x=a[0]+(b[0]-a[0])*u,z=a[2]+(b[2]-a[2])*u,v=a[1]+y;
      const edge=Math.min(u,1-u)*width,wet=.5+.25*Math.sin(x*3+z*9)+.25*Math.cos(x*11-z*13);
      const tone=.949+.024*Math.sin(1.9*x+2.5*z+.87*y)+.031*Math.cos(z-x+y*.26)
        -(.23+.16*wet)*Math.exp(-v*2.56)-.12*Math.exp(-edge*4)
        -(.17+.14*wet)*Math.exp((y-h)*(2.31-wet))-.078*wet*wet;
      return {p:[x,v,z],tone};
    }
    const heights=[0,.13,.38];
    for(let y=.75;y<h-.45;y+=.85)heights.push(y);
    heights.push(h-.28,h-.08,h);
    let row=heights.map(y=>sample(0,y));
    for(let i=1;i<=n;i++){
      const next=heights.map(y=>sample(i,y));
      for(let j=1;j<heights.length;j++){
        const corners=[row[j-1],next[j-1],next[j],row[j]];
        batch.quad(m,c,...corners.map(q=>q.p),corners.map(q=>q.tone));
      }
      row=next;
    }
  }
  return {quad,part:batch.part};
}

export function compose({materials=true}={}){
  const library=materials?civicLibrary():null, group=new T.Group(),parts={};
  function layer(name,draw,asset){
    const b=construction(),g=new T.Group();
    g.name=name;
    if(asset)g.userData.assetId='landmark.sk.presov.'+asset;
    draw(asset?weathered(b):b);
    b.finish(g,library?.regular,{label:name});
    library?.apply(g);
    for(const mesh of g.children)if(mesh.name.endsWith(' · glass')){
      mesh.material.roughness=.154;
      mesh.material.metalness=.23;
    }
    group.add(g);parts[name]=g;
  }
  layer('Hlavná',street);
  layer('Street fronts',b=>{
    for(const h of fronts){b.part(h.id);buildFront(b,h)}
    b.part('po-museum-returns');museumReturns(b);
    b.part('po-backdrop');
    for(const [line,bays] of [
      [[[.53,-80.3],[-14.6,-121.7]],12],
      [[[-29,-69.5],[.53,-80.3]],8],
      [[[-56.2,-37.1],[-54.6,-28.58]],3],
      [[[-73.5,-35],[-75.9,-51]],5],
      [[[2.6,-125.3],[17.6,-87.2]],11],
      [[[-14.6,-121.7],[-29.1,-162.4]],10],
      [[[-11.8,-164],[2.6,-125.3]],10],
      [[[-29.1,-162.4],[-11.8,-164]],5],
      [[[94.7,91.7],[110,131]],11],
    ]){
      const a=elevation(b,edge(...line)),w=Math.hypot(line[1][0]-line[0][0],line[1][1]-line[0][1]);
      a.box('render',0xe6c99d,w/2,5.72,-3.9,w,11.44,7.8);
      for(const y of [.5,4.22,7.64,10.95,11.3])a.box('bandStone',0xd8c9a9,w/2,y,0,w,.17,.42);
      for(let j=0;j<bays;j++)for(const y of [2.54,5.86,9.3]){
        const u=(j+.5)*w/bays;
        a.pane('glass',0x584d42,u,y,.04,1.2,1.9);
        a.box('bandStone',0xeedcbd,u,y-1,.04,1.59,.12,.28);
        a.box('joinery',0xc8aa83,u,y,.07,.06,1.92,.09);
      }
      for(let j=0;j<=bays;j++){
        const u=w*j/bays;
        a.box('skim',0xe3d3b9,u,5.62,.083,.279,11.24,.207);
        a.box('bandStone',0xc6a583,u,10.81,.136,.46,.43,.365);
      }
      a.box('clay',0x984c38,w/2,11.68,-3.89,w+.24,.66,8.14);
    }
  });
  layer('Sv. Mikuláš',buildMikulas,'mikulas');
  layer('Rákociho palác',buildPalac,'palac');
  layer('Svätá Trojica',buildTrojica,'trojica');
  const park=new T.Group();group.add(park);parts.Trees=park;
  const kinds=['lime','oak','lime'].map((kind,i)=>gardenTree(kind,i,0,0,1));
  trees.forEach(([x,z],i)=>{
    const tree=kinds[i%3].clone();
    tree.position.set(x,.08,z);tree.rotation.y=i*2.39996;
    tree.scale.multiplyScalar(i===0?3.82:6.67+(i*47%11)*.43);
    park.add(tree);
  });
  return {group,parts,dispose(){
    library?.dispose();
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
  }};
}
