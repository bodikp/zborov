import {hash,mix,step} from '../materials/fields.js';
import {Group} from 'three';
import {construction} from '../architecture/batch.js';
import {frame,turn} from '../architecture/components.js';
import {plans,resolveBuilding,buildResidential} from '../architecture/residential.js';
import {sample} from '../architecture/resolve.js';
import {gardenForms,gardenShrub} from '../vegetation/garden.js';
import {gardenTree} from '../vegetation/study-tree.js';
import {random,grasses,tau} from '../ground/catalog.js';
import {fence,utility} from './exterior.js';
import {accessPlan,boundaries,buildEdge} from './property-edge.js';

const {abs,min,max,sin,cos}=Math;

// Auxiliary doors, stair feet, gate centres, planting exclusions and the
// kerb use the same local plan. An unsupported plot must stay unassigned.
export function propertyPlan(spec){
  const {id,family,pattern='timber',plant='hedge',tracks=false,mechanism='swing',
    drainage='grass',setback=5.2,verge=2.8,service='garage',attached=false,doors=1}=spec;
  if(!Object.hasOwn(boundaries,pattern)||!gardenForms.some(v=>v.id===plant)||
    !['garage','barn'].includes(service)||['garage','barn'].includes(family)||
    !Number.isFinite(setback)||setback<3.5||setback>12||!Number.isFinite(verge)||verge<2||verge>8||
    typeof tracks!=='boolean')throw RangeError('Incompatible garden');
  const home=resolveBuilding({...spec,doors:1,attached:false});
  const aux=resolveBuilding({id:id+'/service',family:service,attached,doors,finishes:spec.serviceFinishes});
  const w=home.width,d=home.depth;
  const s=family==='wing'?1:-1;
  const wing=home.parts.wing??0;
  if(wing+.96>setback)throw RangeError('Insufficient clearance in front of wing');
  const gateZ=d/2+setback,roadZ=gateZ+verge;
  // Put detached ranges at the rear, with a gap for maintenance. A side
  // garage can attach only to a blind wall. Never wall up an entrance.
  if(attached&&!(home.parts.join&&family==='eaves'))throw RangeError('Attached garage requires a blind gable');
  const offset=s*(w/2+aux.width/2+(attached?0:1.34));
  const face=attached?d/2-.64:-d/2+1.45;
  const rear=face-aux.depth-1.55;
  const width=spec.plotWidth??Math.max(20,2*(abs(offset)+aux.width/2+1.5));
  if(!Number.isFinite(width)||width>60||width/2<abs(offset)+aux.width/2+.82)
    throw RangeError('Insufficient plot width');
  return {id,family,home,aux,gateZ,roadZ,width,rear,offset,face,pattern,plant,mechanism,drainage,tracks};
}

function garden(t,plot,edge){
  const {width,id,pattern,gateZ:z,home,plant,mechanism}=plot,plants=[];
  const gap=home.parts.wing??0;
  function bed(slot,form,x,v,w,d,h){
    if(!edge.clear(x,v,w/2+.08)||v-d/2<home.depth/2+gap+.12||v+d/2>z-.24)return;
    const key=id+'/bed/'+slot;
    t.box('soil',0x72533a,x,-.023,v,w,.047,d);
    if(form==='bank'||form==='spread'){
      const n=Math.ceil(w/.19);
      for(let i=0;i<n;i++)t.box('masonryBase',0x8c7966,x+(i+.5)*w/n-w/2,.027,v+d/2,w/n-.007,.09,.062);
    }
    const group=gardenShrub(t.at(x,0,v),key,form,{width:w-.06,depth:d-.04,height:h});
    plants.push({...group,x,z:v});
  }
  // Reserve the entire sliding pocket behind the fence and avoid clipping
  // the planting into the front steps or the initial landing.
  const [l,r]=edge.spans[1],span=r-l-.86;
  const line=z-(mechanism==='slide'?1.5:1.15);
  if(span>=2){
    const w=span*.52;
    const chosen=gardenForms.find(f=>f.id===plant);
    bed('front',plant,l+.42+w/2,line,w,min(1.24,chosen.depth),min(chosen.height,1.58));
    if(span>3.6)bed('low',plant==='bank'?'round':'bank',r-.45-span*.18,line,span*.36,.78,.96+sample(id,'low')*.24);
    if(span>5.2)bed('evergreen','screen',r-1.15,line-1.37,1.15,1.06,2.7);
    if(span>6.1)bed('side','spread',l+1.86,line-1.52,2.1,1.19,.96);
  }
  for(const [a,b] of [edge.spans[0],edge.spans[2]]){
    if(b-a>1.9)bed(a<0?'left':'right',pattern==='wire'?'loose':'screen',(a+b)/2,z-1.09,min(3.15,b-a-.88),1.07,1.8);
  }
  for(const sign of [-1,1]){
    // Preserve a return at each corner. The rear edge is a service yard.
    fence(t.at(sign*width/2,0,(plot.rear+z)/2,turn),z-plot.rear,{pattern:'wire',height:1.23,color:0x465b47,base:.065,skipLast:true});
  }
  return plants;
}

