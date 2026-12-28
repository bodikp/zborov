import {distance,walkAt} from './presov-walk.js';
import {fronts} from './assets/scenes/presov.js';
import {lines} from './places/sk/localities/presov/lines.js';
import {trees,promenade} from './places/sk/localities/presov/plan.js';
import {outlines} from './places/sk/localities/presov/outlines.js';

// Supplementary live cameras reuse the same frontage line as the builder.
// Anchor each at its own left/right midpoint and look inward from the pavement.
export const streetViews={};
const plots=[];
for(const h of fronts){
  const [[x,z],[u,v]]=h.line,w=Math.hypot(u-x,v-z);
  const nx=(z-v)/w,nz=(u-x)/w,a=(x+u)/2,b=(z+v)/2;
  const polygon=[[x,z],[u,v],[u-h.depth*nx,v-h.depth*nz],[x-h.depth*nx,z-h.depth*nz]];
  const number=h.id.slice(3),line=lines[number],key='front-'+number;
  plots.push({polygon,key,number,x:a-5*nx,z:b-5*nz,line});
  if(!line)continue;
  const height=({80:13,'80A':10,82:14,84:15,88:16})[number]??(h.type==='tenement'||h.type==='plain'?13:10);
  // Look along the verge at 84 and back towards the passage at 80,
  // keeping the near trolley supports out of the centre of the view.
  const offset=number==='84'?6.4:number==='80'?4.8:0;
  const d=Math.min(17,Math.max(12,w*.88,height));
  streetViews[key]={title:'Hlavná '+number,label:h.bays+' bays · '+w.toFixed(1)+' m frontage',
    way:line.way,eye:[a+d*nx+offset*nz,1.68,b+d*nz-offset*nx],target:[a,height*.49,b],fov:58};
}

export function plan(svg,shots){
  const make=(parent,name,attributes,text)=>{
    const element=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attributes))element.setAttribute(key,value);
    if(text!==undefined)element.textContent=text;
    parent.append(element);
    return element;
  };
  const link=(key,title)=>make(svg,'a',{href:'#'+key,'aria-label':title});
  const polygon=(parent,points,fill)=>make(parent,'polygon',{points:points.join(' '),fill});
  polygon(svg,[[-83.7,-50.31],[25.93,-99.11],[107.28,83.59],[-2.35,132.4]],'#f8f5eb');
  make(svg,'polyline',{points:'10.8,-77 32,-21 40,2 50.5,30 53,38 78,97',
    stroke:'#d5d1c5','stroke-width':8,fill:'none'});
  make(svg,'polyline',{points:promenade.join(' '),fill:'none',stroke:'#d7c6a8','stroke-width':2.45});
  const fountain=link('fountain','Neptúnova fontána');
  make(fountain,'circle',{cx:49.7,cy:86.61,r:5.4,fill:'#306766',stroke:'white','stroke-width':.7});
  make(fountain,'text',{x:49.7,y:88.6,'font-size':6},'D');
  for(const [cx,cy] of trees)make(svg,'circle',{cx,cy,r:2.5,fill:'#b6c9a4'});
  for(const {key,polygon:shape,x,z,number,line} of plots){
    const g=line?link(key,'Hlavná '+number):svg;
    polygon(g,shape,line?'#935128':'#d1c5ae');
    if(line)make(g,'text',{x,y:z+1.7},number);
  }
  const lane=link('front-80','Metodova · Sedria');
  make(lane,'polyline',{points:'53.23,37.76 58.06,35.3 62.48,33.04 68.34,30.05 80.89,23.82',
    stroke:'#e1d7c3','stroke-width':2.76,fill:'none'});
  polygon(svg,outlines.school,'#c5bfae');
  for(const [key,text,x,z] of [['mikulas','A',0,-2],['palac','B',53,-12],['trojica','C',0,-50]]){
    const g=link(key,shots[key].title);
    polygon(g,outlines[key],'#264c44');
    make(g,'text',{x,y:z+2,'font-size':7},text);
  }
  const tablet=link('dedication','Svätá Trojica · North entrance');
  make(tablet,'circle',{cx:-7.81,cy:-68.23,r:3.4,fill:'#935128',stroke:'white','stroke-width':.72});
  make(svg,'path',{d:'M76 -68v-12m-3 4 3-5 3 5M-72 72v3h25v-3',fill:'none',stroke:'#2d453b','stroke-width':1});
  make(svg,'text',{x:76,y:-85,fill:'#2d453b'},'N');
  make(svg,'text',{x:-59.5,y:82,fill:'#2d453b'},'25 m');
  const route=make(svg,'polyline',{points:Array.from({length:Math.ceil(distance)+1},(_,i)=>{
    const [x,,z]=walkAt(i).eye;
    return [x,z].join(',');
  }).join(' '),fill:'none',stroke:'#bc5024','stroke-width':1.35,'stroke-dasharray':'3 1.3','pointer-events':'none'});
  const marker=make(svg,'g',{'pointer-events':'none'});
  make(marker,'path',{d:'M0 0 -6 -15 6 -15Z',fill:'#c55225',opacity:'.6'});
  make(marker,'circle',{cx:0,cy:0,r:3.3,stroke:'white','stroke-width':1,fill:'#bd4617'});
  return (key,view)=>{
    route.style.display=key==='walk'?'':'none';
    const [x,,z]=view.eye,[tx,,tz]=view.target;
    marker.setAttribute('transform','translate('+x+' '+z+') rotate('+Math.atan2(tx-x,z-tz)*180/Math.PI+')');
    marker.style.display=key==='overview'?'none':'';
    for(const anchor of svg.querySelectorAll('a'))anchor.classList.toggle('here',anchor.getAttribute('href')==='#'+key);
  };
}
