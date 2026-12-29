import {pavingLayout} from '../materials/paving-layout.js';
import {shrub} from '../vegetation/shrubs.js';
import {random} from '../ground/catalog.js';

const {sin,cos,PI,max,min,hypot,ceil}=Math;
const grey=0xafa693,green=0x324738;

// Sections perpendicular to local Z. Shared sections at the gate, dropped
// kerb and threshold keep the joins watertight even on a skew approach.
export function strip(t,finish,color,sections){
  let last,metric;
  for(const [x,y,z,width] of sections){
    if(!(width>0)||![x,y,z,width].every(Number.isFinite))throw RangeError('Invalid section');
    const pair=[[x-width/2,y,z],[x+width/2,y,z]];
    metric??=pavingLayout(...pair);
    if(last){
      const points=[last[0],pair[0],pair[1],last[1]];
      t.quad(finish,color,...points,1,points.map(metric));
    }
    last=pair;
  }
}
function ordered(left,right,gaps){
  const sorted=[...gaps].sort((a,b)=>a.x-b.x),spans=[];
  for(const {x,width} of sorted){
    if(!(width>0&&x-width/2>=left&&x+width/2<=right))throw RangeError('Gate exceeds available frontage');
    spans.push([left,x-width/2]);left=x+width/2;
  }
  spans.push([left,right]);
  return spans;
}

export function fence(t,length,{pattern='picket',height=1.28,spacing=2.08,skipLast=false,gaps=[],color=0xe1ded1,
  base=.25,grade=()=>0}={}){
  const spans=ordered(-length/2,length/2,gaps);
  if(!(spacing>.3&&height>base))throw RangeError('Invalid fence');
  function panel(x,w,style,gate){
    const a=grade(x),b=grade(x+w),y=u=>a+(b-a)*(u-x)/w;
    const face=(m,c,lo,hi,z)=>t.quad(m,c,[x,a+lo,z],[x+w,b+lo,z],[x+w,b+hi,z],[x,a+hi,z]);
    const foot=gate?.07:base;
    if(!gate&&base>0){
      face('courses',pattern==='picket'?0xcac4b5:grey,-.05,foot,.07);
      face('courses',grey,-.05,foot,-.07);
      t.quad('masonryBase',grey,[x,a+foot,.07],[x+w,b+foot,.07],[x+w,b+foot,-.07],[x,a+foot,-.07]);
    }
    if(style==='solid'||style==='ribbed'){
      face(style==='solid'?'render':'ribbed',color,foot,height-.07,0);
    }else if(style==='slat'){
      for(let j=foot;j<height-.12;j+=.135)face('enamel',color,j,j+.116,.01);
    }else{
      const count=ceil(w/(style==='wire'?.14:.155)),metal=style==='wire'||style==='arch';
      const m=style==='wire'?'enamel':style==='picket'?'masonryBase':'enamel';
      for(let i=0;i<count;i++){
        const u=(i+.5)/count,px=x+w*u;
        const h=height-foot-.127+(style==='arch'?.22:.082)*sin(u*PI);
        const size=style==='wire'?.012:metal?.026:.063;
        t.box(m,color,px,y(px)+h/2+foot+.015,0,size,h,size);
      }
      if(style==='wire')for(let j=foot+.1;j<height;j+=.19)face('enamel',color,j,j+.008,.002);
    }
    for(const h of [foot+.08,height-.18])t.pipe('enamel',color,[x,a+h,-.018],[x+w,b+h,-.018],.023,6);
    if(gate){
      for(const u of [x+.025,x+w-.025])t.box('enamel',color,u,y(u)+(height+foot)/2,0,.052,height-foot,.065);
      t.box('enamel',green,x+w-.12,b+.89,.055,.16,.03,.04);
    }
  }
  for(const [start,end] of spans){
    const n=ceil((end-start)/spacing);
    if(!n)continue;
    for(let i=0;i<=n;i++){
      if(skipLast&&i===n&&end===length/2)continue;
      const x=start+i*(end-start)/n,y=grade(x),post=pattern==='arch'||pattern==='slat';
      const w=post?.235:.108;
      t.box(post?'render':'masonryBase',post?0xc78766:color,x,y+height/2,0,w,height+.09,w);
      t.box('masonryBase',grey,x,y+height+.056,0,w*1.22,.045,w*1.22);
      if(i<n)panel(x,(end-start)/n,pattern,false);
    }
  }
  for(const g of gaps)if(!g.open)panel(g.x,g.width,g.pattern||pattern,true);
  return spans;
}

