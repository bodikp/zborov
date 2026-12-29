// Offline compiler. Extract the same house, terrain and street models as the
// immersive world, in survey metres, translated near zero to keep precision.
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {elevation} from '../packages/world/terrain.mjs';
import {modern} from '../packages/world/rooftops.js';
import {at,grid} from '../packages/world/atlas.js';
import {station,curbHeight} from '../packages/world/roads.js';
import {makeHeight,H,noise} from '../packages/world/land.js';
import {painter} from '../packages/world/villageCraft.js';
import {renderHouse,houses,footprint} from '../packages/world/duklianska.js';
import {detailStreet} from '../packages/world/streetCraft.js';
import {random} from '../assets/vegetation/geometry.js';
import {specimen} from '../assets/vegetation/catalog.js';
import {partition,panel} from '../assets/scenes/g8-clusters.js';

const V=(...p)=>new T.Vector3(...p), {sin,cos,min,max,abs,hypot}=Math;
const h=(x,z)=>H(...at(x,z))+150;
const world=(x,z,y=0)=>V(x-350,h(x,z)+y,z);
const center=p=>p.reduce((a,v)=>a.add(v),V()).multiplyScalar(.25);

export const streetIds=Array.from({length:35},(_,i)=>i+1).filter(id=>id!==24);
const leads=[23,25,26,27,28,29,30];
// EPSG:4326 to EPSG:8353 at SV-026, with the local meridian convergence.
// Over the 105 m baseline all six distinct origins agree with PROJ to 2 cm.
export function views(ground=world,ids=leads){
  const lines=readFileSync('research/streets/README.md','utf8').split('\n');
  return ids.map(id=>{
    const line=lines.find(l=>l.startsWith('| SV-'+String(id).padStart(3,'0')+' |'));
    const url=line.match(/\]\(([^)]+)\)/)[1],q=new URL(url).searchParams;
    const [lat,lon]=q.get('viewpoint').split(',').map(Number);
    const north=(lat-49.3685857)*111221,east=(lon-21.3125559)*72625;
    const g=Math.atan2(5.105,111.104);
    const x=370.846+east*cos(g)+north*sin(g),z=-6.957+east*sin(g)-north*cos(g);
    const heading=+q.get('heading'),pitch=+q.get('pitch'),horizontal=+q.get('fov');
    const yaw=heading*Math.PI/180+g;
    const eye=ground(x,z,2.55),target=eye.clone().add(V(sin(yaw),Math.tan(pitch*Math.PI/180),-cos(yaw)));
    return {id,house:+line.match(/Duklianska (\d+)/)?.[1]||0,url,heading,pitch,horizontal,
      eye:eye.toArray(),target:target.toArray(),fov:360/Math.PI*Math.atan(Math.tan(horizontal*Math.PI/360)/1.6)};
  });
}

// Each contour is a vertex split from the preceding one. Lock the original
// silhouette. Use physical dimensions to shape reveals, laps and rolled edges.
export function relief(key,pts,rgb,uv){
  const w=pts[0].distanceTo(pts[1]),height=pts[0].distanceTo(pts[3]);
  const data=new Float32Array(panel*3),normal=pts[1].clone().sub(pts[0]).cross(pts[3].clone().sub(pts[0])).normalize();
  if(normal.y<0 && abs(normal.y)>.55)normal.negate();
  const glass=key==='glass',roof=key==='ceramic'||key==='sheet';
  const amt=min(w*.14,height*.14,glass?.004:roof?.023:key==='wall'?.004:.005);
  const inset=min(w*.19,height*.19,glass?.044:roof?.055:.027);
  const error=Math.hypot(inset*1.45,amt);
  for(let level=0;level<3;level++)for(let j=0;j<4;j++){
    const a=j^1,b=3-j;
    const p=pts[j].clone(),u=pts[a].clone().sub(p),v=pts[b].clone().sub(p);
    const f=[0,.53,1][level],s=min(.22,inset*f/max(.0001,u.length())),t=min(.22,inset*f/max(.0001,v.length()));
    const z=glass?-[0,.26,1][level]:[0,.79,1][level];
    p.addScaledVector(u,s).addScaledVector(v,t).addScaledVector(normal,amt*z);
    const tex=uv[j].map((x,i)=>x+s*(uv[a][i]-x)+t*(uv[b][i]-x));
    const shade=level===1?1.035:1;
    data.set([...p,...tex,...rgb[j].map(x=>x*shade)],level*panel+j*8);
  }
  return {key,data,center:center(pts).toArray(),error};
}

