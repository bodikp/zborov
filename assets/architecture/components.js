import {entryLeaf} from './entry-leaf.js';
import {sample} from './resolve.js';
import {toolsFor} from './batch.js';
import {Vector3} from 'three';

const {PI,sin,cos,min,max}=Math;
export const turn=PI/2;
export const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i));

// Continuous top datum and surveyed ends. Wear is an inference about
// traffic, independent of the timber joints and the collision surface.
export function timberDeck(tools,{id,len,w},track=0){
  const n=Math.ceil(len/.36),pitch=len/n;
  const tones=[0xab9074,0x967960,0xa28568,0xb79d80,0xad9072,0x927863];
  let start=-len/2;
  for(let i=0;i<n;i++){
    const pick=part=>sample(id,'plank/'+i+'/'+part);
    const end=i===n-1?len/2:pitch*(i+1+.22*(pick('joint')-.5))-len/2;
    const x=(start+end)/2,t=(x+len/2)/len;
    const fade=.57+.19*pick('wear')+.12*Math.sin(Math.PI*t);
    const drift=.07*Math.sin(2*Math.PI*t);
    const profile=track>0&&w>track+1
      ?[track/2,-track/2].flatMap(z=>[[z+drift+.32,1],[z+drift,fade],[z+drift-.32,1]])
      :[[w*.4,1],[drift,fade],[w*-.4,1]];
    tools.plank('weatherboard',tones[Math.floor(pick('tone')*tones.length)],x,-.088,
      end-start-.005,.177,w,profile);
    start=end;
  }
}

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
export function opening(t,o){
  const {w,h,kind='window',trim=0xdfc8a0,frame='white',blind=0,depth=.14}=o;
  const x=w/2,y=h/2;
  const garage=kind==='garage',door=kind==='door',wood=kind==='timber',vent=kind==='vent';
  // Small differences in trigonometry across engines must not choose
  // another curtain or change the number of faces in a baked receiver.
  const key=o.bayKey??[o.x,o.y].map(v=>v==null?'':Math.round(v*1000)).join('/');
  const profile=kind==='window'&&o.sash;
  const c=profile?profile.color:frames[frame]??frame,m=profile?profile.key:garage?'enamel':door||wood?'joinery':'plain';
  if(vent){
    t.pane('plain',0x251d16,0,0,-depth,w,h);
    for(let j=0;j<4;j++)t.box('enamel',0x624f3d,0,(j-1.5)*h/4,-depth*.55,w,.024,.045);
    return;
  }
  // Finish the returns independently of the casing. A painted band is
  // a thin skim over the wall, a moulded one stands clear of the render.
  const plain=o.surround==='plain',painted=o.surround==='painted';
  for(const k of [-1,1]){
    if(painted)t.box('render',trim,k*(x+.034),-.04,.001,.068,h+.08,.01);
    else if(!plain)t.box('render',trim,k*(x+.048),0,.014,.096,h+.16,.036);
    t.box('render',trim,k*x,0,-depth/2,.015,h,depth);
    t.box(m,c,k*(x-.028),0,-depth+.028,.056,h,.058);
    t.box(m,c,0,k*(y-.027),-depth+.028,w,.054,.055);
    t.box('render',trim,0,k*y,-depth/2,w,.019,depth);
  }
  if(painted)t.box('render',trim,0,y+.034,.001,w+.136,.068,.01);
  else if(!plain)t.box('render',trim,0,y+.048,.021,w+.2,.096,.046);
  if(!door&&!garage&&!wood)t.box('enamel',o.sill??0xb8a589,0,-y-.046,.04,w+.235,.085,.175);
  if(door||garage||wood){
    if(o.boards&&(garage||wood)){
      // Deep shadow behind the joint. Recess the backing well clear of
      // the planks at oblique angles, even with a village-scale far plane.
      // Painted metal folds back onto a matching return. Keep the deep
      // shadow for timber, where the joint is actually open.
      t.pane('plain',o.folded?c:0x241d17,0,0,-depth-.04,w,h,o.folded?[.57,.57,.74,.74]:1);
      const count=2*Math.ceil(w/.245),step=(w-.094)/count;
      for(let i=0;i<count;i++){
        const shade=sample(o.seed,'board/'+key+'/'+i);
        const tint=wood?(shade<.28?0x6c4b34:shade>.64?0x7f5940:0x73503b):c;
        if(o.folded){
          const l=(i-count/2)*step,r=l+step,b=y-.045;
          const light=.84+.15*shade;
          const panel=(u,v,d,e,k)=>t.quad(m,tint,[u,-b,d],[v,-b,e],[v,b,e],[u,b,d],
            [.78*k,.78*k,k,k]);
          panel(l,l+.009,-depth+.021,-depth+.035,.67*light);
          panel(l+.009,r-.009,-depth+.035,-depth+.035,light);
          panel(r-.009,r,-depth+.035,-depth+.021,.77*light);
        }else t.box(wood?'upright':m,tint,(i+.5-count/2)*step,0,-depth+.017,step-.006,h-.09,.035);
      }
      return;
    }
    if(door&&o.entryStyle){
      entryLeaf(t,o,c,depth);
      return;
    }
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
  if(o.detail||o.lined){
    const seed=sample(o.seed,'sash/'+key);
    // Recess a dark lining behind the clear pane. Short waves in the side
    // curtains remain visible from the street and in a grazing view.
    if(o.lined){
      // Close the pocket on all four sides. An oblique view should see
      // a jamb or the sill before it can see through to the next house.
      const at=-depth,back=at-.215;
      const rim=[[-x,-y],[x,-y],[x,y],[-x,y]];
      t.pane('plain',seed<.17?0x484341:0x232730,0,0,back,w,h,[.84,.84,.34,.34]);
      for(let i=0;i<4;i++){
        const a=rim[i],b=rim[(i+1)%4];
        t.quad('plain',i===0?0xc6bbab:0x958877,[...a,at],[...b,at],[...b,back],[...a,back],
          [.82,.82,.27,.27]);
      }
    }else t.box('plain',seed<.17?0x49494b:0x232730,0,0,-depth-.226,w+.01,h+.01,.025);
    for(const sign of [-1,1]){
      if(!o.lined){
        t.box('plain',0x4c4840,sign*x,0,-depth-.11,.012,h,.23);
        t.box('plain',0x4c4840,0,sign*y,-depth-.11,w,.012,.23);
      }
      if(seed<.17)continue;
      if(!((o.pleat??.018)>0))throw RangeError("Invalid curtain spacing");
      const gather=o.lined?sample(o.seed,'gather/'+key+'/'+sign):seed;
      const width=w*(.12+.26*gather),n=Math.ceil(width/(o.pleat??.018));
      const phase=o.lined?2*PI*sample(o.seed,'fold/'+key+'/'+sign):0;
      const wave=i=>cos(phase+i*1.21);
      const at=(i,top)=>[sign*(x-i*width/n*(top||!o.lined?1:1.12)),top?y:-y,
        -depth-.123+.024*wave(i)];
      const fold=i=>.72+.27*wave(i);
      for(let i=0;i<n;i++){
        t.quad('plain',seed>.63?0xc8bda7:0x979590,at(i,false),at(i+1,false),at(i+1,true),at(i,true),
          o.lined?[fold(i),fold(i+1),fold(i+1)*.67,fold(i)*.67]:.75);
      }
    }
    // Each clear sheet has two air/glass interfaces. Keep one geometric
    // plane so the lining stays visible without sorting overlapping panes.
    t.pane('glazing',0x78919e,0,0,-depth,w,h,1,o.doubleGlazed?4:2);
    for(const k of [-1,1]){
      t.box('plain',0x282a27,k*(x-.06),0,-depth+.012,.013,h-.1,.016);
      t.box('plain',0x282a27,0,k*(y-.06),-depth+.012,w-.1,.013,.016);
      t.box(m,c,k*(x-.081),0,-depth+.032,.034,h-.12,.041);
      t.box(m,c,0,k*(y-.081),-depth+.032,w-.12,.034,.041);
    }
    if(o.transom&&frame!=='six-light')t.box(m,c,0,h*.19,-depth+.04,w-.12,.063,.056);
    t.box('enamel',0x695c50,0,-y-.087,.125,w+.232,.023,.012);
  }else t.pane('glass',o.glass??0x35434a,0,0,-depth,w,h,.46);
  const split=o.divisions??(frame==='six-light'?[.5]:w>1?[.48]:[]);
  for(const part of split)t.box(m,c,w*part-x,0,-depth+.026,.056,h,.055);
  if(frame==='six-light')for(const sign of [-1,1])t.box(m,c,0,sign*h/6,-depth+.03,w,.041,.05);
  for(let j=0;j<Math.floor(h*blind/.052);j++)
    t.box('enamel',0xbabab2,0,y-.077-j*.052,-depth+.071,w-.1,.043,.019);
  if(o.rail)balustrade(t,0,-y,.13,w+.1,.72);
}

// Hewn courses share a level datum across the four faces. Alternate
// projecting ends under the eaves, leaving the shadow seam at each joint.
const timberCourse=.21;
export function timberEnds(t,house,length,base,eave,across){
  const half=length/2;
  for(let i=across?0:1; ;i+=2){
    const low=base+i*timberCourse+.018;
    const high=Math.min(base+(i+1)*timberCourse,eave-.16);
    if(high-low<.08)break;
    for(const sign of [-1,1]){
      const reach=.135+.045*sample(house.id,'tenon/'+sign+'/'+i);
      // Set the inner face into the wall. Grain follows the projecting log.
      t.member('joinery',house.wallTone,sign*(half-.096),(low+high)/2,
        (reach-.09)/2,.184,high-low,reach+.09);
    }
  }
}

// Split the wall into strips around real reveals. UVs remain aligned across
// the cuts because the shared batch projects each plane in metres.
export function facade(t,length,bottom,top,holes=[],style={}){
  const {wall='render',color=0xf2e6cb,base=.32,skirt='courses',foot=0x957868}=style;
  const spacing=style.weatherSpacing??.18;
  if(!(spacing>0))throw RangeError("Invalid facade spacing");
  const bands=[bottom,top,base,...holes.flatMap(o=>[o.y-o.h/2,o.y+o.h/2])];
  // Hewn timber courses follow a common datum around the house. The
  // narrow dark shoulder belongs to the course, even across a window cut.
  const course=timberCourse;
  if(style.courses)for(let i=0;base+i*course<top;i++){
    const y=base+i*course;
    bands.push(y,y+.018);
  }
  if(style.detail&&base>bottom)bands.push(base+.075,base+.29);
  if(style.exterior){
    bands.push(top-.36,top-.09,base+.12);
    for(const {y} of style.overhangs??[])bands.push(y-.63,y-.19,y,y+.08);
    for(const o of holes)bands.push(o.y-o.h/2-.18,o.y+o.h/2+.12);
  }
  const levels=[...new Set(bands.filter(y=>y>=bottom&&y<=top))].sort((a,b)=>a-b);
  const sorted=[...holes].sort((a,b)=>a.x-b.x);
  const age=sample(style.seed,'coat');
  // Anchor rainfall to the top of the plinth. A different cut around
  // an opening must not reset the finish or move the sill drips.
  const coat=style.exterior&&(wall==='skim'||wall==='limewash')?{
    origin:t.point(0,base,0),grain:1.05+.84*age,splash:.19+.39*age,
    runoff:.21+.52*age,localDrips:true,handApplied:wall==='limewash',
    sills:sorted.filter(o=>!o.skip).map(o=>[-1,1].map(sign=>
      t.point(o.x+sign*(o.w/2+.11),o.y-o.h/2-.086,0)))
  }:undefined;
  const condition=style.detail ? .68+1.08*sample(style.seed,'exposure') : 1;
  for(let j=1;j<levels.length;j++){
    const lo=levels[j-1],hi=levels[j],mid=(lo+hi)/2;
    let start=-length/2;
    function fill(x){
      if(x<start-.001)throw RangeError('Overlapping openings or insufficient wall length');
      if(x-start<=.0001)return;
      const material=mid<base?skirt:wall,tint=mid<base?foot:color;
      if((!style.detail&&!style.exterior)||wall==='upright'){
        t.pane(material,tint,(start+x)/2,mid,0,x-start,hi-lo,.96);
        return;
      }
      // Continuous exposure across adjacent bands. Concentrate splash at
      // grade and under drips. Never stamp the same stain on every window.
      const exposure=(u,y)=>{
        const wear=.5+.25*sin(u*2.7+sin(y*3))+.25*cos(u*7.17-y);
        // Clamp the below-grade apron at the grade value. Negative
        // pigment would wrap when converted to unsigned vertex colours.
        const splash=y<base&&base>0 ? .29*max(0,1-max(0,y)/base) : .19*max(0,1-(y-base)/.28);
        let loss=0;
        for(const o of sorted){
          const drop=o.y-o.h/2-y;
          if(drop<0||drop>1)continue;
          const dx=Math.abs(Math.abs(u-o.x)-o.w/2-.08);
          loss=max(loss,max(0,1-dx/.24)*(1-drop)*.18);
        }
        if(!style.exterior)return max(.36,1-(.04+condition*(splash+loss))*(.38+wear));
        // Local occlusion beneath projecting metalwork and at the soil
        // line. Evaluate identical positions identically across wall cuts.
        const grade=style.grade(u),height=max(0,y-grade);
        // The top of a rectangular wall below a gable is a construction
        // seam. Only horizontal eaves collect a shadow and drip line here.
        const contact=.38*Math.exp(-height/.14)+(style.rake?0:.34*Math.exp((y-top)/.15));
        let recess=0;
        for(const o of sorted){
          const dx=max(0,Math.abs(u-o.x)-o.w/2);
          const dy=max(0,Math.abs(y-o.y)-o.h/2);
          const below=y<o.y-o.h/2;
          recess=max(recess,(below?.32:.16)*Math.exp(-dx/.082-dy/(below?.145:.07)));
        }
        for(const ledge of style.overhangs??[]){
          const side=max(0,Math.abs(u-ledge.x)-ledge.width/2);
          const fall=ledge.y-y;
          recess=max(recess,.51*Math.exp(-side/.17-Math.abs(fall)/(fall<0?.034:.36)));
        }
        const stain=(.35+.65*age)*max(0,.58+.27*sin(u*1.7+age*5)+.24*cos(u*3.45+y*.74));
        const runoff=stain*(.068+.17*Math.exp(-height/.72)+(style.rake?0:.062*Math.exp((y-top)/.54)));
        return max(.29,1-contact-recess-runoff-condition*(splash*.74+loss+.046)*(.38+wear));
      };
      if(style.exterior&&wall==='joinery'&&mid>=base){
        if(style.courses){
          const i=Math.floor((mid-base)/course),origin=base+i*course;
          const tone=.82+.34*sample(style.seed,'beam/'+i);
          const shift=2*sample(style.seed,'grain/'+i);
          const shade=(u,y)=>tone*exposure(u,y)*(.46+.54*min(1,max(0,(y-origin)/.018)));
          // Rotate the existing upright grain. Each course spans a single
          // board in the texture so the joint coincides with its shoulder.
          const uv=(u,y)=>[-(y-base)*.12/course,shift-u];
          let a=start;
          for(let k=Math.floor(start/spacing)+1;a<x-.0001;k++){
            const b=min(k*spacing,x);
            t.quad('upright',tint,[a,lo,0],[b,lo,0],[b,hi,0],[a,hi,0],
              [shade(a,lo),shade(b,lo),shade(b,hi),shade(a,hi)],
              [uv(a,lo),uv(b,lo),uv(b,hi),uv(a,hi)]);
            a=b;
          }
          return;
        }
        // One layout across the whole elevation, including above openings.
        // Match the existing planed board's 120 mm pitch. The filtered
        // grain map carries the joint, including on a partial last board.
        const pitch=.12,count=Math.ceil(length/pitch);
        for(let i=Math.max(0,Math.floor((start+length/2)/pitch));i<count;i++){
          const l=i*pitch-length/2,r=l+pitch;
          if(l>=x)break;
          const u=max(start,l),v=min(r,x);
          if(v-u<.00001)continue;
          const tone=.77+.46*sample(style.seed,'cladding/'+i);
          const k=p=>tone*(1.065-.145*(p-l)/pitch);
          // Shift knots along each board without moving its edge.
          const shift=1.2*sample(style.seed,'grain/'+i);
          const uv=(p,h)=>[-(p+length/2),h+shift];
          t.quad('upright',tint,[u,lo,0],[v,lo,0],[v,hi,0],[u,hi,0],
            [k(u)*exposure(u,lo),k(v)*exposure(v,lo),k(v)*exposure(v,hi),k(u)*exposure(u,hi)],
            [uv(u,lo),uv(v,lo),uv(v,hi),uv(u,hi)]);
        }
        return;
      }
      let a=start;
      for(let i=Math.floor(start/spacing)+1;a<x-.0001;i++){
        const b=min(i*spacing,x);
        t.quad(material,tint,[a,lo,0],[b,lo,0],[b,hi,0],[a,hi,0],
          [exposure(a,lo),exposure(b,lo),exposure(b,hi),exposure(a,hi)],null,mid>=base?coat:undefined);
        a=b;
      }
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
  // Miter adjacent runs in their common bisector plane. A closed cylinder
  // at each end would leave exposed caps and a wedge through every bend.
  const path=[[eave-.055,over],[eave-.22,over],[eave-.41,.095],[.24,.095],[.13,.23]];
  const directions=path.slice(1).map(([y,z],i)=>Math.atan2(z-path[i][1],path[i][0]-y));
  const n=24,r=.052;
  const rings=path.map(([y,z],i)=>{
    const a=directions[max(0,i-1)],b=directions[min(i,directions.length-1)];
    const angle=(a+b)/2,scale=1/cos((b-a)/2);
    return sequence(n,k=>{
      const phi=k*2*PI/n,d=r*sin(phi)*scale;
      return [x+r*cos(phi),y+d*sin(angle),z+d*cos(angle)];
    });
  });
  for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
    const k=(j+1)%n,a=rings[i-1],b=rings[i];
    t.quad('enamel',color,a[j],a[k],b[k],b[j]);
  }
  for(const y of [eave-.195,eave-.453])
    t.pipe('enamel',color,[x,y-.024,y>eave-.3?over:.095],[x,y,y>eave-.3?over:.095],.057,n);
  for(const y of [.38,eave-.55]){
    t.pipe('enamel',color,[x,y,.095],[x,y+.05,.095],.066);
    t.box('enamel',color,x,y+.023,.032,.024,.027,.08);
  }
}

// One flush opening on a planar gable slope. Plan dimensions are
// measured from the eave, sash dimensions follow the inclined sheet.
function windowSlope(side,{X,Z,h,z,peak,cover,tone},{x,width,start,run}){
  const left=x-width/2,right=x+width/2,end=start+run,span=Z-z;
  if(!(left>-X+.13&&right<X-.13&&start>.14&&end<span-.14&&width>.35&&run>.35))
    throw RangeError('Roof light does not fit the slope');
  const slope=(peak-h)/span,k=Math.hypot(1,slope);
  const plane=(u,v)=>[u,h+v*slope,Z-v];
  const panel=(a,b,c,d)=>side.quad(cover,tone,plane(a,c),plane(b,c),plane(b,d),plane(a,d));
  panel(-X,X,0,start);panel(-X,X,end,span);
  panel(-X,left,start,end);panel(right,X,start,end);
  const t=frame(side.batch,(u,v,w)=>side.point(x+u,h+slope*(start+run/2)+(v*slope+w)/k,
    Z-start-run/2+(w*slope-v)/k));
  const length=k*run,metal=0x554f4b;
  for(const sign of [-1,1]){
    t.box('enamel',metal,sign*(width/2+.04),0,.012,.1,length+.18,.022);
    t.box('enamel',metal,0,sign*(length/2+.046),.013,width+.18,.112,.024);
    t.box('enamel',0x363438,sign*(width/2-.033),0,-.023,.068,length,.16);
    t.box('enamel',0x363438,0,sign*(length/2-.033),-.023,width-.13,.068,.16);
    t.box('metal',0xa3a19a,sign*(width/2-.066),0,.031,.014,length-.13,.019);
  }
  t.pane('plain',0x29353e,0,0,-.096,width-.125,length-.125);
  t.pane('glazing',0x91a8b5,0,0,.022,width-.128,length-.128);
  t.box('enamel',metal,0,-length/2-.02,.045,width+.05,.048,.034);
}

// X follows the ridge. Either side can have a different eave. A clipped
// gable starts the hip partway up the roof. A full hip starts at the gutter.
export function roof(t,{length,depth,front,rear=front,peak,ridge=0,clip=0,over=.36,
  light=null,folds=false,tileRelief=true,cover='clay',tone=0x834f38,fascia=0x564337,gutter=0x777572,ends=true,trimEnds=over,party=0}){
  // Carry timber over a shingled ridge. A polished metal cap flashes
  // against the sky even when the shingle surface is fully diffuse.
  const trim=cover==='shake'?'joinery':'enamel';
  const X=length/2+trimEnds,Z=depth/2+over;
  const run=min(X*.95,Z)*clip;
  const hi=X-run;
  for(const sign of [1,-1]){
    const side=sign===1?t:t.at(0,0,0,PI);
    const h=sign===1?front:rear,z=ridge*sign;
    const cut=Z+(z-Z)*(1-clip),yc=peak-clip*(peak-h);
    const a=[-X,h,Z],b=[X,h,Z],c=[X,yc,cut],d=[-X,yc,cut],l=[-hi,peak,z],r=[hi,peak,z];
    // A party gable carries the ridge through to the neighbouring half.
    // The outer end retains its hip, and each owner can renew its own finish.
    if(party===sign)r[0]=X;
    if(party===-sign)l[0]=-X;
    if(light&&light.side===sign){
      if(clip||folds||cover==='clay')throw RangeError('Roof light requires a planar sheet');
      windowSlope(side,{X,Z,h,z,peak,cover,tone},light);
    }else if(folds){
      // The standing finish repeats every 600 mm along the eave. Phase
      // from the batch's world projection so a translated plot stays aligned.
      const [ox,,oz]=side.point(0,0,0),[ux,,uz]=side.point(1,0,0);
      const offset=ox*(ux-ox)+oz*(uz-oz);
      const fraction=x=>run>0&&party!==Math.sign(x)*sign?1-clip*max(0,(Math.abs(x)-hi)/run):1;
      const pos=(x,f)=>[x,h+f*(peak-h),Z+f*(z-Z)];
      const cuts=[-X,X];
      if(clip>0)cuts.push(-hi,hi);
      for(let x=Math.ceil((offset-X)/.6)*.6-offset;x<X-.01;x+=.6){
        const f=fraction(x);
        if(f<.005||x<-X+.01)continue;
        cuts.push(x);
        const [u,y,v]=pos(x,f);
        side.pipe('enamel',tone,[x,h+.008,Z],[u,y+.008,v],.012,4);
      }
      cuts.sort((a,b)=>a-b);
      for(let i=1;i<cuts.length;i++){
        const u=cuts[i-1],v=cuts[i];
        if(v-u<1e-7)continue;
        const pan=Math.floor((offset+(u+v)/2)/.6);
        const value=.8+.26*sample(folds,'pan/'+sign+'/'+pan);
        const points=[pos(u,0),pos(v,0),pos(v,fraction(v)),pos(u,fraction(u))];
        // The outside corner at the foot of a full hip is a triangle.
        if(fraction(u)<1e-6)points[3]=points[2];
        if(fraction(v)<1e-6)points[2]=points[3];
        side.quad(cover,tone,...points,[.91*value,.91*value,value,value]);
      }
    }else if(cover==='clay'&&clip===0){
      // With a filtered tile material, keep broad fired-clay variation
      // but avoid a second set of physical lips aliasing at grazing angles.
      const pitch=tileRelief?.15:.6;
      const rows=Math.ceil(Math.hypot(peak-h,Z-z)/pitch),columns=Math.ceil(2*X/(tileRelief?.2:.8));
      const at=(i,j,lip=0)=>[-X+2*X*i/columns,h+(peak-h)*j/rows+lip,Z+(z-Z)*j/rows];
      const origin=side.point(0,0,0).join('/');
      const stain=(u,v)=>.89+.09*sin(u*.93+sin(v*1.21))+.06*sin(u*.49-v*.68)
        +.17*(sample(origin,'patch/'+sign+'/'+u+'/'+v)-.5);
      for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
        if(!tileRelief){
          side.quad(cover,tone,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),
            [stain(i,j),stain(i+1,j),stain(i+1,j+1),stain(i,j+1)]);
          continue;
        }
        const value=.89+.09*sin(i*.27+sin(j*.47))+.06*sin(i*.14-j*.18)
          +.26*(sample(origin,'course/'+sign+'/'+i+'/'+j)-.5);
        const u=at(i,j,.019),v=at(i+1,j,.019);
        side.quad(cover,tone,u,v,at(i+1,j+1),at(i,j+1),
          [value,value,value*.83,value*.83]);
        side.quad('plain',tone,at(i,j),at(i+1,j),v,u,[.51,.51,.73,.73]);
      }
    }else{
      if(clip<1)side.quad(cover,tone,a,b,c,d);
      if(clip>0)side.quad(cover,tone,d,c,r,l);
    }
    if(clip>0&&party!==sign){
      const back=sign===1?rear:front;
      const other=[X,peak-clip*(peak-back),-Z+(z+Z)*(1-clip)];
      side.quad(cover,tone,c,other,r,r);
      side.pipe('enamel',tone,c,r,.052,6);
      side.pipe('enamel',tone,other,r,.052,6);
      side.box('boards',fascia,X-.025,yc-.068,z*clip,.055,.14,Z*clip*2);
      if(trimEnds>0)side.box('joinery',fascia,X-trimEnds/2,yc-.137,z*clip,trimEnds,.026,Z*clip*2);
    }
    if(clip<1)for(const dx of [-X,X]){
      const up=[dx,yc,cut],low=[dx,h,Z];
      side.quad('boards',fascia,low,up,[dx,yc-.154,cut],[dx,h-.154,Z]);
      const offset=dx-Math.sign(dx)*trimEnds;
      // Close the triangular return between level soffit and sloping verge.
      const t0=dx+Math.sign(dx)*.003;
      const end=Z-over;
      side.polygon('boards',fascia,[[t0,h-.15,Z],[t0,h-.15,end],
        [t0,h-.145+(yc-h)*over/(Z-cut),end]]);
      side.quad('joinery',fascia,[dx,h-.154,Z],[dx,yc-.154,cut],[offset,yc-.154,cut],[offset,h-.154,Z]);
    }
    side.box('boards',fascia,0,h-.08,Z-.04,X*2-.046,.156,.085);
    side.box('joinery',0xa48a69,0,h-.135,Z-over*.55,X*2-.046,.036,over+.045);
    if(gutter){
      const channel=(x,r=.071)=>sequence(13,i=>[x,h-.065-r*sin(i*PI/12),Z+.062+r*cos(i*PI/12)]);
      const left=channel(-X),right=channel(X);
      for(let i=0;i<12;i++)side.quad('enamel',gutter,left[i],right[i],right[i+1],left[i+1]);
      for(const i of [0,12])side.pipe('enamel',gutter,left[i],right[i],.008);
      for(const s of [-1,1])side.polygon('enamel',gutter,channel(s*X,.073));
      const count=Math.ceil(X*2/.84);
      for(let j=0;j<count;j++){
        const x=X*((2*j+1)/count-1),a=channel(x-.013,.076),b=channel(x+.013,.076);
        for(let i=0;i<12;i++)side.quad('enamel',0x625f58,a[i],b[i],b[i+1],a[i+1]);
      }
    }
    if(ends&&clip<1)side.pipe(trim,fascia,b,c,.034,6);
  }
  t.pipe(trim,tone,[party===-1?-X:-hi,peak,ridge],[party===1?X:hi,peak,ridge],.083,8);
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

// Standing seams on a convex survey patch. Use the same projected metre
// coordinate as construction() so a fold crosses triangle and parcel cuts.
export function roofPatch(batch,material,tone,A,B,C,D,shade){
  batch.exposeRoof?.(material);
  batch.quad(material,tone,A,B,C,D,shade);
  if(material!=='standing')return;
  const a=new Vector3(...A),b=new Vector3(...B),d=new Vector3(...D);
  const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
  if(Math.abs(n.y)<.18||Math.abs(n.y)>.99999)return;
  if(n.y<0)n.negate();
  const across=new Vector3(n.z,0,-n.x).normalize();
  const points=[a,b,new Vector3(...C),d];
  const u=points.map(p=>p.dot(across));
  for(let i=ceilPan(min(...u));i*.6<max(...u)-1e-6;i++){
    const hit=[];
    for(let j=0;j<4;j++){
      const k=(j+1)%4,x=i*.6;
      if((u[j]<=x)===(u[k]<=x))continue;
      hit.push(points[j].clone().lerp(points[k],(x-u[j])/(u[k]-u[j])));
    }
    if(hit.length!==2||hit[0].distanceTo(hit[1])<.015)continue;
    const edge=(p,s,h)=>p.clone().addScaledVector(across,s).addScaledVector(n,h).toArray();
    const [l,r]=hit;
    for(const s of [-1,1])batch.quad('enamel',tone,edge(l,.014*s,0),edge(r,.014*s,0),
      edge(r,0,.027),edge(l,0,.027),.68);
  }
}
function ceilPan(u){return Math.ceil((u+1e-6)/.6)}

// The apron follows the roof on all four sides. Subdivide where the
// roof crosses a hip so the sheet does not bridge over the surface.
export function stackFlashing(t,x,z,level){
  const h=level([x,z]);
  for(let i=0;i<4;i++){
    const side=t.at(x,0,z,i*turn);
    const a=i%2?.335:.265,b=i%2?.265:.335;
    function at(u,v,lift){
      const y=level([x+u*cos(i*turn)+v*sin(i*turn),z-u*sin(i*turn)+v*cos(i*turn)]);
      return [u,y+lift,v];
    }
    for(let j=0;j<6;j++){
      const u=j/3-1,v=(j+1)/3-1;
      const inner=k=>at(k*(a+.009),b+.009,.035);
      const outer=k=>at(k*(a+.147),b+.147,.035);
      const up=k=>at(k*(a+.009),b+.009,.18);
      side.quad('enamel',0x66554b,inner(u),inner(v),up(v),up(u));
      side.quad('enamel',0x75695e,outer(u),outer(v),inner(v),inner(u));
    }
  }
  t.box('enamel',0x4a443e,x,h+1.143,z,.706,.038,.825);
  t.box('plain',0x241f1a,x,h+1.166,z,.315,.012,.396);
}