export function frontage(t,{width,gateZ,roadZ,access,grade=()=>0,pattern='arch',color=green,skipLast=false}){
  const openings=access.map(({gate,width,open})=>({x:gate,width:width+.34,open}));
  const spans=fence(t,width,{gaps:openings,pattern,color,skipLast,grade:x=>grade(x,0)});
  const at=(x,z,w)=>[x,grade(x,z)+.013,z,w];
  const paths=access.map(({start,gate,end,width,finish='crossing',tint=0xbbb2a2})=>{
    if(!(start[2]<gateZ&&roadZ>gateZ))throw RangeError('Gate outside route');
    const z=roadZ-gateZ;
    const path=[[start[0],start[1]+.013,start[2]-gateZ,width],
      at(gate,-.24,width),at(gate,0,width),at(gate,.24,width),[end,grade(end,z)+.003,z,width]];
    strip(t,finish,tint,path);
    return path;
  });
  for(const [l,r] of ordered(-width/2,width/2,access.map(a=>({x:a.end,width:a.width})))){
    const z=roadZ-gateZ;
    const section=(x,d)=>[x,grade(x,d)+.071,d];
    t.quad('masonryBase',grey,section(l,z-.155),section(l,z),section(r,z),section(r,z-.155));
    for(const x of [l,r])t.quad('masonryBase',grey,[x,grade(x,z)-.02,z],[x,grade(x,z-.155)-.02,z-.155],
      section(x,z-.155),section(x,z));
    for(const d of [z-.155,z])t.quad('masonryBase',grey,[l,grade(l,d)-.02,d],[r,grade(r,d)-.02,d],section(r,d),section(l,d));
  }
  return {spans,paths,openings};
}

export function planting(t,id,form,{scale=1,stem=0}={}){
  if(stem>0)for(let i=-1;i<=1;i++){
    const z=.07*sin(i+1),x=i*.72*scale;
    t.pipe('joinery',0x654333,[x,0,z],[x,stem+.38,z],.048,7,.035);
    for(let k=0;k<4;k++)t.pipe('joinery',0x574327,[x,stem-.33,z],
      [x+.29*cos(k*1.57),stem+.32,z+.28*sin(k*1.57)],.023,5,.013);
  }
  shrub(t.batch,(x,y,z)=>t.point(x*scale,y*scale+stem,z*scale),id,form,{shoots:640});
  const rng=random(Math.round(10000*scale)+id.charCodeAt(0));
  for(let j=0;j<1080;j++){
    const a=rng()*PI*2,f=rng(),k=j%3-1,screen=form==='screen';
    const r=(screen?.45*(1-f*f):form==='bank'?.48*(1-f*.52):.467)*scale;
    const x=k*(form==='bank'?.53:.72)*scale+r*cos(a),z=r*sin(a),y=f*scale*(screen?1.92:form==='bank'?.55:.95)+stem;
    const tip=[x+cos(a)*.12*scale,y+.082*scale,z+sin(a)*.12*scale];
    t.quad('leaf',[0x4b7029,0x304821,0x7d963c,0x263f17][j%4],
      [x-.038*sin(a),y,z+.038*cos(a)],[x+.038*sin(a),y,z-.038*cos(a)],tip,tip,.67);
  }
}

// A continuous terrain strip with broad tint variation at a scale larger
// than the individual blades. Keep the border independently seeded.
export function turf(t,width,depth,{seed=87,finish='verge',color=0x809543,blades=2400,height=.105,surface=true,inside=()=>true}={}){
  const rng=random(seed),nx=ceil(width/.51),nz=ceil(depth/.51);
  function p(i,j){return [(i/nx-.5)*width,0,(j/nz-.5)*depth]}
  const v=(x,z)=>.83+.09*sin(x*.7+z*1.6)+.065*cos(x*2-z)+.065*sin(7*x+z*3);
  if(surface)for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const pts=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
    t.quad(finish,color,...pts,pts.map(([x,,z])=>v(x,z)));
  }
  for(let i=0;i<blades;i++){
    const x=(rng()-.5)*width,z=(rng()-.5)*depth,l=height*(.25+rng())*v(x,z);
    if(!inside(x,z))continue;
    const tip=[x+.032*rng(),l,z+.047*(rng()-.5)];
    t.quad('leaf',[0x587428,0x818b36,0x99a449,0x727027][i%4],[x-.007,0,z],[x+.007,0,z+.006],tip,tip,.47);
  }
}

