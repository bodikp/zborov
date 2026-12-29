import {sample} from './resolve.js';
import {lotPoint} from './sites.js';
import {gravelStone} from '../ground/alluvium.js';

// Short, disconnected remnants in the site frame. A zero rise represents
// clearance to grade and leaves neither geometry nor a collision footprint.
export function wallBases({id,width,rise,lines}){
  if(rise===0)return [];
  if(!Number.isFinite(rise)||!Number.isFinite(width)||rise<=0||width<=0)throw RangeError('Expected positive wall dimensions');
  return lines.map(([u,v,s,t],i)=>{
    const w=Math.hypot(s-u,t-v);
    if(!Number.isFinite(w)||w<=0)throw RangeError('Empty wall run');
    return {id:id+'/'+i,x:(u+s)/2,z:(v+t)/2,a:Math.atan2(v-t,s-u),w,d:width,rise};
  });
}

// Follow the sampled surface, including at the corners of each stone.
// Recess the binder behind two independent leaves of broken masonry.
export function brokenMasonry(batch,wall,point,height){
  const {w,d,rise,id}=wall;
  const vertex=(x,y,z)=>{
    const [u,v]=lotPoint(wall,x,z);
    return point(u,height(u,v)+y,v);
  };
  const course=rise/Math.ceil(rise/.19);
  const peak=x=>rise*Math.min(1,.44+(w/2-Math.abs(x))/.98)*
    (.73+.17*Math.sin(x*2.1+sample(id,'crest')*6)+.1*Math.cos(x*4.8));
  const stones=[0x887768,0x9f9482,0x6e665a,0x877f73,0xb2a48f];
  function block(key,left,right,base,top,centre,depth,core,broken=false){
    const rand=i=>sample(key,i);
    const material=core?'render':'ashlar';
    const colour=core?0x746959:stones[Math.floor(rand('tone')*stones.length)];
    const ring=(layer)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j],k)=>{
      const chip=broken ? .16+.84*rand('chip'+k) : .24;
      const inset=core?0:Math.min(depth,right-left)*
        (layer===2 ? .035+.30*chip : .008+.08*rand('edge'+layer+k));
      const crown=top-(broken ? course*.39*chip : 0);
      const bevel=Math.min(course*.28,(crown-base)*.44);
      const y=layer===0?base:layer===1?crown-bevel:crown;
      return vertex((i<0?left:right)-i*inset,
        y+(core?0:(rand('lip'+k)-.5)*course*.19),centre+j*(depth/2-inset));
    });
    const lo=ring(0),hi=ring(2),shoulder=core?hi:ring(1);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      batch.quad(material,colour,lo[i],lo[j],shoulder[j],shoulder[i],core ? .58 : .66);
      if(!core)batch.quad(material,colour,shoulder[i],shoulder[j],hi[j],hi[i],.9);
    }
    batch.quad(material,colour,...hi);
  }
  const count=Math.ceil(w/.21);
  for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5);
    block(id,x-w/(2*count),x+w/(2*count),-.14,peak(x)*.76,0,d*.83,true);
  }
  function leaf(sign,row,below){
    const courseStones=[];
    let x=-w/2;
    for(let i=0;x<w/2;i++){
      const key=id+'/'+sign+'/'+row+'/'+i;
      let end=Math.min(w/2,x+.23+.38*sample(key,'length'));
      if(w/2-end<.16)end=w/2;
      const mid=(x+end)/2,base=row*course;
      // Courses break independently. Require bearing on the course below
      // even where the crest drops across a joint at the end of a run.
      const support=below.filter(p=>Math.min(end,p.end)-Math.max(x,p.x)>.08);
      if(base<peak(mid)&&(!row||support.length)){
        const broken=base+course>=peak(mid);
        const h=course*(broken ? .62+.42*sample(key,'break') : 1);
        const seat=row?Math.max(...support.map(p=>p.top))-.04:-.13;
        block(key,x,end,seat,base+h,sign*d*.29,d*(.35+.19*sample(key,'depth')),false,broken);
        courseStones.push({x,end,top:base+h});
      }
      if(!row&&sample(key,'fall')<.84){
        const [u,v]=lotPoint(wall,mid,sign*(d/2+.08+.24*sample(key,'offset')));
        gravelStone(batch,{id:key,x:u,z:v,w:.23+.27*sample(key,'span'),d:.29,
          a:wall.a+sample(key,'yaw'),y:height(u,v),h:.10+.16*sample(key,'lift'),rise:.24},point,height);
      }
      x=end;
    }
    return courseStones;
  }
  for(const sign of [-1,1]){
    let below=[];
    for(let row=0;row*course<rise-.001;row++)below=leaf(sign,row,below);
  }
}
