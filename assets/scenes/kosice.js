// Hlavné námestie. 200 × 200 m in the MP-180 study frame, Y up, north -Z.
import * as T from 'three';
import {construction} from '../architecture/batch.js';
import {sample} from '../architecture/resolve.js';
import {archedShops} from '../architecture/arched-shops.js';
import {buildFront,resolveFront} from '../architecture/townhouse.js';
import {elevation,turn,wall,hip} from '../architecture/stonework.js';
import {buildElisabeth,elisabeth} from '../architecture/ke-elisabeth.js';
import {michaelId,buildMichael} from '../architecture/ke-michael.js';
import {civicLibrary} from '../materials/civic.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {shrub} from '../vegetation/shrubs.js';
import {trees,lawns} from '../../places/sk/localities/kosice/plan.js';
import {houses} from '../../places/sk/localities/kosice/fronts.js';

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
  // Keep the paving slab above the crypt crown. Its top stays at y = 0.
  d.box('graniteSetts',0xb5a999,44,-.14,-9,200,.28,200);
  // Extend the street paving around the exposed corners of Alžbetina.
  for(const h of houses.filter(h=>['ke-30','ke-32'].includes(h.id))){
    const [[x,z],[X,Z]]=h.line,a=Math.atan2(Z-z,X-x),s=h.returnWall;
    const point=wall(s>0?X:x,s>0?Z:z,a);
    const f=elevation(b,(u,y,d)=>point(s*d,y,-u));
    f.box('paving',0xb8ab96,h.depth/2,.013,1,h.depth,.035,2.14);
    f.box('bandStone',0x80736b,h.depth/2,.038,2.14,h.depth,.028,.17);
    for(const u of [5.25,13.77,20.66]){
      f.box('skim',0xe6cfac,u,1.83,.285,2.79,3.65,.39);
      f.box('joinery',0x5e4033,u,1.59,.502,2.52,3.18,.19);
      for(const t of [-1,1]){
        f.pane('glass',0x33444a,u+t*.574,1.69,.602,1.039,2.62);
        f.box('joinery',0x4b3832,u+t*.567,.63,.621,1.16,.147,.13);
      }
      f.box('joinery',s>0?0x7f3024:0x464637,u,3.48,.48,2.72,.43,.32);
    }
  }
  // Join adjacent parcels on the same mitre line. Independent square
  // ends used to overlap or leave dark triangles where a frontage turns.
  const streets=houses.filter(h=>!h.id.startsWith('ke-M'));
  const normals=new Map();
  for(const {line} of streets){
    const [[x,z],[X,Z]]=line,w=Math.hypot(X-x,Z-z);
    for(const pt of line){
      const key=pt.join(','),nx=(z-Z)/w,nz=(X-x)/w,prev=normals.get(key);
      if(!prev)normals.set(key,{x:nx,z:nz});
      else{
        const k=1+nx*prev.x+nz*prev.z;
        normals.set(key,{x:(nx+prev.x)/k,z:(nz+prev.z)/k,joined:true});
      }
    }
  }
  for(const {line} of streets){
    const ends=line.map(p=>normals.get(p.join(',')));
    const edge=(i,t,y)=>[line[i][0]+t*ends[i].x,y,line[i][1]+t*ends[i].z];
    for(const [mat,tint,inside,outside,low,high] of [
      ['paving',0xd3c6b1,-.01,4.57,-.004,.022],
      ['bandStone',0x766e65,4.41,4.63,.02,.0395],
      ['bandStone',0x766e65,5.13,5.35,-.002,.0395]
    ]){
      const cross=(i,j)=>[edge(i,inside,j),edge(i,outside,j)];
      const [a,c]=cross(0,high),[d,e]=cross(1,high);
      const [A,C]=cross(0,low),[D,E]=cross(1,low);
      b.quad(mat,tint,a,c,e,d);
      b.quad(mat,tint,a,d,D,A);
      b.quad(mat,tint,c,C,E,e);
      if(!ends[0].joined)b.quad(mat,tint,a,A,C,c);
      if(!ends[1].joined)b.quad(mat,tint,d,e,E,D);
    }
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

// The returns of 30 and 32 continue beyond the mapped Hlavná frontages.
// Keep the inferred Alžbetina sections unnumbered and out of the survey.
function streetEnd(b,a){
  const s=a.returnWall,start=s>0?a.width:0,pt=wall(a.x,a.z,a.angle);
  const edge=u=>{
    const [x,,z]=pt(start,0,-a.depth-u);
    return [x,z];
  };
  for(let j=0;j<2;j++){
    const pair=[edge(j*11.43),edge((j+1)*11.43)];
    buildFront(b,{type:s<0?'merchant':'plain',shop:true,bays:j?4:5,
      trim:s<0?0xeee2cf:0xba7361,storey:s<0?3.63:4.12,
      paint:s<0?[0xd5a57f,0xd6bd97][j]:[0xf2debd,0xefdcc8][j],
      line:s>0?pair:pair.reverse(),ground:3.77,depth:7.6,seed:47+j+s*3});
  }
  const lane=elevation(b,(u,y,d)=>pt(start+s*d,y,-u));
  lane.box('paving',0xcbbfae,a.depth+11.43,.013,1,22.86,.035,2.14);
  lane.box('bandStone',0x8e8071,a.depth+11.43,.04,2.14,22.86,.027,.17);
  for(const u of [8.29,26.2,41.2]){
    const [x,,z]=lane.point(u,0,2.35);
    turn(b,x,z,[[0,.177],[.211,.23,iron,'metal'],[.92,.137,iron,'metal'],[1.13,.099,iron,'metal'],
      [4.812,.042,iron,'metal'],[4.99,.092,iron,'metal'],[5.18,.012,iron,'metal']],10);
    lane.ring('metal',iron,u+.229,4.47,2.35,.239,.044,20);
    lane.strip('metal',iron,[u,4.73],[u+.62,4.73],2.35,.066);
    const [v,,w]=lane.point(u+.621,0,2.35);
    turn(b,v,w,[[3.89,.022],[4.011,.165,iron,'metal'],[4.457,.248,0xebd4a9,'enamel'],
      [4.497,.304,iron,'metal'],[4.661,.061,iron,'metal'],[4.749,.028,iron,'metal']],6);
    for(const side of [-1,1])
      lane.strip('metal',iron,[u+.621+.158*side,4.016],[u+.621+.238*side,4.468],2.507,.036);
  }
}

// Context for three views whose stations are west of the study boundary.
// Continue the two return walls on the same chords, then narrow the street.
// Only the core square uses surveyed plots. These shops have no address IDs.
function westernApproach(b){
  const d=elevation(b);
  d.box('graniteSetts',0xb5a999,-77,-.14,26,42,.28,66);
  for(const house of houses.filter(h=>['ke-30','ke-32'].includes(h.id))){
    const a=resolveFront(house),s=a.returnWall,north=s<0;
    const [x,,z]=wall(a.x,a.z,a.angle)(north?0:a.width,0,-a.depth-22.86);
    const end=u=>[x-u,z+(north?.401:.274)*u];
    const lengths=north?[0,12.6,26.68,39.85]:[0,16.4,35.28,46.55];
    for(let j=0;j<3;j++){
      const pair=[end(lengths[j]),end(lengths[j+1])];
      const spec=buildFront(b,{type:north?(j?'plain':'merchant'):'plain',
        line:north?pair.reverse():pair,shop:true,bays:north?[5,5,4][j]:[6,7,4][j],
        depth:8.1,levels:north&&!j?2:3,seed:136+s*17+j,ground:north?3.69:4.18,
        storey:north?3.646:4.13,trim:north?0xf4e7ca:0xb9685c,
        paint:north?[0xdfb872,0xd1a381,0xf3e4cf][j]:[0xf5e7db,0xe7d0ac,0xd3b599][j]});
      const pt=wall(spec.x,spec.z,spec.angle),f=elevation(b,pt),w=spec.width;
      f.box('paving',0xb5a78f,w/2,.015,1,w,.036,2.12);
      f.box('bandStone',0x766e5f,w/2,.033,2.09,w,.07,.153);
      if(!north)for(let i=0;i<=spec.bays;i++){
        const u=i*w/spec.bays;
        f.box('skim',spec.trim,u,spec.eave/2,.088,.176,spec.eave,.145);
        for(const y of [4.11,8.23,spec.eave-.32])
          f.box('skim',spec.trim,u,y,.149,.289,.217,.226);
      }
      for(let i=0;i<2;i++){
        const u=w*(.247+.51*i);
        f.box('joinery',0x634534,u,3.14,.544,.066,.086,.969);
        for(const t of [-1,1])f.box('metal',iron,u,2.956,.641+t*.219,.034,.328,.033);
        f.box('boards',i?0x774837:0x405244,u,2.667,.64,.111,.517,.831);
      }
      if(j===2)continue;
      const u=w*(north?.57:.438),[lx,,lz]=pt(u,0,2.24);
      turn(b,lx,lz,[[0,.175],[.17,.202,iron,'metal'],[.313,.154,iron,'metal'],
        [1.14,.113,iron,'metal'],[1.21,.156,iron,'metal'],[1.264,.072,iron,'metal'],
        [3.823,.052,iron,'metal'],[3.913,.132,iron,'metal'],[4.017,.072,iron,'metal'],
        [4.134,.166,iron,'metal'],[4.816,.32,0xebd6a8,'enamel'],[4.884,.361,iron,'metal'],
        [5.127,.079,iron,'metal'],[5.275,.016,iron,'metal']],6);
      for(let k=0;k<6;k++){
        const g=elevation(b,wall(lx,lz,k*Math.PI/3));
        g.strip('metal',iron,[.144,4.103],[.286,4.873],.049,.069);
      }
    }
  }
}

// Address-specific masonry on the shared frontage, measured along its chord.
function streetFront(b,house){
  const a=buildFront(b,house),{width:w,ground:y,eave:h,trim}=a;
  if(a.archedShops)archedShops(b,a);
  if(a.id==='ke-30'||a.id==='ke-32')streetEnd(b,a);
  const f=elevation(b,wall(a.x,a.z,a.angle)),u=w/2;
  if(a.id==='ke-28'){
    const step=w/a.bays;
    for(let j=0;j<3;j++){
      const at=step*(j+.5);
      f.arch('glass',0x3c403d,at,.118,.439,2.33,3.878,.941,.209,trim,false);
      f.box('joinery',iron,at,1.709,.471,.086,3.407,.071);
      f.box('joinery',iron,at,2.871,.489,2.41,.091,.077);
    }
    for(const t of [-1,1]){
      f.box('skim',trim,u+1.964*t,2.071,.531,.322,4.139,.682);
      for(const j of [0,1,2,3,4]){
        const x=u+t*(j+.5)*step;
        f.box('skim',trim,x,7.564,.181,.212,4.627,.289);
        f.box('skim',trim,x,9.749,.207,.44,.297,.297);
      }
      for(let j=0;j<24;j++){
        const p=i=>[u+t*5.267*i/24,h+.177+2.21*Math.cos(i*Math.PI/48)**4];
        const l=p(j),r=p(j+1);
        f.quad('render',0xe2b6a5,[l[0],h-.081,.124],[r[0],h-.081,.124],[...r,.124],[...l,.124]);
        f.strip('skim',trim,l,r,.244,.169);
        f.quad('bandStone',stone,[...l,.307],[...r,.307],[...r,-.383],[...l,-.383]);
      }
      f.ring('skim',trim,u+t*.842,h+.973,.27,.304,.14,16);
      f.strip('skim',trim,[u+t*1.241,h+.806],[u+t*1.902,h+.391],.279,.114);
    }
    f.ring('skim',trim,u,h+1.185,.239,.617,.129,24);
    f.ring('bandStone',0xad8c71,u,h+1.185,.216,.259,.513,20);
    f.box('metal',iron,u,2.392,.521,.112,4.17,.139);
    for(const s of [-1,1])for(const j of [0,1,2]){
      const x=u+s*.528;
      f.box('boards',0x654934,x,.719+j*.944,.309,.856,.77,.097);
    }
  }
  if(a.id==='ke-34'){
    const v=y+a.storey+.103;
    f.box('bandStone',trim,u,v,.53,w*.425,.18,1.213);
    for(const h of [.19,.971])f.box('metal',iron,u,v+h,1.098,w*.423,.045,.053);
    for(let j=-12;j<=12;j++){
      f.box('metal',iron,u+j*w*.0174,v+.574,1.095,.028,.92,.033);
      if(j%2===0)f.ring('metal',iron,u+j*w*.0174,v+.623,1.123,.158,.023,12);
    }
    for(const t of [-1,1]){
      f.box('metal',iron,u+t*w*.209,v+.974,.597,.046,.053,1.074);
      f.box('bandStone',trim,u+t*1.807,v-.233,.437,.233,.411,.864);
    }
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
  layer('Hlavná',b=>{
    for(const h of houses){
      b.part(h.id);
      streetFront(b,h);
    }
  });
  layer('Alžbetina · context',westernApproach);
  layer('St Michael',buildMichael).userData.assetId=michaelId;
  layer('Urban Tower',urbanTower);
  layer('St Elisabeth',buildElisabeth).userData.assetId=elisabeth.assetId;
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

// Local, range-limited fill in the enclosed rooms. Shares the same
// origins for the orbit scene and the photographic comparisons.
export function cathedralLights(){
  // Split the warm pool across the two crowns. The medallion is lit
  // from the side of the nave, clear of its gilded face.
  return [[38.95,6.96,-9.5,0xffddb1,26,12],[38.95,3.13,-9.5,0xffe2bd,2.4,7],[42,12,-6.1,0xe6f1ff,72,14],
    [52.3,9.6,-6.3,0xffdfab,30,11],[61,8,-9.5,0xffebc3,71,10],
    [49,-2.4,-19,0xffd3a5,9,5],[18,37.5,-22,0xc7e2ff,12,5]]
    .map(([x,y,z,tint,power,range])=>{
      const lamp=new T.PointLight(tint,power,range);
      lamp.position.set(x,y,z);
      return lamp;
    });
}
