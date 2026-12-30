import * as T from 'three';
import {townAssembly,residentialFronts} from './town.js';
import {frontageRow} from './urban.js';
import {streetPlot,utilityLine} from './neighbourhood.js';
import {construction} from '../architecture/batch.js';
import {streetLamp} from '../architecture/street-lamp.js';
import {frame} from '../architecture/components.js';
import {secondary} from '../architecture/secondary.js';
import {segment,streetEdges,unit,perp,mix,add,sub,project,distance} from '../architecture/site-plan.js';
import {properties,buildProperties,surveyedResidence} from '../architecture/property.js';
import {basilica,hall,arcade,bridge,exitRoof} from '../architecture/bardejov.js';
import {finishLibrary} from '../materials/architecture.js';
import {treePlacement} from '../vegetation/tree-placement.js';
import {treeLayer} from '../vegetation/tree-layer.js';
import {settlementCover} from '../ground/settlement.js';
import {architecturalDetail} from '../../packages/renderer/architectural-detail.js';
import {grade,level,nearest,avenue,route} from '../../packages/world/bardejov.js';
import survey from '../../places/sk/localities/bardejov/survey.json' with {type:'json'};
import {houses} from '../../places/sk/localities/bardejov/houses.js';

const {min,max,abs,hypot,cos,sin,PI}=Math;
const ground=(x,y,z)=>[x,grade(x,z)+y,z];
const widths={primary:8,secondary:7,tertiary:7,residential:5.6,service:3.7,footway:1.8,pedestrian:6};
const plots=survey.lots.filter(l=>l.level==='L2'&&l.street==='Kpt. Nálepku');
const fits=Object.fromEntries(plots.map(l=>{
  const {template,eave,paint}=houses[l.no];
  return [l.id,{template,eave,paint,source:'Regional inference · MP-167 plan'}];
}));
const civic={'188074579':basilica,'42146740':hall,'113553360':b=>arcade(b,level(110))};

function terrain(town){
  const axis=(n,start)=>Array.from({length:n+1},(_,i)=>start+i*2+min(0,i-14)*68+max(0,i-n+14)*68);
  const xs=axis(286,-280),zs=axis(414,-214);
  const mesh=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1).rotateX(-PI/2);
  const position=mesh.attributes.position,colors=[],c=new T.Color();
  for(let i=0;i<position.count;i++){
    const x=xs[i%xs.length],z=zs[Math.floor(i/xs.length)],h=grade(x,z);
    position.setXYZ(i,x,h,z);
    c.set(h>20?0x617342:0x869452).multiplyScalar(.9+.07*sin(.18*x+.03*z)+.043*cos(.093*z));
    colors.push(...c.toArray());
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.computeVertexNormals();
  const lawn=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true}));
  lawn.name='Bardejov · turf';lawn.receiveShadow=true;
  town.group.add(lawn);
}

function rowSpec(row){
  const {line:[[x,z],[u,v]],no,street,id}=row,w=hypot(x-u,z-v),seed=Number(id);
  const square=street==='Radničné námestie',corner=id==='113553119';
  const palette=[0xe6ba7e,0xd6ccad,0xefddc7,0xe7ab8a,0xf0d295,0xc2d2c3,0xf2deba,0xd9a58d];
  return {...row,seed,base:level((z+v)/2)+.05,plinth:1.45,
    type:square?'merchant':'plain',bays:Math.max(2,Math.round(w/3.35)),
    ground:corner?4.24:3.68+seed%5*.14,storey:3.4+seed%7*.13,pitch:corner?34:29+seed%9,
    depth:corner?22.65:row.depth,siteRoof:corner,
    rearLine:id==='113553081'?[row.ring[2],row.ring[1]]:undefined,
    roofLights:corner?0:seed%4,roof:corner?0xab5941:[0xa55436,0x963c2b,0xba6941,0xb75c36][seed%4],
    paint:corner?0xe5bc89:palette[seed%8],recessed:true,number:no,
    shop:square&&no!=='16'&&seed%5!==1,groundSashes:!square,
    frieze:corner||seed%7===0,pediment:!corner&&seed%8===2,returnWall:corner||id==='113552842'?1:0,
    awning:square&&seed%4===1?0x884231:undefined};
}

