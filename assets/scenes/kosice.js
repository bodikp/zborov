// Hlavné námestie. 200 × 200 m in the MP-180 study frame, Y up, north -Z.
import * as T from 'three';
import {construction} from '../architecture/batch.js';
import {sample} from '../architecture/resolve.js';
import {archedShops} from '../architecture/arched-shops.js';
import {shopWindows} from './hlavna.js';
import {frontage,bed,plantTrees} from './urban.js';
import {elevation,turn,wall,hip} from '../architecture/stonework.js';
import {streetUrn} from '../architecture/street-urn.js';
import {tramTrack} from '../architecture/tram-track.js';
import {chainFence} from '../architecture/chain-fence.js';
import {streetLamp} from '../architecture/street-lamp.js';
import {pavingCut,landingEdges} from '../architecture/ke-elisabeth-steps.js';
import {buildElisabeth,elisabeth} from '../architecture/ke-elisabeth.js';
import {michaelId,buildMichael} from '../architecture/ke-michael.js';
import {cathedralStone} from '../materials/kosice.js';
import {civicLibrary} from '../materials/civic.js';
import {trees,lawns,alzbetina,portalLamps,choirLamps,tramLamps,tramLine,churchChains} from '../../places/sk/localities/kosice/plan.js';
import {houses,westShops} from '../../places/sk/localities/kosice/fronts.js';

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
    // Curved masonry between the arcade piers. Leave the passage
    // open to the memorial stones on the inner face of the tower.
    for(let bay=0;bay<4;bay++){
      const u=(bay-1.5)*3.33;
      const arch=(i,d)=>[u+1.377*Math.cos(i*Math.PI/18),2.157+.874*Math.sin(i*Math.PI/18),d];
      for(let i=0;i<18;i++){
        for(const d of [1.581,2.25]){
          const a=arch(i,d),c=arch(i+1,d);
          g.quad('skim',0xe4ddc8,a,c,[c[0],3.21,d],[a[0],3.21,d]);
        }
        g.quad('bandStone',stone,arch(i,1.581),arch(i,2.25),arch(i+1,2.25),arch(i+1,1.581));
      }
      if(Math.abs(u)<5){
        g.box('bandStone',0x867466,u,1.12,.051,1.42,2.12,.19);
        g.box('carvedStone',0xbaab91,u,1.12,.149,1.23,1.96,.088);
        g.ring('carvedStone',0x726557,u,1.49,.201,.337,.054,20);
        for(let k=0;k<5;k++)g.box('carvedStone',0xa89580,u,.49+.093*k,.201,.73+.082*Math.sin(k),.033,.031);
      }
    }
    for(let k=0;k<13;k++){
      const y=23.32+k*.206;
      g.quad('boards',0x4f4134,[-.895,y,.145],[.895,y,.145],[.895,y+.179,.072],[-.895,y+.179,.072]);
    }
    for(const s of [-1,1])g.box('bandStone',stone,s*.998,24.591,.083,.126,2.894,.244);
    g.box('bandStone',0xab9676,0,23.094,.112,2.329,.165,.424);
    g.quad('clay',roof,[-7.14,3.23,2.61],[7.14,3.23,2.61],[5.69,5,.01],[-5.69,5,.01]);
    g.box('skim',0xe4ddc8,0,3.19,1.87,14.2,.39,.73);
  }
  f.box('metal',iron,0,44,0,.15,2.33,.15);
  turn(b,39.65,-51.23,[[44,.13],[44.27,.32,0xb8883d,'metal'],[44.55,.115,0xdab45a,'metal']],12);
  f.box('metal',iron,0,44.936,0,.819,.067,.07);
}

// KE-WM-80649081. The pots move independently of the fixed lamps.
// Sizes and spacing estimated on the pavement of the 2019 view.
export const northUrns=[
  [52.55,-34.6,1.06,true],[49.75,-36.95,.995,true],[47.52,-39.45,1.08,true],
  [66.55,-27.48,.56],[63.33,-27,.57],[59.5,-27.7,.59],[58,-30.8,.88],[52.45,-28.95,.64],[47.95,-28.5,.61],[42.84,-28.48,.57]
];