// Give the survey painter real window beads, muntins and glazing depth.
// Its original painted glint would otherwise cover the glass at oblique angles.
function joinery(p){
  function trim(block){
    return (m,c,x,y,z,w,h,d,...args)=>{
      if(m==='plain'&&c===0x536266&&d===.009)return;
      if(m==='glass'&&d===.017){
        block(m,c,x,y,z+.008,w,h,d);
        for(const side of [-1,1]){
          block('plain',0xe9e4d4,x+side*(w*.5+.009),y,z+.049,.031,h+.08,.07);
          block('plain',0xdcd8ca,x,y+side*(h*.5+.012),z+.049,w+.024,.036,.07);
        }
        block('plain',0xd8d5c7,x,y+.22*h,z+.038,w,.033,.051);
        return;
      }
      return block(m,c,x,y,z,w,h,d,...args);
    };
  }
  return {...p,block:trim(p.block),turned(...args){
    const q=p.turned(...args);return {...q,B:trim(q.B)};
  }};
}
export function source(){
  const dir=process.cwd();
  try{
    process.chdir('packages/world');
    globalThis.assets={};
    for(const k of ['valley','ground'])assets[k+'.bin']=','+elevation(k).toString('base64');
    makeHeight(elevation('relief').buffer);
  }finally{process.chdir(dir)}
}

