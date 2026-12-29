import {toolsFor} from './batch.js';
import {buildModern} from './modern.js';
import {elevation} from './front.js';

// Rectangular placements (regional studies and historic hypotheses). A
// surveyed polygon uses these same opening components on its actual edges.
export function buildHouse(batch,house,{point=(...v)=>v,floor=-.46,grade=()=>0,thresholdGrade,clear=()=>true,onEntrance,height}={}){
  const p=house.parts,{width:w,depth:d}=house;
  const e=height??(p.service?2.78:p.levels*2.96+p.base+.39);
  batch.exposeRoof?.(p.material);
  if(p.study)return buildModern(batch,house,{point,floor,height});
  const hip=p.form==='hip',end=p.form==='end'||house.year===1955&&hip&&d>w,flat=p.form==='flat';
  const rise=flat?.085:Math.min(4.1,(end?w:d)*(house.year===1955?.52:.38));
  const {box,quad}=toolsFor(batch,point);
  const edges=[
    [(x,y,z)=>[x,y,d/2+z],w,'front'],
    [(x,y,z)=>[w/2+z,y,-x],d,p.entry==='side'?'entry':'right'],
    [(x,y,z)=>[-x,y,-d/2-z],w,'rear'],
    [(x,y,z)=>[-w/2-z,y,x],d,'left']
  ];
  let entrance;
  for(const [transform,length,role] of edges){
    const local=(x,y,z)=>point(...transform(x,y,z));
    const half=length/2;
    const tools=toolsFor(batch,local);
    if(!flat&&p.form!=='hip'&&(end===(role==='front'||role==='rear'))){
      const tip=[0,e+rise,0];
      tools.quad(p.wall,house.wallTone,[-half,e,0],[half,e,0],tip,tip);
      if(p.vent&&rise>1.2)tools.pane('plain',0x483d36,0,e+rise*.38,.025,.44,.57);
    }
    const door=elevation(batch,house,{point:local,onEntrance,role,length,eave:e,wallBottom:floor,
      thresholdGrade:thresholdGrade&&((x,z)=>thresholdGrade(...transform(x,0,z))),
      terrain:[-half,half].map(x=>grade(...transform(x,0,0))),
      clear:(x,width,depth)=>clear(transform,x,width,depth)});
    if(door)entrance=door;
    if(flat)tools.box(p.wall,house.wallTone,0,e+.115,0,length+.12,.27,.15);
  }
  const over=flat?.04:.37;
  const X=w/2+over,Z=d/2+over;
  const ridge=hip?Math.max(.06,end?Z-X*.76:X-Z*.76):X;
  const row=(x,z,y)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]];
  const lo=row(X,Z,e-.14),start=row(X,Z,e);
  const peak=row(end?.001:ridge,flat?Z:end?(hip?ridge:Z):.001,e+rise);
  for(let i=0;i<4;i++){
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
