// Prešov, Hlavná. Y up, +X east, +Z south. See places/sk/localities/presov.
import * as T from 'three';
import {construction} from '../architecture/batch.js';
import {buildFront} from '../architecture/townhouse.js';
import {buildMikulas,buildPalac,buildTrojica,edge} from '../architecture/presov.js';
import {elevation,turn,wall} from '../architecture/stonework.js';
import {civicLibrary} from '../materials/civic.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {trees,promenade} from '../../places/sk/localities/presov/plan.js';
import {lines} from '../../places/sk/localities/presov/lines.js';

export const shots={
  overview:{title:'Hlavná',label:'The square from the south',eye:[66,95,127],target:[2,10,1],fov:52,ref:186115450},
  mikulas:{title:'Sv. Mikuláš',label:'A · From the park',eye:[25.2,1.68,68.8],target:[-5,26,2],fov:54,ref:186115445},
  palac:{title:'Rákociho palác',label:'B · Across Hlavná',eye:[31.6,1.68,-4],target:[48.3,6.56,-11.3],fov:48,ref:64027609},
  trojica:{title:'Svätá Trojica',label:'C · Looking north',eye:[37,1.68,-20.5],target:[4,12,-47],fov:49,ref:109479227},
  choir:{title:'Sv. Mikuláš',label:'Eastern chapels',eye:[54,1.68,25],target:[0,17,-4],fov:57,ref:116626982},
  attic:{title:'Rákociho palác',label:'Renaissance parapet',eye:[30,1.68,-19.1],target:[48,6.9,-10],fov:48,ref:86568983},
  lantern:{title:'Svätá Trojica',label:'From the school',eye:[-29,1.68,-19],target:[1,12,-44],fov:52,ref:186273092},
  west:{title:'Sv. Mikuláš',label:'West entrance',eye:[-42,1.7,2],target:[-23,7,-.6],fov:53,ref:186115449},
  north:{title:'Sv. Mikuláš',label:'North aisle',eye:[-22,1.7,-32],target:[-2,8,-14],fov:59,ref:165736058},
  south:{title:'Rákociho palác',label:'Towards No. 84',eye:[44,1.67,14],target:[49,6,-9.7],fov:42,ref:110097374},
  portal:{title:'Rákociho palác',label:'Museum entrance',eye:[41,1.68,-10.3],target:[47.7,3.27,-12.87],fov:61,ref:64027609},
  flank:{title:'Svätá Trojica',label:'North end',eye:[9,1.7,-83],target:[-.5,8,-60],fov:58,ref:109479227},
  passage:{title:'Medzi kostolmi',label:'Between the churches',eye:[35,1.7,-22],target:[-4,12,-24],fov:66,ref:165736058},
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
  front(n,lines[n].line,t,b,tint[c],{ground:n>87?4.75:4.12});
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
  const road=[[10.8,-77],[32,-21],[40,2],[50.5,30],[53,38],[83,108]];
  for(let i=1;i<road.length;i++){
    const {f,w}=segment(b,road[i-1],road[i]),y=.016+i*.002;
    f.box('skim',0x5c5a57,w/2,y,0,w+.42,.025,7.94);
    for(const s of [-1,1]){
      f.box('bandStone',0xa99d88,w/2,.048,4*s,w,.1,.24);
      f.box('skim',0xe7e0ce,w/2,.04,3.49*s,w,.014,.11);
      f.box('metal',iron,w/2,5.94,s*.42,w,.033,.032);
    }
    if(i===3)for(let j=0;j<13;j++)f.box('skim',0xe7e4d9,w*.58,.047,(j-6)*.51,3.64,.014,.29);
    const n=Math.ceil(w/22);
    for(let j=0;j<n;j++){
      const u=(j+.18)*w/n;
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

export function compose({materials=true}={}){
  const library=materials?civicLibrary():null, group=new T.Group(),parts={};
  function layer(name,draw,asset){
    const b=construction(),g=new T.Group();
    g.name=name;
    if(asset)g.userData.assetId='landmark.sk.presov.'+asset;
    draw(b);b.finish(g,library?.regular,{label:name});library?.apply(g);
    group.add(g);parts[name]=g;
  }
  layer('Hlavná',street);
  layer('Street fronts',b=>fronts.forEach(h=>{b.part(h.id);buildFront(b,h)}));
  layer('Sv. Mikuláš',buildMikulas,'mikulas');
  layer('Rákociho palác',buildPalac,'palac');
  layer('Svätá Trojica',buildTrojica,'trojica');
  const park=new T.Group();group.add(park);parts.Trees=park;
  const kinds=['lime','oak','lime'].map((kind,i)=>gardenTree(kind,i,0,0,1));
  trees.forEach(([x,z],i)=>{
    const tree=kinds[i%3].clone();
    tree.position.set(x,.08,z);tree.rotation.y=i*2.39996;
    tree.scale.multiplyScalar(5.7+(i*47%11)*.38);
    park.add(tree);
  });
  return {group,parts,dispose(){
    library?.dispose();
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
  }};
}