function landscape(b){
  // Keep the paving slab above the crypt crown. Its top stays at y = 0.
  const square=[[-56,-109],[144,-109],[144,91],[-56,91]];
  const loop=pts=>pts.map(([x,z])=>new T.Vector2(x,z));
  const points=[...square,...pavingCut].map(([x,z])=>[x,0,z]);
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(loop(square),[loop(pavingCut)]))
    b.quad('graniteSetts',0xb5a999,points[i],points[k],points[j],points[j]);
  landingEdges(b);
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
    bed(b,wall(x,z,.38),'ke-bed-'+i,i%3?'hedge':'bank');
  }
  const site='sk.kosice.cathedral-square';
  b.part(site+'.tram-track');
  tramTrack(b,tramLine,1.435);
  b.part(site+'.chains');
  for(const run of churchChains)chainFence(b,run);
  b.part(site+'.urns');
  for(const [x,z,scale,planted] of northUrns)streetUrn(b,x,z,scale,planted);
  b.part(site+'.lamps');
  // KE-WM-41185511 and 80649081 show a lower lantern around the
  // entrances than along Alžbetina. Keep the street type below.
  for(const [x,z] of portalLamps)streetLamp(b,x,z,3.19);
  for(const [x,z] of choirLamps)streetLamp(b,x,z,3.19);
  for(const [x,z] of tramLamps)streetLamp(b,x,z);
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
    const z=-91+i*23,x=(j?78:2)+z*.368;
    // The even spacing breaks by the chapel. KE-WM-54777435
    // shows an open foreground across the southeast approach.
    if((!j&&i===4)||(j&&i<=5))continue;
    streetLamp(b,x,z);
  }
  b.part(site+'.benches');
  for(const [x,z] of [[31,22],[36,20],[71,13],[9,-65],[14,-68],[26,-78]]){
    const point=wall(x,z,-.34);
    const f=elevation(b,(u,y,d)=>point(u,y-(z>0?.9:0),d));
    for(let i=0;i<4;i++)f.box('boards',0x926241,0,.51,i*.12,2.26,.075,.1);
    for(let i=0;i<3;i++)f.box('boards',0x855033,0,.681+i*.123,.401+i*.03,2.26,.101,.054);
    for(const u of [-.84,.84]){
      f.box('metal',iron,u,.26,.15,.11,.52,.47);
      f.box('metal',iron,u,.731,.477,.052,.495,.056);
      f.box('metal',iron,u,.687,.172,.069,.065,.521);
      f.box('metal',iron,u,.601,-.052,.054,.189,.054);
    }
  }
}

// Mapped kerb-side edges of the pedestrian area (MP-180, way 919283019).
// The outer walls start at the ends of the modelled Hlavná returns.
// The depth of each shop, floors, lamps and colour remain estimates.
export function returnFront(a){
  const north=a.returnWall<0,pt=wall(a.x,a.z,a.angle);
  const [x,,z]=pt(north?0:a.width,0,-a.depth);
  const end=north?alzbetina.north[2]:alzbetina.south[4];
  return {type:north?'merchant':'plain',shop:north,bays:north?8:2,
    trim:north?0xeee2cf:0xecdabc,storey:north?4.99:5.29,pitch:north?18:34,
    paint:north?0xe2bd96:0xf2debd,
    line:north?[end,[x,z]]:[[x,z],end],ground:north?4.46:4.65,depth:north?8.1:10,seed:north?44:50};
}

function streetEnd(b,a){
  const spec=frontage(b,{...returnFront(a),recessed:true},a.id+'-return');
  const f=elevation(b,wall(spec.x,spec.z,spec.angle));
  f.box('paving',0xcbbfae,spec.width/2,.013,1,spec.width,.035,2.14);
}

// Hexagonal iron standard. The panes narrow towards the foot. A second
// profile around the hinge supports the flared cover and top finial.
// Use the same lines and depths to draw the Photo Lab station plan.
export function* westernFronts(){
  for(const {side,start,end,...spec} of westShops){
    const edge=alzbetina[side],north=side==='north';
    yield {side,line:north?[edge[end],edge[start]]:[edge[start],edge[end]],...spec};
  }
}

