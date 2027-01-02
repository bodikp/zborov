import {finishCarriageways} from '../ground/street-wear.js';
import {streetNetwork,streetStrip,surfaceBands,finishSidewalks,walkContact} from '../ground/streets.js';
import sidewalks from '../../places/sk/localities/dlha-luka/worlds/2026/sidewalks.json' with {type:'json'};
import {propertyGenerator} from '../architecture/property-generator.js';
import {completeYards} from './property-yards.js';
import sitePlans from '../../places/sk/localities/dlha-luka/worlds/2026/properties.json' with {type:'json'};
import accessPlans from '../../places/sk/localities/dlha-luka/worlds/2026/access.json' with {type:'json'};
import {groundSupport} from '../../packages/world/ground-support.js';
import {architecturalDetail} from '../../packages/renderer/architectural-detail.js';
import {frame as local} from '../architecture/components.js';
import {secondary,springPavilion,shopBlade} from '../architecture/secondary.js';
import {mineralSurfaces} from '../materials/mineral-surfaces.js';
import {channel,footbridge,utilityLine,streetPlot,stopMarker} from './neighbourhood.js';
import {shelter,fence} from './exterior.js';
import {gardenShrub} from '../vegetation/garden.js';
import inferred from '../../places/sk/localities/dlha-luka/inferred-frontages.json' with {type:'json'};
import frontage from '../../places/sk/localities/dlha-luka/frontage.json' with {type:'json'};
import {sealedWalk,settlementCover,terrainSampler} from '../ground/settlement.js';
import {settlementVisibility} from '../materials/ground-visibility.js';
import * as T from 'three';
import {construction,toolsFor} from '../architecture/batch.js';
import {finishLibrary} from '../materials/architecture.js';
import {townAssembly,residentialFronts} from './town.js';
import {segment,streetEdges,perp,sub,unit} from '../architecture/site-plan.js';
import {lotFrame as frame,buildProperties} from '../architecture/property.js';
import {buildStAnneChurch} from '../architecture/dlha-luka.js';
import {treePlacement} from '../vegetation/tree-placement.js';
import {treeLayer} from '../vegetation/tree-layer.js';
import {route,grade,clearance,bridge,deckHeight,approachHeight} from '../../packages/world/dlha-luka.js';
import survey from '../../places/sk/localities/dlha-luka/survey.json' with {type:'json'};
import scene from '../../places/sk/localities/dlha-luka/worlds/2026/parts/kostolna/part.json' with {type:'json'};

const drape=height=>(x,y,z)=>[x,height(x,z)+y,z];
const seed=i=>Math.abs(Math.sin(i*135.13+2.7)*6147.3)%1;

const church=scene.instances[0].transform.way;
const gardens=new Set([...frontage.plots,...inferred].map(([id])=>id));
function generator(){
  return propertyGenerator(sitePlans,survey.lots,{level:r=>r.id===church?'L3':'L1',
    opening:accessPlans,fits:frontage.buildings,fixed:gardens});
}
const catalogue=generator();
export function property(lot){
  return catalogue.templates([lot]).next().value;
}

function terrain(group,library){
  const axis=(n,base)=>Array.from({length:n},(_,i)=>{
    const a=i-(n-1)/2;
    return base+Math.sign(a)*(Math.min(94,Math.abs(a))*2+Math.max(0,Math.abs(a)-94)*38);
  });
  const xs=axis(385,40),zs=axis(315,-10);
  const mesh=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1).rotateX(-Math.PI/2);
  const points=mesh.attributes.position,colors=[],color=new T.Color();
  for(let i=0;i<points.count;i++){
    const x=xs[i%xs.length],z=zs[Math.floor(i/xs.length)],h=grade(x,z);
    points.setXYZ(i,x,h,z);
    color.set(h>18?0x526d3c:0x708844).multiplyScalar(.86+.06*Math.cos(.08*x+.05*z)+.05*Math.sin(.061*z)+.025*Math.cos(.17*z-.13*x));
    colors.push(...color.toArray());
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh.computeVertexNormals();
  const uv=mesh.attributes.uv;
  for(let i=0;i<points.count;i++)uv.setXY(i,points.getX(i)/3,points.getZ(i)/3);
  mesh.userData.metric=true;
  const grass=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true}));
  grass.name='Terrain · turf';
  library?.apply(grass,'verge');
  grass.receiveShadow=true;group.add(grass);
  return {height:terrainSampler(xs,zs,points),grass};
}

