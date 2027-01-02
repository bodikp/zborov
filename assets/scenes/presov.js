import {localFacade,schoolCourt,schoolReturn} from './presov-houses.js';
import {visitFronts} from './presov-fronts.js';
import {streetDetails,displayWindow} from './presov-street.js';
import {eastFront,entranceSteps} from './presov-east.js';
import {terrace} from './presov-terrace.js';
import {lawn,evergreen} from './presov-lawn.js';
import {applyPresovGlass} from '../materials/presov.js';
import {mineralSurfaces} from '../materials/mineral-surfaces.js';
import {neptune} from './neptune.js';
import {avenueLeaves} from '../vegetation/avenue.js';
import {pavingField} from './presov-paving.js';
// Prešov, Hlavná. Y up, +X east, +Z south. See places/sk/localities/presov.
import {shopWindows} from '../architecture/shop-display.js';
import {publicSpace,metodova,walk,parkEdges,distantFront} from './hlavna.js';
import {townAssembly} from './town.js';
import {frontageRow,bed,plantTrees} from './urban.js';
import {shrub} from '../vegetation/shrubs.js';
import {weathered} from '../architecture/wall-weathering.js';
import {edge} from '../architecture/presov-masonry.js';
import {assembleLandmark as stNicholas} from '../architecture/po-mikulas.js';
import {stNicholasFrame} from '../architecture/mikulas-frame.js';
import {buildRakocziPalace,museumReturns} from '../architecture/po-palac.js';
import {buildHolyTrinityLutheranChurch} from '../architecture/po-trojica.js';
import {elevation,turn,wall} from '../architecture/stonework.js';
import {civicLibrary} from '../materials/civic.js';
import {trees as mappedTrees,visitTrees,promenade} from '../../places/sk/localities/presov/plan.js';
import {lines} from '../../places/sk/localities/presov/lines.js';

export const shots={
  overview:{title:'Hlavná',label:'The square from the south',eye:[66,95,127],target:[2,10,1],fov:52,ref:186115450},
  mikulas:{title:'Sv. Mikuláš',label:'A · From the park',eye:[25.2,1.68,68.8],target:[-5,26,2],fov:54,ref:186115445},
  palac:{title:'Rákociho palác',label:'B · Across Hlavná',eye:[29.1,1.68,-3],target:[48.3,7.25,-11.3],fov:46,ref:64027609},
  trojica:{title:'Svätá Trojica',label:'C · Looking north',eye:[37,1.68,-20.5],target:[4,12,-47],fov:49,ref:109479227},
  fountain:{title:'Neptúnova fontána',label:'Južný park',eye:[45.72,1.72,91.57],target:[49.7,2.15,86.61],fov:46,ref:54553132},
  doorway:{title:'Sv. Mikuláš',label:'South entrance',eye:[-2.8,1.7,34.6],target:[-3.53,7.92,15],fov:54,ref:153985168},
  choir:{title:'Sv. Mikuláš',label:'Eastern chapels',eye:[54,1.68,25],target:[0,17,-4],fov:57,ref:116626982},
  attic:{title:'Rákociho palác',label:'Renaissance parapet',eye:[30,1.68,-19.1],target:[48,8.12,-10],fov:48,ref:86568983},
  lantern:{title:'Svätá Trojica',label:'From the school',eye:[-14.9,1.68,-19.42],target:[-1.2,11,-43.2],fov:64,ref:186273092},
  west:{title:'Sv. Mikuláš',label:'West entrance',eye:[-42,1.7,5.5],target:[-23,7,-.6],fov:59,ref:131418389},
  north:{title:'Sv. Mikuláš',label:'North aisle',eye:[-12,1.7,-32],target:[-3,8,-15],fov:62,ref:165736058},
  south:{title:'Rákociho palác',label:'Towards No. 84',eye:[44,1.67,14],target:[49,6,-9.7],fov:42,ref:110097374},
  portal:{title:'Rákociho palác',label:'Museum entrance',eye:[41,1.68,-10.3],target:[47.7,3.27,-12.87],fov:61,ref:64027609},
  dedication:{title:'Svätá Trojica',label:'North entrance',eye:wall(-6.67,-68.49,-.361)(-1.16,1.66,-6.56),
    target:wall(-6.67,-68.49,-.361)(-1.16,2.93,0),fov:55,ref:8532751},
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
    n===88?{levels:2,ground:4.46,storey:4.72,shops:0}:
    n===84?{ground:4.06,storey:4.69,shops:3,shopSigns:0x938674}:{ground:n>87?4.75:4.12});