// Pavement edges are common to adjoining sections, including the sloped
// shoulders at each end of a passage. Each section is ordered left to right.
function streetBend(f,entries,path){
  const middle=path.slice(1,-1).map(([x,z],i)=>{
    const [a,b]=path[i],[c,d]=path[i+2],length=Math.hypot(c-a,d-b);
    return u=>[x+u*(b-d)/length,.046,z+u*(c-a)/length];
  });
  // MP-180 orders this line from north to south. Use the fixed ends of
  // the actual arch openings so map rounding cannot leave cracks at the lips.
  const edge=[u=>entries.masiarska(-u),...middle,u=>entries.bocna(u)];
  for(let j=1;j<edge.length;j++){
    const l=edge[j-1],r=edge[j];
    f.quad('graniteSetts',0x766d5d,l(-1.17),l(1.17),r(1.17),r(-1.17));
    for(const u of [-1.17,1.17]){
      const a=l(u),b=r(u);
      f.quad('bandStone',0x948672,a,b,[b[0],0,b[2]],[a[0],0,a[2]]);
    }
  }
}

// Beyond the 200 m square use the shared frontage families along both
// measured edges of Alžbetina. These are context, with provisional uses.
function westernApproach(b){
  const d=elevation(b),key='sk.kosice.cathedral-square.alzbetina';
  b.part(key+'.street');
  d.box('graniteSetts',0xa39889,-87,-.14,29,62,.28,77);
  const entries={};
  for(const row of westernFronts()){
    const {side,shop}=row;
    const part=key+'.'+side+'.frontage.'+row.address;
    b.part(part);
    const spec=frontage(b,{...row,part,recessed:true},part);
    const f=elevation(b,wall(spec.x,spec.z,spec.angle)),w=spec.width;
    if(spec.archedShops)archedShops(b,spec);
    b.part(key+'.'+side+'.frontage');
    f.box('paving',0xb5a78f,w/2,.015,1,w,.036,2.12);
    if(spec.passage){
      const {from,to}=spec.passage;
      const depth=spec.depth,end=side==='north'?12.3:16.45;
      b.part(part+'.passage.road');
      entries[spec.passage.street]=u=>f.point(from+u,.046,.14);
      f.quad('graniteSetts',0x766d5d,[to-1.17,.046,-depth],[to+1.17,.046,-depth],
        [end+1.17,.046,-23.08],[end-1.17,.046,-23.08]);
      for(const u of [-1.17,1.17]){
        const v=Math.sign(u)*3.03;
        f.quad('paving',0xb9aa98,[to+u,.034,-depth],[to+v,.034,-depth],
          [end+v,.034,-23.08],[end+u,.034,-23.08]);
        f.quad('bandStone',0x948672,[to+u,0,-depth],[to+u,.046,-depth],
          [end+u,.046,-23.08],[end+u,0,-23.08]);
      }
      // Approximate the two visible flanks beyond the far mouth.
      b.part(key+'.'+spec.passage.street+'.returns');
      for(const sign of [-1,1]){
        // The edge of No. 10 crosses the west return at a shallow
        // angle. Follow that party wall to avoid filling its windows.
        const west=side==='south'&&sign===1;
        const a=f.point(west?18.37:to+sign*3.02,0,-depth);
        const c=f.point(west?18.86:end+sign*3.02,0,-23.08);
        const line=[a,c].map(([x,,z])=>[x,z]);
        frontage(b,{type:'merchant',line:sign>0?line.reverse():line,
          shop:false,levels:2,bays:5,depth:6.5,paint:sign>0?0xe4cfac:0xcbbea4},part+'.return.'+(sign>0?'right':'left'));
      }
    }
    // Project the rainwater goods past the cornices. The lane has a
    // continuous drip edge but separate drops at the parcel boundaries.
    f.box('metal',0x62564d,w/2,spec.eave+.012,.395,w,.129,.174);
    const pipe=Math.min(.279,w*.046);
    f.box('metal',0x6a6158,pipe,spec.eave*.5,.189,.102,spec.eave,.102);
    for(let y=.39;y<spec.eave;y+=1.934)
      f.box('metal',iron,pipe,y,.164,.143,.047,.193);
    f.box('metal',0x574e46,pipe,spec.eave-.089,.274,.144,.212,.369);
    f.box('metal',iron,pipe,.131,.255,.135,.143,.219);
    if(!shop)for(let i=0;i<=spec.bays;i++){
      const u=i*w/spec.bays;
      f.box('skim',spec.trim,u,spec.eave/2,.088,.176,spec.eave,.145);
      for(const y of [spec.ground,spec.ground+spec.storey,spec.eave-.32])
        f.box('skim',spec.trim,u,y,.149,.289,.217,.226);
    }
    if(!shop||row.attic)continue;
    for(let i=0;i<Math.min(2,Math.ceil(w/8));i++){
      const u=(spec.passage?.shopEnd??w)*(.247+.51*i);
      f.box('joinery',0x634534,u,3.14,.544,.066,.086,.969);
      for(const t of [-1,1])f.box('metal',iron,u,2.956,.641+t*.219,.034,.328,.033);
      f.box('boards',i?0x774837:0x405244,u,2.667,.64,.111,.517,.831);
      for(const y of [2.407,2.921])f.box('metal',0xb19b6c,u,y,.64,.137,.045,.873);
      for(const t of [-1,1]){
        const sign=elevation(b,(a,y,d)=>f.point(u+t*d,y,.64+a));
        sign.ring('metal',0xcda260,0,2.667,.062,.177,.021,20);
        sign.ring('metal',0xcda260,0,2.667,.063,.092,.041,6);
      }
    }
  }
  b.part(key+'.street.crossing');
  streetBend(d,entries,alzbetina.crossing);
  // Compare the same street furniture from all three registered stations.
  // These provisional positions never enter the camera control sets.
  for(const [side,locations] of [
    ['north',[[-16.4,-5.38],[-37.4,2.19],[-55.5,8.06],[-73.44,14.67]]],
    ['south',[[-16.08,8.67],[-36.86,17.25],[-56.35,23.92],[-74.88,30.39]]]
  ]){
    b.part(key+'.'+side+'.lamps');
    for(const [x,z] of locations)streetLamp(b,x,z);
  }
  b.part(key+'.north.benches');
  for(const [x,z] of [[-47.9,6.49],[-32.6,1.33]]){
    const f=elevation(b,wall(x,z,-.35));
    for(const y of [.466,.68,.83])for(const s of [-1,1]){
      if(y===.466)f.box('boards',0xa26943,0,y,.147*s,1.953,.052,.28);
      else f.box('boards',0xb47549,0,y+s*.035,-.285,1.953,.059,.056);
    }
    for(const s of [-1,1]){
      f.box('metal',iron,.753*s,.442,-.277,.081,.882,.079);
      f.box('metal',iron,.753*s,.214,.218,.077,.428,.084);
      f.box('metal',iron,.753*s,.414,-.022,.082,.074,.553);
    }
  }
}