// Survey-specific dimensions and bridge deck. All other sections use
// the shared street builder, including the same edges used to fit plots.
const streetPlan=streetNetwork(survey.ways,{
  widths:{stream:9.6,primary:7.2,tertiary:5.3,residential:5.3,service:3.3,footway:1.7,track:2.6,cycleway:2.3},
  colours:{asphalt:0x575758,paving:0xb3b0a3},
  overrides:{'1447721673':{exclude:true}}
});

export function plotPlans(height=grade,entrances,assembly=catalogue,trees=planting(height)){
  const ground=drape(height);
  const streetEdge=streetEdges(streetPlan.lanes,[...streetPlan.walks,...streetPlan.water]);
  const trunks=trees.map(({x,z})=>segment([x,z],[x,z],.35));
  const obstacles=[streetPlan.lanes,streetPlan.walks,streetPlan.water,trunks];
  const options=([id])=>({streetEdge,obstacles,entrance:entrances?.get(id),shell:assembly.sites.get(id)?.ring});
  const nearby=survey.lots.filter(({at:[x,z]})=>x>-80&&x<205&&z>-140&&z<76);
  const inside=(x,z,r)=>nearby.some(({at:[u,v],width,depth,yaw})=>{
    const a=Math.cos(yaw),b=Math.sin(yaw);
    return Math.abs((x-u)*a-(z-v)*b)<width/2+r&&Math.abs((x-u)*b+(z-v)*a)<depth/2+r;
  });
  // Survey-derived additions already exclude occupied footprints.
  return [...frontage.plots.map(row=>streetPlot(row,ground,inside,options(row))),
    ...inferred.map(row=>streetPlot(row,ground,()=>false,{...options(row),proposal:assembly.sites.get(row[0]).opening}))];
}

