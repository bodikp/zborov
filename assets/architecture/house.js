import {frame,roof,timberEnds} from './components.js';
import {toolsFor} from './batch.js';
import {buildModern} from './modern.js';
import {elevation} from './front.js';
import {sample} from './resolve.js';

// Boarded loft above an exposed or coated timber wall. Clip the vertical
// boards at the rakes and leave a real reveal around the vent.
function boardedEnd(t,house,half,e,rise){
  const {parts:p,id}=house;
  const tint=0x73513a,lip=p.gableApron?.28:0;
  const centre=e+rise*.49,bottom=centre-.19,top=centre+.19;
  const board=.12;
  const cap=x=>e+rise*(1-Math.abs(x)/half);
  const n=Math.ceil(half/board);
  for(let i=-n;i<n;i++){
    const u=Math.max(-half,i*board),v=Math.min(half,(i+1)*board);
    const tone=.71+.39*sample(id,'loft/'+i),shift=sample(id,'knot/'+i)*2;
    const panel=(base,l,r)=>{
      // A clipped end board is a triangle. Keep its first edge nonzero.
      const a=[u,base,0],b=[v,base,0],c=[v,r,0],d=[u,l,0];
      const vertices=l<=base?[b,c,d,d]:r<=base?[a,b,d,d]:[a,b,c,d];
      t.quad('upright',tint,...vertices,vertices.map(([,y])=>tone*(1-.28*(y-e)/rise)),
        vertices.map(([x,y])=>[-x,y+shift]));
    };
    if(i===-1||i===0){
      panel(e,bottom,bottom);panel(top,cap(u),cap(v));
    }else panel(e,cap(u),cap(v));
  }
  {
    t.pane('plain',0x241e18,0,centre,-.102,.25,.39,.42);
    for(const sign of [-1,1]){
      t.member('joinery',tint,.12*sign,centre,-.044,.027,.41,.125);
      t.member('joinery',tint,0,centre+sign*.19,-.044,.25,.028,.125);
    }
  }
  if(!lip)return;
  // Project no further than the main eaves. The upper edge meets both rakes.
  const r=half*(1-lip/rise),b=half-.06;
  const front=[[-b,e-.06,.36],[b,e-.06,.36],[r,e+lip,0],[-r,e+lip,0]];
  const back=front.map(([x,y,z])=>[x,y-.075,z]);
  t.quad(p.material,house.tone,...front,.87);
  t.quad('joinery',tint,...back.slice().reverse(),.54);
  for(const i of [0,1,3]){
    const j=(i+1)%4;
    t.quad('joinery',tint,back[i],back[j],front[j],front[i],.79);
  }
}