function streets(batch){
  const t=frame(batch,ground),flat=frame(batch,(x,y,z)=>[x,level(z)+y,z]);
  const lanes=[],walks=[];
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
  for(const {id,kind,points,name,surface} of survey.ways){
    const foot=kind==='footway',setts=surface==='sett'||kind==='pedestrian';
    if(name==='Radničné námestie'||['543108450','1271159542','1191363873'].includes(id))continue;
    const w=widths[kind]??5;
    batch.part(id);
    for(let i=1;i<points.length;i++)(foot?walks:lanes).push(segment(points[i-1],points[i],w/2,id));
    if(!foot)strip(points,w+1.1,.028,'gravel',0xa69e91);
    strip(points,w,(foot?.079:setts?.057:.042)+Number(id)%13*.00031,foot?'paving':setts?'court':'asphalt',
      foot?0xc4b8a7:setts?0xa99e8d:0x676666);
  }
  // Pale centre dashes and the east parking edge in MP-167 and
  // BJ-FM-674877. Stop short of the roundabout and southern crossing.
  batch.part('374850897');
  const centre=[[13.36,350],[11.39,372.03],[7.6,428.43],[6.49,448]];
  const east=centre.map(([x,z])=>[x+3.36,z+.23]);
  strip(east.map(([x,z])=>[x+1,z+.07]),2.1,.049,'asphalt',0x74716e);
  strip(east,.115,.065,'stripe',0xd4cdbb);
  let next=0;
  for(let i=1;i<centre.length;i++){
    const a=centre[i-1],b=centre[i],len=hypot(...sub(b,a));
    for(;next<len;next+=6)strip([mix(a,b,next/len),mix(a,b,(next+3)/len)],.12,.06,'stripe',0xdad4c4);
    next-=len;
  }
  // MP-167 shows a second pavement along the attached frontages.
  const eastWalk=[[25.9,361],[26.2,383],[26.1,393],[21.6,428]];
  batch.part('Nálepku east pavement');
  strip(eastWalk,1.96,.089,'paving',0xbdb5ab);
  for(let i=1;i<eastWalk.length;i++)walks.push(segment(eastWalk[i-1],eastWalk[i],.98,'eastWalk'));
  // Breaks between tree crowns on the east verge in MP-167.
  // These are paved parking pockets, not inferred vehicle entrances.
  batch.part('Nálepku parking');
  for(const [x,z] of [[20,380],[18.9,399],[18.6,402],[16.7,436],[16.5,439]]){
    const line=[[x-5,z-.34],[x+2.4,z+.16]];
    strip(line,2.87,.063,'gravel',0xb1aba0);
    walks.push(segment(...line,1.44,'parking'));
  }
  batch.part('square');
  flat.box('court',0xbaad98,50,.024,-4,90,.097,225);
  for(const side of [-1,1]){
    const row=side===1?[[82,-100],[86,14],[80,97]]:[[9,-100],[14,-43],[24,96]];
    strip(row,7.8,.084,'paving',0xc5bba8);
  }
  strip(route.slice(38,44),8.1,.087,'court',0xb1a18a);
  strip([[29.5,98],[27.4,186]],11.7,.082,'court',0xb6aa92);
  flat.box('court',0xb1a798,24,.04,198,32,.106,30);
  strip([[23,199],[19.8,214],[17,244],[6,245]],5.5,.101,'court',0xbab09f,flat);
  strip(route.slice(12,18),2.4,.094,'paving',0xbeb19e,flat);
  strip(route.slice(19,32),1.98,.094,'paving',0xb9af9e);
  strip(route.slice(31,39),3.3,.092,'asphalt',0x85807b);
  batch.part('1268140431');
  const crossing=t.at(-9.485,0,300.63,-Math.atan2(11.68,-8.09));
  for(let i=-8;i<=8;i++)crossing.box('stripe',0xede8da,i*.78,.11,0,.42,.019,2.95);
  batch.part('roundabout');
  const round=t.at(10,0,307);
  for(let i=0;i<48;i++){
    const p=round.at(0,0,0,i*PI/24);
    p.box('asphalt',0x625f5d,0,.037,9.1,1.92,.033,9);
    p.box('bandStone',0xc8c1b2,0,.11,4.7,.66,.21,.24);
  }
  batch.part('543108449');bridge(batch,level(245));
  for(const {id,points} of survey.walls){
    batch.part(id);
    for(let i=1;i<points.length;i++){
      // The mapped parapet follows the deck over the eastern openings.
      // Its upper edge is already in bridge(). A full wall plugs two vaults.
      if(id==='543109385'&&i<=2)continue;
      const a=points[i-1],b=points[i],len=hypot(...sub(b,a));
      const [x,z]=mix(a,b,.5);
      const wall=flat.at(x,0,z,-Math.atan2(b[1]-a[1],b[0]-a[0]));
      const tall=['113560492','542989633','543108451'].includes(id);
      const h=tall?2.45:1.04;
      wall.box('courses',0xb5a182,0,h-3.5,0,len+.25,7,.84);
      wall.box('ashlar',0xc5b598,0,h+.06,0,len+.29,.18,.96);
    }
  }
  // Inferred positions between tree pits, clear of walking lines.
  batch.part('lamps');
  for(const [x,z] of [...avenue.filter(([,z])=>(z+78)%28===0).map(([x,z])=>[x,z+6]),
    [32,119],[32,151],[27,190],[12,240],[-33,243]]){
    if(nearest(x,z).d<1.6)continue;
    const lift=([a,y,b])=>[a,y+level(z)+.08,b];
    streetLamp({quad:(m,c,a,b,d,e,...args)=>batch.quad(m,c,lift(a),lift(b),lift(d),lift(e),...args)},x,z,4.6);
  }
  batch.part('utilities');
  utilityLine(batch,[[22.5,348],[19,392],[16,436],[13,480]],ground,8.45);
  return {lanes,walks};
}