function streets(batch,plots,detail,height){
  const ground=drape(height);
  const margins=[],paved=[],water=[];
  let bankHeight;
  const {quad,box}=toolsFor(batch,ground);
  // Offset adjacent segments at their shared bisector to avoid open joins.
  function strip(line,width,y,c,offset=0,m='plain',face=quad,deckEnd,walk=false){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],r=width/2+Math.abs(offset)+.26;
      (m==='basinWater'?water:paved).push({a,b,r});
    }
    streetStrip(line,width,y,m,c,face,{offset,joins:streetPlan.joins,raised:walk,
      across:(x,z,w)=>w>=5||Math.hypot(x-50,z+20)<240?Math.ceil(w/1.1):1,
      endNormal:deckEnd?p=>p===deckEnd?perp(unit(sub(bridge[1],bridge[0]))):null:null});
  }
  const bands=(line,width,y,m,c,offset)=>strip(line,width,y,c,offset,m);
  for(const way of streetPlan.streets){
    const {kind,id,points,width}=way;
    batch.part(id);
    if(way.exclude)continue;
    if(kind==='stream'){
      const {way,sections}=frontage.kamenec;
      if(id!==way){
        strip(points,width,.066,0x536854,0,'basinWater');
        continue;
      }
      const start=points.findIndex(([,z])=>z===sections[0][0]);
      const [x0,z0]=points[start],[x1,z1]=points[start+1];
      const centre=z=>x0+(x1-x0)*(z-z0)/(z1-z0);
      // Fade the two neighbouring reaches to the section datum.
      for(const [line,[end,level]] of [[points.slice(0,start+1),sections[0]],[points.slice(start+1),sections.at(-1)]]){
        const join=toolsFor(batch,(x,y,z)=>{
          const t=Math.min(1,Math.abs(z-end)/8);
          return [x,level+(height(x,z)+y-level)*t,z];
        });
        strip(line,width,.066,0x536854,0,'basinWater',join.quad);
      }
      bankHeight=channel(batch,sections.map(([z,y,r])=>[centre(z),z,y,r]),height);
    }else if(kind==='footway'){
      if(id==='1468574906'){
        // The painted crossing spans the carriageway. Continue its mapped
        // western leg across the verge to the Hlavná pavement.
        const [x,z]=points[1],[u,v]=points[2],t=3.6/Math.hypot(u-x,v-z);
        strip([[x+t*(u-x),z+t*(v-z)],points[2]],width,.094,0xb3b0a3,0,'paving');
        continue;
      }
      if(id==='1500251589'){
        // The first leg is part of the wider church forecourt below.
        strip(points.slice(1),width,.094,0xb3b0a3,0,'paving');
      }else if(id==='1447721672'||id==='1447721674'){
        const ramp=toolsFor(batch,(x,y,z)=>[x,approachHeight(x,z,height),z]);
        strip(points,width,0,0xb3b0a3,0,'paving',ramp.quad,id==='1447721672'?points[0]:points.at(-1));
      }else if(id===frontage.footway.way){
        // Keep the same mitres and support at both surveyed joins. Only
        // the section visible in DL-FM-511738 has a known continuous finish.
        const {from,to}=frontage.footway;
        strip(points,width,.094,0xb3b0a3,0,'paving',
          (m,c,...points)=>points.every(([,,z])=>z>=from&&z<=to)
            ?quad(sealedWalk.material,sealedWalk.color,...points):quad(m,c,...points));
      }else surfaceBands(way,(line,w,y,m,c)=>strip(line,w,y,c,0,m,quad,null,true));
    }else{
      surfaceBands(way,bands,{markings:kind==='primary'?[-3.3,0,3.3]:[]});
    }
  }
  batch.part('1468574906');
  const cross=toolsFor(batch,(x,y,z)=>ground(-8.3+.966*x+.26*z,y,-7.2-.26*x+.966*z)).box;
  for(let j=-4;j<=4;j++)cross('plain',0xede8dd,j*.77,.073,0,.42,.028,3.1);
  strip([[-1.9,4.8],[-4.6,-8.3]],1.6,.09,0xb3afa4);
  const yard=frontage.churchyard;
  batch.part('church-court');
  strip(yard.approach,2.8,.1,0xd9c7a7,0,'court');
  strip(yard.south,1.68,.092,0xd9c7a7,0,'court');
  strip(yard.court,6.25,.117,0xd9c7a7,0,'court');
  // Bridge template, fitted to both mapped ends. Local X runs along the deck.
  const [[x,z],[u,v]]=bridge,len=Math.hypot(x-u,z-v),a=Math.atan2(z-v,x-u);
  batch.part('1447721673');
  footbridge(local(batch,(i,j,k)=>{
    const d=i+len/2,X=u+d*Math.cos(a)-k*Math.sin(a);
    return [X,deckHeight(X)+j,v+d*Math.sin(a)+k*Math.cos(a)];
  }),len,2.34);
  batch.part('4842294299');
  stopMarker(local(batch,frame(133.3,14,.83,height(133.3,14))));
  strip([[133.5,13.3],[133.9,17.5]],1.36,.089,0xafa794,0,'paving');
  // Leave the pavement outside the boundary. Both gate wings turn
  // away from the opening to follow the edges visible from above.
  batch.part('church-gate');
  for(const line of yard.boundary){
    const [px,pz]=line[0];
    box('limewash',0xd2c09c,px,.76,pz,.48,1.65,.48);
    box('ashlar',0xbba989,px,1.61,pz,.56,.095,.56);
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i];
      const axis=frame((a+c)/2,(b+d)/2,Math.atan2(b-d,c-a),0);
      const t=local(batch,(p,y,q)=>{
        const [u,,v]=axis(p,0,q);
        return [u,height(u,v)+y,v];
      });
      fence(t,Math.hypot(c-a,d-b),{pattern:'arch',height:1.14,color:0x40463f,skipLast:i<line.length-1});
    }
  }
  for(const [j,[x,z]] of yard.shrubs.entries()){
    const id='churchyard/'+j;
    detail.add(x,height(x,z),z,b=>{
      b.part(id);
      gardenShrub(local(b,frame(x,z,j,height(x,z))),id,'round',
        {width:1.32+.27*seed(j),depth:1.34,height:1.22+.39*seed(j+14)});
    });
  }
  for(const plot of plots){
    const [x,y,z]=plot.point(0,0,0);
    detail.add(x,y,z,plot.build);
    for(const {path,width} of plot.plan.roads){
      const [x,,z]=plot.point(...path[0]),[u,,v]=plot.point(...path.at(-1));
      paved.push({a:[x,z],b:[u,v],r:width/2});
    }
    margins.push(plot);
  }
  batch.part('utility');
  utilityLine(batch,frontage.poles,ground,9.3);
  batch.part(frontage.shelter.node);
  shelter(local(batch,frame(...frontage.shelter.at,frontage.shelter.yaw,height(...frontage.shelter.at))));
  batch.part('spring-path');
  strip(frontage.springPath,1.54,.097,0xb6a794,0,'paving');
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const x=133.2+j*1.08+s*1.47,z=-568.4+j*4.38;
      const id='spring-hedge/'+s+'/'+j;
      detail.add(x,height(x,z),z,b=>{
        b.part(id);
        gardenShrub(local(b,(i,y,k)=>ground(x+.24*i-.971*k,y-.09,z+.971*i+.24*k)),
          id,'hedge',{width:4.46,height:.67,depth:.91});
      });
    }
    for(let j=0;j<35;j++){
      const z=-64+j*4.6+1.8*seed(27*j+s);
      const x=157.99-.021*z+s*(6.6+1.6*seed(j+s));
      if(seed(j*52+s)<(s>0?.48:.13))continue;
      if(clearance(x,z)<4)continue;
      const id='bank/'+s+'/'+j;
      detail.add(x,height(x,z),z,b=>{
        b.part(id);
        gardenShrub(local(b,(i,y,k)=>[x+k,bankHeight(x+k,z+i)+y,z+i]),id,j%3?'loose':'bank',
          {width:2.6+2.4*seed(j),height:.56+1.15*seed(35+j+s),depth:1.95});
      });
    }
  }
  return {margins,bankHeight,paved,water};
}

