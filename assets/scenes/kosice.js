// Hlavné námestie. 200 × 200 m in the MP-180 study frame, Y up, north -Z.
import * as T from 'three';
import {construction} from '../architecture/batch.js';
import {sample} from '../architecture/resolve.js';
import {buildFront} from '../architecture/townhouse.js';
import {elevation,turn,wall,hip} from '../architecture/stonework.js';
import {buildElisabeth} from '../architecture/ke-elisabeth.js';
import {civicLibrary} from '../materials/civic.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {shrub} from '../vegetation/shrubs.js';
import {trees,lawns} from '../../kosice/plan.js';
import {houses} from '../../kosice/fronts.js';

export const square={id:'ke-square',en:'Cathedral square',sk:'Hlavné námestie',year:2026,centre:[44,0,-9],size:200};
export const shots={
  square:{title:'Cathedral square',eye:[7,80,76],target:[41,19,-8],fov:47,refs:['WM-10959273','WM-11372359','IM-74111']},
  south:{title:'South transept',eye:[31,2.3,43],target:[38,15,-6],fov:63,refs:['WM-192132','WM-130153898','WM-11119443']},
  west:{title:'Alžbetina approach',eye:[-28,2.6,5.2],target:[24,17,-10],fov:66,refs:['WM-11314642','WM-11395408','WM-99548774']},
  market:{title:'Hlavná · 32–40',eye:[9,2.1,-41],target:[-13.5,6,-26],fov:46,refs:['WM-198134030','WM-43630802','WM-44141739','WM-48787420']},
  palace:{title:'Archbishop’s palace',eye:[41,2,20],target:[12,6,36],fov:43,refs:['WM-48773863','WM-131443838','WM-48788195']},
  east:{title:'Hlavná · 31–39',eye:[64,2.1,-34],target:[84,6.5,-18],fov:47,refs:['WM-44139084','WM-62880153','WM-62880868']},
  nave:{title:'Nave to altar',eye:[26,1.68,-9.5],target:[59,9,-9.5],fov:61,refs:['WM-43591043','WM-41185467']},
  organ:{title:'Organ gallery',eye:[51,1.68,-9.5],target:[24,8,-9.5],fov:62,refs:['FM-335231','FM-335233']},
};
const stone=0xd2bfa3,roof=0x804733,iron=0x373836;
function chapel(b){
  const rot=-.36,pt=wall(59.4,32.17,rot),f=elevation(b,pt);
  f.box('skim',0xeee7d5,0,5.2,0,15.05,10.4,8.31);
  hip(f,'glazedScale',0xe4debf,0,0,15.33,8.72,10.42,6.56,15.2);
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++){
      const g=elevation(b,(x,y,d)=>pt(i*4.54+x,y,s*(4.18+d)));
      g.arch('glass',0x394648,0,2.16,.04,1.9,6.94,1.7,.17,stone);
      g.box('bandStone',stone,0,5.3,.16,.081,6,.22);
      g.box('bandStone',stone,2.25,4.52,.25,.48,9.04,.72);
    }
    const g=elevation(b,(x,y,d)=>pt(s*(7.54+d),y,x));
    const top=[0,16.96,.01];
    g.quad('skim',0xe1d8bf,[-4.16,10.36,.01],[4.16,10.36,.01],top,top);
    g.arch('joinery',0x39291d,0,.07,.12,2.09,4.36,1.55,.23,stone);
    g.ring('bandStone',0x776857,0,8,.14,1.03,.19,18);
    for(let i=-1;i<=1;i++)g.arch('glass',iron,i*.57,11.2,.12,.36,1.45,.39,.06,stone);
    for(const k of [-1,1])g.box('bandStone',stone,3.65*k,4.3,.31,.56,8.6,.61);
  }
  f.box('bandStone',stone,-6.4,16,0,2.56,4.94,2.69);
  for(const s of [-1,1])f.pane('glass',iron,-6.4,16.6,s*1.36,.76,1.75);
  hip(f,'glazedScale',0xeed885,-6.4,0,3.2,3.18,18.5,2.27,2.63);
  f.box('metal',iron,-6.4,21.1,0,.09,1.53,.09);
  f.box('metal',iron,-6.4,21.44,0,.88,.085,.1);
}
function urbanTower(b){
  const pt=wall(39.65,-51.23,-.35),f=elevation(b,pt);
  f.box('skim',0xf0eadb,0,14.9,0,11.36,29.8,11.36);
  hip(f,'clay',roof,0,0,12.15,12.15,29.8,14.2,.02);
  for(let j=0;j<4;j++){
    const a=-.35+Math.PI*j/2;
    const g=elevation(b,wall(39.65-5.7*Math.sin(a),-51.23+5.7*Math.cos(a),a));
    for(const y of [10.8,20.2,29.32])g.box('bandStone',0x99836a,0,y,.075,11.74,.24,.41);
    for(const y of [6.1,14.3,23.16])g.arch('boards',0x3b3126,0,y,.06,y>22?1.91:.89,y>22?3.75:1.68,.69,.13,stone,false);
    for(let i=-2;i<=2;i++){
      g.box('bandStone',stone,i*3.33,1.56,1.92,.58,3.12,.66);
      g.box('bandStone',0xc5b191,i*3.33,3.06,1.92,.87,.22,.83);
    }
    g.quad('clay',roof,[-7.14,3.23,2.61],[7.14,3.23,2.61],[5.69,5,.01],[-5.69,5,.01]);
    g.box('skim',0xe4ddc8,0,3.19,1.87,14.2,.39,.73);
  }
  f.box('metal',iron,0,44,0,.15,2.33,.15);
}