function gardens(batch,detail,lanes,walks,entries){
  const walls=plots.flatMap(l=>l.ring.map((a,i)=>segment(a,l.ring[(i+1)%l.ring.length],.06,l.id)));
  const pavements=walks.filter(l=>l.id==='eastWalk'||l.id==='1271163190');
  const fronts=residentialFronts({batch,pavedHeight:grade,roads:pavements,walls,
    lots:survey.lots.filter(l=>!fits[l.id])});
  const edge=streetEdges(lanes,[]),margins=[];
  for(const lot of survey.lots){
    const {id,street,at,width,yaw}=lot;
    if(!['Puškinova','Kpt. Nálepku'].includes(street)||at[1]<340||at[1]>489)continue;
    if(fits[id]){
      // A continuous paved edge on the east. On the west allow
      // garden returns beside the path where the measured gap permits.
      fronts.opening(lot,entries.get(id),at[0]>0);
      continue;
    }
    const line=lanes.filter(l=>l.id===(street==='Puškinova'?'241746959':'374850897'));
    if(!line.length)continue;
    const lane=line.reduce((a,b)=>distance(at,a.a,a.b)<distance(at,b.a,b.b)?a:b);
    let axis=unit(sub(lane.b,lane.a));
    if(perp(axis)[0]*sin(yaw)<0)axis=axis.map(n=>-n);
    const anchor=add(project(at,lane.a,lane.b),perp(axis),-(lane.r+4.8));
    const w=max(8.6,min(11.7,width-.25));
    const row=[id,...add(anchor,axis,-w/2),...add(anchor,axis,w/2),1,'steel','hedge',1.5-w/2];
    const plot=streetPlot(row,ground,()=>false,{streetEdge:edge,entrance:entries.get(id)});
    detail.add(anchor[0],grade(...anchor),anchor[1],plot.build);
    margins.push(plot);
  }
  fronts.connectPlots(margins,entries);
  fronts.assemble();
  return fronts;
}