// Rectangular placements (regional studies and historic hypotheses). A
// surveyed polygon uses these same opening components on its actual edges.
export function buildHouse(batch,house,{point=(...v)=>v,floor=-.46,grade=()=>0,thresholdGrade,fitThreshold,clear=()=>true,onEntrance,height}={}){
  const p=house.parts,{width:w,depth:d}=house;
  const e=height??(p.service?2.78:p.levels*2.96+p.base+.39);
  batch.exposeRoof?.(p.material);
  if(p.study)return buildModern(batch,house,{point,floor,height});
  const hip=p.form==='hip',end=p.form==='end'||house.year===1955&&hip&&d>w,flat=p.form==='flat';
  const rise=flat?.085:Math.min(4.1,(end?w:d)*(house.year===1955?(p.pitch??1.04)/2:.38));
  const over=flat?.04:.37;
  const {box,quad}=toolsFor(batch,point);
  const edges=[
    [(x,y,z)=>[x,y,d/2+z],w,'front'],
    [(x,y,z)=>[w/2+z,y,-x],d,p.entry==='side'?'entry':'right'],
    [(x,y,z)=>[-x,y,-d/2-z],w,'rear'],
    [(x,y,z)=>[-w/2-z,y,x],d,'left']
  ];
  // Keep the plinth level even on falling ground. The thresholds and
  // approach steps still use their own grades at the door.
  const courseBase=p.courses?Math.min(e-.16-2.18,p.base+Math.max(
    ...edges.map(([transform,length])=>grade(...transform(length/2,0,0))))):undefined;
  let entrance;
  for(const [transform,length,role] of edges){
    const local=(x,y,z)=>point(...transform(x,y,z));
    const half=length/2;
    const tools=toolsFor(batch,local);
    if(p.courses){
      const across=role==='front'||role==='rear';
      timberEnds(tools,house,length,courseBase,e,across);
      if(across!==end){
        const bays=Math.max(1,Math.round((length-.6)/.88));
        for(let i=0;i<=bays;i++){
          const x=(i/bays-.5)*(length-.6);
          tools.member('joinery',0x624432,x,e-.21,.14,.108,.14,.4);
        }
      }
    }
    if(!flat&&p.form!=='hip'&&(end===(role==='front'||role==='rear'))){
      // The roof plane starts at the outside of the cornice. Ending
      // the gable at wall width leaves an open wedge under each rake.
      const extent=house.year===1955?half+over:half;
      if(house.year===1955&&(p.gableApron||p.vent))boardedEnd(tools,house,extent,e,rise);
      else{
        const tip=[0,e+rise,0];
        tools.quad(p.wall,house.wallTone,[-extent,e,0],[extent,e,0],tip,tip);
        if(p.vent&&rise>1.2)tools.pane('plain',0x483d36,0,e+rise*.38,.025,.44,.57);
      }
    }
    const door=elevation(batch,house,{point:local,onEntrance,role,length,eave:e,wallBottom:floor,courseBase,
      fitThreshold:fitThreshold&&((options)=>fitThreshold(local,options)),
      thresholdGrade:thresholdGrade&&((x,z)=>thresholdGrade(...transform(x,0,z))),
      terrain:[-half,half].map(x=>grade(...transform(x,0,0))),
      clear:(x,width,depth)=>clear(transform,x,width,depth)});
    if(door)entrance=door;
    if(flat)tools.box(p.wall,house.wallTone,0,e+.115,0,length+.12,.27,.15);
  }
  const X=w/2+over,Z=d/2+over;
  const ridge=hip?Math.max(.06,end?Z-X*.76:X-Z*.76):X;
  const row=(x,z,y)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]];
  const lo=row(X,Z,e-.14),start=row(X,Z,e);
  const peak=row(end?.001:ridge,flat?Z:end?(hip?ridge:Z):.001,e+rise);
  // Align the shared gable with the ridge, including end-on houses.
  const plainGable=p.form==='gable'||p.form==='end';
  if(house.year===1955&&plainGable&&(p.material==='clay'||p.gableApron)){
    const t=frame(batch,point);
    roof(end?t.at(0,0,0,Math.PI/2):t,{length:end?d:w,depth:end?w:d,over,front:e,peak:e+rise,cover:p.material,
      tone:house.tone,gutter:false,tileRelief:false});
  }else for(let i=0;i<4;i++){
    const j=(i+1)%4;
    if(!flat&&(hip||!!(i%2)===end))quad(p.material,house.tone,start[i],start[j],peak[j],peak[i],.88);
    quad('joinery',0x614332,lo[i],lo[j],start[j],start[i]);
    if(!flat&&!hip&&!!(i%2)!==end){
      for(const k of [i,j])quad('joinery',0x624432,lo[k],start[k],peak[k],[peak[k][0],e+rise-.16,peak[k][2]]);
    }
  }
  if(flat)quad(p.material,house.tone,...peak);
  quad('joinery',0x715846,...lo.slice().reverse());
  if(p.chimney){
    const x=end?0:-w*.116,z=end?-d*.17:0;
    box('ashlar',0xb68a70,x,e+(rise+.91)/2,z,.58,rise+.91,.67);
    box('plain',0x726055,x,e+rise+.93,z,.73,.12,.82);
  }
  return {entrance,eave:e,rise};
}
