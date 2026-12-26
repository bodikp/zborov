import {toolsFor} from './batch.js';
import {Vector3} from 'three';

const {PI,sin,cos,min,max}=Math;
export const turn=PI/2;
export const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i));

// All dimensions are in metres. +Z is outside a wall. Nested coordinate
// systems let the same detail attach to either end or to a separate wing.
export function frame(batch,point=(...p)=>p){
  function at(x,y,z,angle=0){
    const c=cos(angle),s=sin(angle);
    return frame(batch,(a,b,d)=>point(x+c*a+s*d,y+b,z-s*a+c*d));
  }
  const tools=toolsFor(batch,point);
  function polygon(m,c,p,shade=1){
    for(let j=1;j+1<p.length;j++)tools.quad(m,c,p[0],p[j],p[j+1],p[j+1],shade);
  }
  function pipe(m,c,A,B,r,n=8,top=r){
    const d=new Vector3().fromArray(B).sub(new Vector3(...A));
    if(d.length()<.0001)return;
    d.normalize();
    const u=new Vector3(Math.abs(d.x)<.85?1:0,0,Math.abs(d.x)<.85?0:1).cross(d).normalize();
    const v=new Vector3().crossVectors(d,u);
    const ring=(p,radius)=>sequence(n,i=>new Vector3(...p).addScaledVector(u,radius*cos(i*2*PI/n))
      .addScaledVector(v,radius*sin(i*2*PI/n)).toArray());
    const a=ring(A,r),b=ring(B,top);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      tools.quad(m,c,a[i],a[j],b[j],b[i]);
    }
    if(n>=6){polygon(m,c,b);polygon(m,c,a.reverse())}
  }
  return {...tools,batch,at,point,pipe,polygon};
}

export function balustrade(t,x,y,z,w,h=.92,color=0x45494a){
  for(const dy of [.12,h])t.box('enamel',color,x,y+dy,z,w,.045,.045);
  const n=Math.ceil(w/.125);
  for(let i=0;i<=n;i++)t.box('enamel',color,x-w/2+i*w/n,y+h/2,z,.023,h,.023);
}

const frames={white:0xf4f3e9,oak:0x73432b,graphite:0x393332,'six-light':0xe8dec9};
function opening(t,o){
  const {w,h,kind='window',trim=0xdfc8a0,frame='white',blind=0,depth=.14}=o;
  const x=w/2,y=h/2;
  const garage=kind==='garage',door=kind==='door',wood=kind==='timber',vent=kind==='vent';
  const c=frames[frame]??frame,m=garage?'enamel':door||wood?'joinery':'plain';
  if(vent){
    t.pane('plain',0x251d16,0,0,-depth,w,h);
    for(let j=0;j<4;j++)t.box('enamel',0x624f3d,0,(j-1.5)*h/4,-depth*.55,w,.024,.045);
    return;
  }
  for(const k of [-1,1]){
    t.box('render',trim,k*(x+.048),0,.014,.096,h+.16,.036);
    t.box('render',trim,k*x,0,-depth/2,.015,h,depth);
    t.box(m,c,k*(x-.028),0,-depth+.028,.056,h,.058);
    t.box(m,c,0,k*(y-.027),-depth+.028,w,.054,.055);
    t.box('render',trim,0,k*y,-depth/2,w,.019,depth);
  }
  t.box('render',trim,0,y+.048,.021,w+.2,.096,.046);
  if(!door&&!garage)t.box('enamel',o.sill??0xb8a589,0,-y-.046,.04,w+.235,.085,.175);
  if(door||garage||wood){
    t.pane(m,c,0,0,-depth,w,h,.74);
    if(garage||wood){
      const count=Math.ceil(w/.102);
      for(let i=0;i<count;i++)t.box(m,c,(i+.5)*w/count-x,0,-depth+.01,w/count-.01,h-.084,.018);
    }else{
      for(let i=0;i<6;i++)t.box('joinery',c,0,(i-2.5)*h/7,-depth+.016,w-.17,h/7-.02,.03);
      t.box('enamel',0xd6c9a0,x-.14,-.03,-depth+.08,.165,.03,.045);
    }
    return;
  }
  t.pane('glass',o.glass??0x35434a,0,0,-depth,w,h,.46);
  const split=o.divisions??(frame==='six-light'?[.5]:w>1?[.48]:[]);
  for(const part of split)t.box(m,c,w*part-x,0,-depth+.026,.056,h,.055);
  if(frame==='six-light')for(const sign of [-1,1])t.box(m,c,0,sign*h/6,-depth+.03,w,.041,.05);
  for(let j=0;j<Math.floor(h*blind/.052);j++)
    t.box('enamel',0xbabab2,0,y-.077-j*.052,-depth+.071,w-.1,.043,.019);
  if(o.rail)balustrade(t,0,-y,.13,w+.1,.72);
}