// Green patches are canopy candidates. Species and rotation are inferred
// once from local coordinates, independently of the route and camera.
export function planting(height){
  const trees=[];
  for(const [x,z,h] of survey.trees){
    if(clearance(x,z)<=4||Math.hypot(x+55,z+90)<=19)continue;
    trees.push(treePlacement('dlha-luka/'+x+'/'+z,x,height(x,z)-.045,z,h,seed(x*10007+z)));
  }
  // The coarse sampling misses two distinct groups visible in MP-167.
  for(const [name,rows] of [['spring',frontage.birches],['bank',frontage.bankTrees]]){
    for(const [x,z,h] of rows){
      const t=seed(x*10007+z);
      trees.push(treePlacement('dlha-luka/'+name+'/'+x+'/'+z,x,height(x,z)-.045,z,h,name==='spring'?.52+.47*t:t));
    }
  }
  return trees;
}

export function* properties(assembly=catalogue){
  const rows=assembly.templates(survey.lots,{reserved:[church],custom:[frontage.spring.way]});
  for(const {local,...row} of rows)yield {...row,local,pavilion:local};
}

// The walker restricts access to the route. Only public street surfaces
// contribute to its support, never private drives or nearby building roofs.
function streetSurface(meshes,height){
  const support=groundSupport({bothSides:true});
  const surfaces=new Set([...survey.ways.map(w=>w.id),'church-court','4842294299']);
  const xs=route.map(p=>p[0]),zs=route.map(p=>p[1]);
  const bounds={x0:Math.min(...xs)-7,x1:Math.max(...xs)+7,z0:Math.min(...zs)-7,z1:Math.max(...zs)+7};
  for(const mesh of meshes){
    if(!/ · (asphalt|stripe|paving|court|plain)$/.test(mesh.name))continue;
    support.include(mesh,id=>surfaces.has(id)&&(!mesh.name.endsWith(' · plain')||id==='1468574906'),bounds);
  }
  return (x,z)=>{
    const base=height(x,z);
    return Math.max(base,support.height(x,z,base+3)??base);
  };
}