// Address-specific masonry on the shared frontage, measured along its chord.
function streetFront(b,house){
  // Preserve the parcel chord for selection. The three entrance arches
  // belong on the advanced south wing, across the fold of way 48286973.
  if(house.id==='ke-28'){
    const wing=frontage(b,{...house,line:[house.line[0],[21.71,47.02]],bays:3,
      balcony:false,portal:false,shops:0,recessed:true},house.id+'-wing');
    const face=elevation(b,wall(wing.x,wing.z,wing.angle));
    for(let j=0;j<3;j++){
      const at=wing.width/3*(j+.5);
      face.arch('glass',0x3c403d,at,.118,.16,2.33,3.878,.941,.209,wing.trim,false);
      face.box('joinery',iron,at,1.709,.21,.086,3.407,.071);
      face.box('joinery',iron,at,2.871,.22,2.41,.091,.077);
      for(const s of [-1,1])face.box('joinery',iron,at+s*.75,1.49,.215,.052,2.78,.064);
    }
    const back=wall(21.71,47.02,Math.atan2(.7,-4.23));
    const edge=elevation(b,back);
    edge.box('render',wing.paint,2.14,wing.eave/2,-.21,4.29,wing.eave,.42);
    for(const y of [wing.ground,wing.eave-.2])edge.box('skim',wing.trim,2.14,y,0,4.42,.31,.46);
    house={...house,line:house.mainLine,bays:10,shops:9};
  }
  const a=frontage(b,{...house,recessed:true}),{width:w,ground:y,eave:h,trim}=a;
  if(a.shop&&!a.arcade)shopWindows(b,a);
  if(a.archedShops)archedShops(b,a);
  if(a.id==='ke-30'||a.id==='ke-32')streetEnd(b,a);
  const f=elevation(b,wall(a.x,a.z,a.angle)),u=w/2;
  if(a.id==='ke-28'){
    const step=w/a.bays;
    for(let j=0;j<28;j++){
      const pt=(i,r)=>[u+r*Math.cos(i*Math.PI/28),3.12+r*Math.sin(i*Math.PI/28)];
      f.strip('bandStone',j%2?0xc2aa91:0xd2b99f,pt(j,1.38),pt(j+.95,1.38),.492,.28);
    }
    for(const k of [-1,1]){
      f.box('bandStone',0xbfa286,u+1.39*k,1.55,.29,.31,3.1,.44);
      f.box('bandStone',trim,u+1.39*k,3.07,.32,.56,.29,.55);
      f.box('castBronze',0x9b763c,u+.15*k,1.41,.43,.055,.47,.126);
    }
    for(const t of [-1,1]){
      f.box('skim',trim,u+1.964*t,2.071,.531,.322,4.139,.682);
      for(const j of [0,1,2,3,4]){
        const x=u+t*(j+1)*step;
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
  if(a.id==='ke-41'){
    // OSM 48911073. Two small projecting balconies on the diagonal,
    // between the broad Hlavná windows and the narrow return.
    const corner=[71.15,-52.28];
    const side=frontage(b,{...house,line:[a.line[1],corner],bays:1,shops:1,
      depth:6,pitch:12,balcony:true,sashWidth:1.12,recessed:true},a.id+'-corner');
    const end=frontage(b,{...house,line:[corner,[93.36,-62.29]],bays:7,shops:6,
      depth:12,sashWidth:1.33,hoods:'flat',recessed:true},a.id+'-return');
    shopWindows(b,end);
    const face=elevation(b,wall(side.x,side.z,side.angle)),mid=side.width/2,v=y+a.storey;
    face.box('bandStone',trim,mid,v,.43,2.38,.22,1.06);
    for(const t of [-1,1]){
      face.box('skim',trim,mid+t*.88,v-.27,.33,.23,.44,.82);
      face.box('metal',iron,mid+t*1.09,v+1,.48,.05,.067,.97);
      for(let j=0;j<6;j++)face.box('metal',iron,mid+t*1.09,v+.55,.16*j,.034,.91,.034);
    }
    for(let j=-7;j<=7;j++)face.box('metal',iron,mid+j*.155,v+.55,.94,.037,.91,.037);
    face.box('metal',iron,mid,v+1,.94,2.26,.071,.069);
    face.box('render',a.paint,mid,h+.46,-.2,side.width,.93,.51);
    face.box('skim',trim,mid,h+.93,-.11,side.width+.24,.14,.82);
    face.ring('skim',trim,mid,h+.48,.121,.21,.08,20);
  }
  if(['ke-32','ke-34','ke-36','ke-38'].includes(a.id)){
    const stride=w/a.bays;
    for(let i=0;i<a.bays;i++){
      const x=w*(a.centres?.[i]??(i+.5)/a.bays);
      const top=y+a.storey*(a.levels-1-.27);
      if(a.id==='ke-32'||a.id==='ke-34'){
        const p=t=>[x+stride*.34*t,top+.59-.24*t*t];
        for(let k=-6;k<6;k++)f.strip('skim',trim,p(k/6),p((k+1)/6),.242,.094);
        f.box('skim',trim,x,top+.59,.22,.16,.226,.132);
      }else{
        for(const sign of [-1,1]){
          f.box('skim',trim,x+sign*.38,top+.32,.12,.19,.12,.17);
          f.box('skim',trim,x+sign*.38,y+.39,.09,.154,.26,.13);
        }
        f.ring('skim',trim,x,top+.38,.19,.152,.072,16);
      }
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

export function urbanLayers({materials=true,placed}={}){
  // KE-WM-198134030. Cool granite courses along the Hlavná axis.
  const streetPaving={pinkMix:.32,tint:[.53,.596,.69],axis:[.946,.324]};
  const library=materials?civicLibrary({streetPaving}):null;
  const group=new T.Group(),parts={};
  function layer(name,draw,exteriorFinishes){
    const b=construction({exteriorFinishes}),g=new T.Group();
    b.placed=placed;
    g.name=name;
    draw(b);
    b.finish(g,library?.regular,{label:name});library?.apply(g);
    group.add(g);parts[name]=g;
    return g;
  }
  return {group,parts,layer,dispose(){
    library?.dispose();
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
  }};
}

export function compose({materials=true,placed,extend}={}){
  const scene=urbanLayers({materials,placed});
  const {group,parts,layer}=scene;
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
  layer('St Elisabeth',buildElisabeth,(name,id)=>
    name==='dressedCourse'||name==='carvedStone'||(name==='glass'&&id.endsWith('.exterior.apse'))).userData.assetId=elisabeth.assetId;
  // Keep the reviewed interior screen independent of street-shop glazing.
  const screen=parts['St Elisabeth'].children.find(mesh=>mesh.name.endsWith(' · glazing'));
  if(screen){
    const streetGlass=screen.material;
    screen.material=new T.MeshStandardMaterial().copy(streetGlass);
    Object.assign(screen.material,{opacity:.17,roughness:.15});
    streetGlass.dispose();
  }
  cathedralStone(parts['St Elisabeth']);
  const park=new T.Group();group.add(park);parts.Trees=park;
  // Reuse three crowns across the mapped positions. Sizes and species are illustrative.
  plantTrees(park,trees,.1,i=>(i>=26?3.5:6.4)+sample(i,'street')*3.3,placed);
  // Dark foliage in the small island beside the chapel (KE-WM-192132).
  // These clones share the original branch and leaf buffers.
  park.children.forEach((tree,i)=>{
    const [x,z]=trees[i];
    if(x<39||x>43||z<30||z>33)return;
    tree.traverse(o=>{
      if(o.name!=='Leaves')return;
      o.material=o.material.clone();
      o.material.color.set(0x75414a);
    });
  });
  extend?.({layer,park,placed});
  return scene;
}

// Local, range-limited fill in the enclosed rooms. Shares the same
// origins for the orbit scene and the photographic comparisons.
export function cathedralLights(){
  // Split the warm pool across the two crowns. The medallion is lit
  // from the side of the nave, clear of its gilded face.
  return [[38.95,6.96,-9.5,0xffddb1,26,12],[38.95,3.13,-9.5,0xffe2bd,2.4,7],[42,12,-6.1,0xe6f1ff,72,14],
    // Local fill from the pair of western clerestory windows.
    [26.3,15.86,-14.06,0xe6efff,16,8.7],[26.3,15.86,-4.94,0xe6efff,16,8.7],
    // Fill behind the entrance screen, as in the Cycles interior.
    [22.36,3.915,-9.5,0xffde86,2.84,5.75],
    [52.3,9.6,-6.3,0xffdfab,30,11],[61,8,-9.5,0xffebc3,71,10],
    [49,-2.4,-19,0xffd3a5,9,5],[18,37.5,-22,0xc7e2ff,12,5]]
    .map(([x,y,z,tint,power,range])=>{
      const lamp=new T.PointLight(tint,power,range);
      lamp.position.set(x,y,z);
      return lamp;
    });
}