// Non-repeating value noise. Use metre coordinates so neighbouring panels
// agree and so the macro variation stays fixed when a finish changes.
export function patch(x,z,seed=0){
  const a=Math.floor(x),b=Math.floor(z),u=step(0,1,x-a);
  const row=j=>mix(hash(a,j,seed),hash(a+1,j,seed),u);
  return mix(row(b),row(b+1),step(0,1,z-b));
}
function turfUV(group,seed){
  // Warp only non-directional grass. Never stretch the modular paving.
  for(const o of group.children){
    if(!/ · (turf|meadow|wornGrass)$/.test(o.name))continue;
    const {position:p,uv}=o.geometry.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      uv.setXY(i,uv.getX(i)+.73*patch(x*.55,z*.55,seed),uv.getY(i)+.73*patch(x*.6,z*.6,seed+1));
    }
  }
}

function ground(t,plot,edge,plants){
  const {id,width,gateZ,roadZ,rear,home:{palette,depth}}=plot;
  const seed=Math.floor(sample(id,'grass')*4294967296),rng=random(seed);
  const field=palette.ground;
  // Low-frequency cover and contact shading in metres, continuous UVs.
  const n=Math.ceil(width*4),m=Math.ceil((gateZ-rear)*4);
  const pos=(i,j)=>[-width/2+width*i/n,-.006,rear+(gateZ-rear)*j/m];
  function shade([x,,z]){
    const stain=.47*patch(x*.36,z*.36,seed)+.39*patch(x,z,seed+4)+.13*patch(x*3,z*3,seed);
    const edgeWear=edge.clear(x,z,.16)?0:.14;
    const contact=max(0,1-abs(z-gateZ)/.58,1-max(abs(x)-plot.home.width/2,z-depth/2)/.68);
    return .32+stain-.28*min(1,contact)-edgeWear;
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const corners=[pos(i,j),pos(i,j+1),pos(i+1,j+1),pos(i+1,j)];
    t.quad(field.key,field.color,...corners,corners.map(shade));
  }
  // Clumps at the garden edge and beside the crossings. Keep blades out
  // of slabs, door landings and the open drain. Leave the tyre median.
  const ditch=edge.drainage==='ditch',center=(gateZ+roadZ)/2+.08;
  const canopy=plants.map(p=>[p.x,p.z,p.width*.49,p.depth*.49]);
  for(let i=0;i<24500;i++){
    const x=(rng()-.5)*width,z=depth/2+.1+rng()*(roadZ-depth/2-.25);
    const street=z>=gateZ;
    if(!street&&plot.aux.attached&&z<=depth/2+2.47&&x<=-plot.home.width/2+2.45)continue;
    if(!street&&(field.key==='earth'||field.key==='soil'||z<depth/2+(plot.home.parts.wing||0)+.04))continue;
    const bank=street&&ditch&&abs(z-center)<.7;
    const clearance=bank?.19:.027;
    if(!edge.clear(x,z,clearance))continue;
    if(canopy.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d))continue;
    const y=street?edge.grade(z)-.022-(bank?min(.46,.7-abs(z-center)):0):-.012;
    const border=abs(z-gateZ)<.33;
    const wet=bank&&abs(z-center)<.25;
    const cover=patch(x*2,z*2,seed);
    if(wet&&rng()>.21){
      if(i%4===0){
        const stone=t.at(x,y+.006,z,rng()*tau);
        stone.box('gravel',cover>.5?0x736453:0x978067,0,0,0,.022+rng()*.106,.047,.023+rng()*.046);
      }
      continue;
    }
    const s=grasses[border?2:rng()<.55?0:1];
    const h=(.44+.56*rng())*min(bank?.24:border?.18:street?.10:.105,s.height)*(.42+cover);
    const a=rng()*tau,b=.0028+rng()*.005,count=bank?7:street?5:2;
    for(let j=0;j<count;j++){
      const u=cos(a+2.4*j),v=sin(a+2.4*j),l=h*(1-.064*j);
      const tip=[x+u*l*.63,y+l,z+v*l*.63];
      const c=rng()<.33?0xb2a853:cover>.64?0x81913f:0x78843a;
      if(street&&cover>.46){
        const m=[x+u*l*.17,y+l*.67,z+v*l*.17];
        const left=[m[0]-b*v*.67,m[1],m[2]+b*u*.67],right=[m[0]+b*v*.67,m[1],m[2]-b*u*.67];
        t.quad('leaf',c,[x-b*v,y,z+b*u],[x+b*v,y,z-b*u],right,left,.48);
        t.quad('leaf',c,left,right,tip,tip,.84);
      }else t.quad('leaf',c,[x-b*v,y,z+b*u],[x+b*v,y,z-b*u],tip,tip,.48);
    }
    if(border&&i%11===0){
      const head=[x,y+h+.044,z];
      t.pipe('leaf',0x536028,[x,y,z],head,.0035,4);
      for(let j=0;j<5;j++){
        const tip=[x+.022*cos(j*1.26),head[1]+.008,z+.022*sin(j*1.26)];
        t.quad('leaf',i%3?0xe7dea7:0xc59424,head,[x+.01,head[1]+.018,z],tip,tip);
      }
    }
  }
}