function infill(ids,points,east){
  ids.forEach((n,i)=>{
    const line=points.slice(i,i+2),w=Math.hypot(line[1][0]-line[0][0],line[1][1]-line[0][1]);
    front(n,east?line:line.reverse(),['merchant','plain','tenement','merchant'][i%4],
      Math.max(3,Math.round(w/3.1)),tint[(i*5+(east?3:1))%7],{depth:8.5});
  });
}
// Generalised street-side endpoints, PO-OSM-HLAVNA © OpenStreetMap contributors.
infill([98,96,94,92],[[17.6,-87.2],[20.5,-79.5],[25,-68.5],[29.4,-56.8],lines[90].line[0]],true);
infill(['80A',80,78,76,74,72,70],[lines[82].line[1],lines['80A'].line[1],lines[80].line[1],[79.2,53.5],[82.4,60.6],[85.9,68.3],[91.8,84.1],[94.7,91.7]],true);
infill([93,91],[[-60.5,-61.2],[-57.7,-44.8],[-56.2,-37.1]],false);
infill([79,77,75,73,71,69],[lines[81].line[0],[-35.7,26.7],[-25.3,43.8],[-5.8,71.8],[4.8,88.4],[11.3,98],[16.1,104]],false);
front(139,[[-31,-36.1],[-15.8,-39.1]],'plain',5,0xe4c492,{depth:26.22,storey:4.17});

// PO-WM-110097374 looks across the crossing to the pink house and the
// ochre carriage arch. Keep the arcade open along the full depth.
const localFronts={
  82:{paint:0xf1ece0,trim:0xfff9ee,ground:4.126,storey:4.56,shops:0,shop:false},
  '80A':{paint:0xde8f82,trim:0xf2b4a1,levels:2,ground:4.512,storey:4.27,bays:4,shops:0,shop:false,
    depth:14.41,roof:0x854332},
  // Metodova, mapped way 293669491 through Sedria (82142871). The
  // centreline runs at a slight angle to the front of the building.
  80:{paint:0xe6bb7c,levels:3,ground:4.82,storey:3.57,bays:7,shops:0,shop:false,depth:14.032,
    passage:{from:3.315,to:2.902,span:4.94,spring:2.58,rise:1.71,shopEnd:0}},
  81:{awning:0x516953,joinery:0x48463b,shopSigns:0x39554e},
  85:{awning:0x935737,shopSigns:0x684134,doorFrame:0x523221},
  87:{sheet:true,roof:0x715047,joinery:0x584639},
  79:{joinery:0x584738,shopSigns:0x3d4548,awning:0xb7a77a},
  75:{awning:0x955636,shopSigns:0x65412e},
  90:{joinery:0x635548,shopSigns:0x4c4439},
  94:{awning:0x495743,joinery:0x383631},
  84:{paint:0xeac296,shop:false,shops:0},
  78:{trim:0xe6d3af},
  72:{roof:0x645b55,sheet:true,shop:true}
};
for(const h of fronts)Object.assign(h,localFronts[h.id.slice(3)]);

const iron=0x393c36;
export const walkingFronts=visitFronts(fronts);

function segment(b,a,q){
  return {f:elevation(b,edge(a,q)),w:Math.hypot(q[0]-a[0],q[1]-a[1])};
}

function garden(b){
  lawn(b);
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
  parkEdges(b);
  for(const [i,[x,z,angle]] of [[20,62,-.48],[22.5,60.8,-.48],[36,54,-.48],
    [38.6,52.7,-.48],[41.2,51.4,-.48],[43.8,50.1,-.48],[48.5,50,1.12],
    [53.1,61.4,1.12],[54.1,63.7,1.12],[55.1,66,1.12],[56.1,68.3,1.12],
    [62.6,86.4,1.12],[63.6,88.7,1.12],[64.6,91,1.12]].entries()){
    const frame=wall(x,z,angle);
    const id='po-park-'+i,point=(u,y,v)=>frame(u,y+.074,v);
    if(i%4===0)evergreen(b,point,id,i);
    else{
      shrub(b,point,id,'bank',{shoots:172});
      b.placed?.({id,builder:'gardenShrub',key:'bank',transform:{position:point(0,0,0)}});
    }
  }
  neptune(b);
}