export function utility(t,length=21,height=7.1,posts=true){
  if(posts)for(const x of [-length/2,length/2]){
    t.pipe('masonryBase',grey,[x,0,0],[x,height,0],.14,10,.092);
    t.box('enamel',green,x,height-.28,0,.065,.065,1.66);
  }
  for(const z of [-.62,0,.62]){
    const point=u=>[(u-.5)*length,height-.1-4*.54*u*(1-u),z];
    for(let j=0;j<16;j++)t.pipe('plain',0x261f19,point(j/16),point((j+1)/16),.013,4);
    if(posts)for(const u of [0,1])t.pipe('enamel',0xeee3c3,point(u),[point(u)[0],height-.29,z],.055,6);
  }
}

export function shelter(t,length=4.2){
  const metal=0x3b4e41;
  for(const s of [-1,1]){
    const x=s*length/2;
    for(const z of [-.7,.7])t.pipe('enamel',metal,[x,0,z],[x,2.18,z],.045);
    t.box('glazing',0x7c9da4,x,1.25,0,.019,1.76,1.4);
  }
  t.box('glazing',0x719398,0,1.25,-.7,length,1.76,.02);
  for(const x of [-1.24,1.24])t.box('enamel',metal,x,.23,-.36,.07,.46,.35);
  for(let i=0;i<4;i++)t.box('boards',0x895732,0,.49,-.56+i*.126,length*.73,.065,.117);
  const p=(i,s)=>[s*(length/2+.17),2.16+.39*sin(i*PI/18),-.96*cos(i*PI/18)];
  for(let i=0;i<18;i++){
    t.quad('ribbed',0x9b3e2c,p(i,-1),p(i,1),p(i+1,1),p(i+1,-1));
    for(const s of [-1,1])t.pipe('enamel',metal,p(i,s),p(i+1,s),.04,5);
  }
}

export function rail(t,length,{height=1.12,color=0x286194,guard=false}={}){
  const n=ceil(length/(guard?2:.16));
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*length;
    t.box('enamel',color,x,height/2,0,i%9&& !guard?.022:.061,height,.045);
  }
  if(guard){
    for(let j=0;j<2;j++)t.box('enamel',0x999f9b,0,height-.08-j*.12,0,length+.34,.105,.086);
  }else for(const y of [height,.14])t.pipe('enamel',color,[-length/2,y,0],[length/2,y,0],.037);
}

export function bridge(t,length=11,width=7.4){
  t.box('bank',0x84964e,0,-2.12,0,38,.35,54);
  const wave=(x,z)=>[x,-1.86+.016*sin(5*z+2.76*x)+.008*cos(x*11-1.7*z)+.009*sin(14*z-x*5),z];
  const n=ceil(length/.18),pt=(i,j)=>wave((i/n-.5)*length,j*.15);
  for(let i=0;i<n;i++)for(let j=-165;j<165;j++)
    t.quad('water',0x415f59,pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j));
  for(const s of [-1,1])for(const side of [-1,1]){
    const bank=t.at(s*length/2,0,side*(width/2+10.5));
    bank.quad('gravel',0x948767,[0,-.06,-10.5],[-s*1.28,-1.91,-10.5],[-s*1.28,-1.91,10.5],[0,-.06,10.5]);
    for(let i=0;i<4;i++)planting(bank.at(s*.42,-.08,side*(i*2-8),PI/2),'water'+s+i,'bank',{scale:.84});
  }
  t.box('masonryBase',grey,0,-.28,0,length,.5,width);
  t.box('asphalt',0x85807d,0,-.024,0,length,.06,width-1.92);
  for(const s of [-1,1]){
    t.box('masonryBase',grey,s*length/2,-1,0,.69,2,width+.2);
    t.box('paving',0xc6bfb3,0,.05,s*(width/2-.48),length,.19,.96);
    rail(t.at(0,.145,s*(width/2-.08)),length);
    t.box('bank',0x88944b,s*(length/2+8),-1.12,0,16,2.19,49);
    t.box('asphalt',0x85807d,s*(length/2+7.5),-.033,0,15,.078,width-1.92);
    for(const side of [-1,1]){
      t.box('paving',0xc6bfb3,s*(length/2+7.5),.046,side*(width/2-.48),15,.198,.96);
      rail(t.at(s*(length/2+2.4),.145,side*(width/2+.065)),4.4,{guard:true,height:.72});
    }
  }
}