function furniture(t,plot){
  const {gateZ,roadZ,width,home:{palette},id}=plot;
  const pole=width/2-.57;
  utility(t.at(0,0,gateZ+.57),2*pole,7.36);
  // One line of contact at the kerb. Break the tarmac into a worn margin
  // and a traffic lane. Both take colour from the same road profile.
  const road=palette.road;
  for(const [z,d,c] of [[.125,.25,.74],[2.85,5.2,.99],[5.575,.25,.76]]){
    const w=width/2;
    t.quad(road.key,road.color,[-w,-.08,roadZ+z-d/2],[-w,-.08,roadZ+z+d/2],
      [w,-.08,roadZ+z+d/2],[w,-.08,roadZ+z-d/2],[c,c,c,c]);
  }
  if(road.key==='asphalt'&&sample(id,'mend')<.43){
    const x=sample(id,'repair')*6-3;
    t.polygon('patch',0x6c6865,[[x,-.076,roadZ+.49],[x-.2,-.076,roadZ+.89],[x+1.9,-.076,roadZ+.93],
      [x+2.3,-.076,roadZ+.62],[x+2.14,-.076,roadZ+.47]]);
  }
  const sign=Math.sign(plot.offset);
  const bin=t.at(sign*(width/2-.68),0,gateZ-2.45,.12*sign);
  bin.box('enamel',0x364b40,0,.52,0,.48,.83,.54);
  bin.box('enamel',0x304238,0,.954,0,.54,.064,.62);
  bin.pipe('plain',0x242b26,[-.25,1,-.3],[.25,1,-.3],.029);
  for(const s of [-1,1])bin.pipe('plain',0x242426,[s*.215,.108,-.214],[s*.282,.108,-.214],.102,10);
}

// The core property does not own a map location or sample from a village.
// Build it once and move the root (including its attached plants) as a unit.
export function buildProperty(spec,library){
  const plot=propertyPlan(spec);
  const {id,home,aux,gateZ,roadZ,width,offset,face,rear}=plot;
  const group=new Group(),batch=construction(),t=frame(batch);
  const main=buildResidential(t,home),supply=buildResidential(t.at(offset,0,face-aux.depth/2),aux);
  const start=[...main.entrance.apron];
  if(main.entrance.outward[0]){
    start[0]+=.56;
    t.box('crossing',0xb1a89d,start[0],-.012,start[2],1.16,.048,1.32);
    start[2]+=.66;
  }
  const drive=[offset,0,face];
  const edge=accessPlan({...plot,start,drive,bays:supply.aprons});
  buildEdge(t,edge,{id,pattern:plot.pattern,palette:home.palette});
  if(aux.attached){
    // A continuous paved court between the garage and the end of the wall.
    const x0=home.width/2;
    const gap=abs(offset)-1.43-x0;
    t.box('court',0xb68b76,-x0+1.19,-.017,home.depth/2+1.22,2.38,.052,2.44);
    t.box('court',0xb68b76,-x0-gap/2,-.017,face+1.54,gap,.052,3.08);
  }
  const plants=garden(t,plot,edge);
  ground(t,plot,edge,plants);
  furniture(t,plot);
  batch.finish(group,library,{label:'Property'});
  turfUV(group,Math.floor(sample(id,'grass')*4294967296));
  const panes=group.children.find(o=>o.name.endsWith(' · glazing'));
  if(panes)panes.material.opacity=.34;
  group.name=plans[home.family].name+' · '+id;
  const x=-Math.sign(offset)*(width/2-2.7);
  const trees=[[spec.tree??'apple',1,x,rear+3.6,6.2],['lime',2,x*.4,rear+1.4,10.5]];
  for(const tree of trees)group.add(gardenTree(...tree));
  return {group,info:{plot,main,supply,edge,plants,trees}};
}
