// Hlavné námestie. 200 × 200 m in the MP-180 study frame, Y up, north -Z.
import * as T from 'three';
import {construction} from '../architecture/batch.js';
import {sample} from '../architecture/resolve.js';
import {buildFront,resolveFront} from '../architecture/townhouse.js';
import {elevation,turn,wall,hip} from '../architecture/stonework.js';
import {buildElisabeth,elisabeth} from '../architecture/ke-elisabeth.js';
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
function chapel(b){
  const rot=-.36,pt=wall(59.4,32.17,rot),f=elevation(b,pt);
  f.box('skim',0xeee7d5,0,5.2,0,15.05,10.4,8.31);
  hip(f,'diamondSlate',0xffffff,0,0,15.33,8.72,10.42,6.56,14.94);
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
    if(s===-1){
      // West window and the projecting porch in front of the gable.
      g.ring('glass',0x282d32,0,8,.174,.47,.94,24);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        g.ring('bandStone',stone,.51*Math.cos(a),8+.51*Math.sin(a),.202,.25,.071,12);
      }
      for(const t of [-1,1]){
        g.box('dressedCourse',0xae9d89,t*3.38,3.1,.92,.88,6.18,1.98);
        g.box('bandStone',stone,t*3.38,6.1,.97,1.06,.29,2.27);
        g.arch('dressedCourse',0xa79b87,2.08*t,1.33,.089,.863,3.41,.89,.124,stone);
        for(let i=0;i<16;i++){
          const p=v=>[t*3.03*(2*Math.cos(v*Math.PI/3)-1),6.17+5.76*Math.sin(v*Math.PI/3)/.866];
          const a=p(i/16),c=p((i+1)/16);
          g.quad('dressedCourse',0x9a8b7b,[...a,.011],[...c,.011],[...c,2.04],[...a,2.04]);
          g.quad('dressedCourse',stone,[...a,2.04],[...c,2.04],[c[0],13.86,2.04],[a[0],13.86,2.04]);
          g.strip('bandStone',0xb8a188,a,c,2.081,.28);
        }
        // Close both spandrels up to the sloping shoulders of the bell stage.
        g.quad('dressedCourse',0xbcae99,[t*3.03,6.13,0],[t*3.03,6.13,2.04],
          [t*3.03,13.86,2.04],[t*3.03,13.86,0]);
        g.quad('dressedCourse',stone,[t*3.03,13.86,2.04],[t*1.56,13.86,2.04],
          [t*1.56,16.11,2.04],[t*1.56,16.11,2.04]);
        g.quad('bandStone',0x928677,[t*3.1,13.85,2.12],[t*1.55,16.2,2.12],
          [t*1.55,16.2,-.08],[t*3.1,13.85,-.08]);
        g.box('bandStone',stone,t*3.16,10.1,1.02,.4,7.9,2.21);
        g.box('bandStone',0xb5a48e,t*3.12,13.9,1,.66,.17,2.34);
        g.arch('dressedCourse',0x867363,t*2.09,14.03,2.05,.38,.72,.26,.06,stone);
        const side=elevation(b,(u,y,d)=>pt(-8.62+u,y,t*(1.645+d)));
        side.arch('glass',0x272829,0,14.83,.015,.97,2.43,.84,.126,stone);
        side.box('bandStone',stone,0,15.74,.071,.089,1.81,.12);
        for(const u of [-.78,.78])side.box('bandStone',0xb3a18c,u,16.02,.052,.19,3.91,.18);
        for(const u of [-1.54,1.54])g.box('bandStone',stone,u,16.02,t>0?2.17:-.02,.21,3.9,.28);
      }
      g.box('dressedCourse',stone,0,15.91,1.07,3.27,4.27,2.06);
      for(const y of [13.91,17.83])g.box('bandStone',stone,0,y,1.09,3.61,.17,2.42);
      for(const t of [-1,1])g.arch('glass',iron,t*.52,14.67,2.11,.71,2.71,.93,.131,stone);
      hip(g,'clay',0x716965,0,1.06,3.67,2.61,17.92,2.72,.53);
      for(const t of [-1,1]){
        g.box('metal',iron,0,20.26,1.06+t*.66,.085,1.54,.085);
        g.ring('metal',iron,0,20.78,1.06+t*.66,.18,.063);
      }
    }
    else for(let i=-1;i<=1;i++)g.arch('glass',iron,i*.57,11.2,.12,.36,1.45,.39,.06,stone);
    for(const k of [-1,1])g.box('bandStone',stone,3.65*k,4.3,.31,.56,8.6,.61);
  }
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const u=-6.8+j*4.54;
    for(const [y,w] of [[1,1.32],[4,.97],[7.2,.68]]){
      f.box('dressedCourse',stone,u,y,side*4.49,.63,3.1,w);
      f.box('bandStone',stone,u,y+1.49,side*4.49,.78,.18,w+.22);
    }
  }
  f.box('metal',iron,-8.6,20.88,0,.09,1.53,.09);
  f.box('metal',iron,-8.6,21.22,0,.88,.085,.1);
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
  if(a.id==='ke-36')for(const t of [-1,1]){
    const x=u+t*w/4;
    f.box('render',a.paint,x,2.038,.382,w*.483,4.076,.094);
    f.arch('glass',0x312c2a,x,.09,.526,2.896,3.706,1.42,.135,0x76321d,false);
    for(const side of [-1,1])f.box('joinery',0x652822,x+side*.669,1.28,.569,.094,2.54,.092);
    f.box('joinery',0x823522,x,2.29,.575,2.994,.139,.146);
    for(let i=-3;i<=3;i++){
      const angle=i*Math.PI/8;
      f.strip('joinery',0xa26e4c,[x,2.29],[x+1.411*Math.sin(angle),2.29+1.381*Math.cos(angle)],.562,.047);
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
  layer('Hlavná',b=>houses.forEach(h=>streetFront(b,h)));
  layer('Alžbetina · context',westernApproach);
  layer('St Michael',chapel);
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
  return [[38.95,5.74,-9.5,0xffddb1,47,12],[42,12,-6.1,0xe6f1ff,72,14],
    [52.3,8.4,-9.5,0xffdfab,42,10],[61,8,-9.5,0xffebc3,71,10],
    [49,-2.4,-19,0xffd3a5,9,5],[18,37.5,-22,0xc7e2ff,12,5]]
    .map(([x,y,z,tint,power,range])=>{
      const lamp=new T.PointLight(tint,power,range);
      lamp.position.set(x,y,z);
      return lamp;
    });
}