function street(b,survey,row,trees){
  const d=elevation(b,wall(0,0,-24*Math.PI/180));
  d.box('graniteSetts',0x938578,4,-.15,20,120,.28,200);
  for(const {line:[a,q]} of [...row,lines[86]]){
    const {f,w}=segment(b,a,q);
    f.box('paving',0xa79d90,w/2,.016,2.14,w,.045,4.32);
    f.box('bandStone',0x8d8175,w/2,.04,4.27,w,.045,.21);
  }
  garden(b);
  terrace(b);
  // PO-WM-53347076 and 21528514 show a break in the bed by the
  // entrance to No. 88. Keep the two approaches to the museum clear.
  const front=edge(...lines[86].line),side=elevation(b,front);
  publicSpace(b,front,trees);
  side.box('paving',0x9f7464,8.7,.046,1.93,17.4,.019,3.81);
  for(const z of [.28,3.64])side.box('graniteSetts',0x908575,8.7,.059,z,17.4,.013,.232);
  for(const [i,u] of [1.49,3.63,10.54,12.68,14.82,16.96,19.1,21.24,23.38].entries()){
    side.box('bank',0x574632,u,.056,5.06,2.14,.106,1.28);
    for(const s of [-1,1]){
      side.box('carvedStone',0x989484,u,.094,5.06+s*.661,2.14,.129,.076);
      for(let j=-1;j<=1;j++)
        side.box('carvedStone',j===0?0xb1a58e:0x9c958a,u+j*.713,.152,5.06+s*.661,.703,.035,.095);
    }
    // The verge in 110097374 is a continuous mass with irregular shoots.
    // Stagger two narrow rows inside the kerb, keeping the entry breaks.
    for(const s of [-1,1]){
      const id='po-museum-bed-'+i+(s<0?'-rear':'');
      const scale=(s<0?1.08:.76)+.154*Math.sin(i*2+s);
      const point=(x,y,z)=>front(x+u+s*.075,.108+y*scale,5.06+.263*s+.818*z);
      shrub(b,point,id,'bank',{shoots:190});
      b.placed?.({id,builder:'gardenShrub',key:'bank',transform:{position:point(0,0,0)}});
    }
  }
  const gardenEdge=wall(-2.45,25.3,-.414);
  for(const u of [7,9.4,11.8,14.2,16.6,19,21.4,23.8,26.2]){
    bed(b,(x,y,z)=>gardenEdge(x+u,y,z+11.2),'po-bed-'+u,'bank');
  }
  // Keep both sides of the mapped lane clear. Low sprays spill over
  // the planted verge between the Wernher steps and the crossing.
  for(const [x,z] of [[57.6,22.6],[58.6,24.8],[59.6,27],[60.6,29.2],[64.62,38.5],[65.62,40.7]]){
    const id='po-border-'+z,frame=wall(x,z,1.134);
    for(const k of [-1,1]){
      const point=(u,y,v)=>frame(u*1.03+.062*k,.031+y*(.84+.13*k),v+k*.249);
      shrub(b,point,id+'-'+k,'bank',{shoots:171});
      b.placed?.({id:id+'-'+k,builder:'gardenShrub',key:'bank',transform:{position:point(0,0,0)}});
    }
    elevation(b,frame).box('carvedStone',0x9b9287,0,.062,0,2.413,.129,1.22);
  }
  const path=[[-48,-62],[-43,-31],[-35,0],[-24,20],[7,62],[35,103]];
  walk(b,path,3.17,.022);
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
  // Keep the photo study fixed. The visitor approach follows the 2025 aerial.
  const road=[[-11.7,-136],[10.8,-77],[32,-21],[40,2],[50.5,30],[53,38],[83,108],[104,158]];
  if(survey)road.splice(4,2,[55.7,41],[59,49]);
  const crossing=survey?34/39:.58;
  for(let i=1;i<road.length;i++){
    const {f,w}=segment(b,road[i-1],road[i]),y=.016+i*.002;
    f.box('asphalt',0x777675,w/2,y,0,w+.42,.025,7.94);
    for(const s of [-1,1]){
      if(i===4){
        for(const [a,b] of [[0,w*crossing-1.82],[w*crossing+1.82,w]])
          f.box('bandStone',0xa99d88,(a+b)/2,.048,4*s,b-a,.1,.24);
        f.box('bandStone',0xa99d88,w*crossing,.021,4*s,3.64,.055,.24);
      }else f.box('bandStone',0xa99d88,w/2,.048,4*s,w,.1,.24);
      // Kerb drains and stone channels, interrupted at the crossing.
      for(let u=3.8;u<w-1;u+=11.6){
        if(i===4&&Math.abs(u-w*crossing)<2.2)continue;
        f.box('metal',0x46403b,u,.039,3.702*s,.682,.012,.286);
        for(let k=-6;k<=6;k++)f.box('metal',0x827c71,u+.048*k,.048,3.702*s,.019,.009,.25);
      }
      f.box('skim',0xe7e0ce,w/2,.04,3.49*s,w,.014,.11);
      for(const pair of [-1,1])f.box('metal',iron,w/2,5.94,s*1.57+pair*.37,w,.027,.032);
      f.box('bandStone',0x988b80,w/2,.033,4.94*s,w,.046,.225);
    }
    if(i===4){
      for(let j=0;j<13;j++)f.box('skim',0xe7e4d9,w*crossing,.047,(j-6)*.51,3.64,.014,.29);
      for(const s of [-1,1]){
        // The crossing meets the two footways on dropped kerbs.
        const x=w*crossing;
        f.box('graniteSetts',0x999183,x,.025,s*4.49,3.56,.069,.77);
        for(let j=-8;j<=8;j++)
          f.box('bandStone',0xd1bc93,x+.187*j,.063,s*4.43,.093,.013,.47);
      }
    }
    const n=Math.ceil(w/22);
    for(let j=0;j<n;j++){
      const u=(j+(i===3?.937:.24))*w/n;
      f.box('metal',iron,u,6.06,0,.029,.032,10.34);
      for(const s of [-1,1]){
        const z=s*5.1;
        f.box('metal',iron,u,3.21,z,.143,6.42,.143);
        f.box('metal',iron,u,.72,z,.264,1.44,.264);
        for(const [y,w,h] of [[.14,.344,.22],[.32,.317,.063],[1.41,.292,.073],[1.51,.208,.134],[5.48,.208,.069],[6.07,.222,.118],[6.41,.174,.13]])
          f.box('metal',0x41504c,u,y,z,w,h,w);
        for(const side of [-1,1]){
          const p=t=>[u+side*(.15+.086*t),5.305+.546*t];
          f.strip('metal',iron,p(0),p(1),z,.034);
        }
        f.box('metal',iron,u,5.85,z-s*.51,.091,.09,1.15);
        f.box('glass',0xf6e6bd,u,5.59,z-s*1.08,.34,.53,.34);
        f.box('metal',iron,u,5.83,z-s*1.08,.48,.13,.48);
      }
    }
  }
}