export function compose({textured=true,placed}={}){
  const town=townAssembly(),{group}=town,batch=construction(),library=town.retain(textured?finishLibrary():null);
  const {height,grass}=terrain(group,library),ground=drape(height);
  const finish=(b,g)=>b.finish(g,library,{label:'Dlhá Lúka'});
  const detail=architecturalDetail(group,construction,finish,placed);
  const {x,z,yaw}=scene.instances[0].transform;
  batch.part('anna');buildStAnneChurch(batch,frame(x,z,yaw,height(x,z)));
  const fronts=residentialFronts({batch,pavedHeight:height,lots:survey.lots});
  const assembly=generator();
  assembly.built(church,'landmark');
  const entrances=buildProperties(properties(assembly),{assembly,
    terrain:height,detail,
    frontage:lot=>gardens.has(lot.id)&&fronts,
    custom({lot},point){
      batch.part(lot.id);
      springPavilion(local(batch,point),frontage.spring);
    },
    secondary:(b,point,lot,eave)=>secondary(local(b,point),lot,eave),
    decorate(b,point,lot,entrance){
      const sign=frontage.buildings[lot.id]?.sign;
      if(sign)shopBlade(local(b,point).at(entrance.x-1.74,2.55,lot.depth/2+.42),sign);
    }
  });
  const trees=planting(height);
  const {paved,water,margins,bankHeight}=streets(batch,plotPlans(height,entrances,assembly,trees),detail,height);
  fronts.connectPlots(margins,entrances);
  fronts.assemble();
  const roads=streetPlan.streets.filter(w=>w.kind!=='stream').flatMap(w=>w.segments);
  const sites=assembly.finish();
  const yards=completeYards({sites,entrances,batch,height,roads,trees,protectedIds:gardens,
    existing:[fronts],obstacles:water.map(s=>segment(s.a,s.b,s.r)),
    reserved:([x,z])=>clearance(x,z)<4||Math.hypot(x+55,z+90)<22});
  const added=finishSidewalks(streetPlan,sidewalks,{batch,height,sites,trees,
    paths:[...fronts.paths,...yards.paths],access:[...fronts.access,...yards.access],
    obstacles:[...fronts.borders,...yards.borders]});
  paved.push(...fronts.paths,...yards.paths,...added.walks);
  detail.seal();
  const streetStart=group.children.length;
  finish(batch,group);
  if(textured)finishCarriageways(group,streetPlan);
  const walkingHeight=streetSurface(group.children.slice(streetStart),height);
  const surfaces=town.retain(textured?mineralSurfaces():null);
  if(surfaces){
    const streams=group.children.filter(o=>o.name.endsWith(' · basinWater'));
    surfaces.apply({children:streams});
    for(const mesh of streams)mesh.material.roughness=.32;
  }
  const sample=settlementCover({height,trees,roads:paved,water,lots:survey.lots,
    beds:frontage.churchyard.shrubs,lawns:[frontage.springLawn],
    verges:margins.map(plot=>plot.verge),blocked:({x,z})=>fronts.blocked([x,z],.19)||yards.blocked([x,z],.19)});
  const groundCover={parent:group,sample(x,z){
    // The lofted reach has surveyed banks below the bridge. Its waterline
    // replaces the generic terrain and channel margins here.
    if(x>145&&x<170&&z>-42&&z<68){
      const d=Math.abs(x-157.99+.021*z);
      if(d<9.7+.65*Math.sin(z*.61)){
        if(d<=4.8)return {height:bankHeight(x,z)};
        return {height:bankHeight(x,z),cover:'bank',cut:.12,density:Math.min(1,(10.4-d)*.52)};
      }
    }
    return sample(x,z);
  }};
  if(textured){
    const grid={width:1536,height:3072,x0:-768,z0:-1536};
    town.retain(settlementVisibility(grass,grid,survey.lots,trees,[fronts,yards,walkContact([...streetPlan.walks,...added.walks])]));
  }
  return {group,detail,sites,yards,streets:streetPlan.streets,footways:added.footways,walkingHeight,access:fronts.access,margins,groundCover,trees,createTrees:refresh=>treeLayer(trees,refresh),parts:town.parts,dispose:town.dispose};
}