export function compose({textured=true}={}){
  const town=townAssembly(),{group}=town,batch=construction(),library=town.retain(textured?finishLibrary():null);
  const finish=(b,g)=>b.finish(g,library,{label:'Bardejov'});
  const detail=architecturalDetail(group,construction,finish);
  terrain(town);
  const {lanes,walks}=streets(batch);
  for(const [id,build] of Object.entries(civic)){
    batch.part(id);build(batch);
  }
  for(const row of survey.fronts){
    const [x,z]=row.line[0];
    detail.add(x,level(z),z,b=>frontageRow(b,[row],{resolve:rowSpec,
      finish:row.id==='113553119'?exitRoof:undefined}));
  }
  const rows=[...properties(survey.lots,{year:2026,fits,reserved:Object.keys(civic)})];
  const entries=buildProperties(rows.filter(r=>!fits[r.lot.id]),{terrain:grade,detail,
    secondary:(b,p,l,h)=>secondary(frame(b,p),l,h)});
  for(const row of rows.filter(r=>fits[r.lot.id])){
    const {id,no,at:[x,z]}=row.lot;
    detail.add(x,grade(x,z),z,b=>{
      const entrance=surveyedResidence(b,row,houses[no],grade);
      if(!entries.has(id))entries.set(id,entrance);
    });
  }
  const fronts=gardens(batch,detail,lanes,walks,entries);
  const trees=[];
  function tree(x,z,h,kind){
    // MP-167 shows mown turf here. Dark grass in the parapet shadow
    // produced false crown candidates in the automatic vegetation pass.
    if(x>-31&&x<5&&z>229&&z<249)return;
    if(nearest(x,z).d<1.55||fronts.blocked([x,z],.44))return;
    if(z>360&&z<447&&walks.some(l=>distance([x,z],l.a,l.b)<l.r+.35))return;
    const id='bj/'+x+'/'+z;
    trees.push(treePlacement(id,x,grade(x,z)-.025,z,h,abs(sin(x*31+z*17))*.98,{kind}));
  }
  for(const [x,z,h] of survey.trees){
    if(x>4&&x<92&&z>-110&&z<102)continue;
    if(x>-2&&x<24&&z>360&&z<447)continue;
    tree(x,z,h);
  }
  for(const [x,z] of avenue){
    tree(x,z,5.2);
    batch.part('pit/'+x);
    frame(batch,ground).box('verge',0x75834b,x,.089,z,3.5,.032,4.1);
  }
  for(let z=348;z<498;z+=16)for(const s of [-1,1]){
    if(z>360&&z<447)continue;
    tree(13.6-.069*(z-348)+s*4.55,z,8.1+cos(z));
  }
  // MP-167 crown centres adjusted clear of paths. BJ-FM-674877
  // shows broad crowns on both sides. Species and height are inferred.
  for(const [x,z,h] of [[18.5,369,11],[18,388,10.5],[16,407,10],[15,418,8],[15,428,12],
    [2.65,398,9.7],[2.2,403,11],[.78,427,10.5],[-.75,444,11]])tree(x,z,h,'lime');
  detail.seal();finish(batch,group);
  const cover=settlementCover({height:grade,trees,roads:[...lanes,...walks,...fronts.paths],lots:survey.lots});
  const groundCover={parent:group,sample(x,z){
    if(x>3&&x<97&&z>-118&&z<112||x>8&&x<40&&z>=112&&z<213||nearest(x,z).d<2.2)return {height:grade(x,z)};
    return cover(x,z);
  }};
  return {group,detail,access:fronts.access,groundCover,trees,createTrees:refresh=>treeLayer(trees,refresh),
    parts:town.parts,dispose:town.dispose};
}