// Broad wall panels share a vertical wash. Split the planes so uneven drying
// and splashback at the foot survive either renderer's interpolation.

export function compose({materials=true,placed,survey=false}={}){
  const town=townAssembly({placed,library:materials?civicLibrary():null});
  const {group,parts}=town;
  const finishes=town.retain(materials?mineralSurfaces():null);
  const row=survey?walkingFronts:fronts;
  const trees=survey?visitTrees:mappedTrees;
  const paving=pavingField(trees);
  const reflections=[];
  // Capture just outside the south porch, museum bays and stepped choir.
  const glassEyes={
    mikulas:stNicholasFrame.toSite(-5.27,10.2,19.8),
    palac:edge(...lines[86].line)(7.03,3.38,1.16),
    trojica:wall(-6.67,-68.49,-.361)(4.2,6.2,40.1)
  };
  function layer(name,draw,asset){
    return town.layer(name,b=>{
      const tracked=paving.collect(b);
      const streetLayer=survey&&name==='Street fronts';
      draw(asset?weathered(tracked):streetLayer?weathered(tracked,{spacing:.85}):tracked);
    },{asset:asset&&'landmark.sk.presov.'+asset,after(g){
      finishes?.apply(g);
      const panes=applyPresovGlass(g,g.userData.assetId);
      if(asset)for(const mesh of panes)
        reflections.push({mesh,eye:glassEyes[asset],size:asset==='palac'?256:128,intensity:1.18});
    }});
  }
  layer('Street fronts',b=>{
    frontageRow(b,row,{facade:h=>survey?localFacade(h.id):undefined,finish(b,a,h,source,facade){
      if(a.shop&&!a.displayCase&&!facade)shopWindows(b,a);
      if(a.passage)metodova(b,a);
      if(survey)streetDetails(b,a);
      // The school frames the western approach to Holy Trinity. A deep
      // dentilled cornice and linked window aprons distinguish it from the shops.
      if(h.id==='po-139'){
        const {f,w}=segment(b,...h.line);
        if(survey)schoolReturn(b,f,a);
        // PO-WM-186273092. Keep the shared townhouse openings. The
        // school has white paired sashes, a deep transom and narrow returns.
        const cream=0xf3dbac,sash=0xfffaea;
        for(const u of [w-3.06,w-.32]){
          f.box('skim',cream,u,a.eave*.5,.117,.346,a.eave-.74,.106);
          for(const y of [a.ground-.33,a.ground+.19,a.ground+a.storey-.23,a.ground+a.storey+.16,a.eave-.86])
            f.box('bandStone',cream,u,y,.184,.453,.113,.163);
        }
        for(const y of [a.ground-.27,a.ground+a.storey-.36,a.ground+a.storey+.12,a.eave-.774])
          f.box('skim',cream,w/2,y,.091,w,.066,.16);
        for(let i=0;i<a.bays;i++){
          const u=(i+.5)*w/a.bays;
          for(let level=0;level<3;level++){
            if(!level&&i===Math.floor(a.bays/2))continue;
            const y=level?a.ground+(level-.52)*a.storey:2.15;
            const width=level?1.49:1.34,h=level?a.storey*.5:1.94;
            f.pane('glass',0x233046,u,y,.096,width,h);
            for(const s of [-1,1]){
              const x=u+s*(width/2-.038);
              f.box('joinery',sash,x,y,.127,.075,h,.081);
              f.box('joinery',sash,u,y+s*(h/2-.04),.128,width,.074,.078);
              f.box('skim',cream,u+s*(width/2+.218),y,.154,.061,h+.292,.094);
              f.box('joinery',0xc8c8be,u+s*.25*width,y-.158*h,.124,width*.46,.032,.034);
            }
            f.box('joinery',sash,u,y,.134,.091,h,.099);
            f.box('joinery',sash,u,y+.18*h,.151,width,.112,.124);
            f.box('joinery',0xf2ecdc,u,y+.18*h+.061,.177,width+.022,.041,.131);
            if(level===2&&i===a.bays-1){
              const arc=t=>[u+.887*Math.cos(t),y+1.194+.542*Math.sin(t)];
              for(let k=0;k<18;k++)f.strip('skim',cream,arc(k*Math.PI/18),arc((k+1)*Math.PI/18),.203,.089);
            }
          }
        }
        // Small return below the eaves and lead cover on the chimney.
        f.box('render',0xead3a1,w-3.546,a.eave+.56,-.912,.483,1.373,.597);
        f.box('metal',0x645748,w-3.546,a.eave+1.273,-.912,.589,.084,.656);
        for(let i=0;i<42;i++)f.box('skim',a.trim,(i+.5)*w/42,a.eave-.56,.218,.167,.257,.205);
        for(const u of [.26,w-.26]){
          f.box('skim',0xe9d9b6,u,a.eave*.5,.069,.29,a.eave-.62,.183);
          for(let k=0;k<8;k++)f.box('bandStone',a.trim,u,.38+k*.421,.129,.453,.39,.201);
        }
        for(let i=0;i<a.bays;i++){
          const u=w*(i+.5)/a.bays;
          for(const y of [a.ground+.48*a.storey,a.ground+1.48*a.storey]){
            f.box('skim',a.trim,u,y+1.237,.138,1.994,.087,.299);
            f.box('skim',0xc6a574,u,y-1.428,.045,1.466,.396,.113);
            for(const s of [-1,1]){
              f.box('skim',a.trim,u+s*.778,y-1.434,.137,.135,.414,.154);
              if(y>a.ground+a.storey&&i%2===1)f.strip('skim',a.trim,[u+s*.956,y+1.319],[u,y+1.647],.247,.103);
            }
          }
        }
      }
      eastFront(b,a,survey?displayWindow:undefined);
    }});
    b.part('po-museum-returns');museumReturns(b);
    b.part('po-backdrop');
    for(const [seed,[line,bays]] of [
      [[[.53,-80.3],[-14.6,-121.7]],12],
      [survey?null:[[-29,-69.5],[.53,-80.3]],8],
      [survey?null:[[-56.2,-37.1],[-54.6,-28.58]],3],
      [[[-73.5,-35],[-75.9,-51]],5],
      [[[2.6,-125.3],[17.6,-87.2]],11],
      [[[-14.6,-121.7],[-29.1,-162.4]],10],
      [[[-11.8,-164],[2.6,-125.3]],10],
      [[[-29.1,-162.4],[-11.8,-164]],5],
      [survey?null:[[94.7,91.7],[110,131]],11],
      [[[110,131],[129,174]],13],
      [[[129,174],[147,214]],11],
      [[[147,214],[114,216]],9],
      [[[114,216],[64,208]],13],
      [[[64,208],[44,156]],14],
      [[[44,156],survey?[26.8,123.94]:[16.1,104]],15],
      // Continue the two sides beyond the north edge of the walk. Keep
      // the open pavement between them, including the turn past school.
      ...(survey?[
        [[[-64,-95],[-64,-129]],10],
        [[[-64,-129],[-64,-166]],11],
        [[[-64,-166],[-29.1,-162.4]],10],
        [[[-48,-117],[-38,-72]],13],
        [[[-52,-152],[-48,-117]],10],
      ]:[]),
    ].entries()){
      if(!line)continue; // Replaced by the street-facing shop between 87 and 91.
      const w=Math.hypot(line[1][0]-line[0][0],line[1][1]-line[0][1]);
      distantFront(b,edge(...line),w,bays,seed);
    }
  });
  if(survey){
    layer('80A steps',entranceSteps);
    parts['80A steps'].userData.stairFlight=true;
  }
  const church=town.section('Sv. Mikuláš');
  church.userData.assetId='landmark.sk.presov.mikulas';
  // Two 13 cm steps and a 5 cm threshold lead to the south porch.
  church.userData.walkableHeight=.311;
  town.retain(stNicholas(church,{materials,collect:paving.collect,southDoorOpen:true}));
  for(const mesh of church.children)if(mesh.name.endsWith(' · glass')){
    reflections.push({mesh,eye:glassEyes.mikulas,size:128,intensity:1.18});
  }
  layer('Rákociho palác',buildRakocziPalace,'palac');
  layer('Svätá Trojica',buildHolyTrinityLutheranChurch,'trojica');
  layer('Hlavná',b=>{
    street(b,survey,row,trees);
    if(survey)schoolCourt(b);
    paving.finish();
    paving.cover(elevation(b,wall(0,0,-24*Math.PI/180)),'graniteSetts',0xa49a92,-56,64,-80,120,0);
    for(const {line:[a,q]} of [...row,lines[86]]){
      const {f,w}=segment(b,a,q);
      paving.cover(f,'paving',0xc1b7ab,0,w,-.02,4.3,.0435);
    }
  });
  const park=town.section('Trees');
  plantTrees(park,trees,.08,i=>i===0?3.82:6.67+(i*47%11)*.43,placed);
  // Retain the original close crowns for static study exports. The visitor
  // selects the same blade geometry on every approach.
  const foliage=town.retain(avenueLeaves(park,{
    studyDetail:(x,z)=>Math.min(Math.hypot(x+3,z-34),Math.hypot(x+42,z-5),Math.hypot(x+17,z+19))<=8
  }));
  return {group,parts,reflections,foliage,dispose:town.dispose};
}