function landscape(b){
  const d=elevation(b);
  d.box('graniteSetts',0xb5a999,44,-.76,-9,200,1.52,200);
  // Continuous borders along the two building lines, preserving the crossings.
  for(const a of houses.filter(h=>!h.id.startsWith('ke-M'))){
    const [[x,z],[X,Z]]=a.line,w=Math.hypot(X-x,Z-z);
    const f=elevation(b,wall(x,z,Math.atan2(Z-z,X-x)));
    f.box('paving',0xd3c6b1,w/2,.009,2.28,w,.026,4.58);
    for(const v of [4.52,5.24])f.box('bandStone',0x766e65,w/2,.03,v,w,.019,.22);
  }
  for(const [id,path] of Object.entries(lawns)){
    const points=path.map(([x,z])=>new T.Vector2(x,z));
    const top=path.map(([x,z])=>[x,.13,z]);
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(points,[]))b.quad('turf',0x869645,top[i],top[k],top[j],top[j]);
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i],[X,Z]=path[(i+1)%path.length],w=Math.hypot(x-X,z-Z);
      if(w<.1)continue;
      const f=elevation(b,wall(x,z,Math.atan2(Z-z,X-x)));
      f.box('bandStone',0x9e9480,w/2,.09,0,w,.18,.18);
      if(['955814827','955814828','955814830'].includes(id)){
        f.box('metal',iron,w/2,.96,0,w,.042,.043);
        f.box('metal',iron,w/2,.41,0,w,.032,.044);
        for(let u=0;u<w;u+=.26)f.pane('metal',iron,u,.62,0,.033,.95);
      }
    }
  }
  for(let i=0;i<11;i++){
    const x=i<5?42+i*3.85:17+(i-5)*2,z=i<5?48+i*1.7:-74+(i-5)*1.7;
    shrub(b,wall(x,z,.38),'ke-bed-'+i,i%3?'hedge':'bank');
  }
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
    const z=-91+i*23,x=(j?78:2)+z*.368;
    if((!j&&i===4)||(j&&i===3))continue;
    turn(b,x,z,[[0,.23],[.42,.24,iron,'metal'],[.68,.12,iron,'metal'],[4.3,.059,iron,'metal'],
      [4.55,.24,iron,'metal'],[5.08,.33,0xecdfbb,'enamel'],[5.37,.015,iron,'metal']],6);
  }
  for(const [x,z] of [[31,23],[36,19],[71,13],[9,-65],[14,-68],[26,-78]]){
    const f=elevation(b,wall(x,z,-.34));
    for(let i=0;i<4;i++)f.box('boards',0x926241,0,.51,i*.12,2.26,.075,.1);
    for(const u of [-.84,.84])f.box('metal',iron,u,.26,.15,.11,.52,.47);
  }
}

export function compose({materials=true}={}){
  const library=materials?civicLibrary():null;
  const group=new T.Group(),parts={};
  function layer(name,draw){
    const b=construction(),g=new T.Group();
    g.name=name;
    draw(b);
    b.finish(g,library?.regular,{label:name});library?.apply(g);
    group.add(g);parts[name]=g;
    return g;
  }
  layer('Square',landscape);
  layer('Hlavná',b=>houses.forEach(h=>buildFront(b,h)));
  layer('St Michael',chapel);
  layer('Urban Tower',urbanTower);
  layer('St Elisabeth',buildElisabeth);
  const park=new T.Group();group.add(park);parts.Trees=park;
  // Reuse three crowns across the mapped positions. Sizes and species are illustrative.
  const kinds=['lime','oak','lime'].map((kind,i)=>gardenTree(kind,i,0,0,1));
  trees.forEach(([x,z],i)=>{
    const tree=kinds[i%3].clone();
    tree.position.set(x,.1,z);tree.rotation.y=i*2.39996;
    tree.scale.multiplyScalar((i>=26?3.5:6.4)+sample(i,'street')*3.3);
    park.add(tree);
  });
  return {group,parts,dispose(){
    library?.dispose();
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
  }};
}