// Split the wall into strips around real reveals. UVs remain aligned across
// the cuts because the shared batch projects each plane in metres.
export function facade(t,length,bottom,top,holes=[],style={}){
  const {wall='render',color=0xf2e6cb,base=.32,skirt='courses',foot=0x957868}=style;
  const bands=[bottom,top,base,...holes.flatMap(o=>[o.y-o.h/2,o.y+o.h/2])];
  const levels=[...new Set(bands.filter(y=>y>=bottom&&y<=top))].sort((a,b)=>a-b);
  const sorted=[...holes].sort((a,b)=>a.x-b.x);
  for(let j=1;j<levels.length;j++){
    const lo=levels[j-1],hi=levels[j],mid=(lo+hi)/2;
    let start=-length/2;
    function fill(x){
      if(x<start-.001)throw RangeError('Overlapping openings or insufficient wall length');
      if(x-start>.0001)t.pane(mid<base?skirt:wall,mid<base?foot:color,(start+x)/2,mid,0,x-start,hi-lo,.96);
    }
    for(const o of sorted)if(Math.abs(mid-o.y)<o.h/2){
      fill(o.x-o.w/2);start=o.x+o.w/2;
    }
    fill(length/2);
  }
  for(const o of holes){
    if(o.skip)continue;
    opening(t.at(o.x,o.y,0),{...style,...o});
  }
}

export function downpipe(t,x,eave,over=.39,color=0x847c73){
  const points=[[x,eave-.055,over],[x,eave-.21,over],[x,eave-.39,.095],[x,.22,.095],[x,.13,.23]];
  for(let i=1;i<points.length;i++)t.pipe('enamel',color,points[i-1],points[i],.055,10);
  for(const y of [.38,eave-.55])t.pipe('enamel',color,[x,y,.095],[x,y+.05,.095],.066);
}

// X follows the ridge. Either side can have a different eave. A clipped
// gable starts the hip partway up the roof. A full hip starts at the gutter.
export function roof(t,{length,depth,front,rear=front,peak,ridge=0,clip=0,over=.36,
  cover='clay',tone=0x834f38,fascia=0x564337,gutter=0x777572,ends=true,trimEnds=over}){
  const X=length/2+trimEnds,Z=depth/2+over;
  const run=min(X*.95,Z)*clip;
  const hi=X-run;
  for(const sign of [1,-1]){
    const side=sign===1?t:t.at(0,0,0,PI);
    const h=sign===1?front:rear,z=ridge*sign;
    const cut=Z+(z-Z)*(1-clip),yc=peak-clip*(peak-h);
    const a=[-X,h,Z],b=[X,h,Z],c=[X,yc,cut],d=[-X,yc,cut],l=[-hi,peak,z],r=[hi,peak,z];
    if(clip<1)side.quad(cover,tone,a,b,c,d);
    if(clip>0)side.quad(cover,tone,d,c,r,l);
    if(clip>0){
      const back=sign===1?rear:front;
      const other=[X,peak-clip*(peak-back),-Z+(z+Z)*(1-clip)];
      side.quad(cover,tone,c,other,r,r);
      side.pipe('enamel',tone,c,r,.052,6);
      side.pipe('enamel',tone,other,r,.052,6);
      side.box('boards',fascia,X-.025,yc-.068,z*clip,.055,.14,Z*clip*2);
    }
    if(clip<1)for(const dx of [-X,X]){
      const up=[dx,yc,cut],low=[dx,h,Z];
      side.quad('boards',fascia,low,up,[dx,yc-.154,cut],[dx,h-.154,Z]);
      const offset=dx-Math.sign(dx)*trimEnds;
      side.quad('joinery',fascia,[dx,h-.154,Z],[dx,yc-.154,cut],[offset,yc-.154,cut],[offset,h-.154,Z]);
    }
    side.box('boards',fascia,0,h-.08,Z-.04,X*2,.156,.085);
    side.box('joinery',0xa48a69,0,h-.135,Z-over*.55,X*2,.036,over+.045);
    if(gutter)side.pipe('enamel',gutter,[-X,h-.089,Z+.019],[X,h-.089,Z+.019],.069,10);
    if(ends&&clip<1)side.pipe('enamel',fascia,b,c,.034,6);
  }
  t.pipe('enamel',tone,[-hi,peak,ridge],[hi,peak,ridge],.083,8);
}

export function dormer(t,{w=2,h=1.2,run=1.7,slope=.8,style={},tone,cover,flat=false}){
  facade(t,w,-.08,h,[{x:0,y:h*.52,w:w*.62,h:h*.67}],{base:-1,...style});
  const rise=flat?.08:w*.36;
  const g=[0,h+rise,0];
  t.quad('render',style.color,[-w/2,h,0],[w/2,h,0],g,g);
  for(const s of [-1,1]){
    t.quad('render',style.color,[s*w/2,-.05,0],[s*w/2,h,0],[s*w/2,h,-h/slope],[s*w/2,h,-h/slope]);
    const x=s*(w/2+.14);
    t.quad(cover,tone,[x,h,.16],[x,h,-h/slope],[0,h+rise,-run],[0,h+rise,.16]);
    t.pipe('boards',0x4c3c37,[x,h,.16],[0,h+rise,.16],.062,5);
    t.pipe('enamel',0x747471,[x,h,.16],[x,h,-h/slope],.05,6);
  }
}