export function street(){
  source();
  const rand=random(81723), patches=[],batches={},entries=[],built=[],trees=[];
  const coeff={wall:3.35,stone:1.62,oak:1.65,ceramic:2.68,metal:2.05,wood:1.25,slate:1.52};
  const uniform=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
  const solid=(c=1)=>Array(4).fill([c,c,c]);
  const flat=(key,p,rgb=solid(),uv=uniform(1,1))=>{
    const b=batches[key]??=[];
    for(let i=0;i<4;i++)b.push(...p[i],...uv[i],...rgb[i]);
  };
  const inside=(x,z)=>x>268&&x<437&&z> -82&&z<90&&Math.abs(x+z-365)<82;
  const path=[];
  const seen=new Set();
  function collect(group,house){
    for(const o of group.children){
      const type=o.name.split(' · ')[1],{position,color}=o.geometry.attributes;
      for(let i=0;i<position.count;i+=4){
        const pt=j=>{
          const [u,v]=grid(position.getX(j),position.getZ(j));
          return V(u-350,position.getY(j)+150,v);
        };
        const a=pt(i);
        if(!house&&!inside(a.x+350,a.z))continue;
        const p=[a,pt(i+1),pt(i+2),pt(i+3)];
        const w=a.distanceTo(p[1]),d=a.distanceTo(p[3]),c=center(p);
        if(w<.0001||d<.0001)continue;
        const n=p[1].clone().sub(a).cross(p[3].clone().sub(a)).normalize();
        let key=type;
        if(key==='gridStone')key='stone';
        if(key==='paving')key='pavers';
        if(key==='slate')key='sheet';
        if(key==='metal'&&w*d>1&&abs(n.y)>.4)key='sheet';
        const rgb=p.map((q,j)=>{
          const y=q.y-h(q.x+350,q.z);
          const k=(1-.32*Math.exp(-max(0,y)*2.7))/(coeff[type]||1);
          return [0,1,2].map(m=>min(1,color.array[3*(i+j)+m]*k));
        });
        const span={wall:3.6,ceramic:2.4,oak:1.65,stone:1.8,sheet:1.52,pavers:1.2}[key]||1;
        const uv=uniform(w/span,d/span);
        if(key==='glass')for(const color of rgb)for(let k=0;k<3;k++)color[k]=color[k]*2.7+.044;
        if(key==='glass')for(const [j,t] of uniform(1,1).entries())uv[j]=t;
        if(house==='context'){flat(key,p,rgb,uv);continue}
        if(key==='ceramic'&&w>2&&d>1&&p[2].distanceTo(p[3])>.8){
          // Split the real roof surface into overlapping rows with pinned eaves.
          const cols=Math.round(w/.27),rows=Math.round(d/.33);
          const pt=(x,y)=>p[0].clone().lerp(p[1],x/cols).lerp(p[3].clone().lerp(p[2],x/cols),y/rows);
          for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
            const coords=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
            const col=rgb[2].map(t=>t*(.84+noise(x*3.74,y*2.48)*.23));
            patches.push(relief(key,coords.map(a=>pt(...a)),[col.map(c=>c*.69),col.map(c=>c*.69),col,col],
              coords.map(([u,v])=>[u/12,v/8])));
          }
        }else if(key==='pavers'){
          if(abs(n.y)>.6)path.push(c);
          flat(key,p,solid(.86),p.map(v=>[(v.x+v.z)*.5893,(v.x-v.z)*.5893]));
        }else if(type==='leaf'||(!house&&abs(c.x-c.z)>130)||p[2].distanceTo(p[3])<.005){
          flat(key,p,rgb,uv);
        }else patches.push(relief(key,p,rgb,uv));
      }
      o.geometry.dispose();o.material.dispose();
    }
  }
  for(const q of houses){
    const [no,,x,z,w,d,angle]=q;
    if(!inside(x,z))continue;
    const g=new T.Group(),p=painter({},g,[],'Duklianska');
    renderHouse(joinery(p),q,-1.2);
    if(no===29){
      // Close the exposed end of the small porch where it meets the main roof.
      p.face('wall',q[9],[-1.23,3.35,4.62],[-1.23,3.35,2.65],[-1.23,4.54,2.65],[-1.23,4.54,2.65]);
    }p.finish();collect(g,true);
    built.push({no,id:footprint(q)[0],x,z,w,d,angle,description:q.at(-1)});
  }
  // Retain outbuildings and the next streets behind the five frontages.
  const adjacent=new T.Group(),ctx=painter({},adjacent,[],'Context');
  for(const [id,x,z,w,d,a,height] of modern.b){
    if(built.some(b=>b.id===id)||hypot(x-350,z)>190)continue;
    const rise=min(d*.32,height*.39),eave=height-rise;
    ctx.frame(x,z,a);
    ctx.block('wall',height<3.5?0x95735c:0xd6c7ad,0,eave/2-.75,0,w,eave+1.5,d);
    ctx.roof('metal',noise(x,z)>.47?0x655c58:0x95472e,0,eave,0,w+.47,d+.48,rise,w*.74,.05);
  }
  ctx.finish();collect(adjacent,'context');
  const group=new T.Group();
  // Keep the G8 comparison on its original survey lots and daylight receivers.
  detailStreet({atlasReference:true},group,[],(x,z,y)=>{if(inside(x,z))trees.push([x,z,y])});
  collect(group,false);
  const home=(x,z)=>built.some(b=>{
    const dx=x-b.x,dz=z-b.z;
    return abs(cos(b.angle)*dx-sin(b.angle)*dz)<b.w*.5+.1&&abs(sin(b.angle)*dx+cos(b.angle)*dz)<b.d*.5+.1;
  });
  // Interpolate the normal at the survey vertices to give adjoining strips
  // exactly the same endpoints even at a bend.
  const across=(s,d)=>{
    const [x,z]=station(s),[a,b]=station(s-3),[c,e]=station(s+3),l=hypot(c-a,e-b);
    return [x-d*(e-b)/l,z+d*(c-a)/l];
  };
  const track=[];
  for(let s=146;s<=353;s++){
    const [x,z]=across(s,4.27);
    track.push(world(x,z,curbHeight(s)+1.65).toArray());
  }
  const road=(s,d)=>world(...across(s,d),.026+.023*(1-abs(d)/3.54));
  const onPath=p=>path.some(c=>abs(c.x-p.x)<.55&&abs(c.z-p.z)<.55);
  // Include both road edges, the graded opposite-side shoulder and lots.
  for(let s=75;s<423;s++){
    function strip(key,l,r,point,shade=1,u=0,v=(r-l)/1.2){
      const p=[point(s,l),point(s,r),point(s+1,r),point(s+1,l)];
      const uv=[[u,s/1.2],[v,s/1.2],[v,(s+1)/1.2],[u,(s+1)/1.2]];
      flat(key,p,solid(shade),uv);
    }
    const paired=s>=218&&s<389,dash=s%8<4;
    const bands=[-3.54,-3.395,-3.275,-2.86,-1.76,-.06,.06,.155,.275,1.76,2.86,3.275,3.395,3.54];
    for(let j=1;j<bands.length;j++){
      const l=bands[j-1],r=bands[j],mid=(r+l)/2;
      const painted=j===2||j===12||j===6&&(paired||dash)||j===8&&paired&&dash;
      const shade=(.68+.15*noise(s*.21,mid))*(abs(abs(mid)-1.76)<.7?.81:1);
      strip(painted?'paint':'road',l,r,road,painted?1:shade,painted?.45:l/1.2,painted?.55:r/1.2);
    }
    const ground=(a,b)=>world(...across(a,b),-.01);
    strip('grit',-4.08,-3.54,(a,b)=>world(...across(a,b),b===-3.54?.026:-.01),.74);
    // The raised block sidewalk and vertical curb faces are surveyed streetCraft geometry.
    strip('concrete',3.54,3.7,(a,b)=>world(...station(a,b),curbHeight(a)+.003),.8);
    for(const sign of [-1,1]){
      const edges=sign<0?[4.08,5,6,8,11,15,22,32,46,65,90,135]:[5.1,6,8,11,15,22,32,46,65,90,135];
      for(let j=1;j<edges.length;j++){
        const l=edges[j-1]*sign,r=edges[j]*sign;
        const p=[ground(s,l),ground(s,r),ground(s+1,r),ground(s+1,l)];
        const col=p.map(v=>{
          const k=.39+.62*noise(v.x*.28,v.z*.28)+.29*noise(v.x*.95,v.z*.95);
          return [k,k,k*.87];
        });
        flat(j===1?'grass':'lawn',p,col,p.map(v=>[v.x/1.2,v.z/1.2]));
      }
      if(s<159||s>320)continue;
      for(let j=0;j<38;j++){
        const [x,z]=across(s+rand(),sign*((sign<0?4.08:5.24)+rand()**2*4.4));
        const p=world(x,z,-.014);
        if(home(x,z)||onPath(p))continue;
        const height=rand(.048,.23)*(.4+noise(x*1.6,z*1.6));
        for(let k=0;k<3;k++){
          const a=rand(0,6.28),w=rand(.002,.008),H=height*rand(.55,1);
          const side=V(w*cos(a),0,w*sin(a)),top=p.clone().add(V(-.42*H*sin(a),H,.42*H*cos(a)));
          const base=p.clone().addScaledVector(side,rand(-2,2));
          const c=new T.Color(rand()<.13?0xc7a656:0x769039).multiplyScalar(rand(.69,1.38));
          flat('leaf',[base.clone().sub(side),base.add(side),top,top], [c.clone().multiplyScalar(.27).toArray(),c.clone().multiplyScalar(.27).toArray(),c.toArray(),c.toArray()]);
        }
      }
    }
  }

  // Persistent planting. Keep every selected crown at its own root and use
  // the original leaf-cluster generator for the trees along the walk.
  for(const [x,z,height] of trees){
    const key=Math.round(x*2)+'/'+Math.round(z*2);
    if(seen.has(key)||home(x,z))continue;
    seen.add(key);
    const p=world(x,z,-.055);
    const t=(x-z-350)*.707;
    const near=t>-40&&t<85&&abs(x+z-365)<34;
    if(near&&height>1.55&&entries.every(o=>hypot(o.x-p.x,o.z-p.z)>2.3)&&entries.length<21){
      const kind=height>4?'birch':entries.length%2?'cherry':'apple';
      entries.push({x:p.x,y:p.y,z:p.z,kind,rank:entries.length,turn:rand(0,6.28),
        scale:height/specimen(kind,'small').height,form:0,variant:0});
    }else backdropTree(p,height);
  }
  // Seeded background hedges and tree groups have actual branch volume.
  function backdropTree(p,height){
    const r=height*.019,dir=V(r,0,0),top=p.clone().add(V(0,height*.71,0));
    flat('wood',[p.clone().sub(dir),p.clone().add(dir),top.clone().add(dir),top.clone().sub(dir)],solid(.16));
    for(let i=0;i<29;i++){
      const a=rand(0,6.28),y=rand(.31,.96),d=rand(.03,.34)*height*sin((y-.3)*4.45);
      const m=p.clone().add(V(d*cos(a),y*height,d*sin(a))),size=height*rand(.117,.211);
      const side=V(-size*sin(a),size*rand(-.32,.3),size*cos(a));
      const rise=V(size*cos(a)*.6,size,size*sin(a)*.6);
      const color=new T.Color(i%4?0x607133:0x94a54f).multiplyScalar(rand(.53,1.2)*y);
      flat('spray',[m.clone().sub(side),m.clone().sub(rise),m.clone().add(side),m.clone().add(rise)],Array(4).fill(color.toArray()));
    }
  }
  // Loose plantings behind the street boundary. Illustrative, not surveyed.
  for(const [s,end,d] of [[199,208,-8],[213,224,-8.4],[237,241,-7.5],[280,296,-9],[183,196,6.2],[247,258,6]]){
    for(let t=s;t<end;t+=.76)backdropTree(world(...across(t,d+rand(-.23,.23)),-.19),rand(1.11,2.04));
  }
  for(let i=0;i<250;i++){
    const s=rand(95,390),side=rand()>.5?-1:1;
    backdropTree(world(...across(s,side*rand(44,76)),-.3),rand(7,16));
  }
  // Surround the local survey with the regional elevation grid.
  function hill(i,r) {
    const a=i*Math.PI/96,x=350+r*cos(a),z=r*sin(a);
    const y=h(x,z)-1.7;
    return V(x-350,y,z);
  }
  for(let r=90;r<2000;r+=r<300?35:125){
    const next=r+(r<300?35:125);
    for(let i=0;i<192;i++){
      const pts=[hill(i,r),hill(i+1,r),hill(i+1,next),hill(i,next)];
      const col=pts.map(q=>new T.Color(0x485832).multiplyScalar(.72+noise(q.x*.07,q.z*.07))
        .lerp(new T.Color(0x92a7b2),Math.min(.72,.0006*r)).toArray());
      flat('distant',pts,col);
    }
  }
  const {base,pages}=partition(patches,400);
  return {base,pages,batches,entries,built,track,views:views()};
}
