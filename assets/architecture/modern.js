import {doubleGlazed,entryStyle} from './resolve.js';
import {frame,turn,sequence,facade,balustrade,roof,dormer,downpipe} from './components.js';

const {min,max,abs}=Math;
const trim=0xf4e7d1;
const windowAt=(x,w=1.38,y=1.69,h=1.29)=>({x,w,y,h});
export function steps(t,x,y,w=1.32,rail=false,foot=0){
  const count=Math.max(1,Math.ceil(y/.17)),run=.68+.29*(count-1);
  for(let i=0;i<count;i++){
    const z=run-i*.29,length=i===count-1?z:.29,height=y*(i+1)/count;
    t.box('masonryBase',0xb4aa99,x,(height-.03-foot)/2,z-length/2,w,height-.03+foot,length);
    t.box('paving',0xd2cabb,x,height-.015,z-length/2+.009,w+.04,.03,length+.018);
  }
  if(rail)for(const s of [-1,1]){
    // Anchor each upright on the tread, clear of the nosing. The top
    // member pitches between those anchors and returns along the landing.
    const a=x+s*(w/2-.045),color=0x4e4137,riser=y/count;
    const high=[a,y+.9,.545];
    if(count>1)t.pipe('enamel',color,[a,riser+.9,run-.135],high,.026);
    t.pipe('enamel',color,high,[a,y+.9,.05],.026);
    for(let i=0;i<count;i++){
      const z=run-.29*i-.135,h=(i+1)*riser;
      t.pipe('enamel',color,[a,h,z],[a,h+.9,z],.019);
      t.box('enamel',color,a,h+.007,z,.072,.014,.082);
    }
    t.pipe('enamel',color,[a,y,.075],[a,y+.9,.075],.019);
  }
  return run;
}

// The outer roof starts beyond the end of the wall. Continue the side
// walls up to the underside of that slope, including at an unclipped tip.
export function gable(t,{half,eave,rise,clip=0,loft='blank',style,over=.36}){
  const side=half+over,slope=rise/side,height=rise*(1-clip)-.052;
  const shoulder=eave+over*slope-.052;
  const pair=loft==='twin',vents=loft==='vents';
  const h=min(vents?.48:1.4,height*.57);
  const y=eave+height*(vents?.55:.44);
  // Allow for the head trim and rake on a narrow, shallow gable. Fit
  // the group as a unit to keep both jambs under the common roof line.
  const clearance=side-(y+h/2+.052-eave)/slope;
  const available=max(.16,clearance-(vents?.03:.115));
  const w=min(1.14,half*.44,vents?(available-.07)/.47:available/(pair?.71:.5));
  const holes=loft==='blank'||height<.42?[]:pair||vents?
    [-1,1].map(sign=>({x:sign*w*.47,y,w:vents?.14:w*.43,h,
      kind:vents?'vent':'window',divisions:[],transom:false})):
    [{x:0,y,w,h,rail:loft==='rail',transom:false}];
  const m=style.wall||'render',c=style.color;
  const top=eave+height;
  const edge=at=>min(half,(top-at)/slope+side*clip);
  const cut=holes.length?y+holes[0].h/2+.01:shoulder;
  const x=edge(cut),a=edge(top);
  if(holes.length){
    facade(t,2*x,eave,cut,holes,{...style,base:-1});
    // Both shoulders face outwards, so the relief and wall shading agree.
    if(x<half)for(const sign of [-1,1]){
      const corners=[[sign*x,eave,0],[sign*half,eave,0],[sign*half,shoulder,0],[sign*x,cut,0]];
      t.quad(m,c,...(sign<0?corners.reverse():corners));
    }
  }else t.pane(m,c,0,(shoulder+eave)/2,0,2*half,shoulder-eave);
  t.quad(m,c,[-x,cut,0],[x,cut,0],[a,top,0],[-a,top,0]);
  return {holes,shoulder};
}

function bay(t,x,width,depth,height,hip,style,cover,tone){
  const face=t.at(x,0,depth),half=width/2;
  facade(face,width,-.12,height,[windowAt(0,1.34,1.68),windowAt(0,1.22,height-.97,1.21)],style);
  for(const sign of [-1,1]){
    const flank=t.at(x+sign*half,0,depth/2,turn*sign);
    facade(flank,depth,-.12,height,[],style);
    // The return gutter follows the side wall, perpendicular to the
    // street. Its channel is 62 mm beyond the 230 mm overhang.
    downpipe(flank,-sign*(depth/2-.17),height,.23+.062);
  }
  const ridge=height+width*.29;
  if(!hip)gable(face,{half,eave:height,rise:ridge-height,style,over:.23});
  // Set the back of the cap inside the main slope to form the valley.
  roof(t.at(x,0,depth/2-1.46,turn),{length:depth+2.92,depth:width,front:height,
    peak:ridge,clip:hip?1:0,cover,tone,over:.23});
}

export function buildModern(batch,h,{point=(...v)=>v,floor=-.18,height}={}){
  const {width:w,depth:d,parts:p}=h,t=frame(batch,point);
  const end=p.form==='end',hip=p.form==='hip',front=t.at(0,0,d/2);
  const sideDoor=p.entry==='side',level=2.95,e=height??(p.base+.12+level*p.levels);
  const long=end?d:w,across=end?w:d;
  const rise=min(4.45,across/2*p.pitch);
  const style={skirt:p.plinth?.key,sash:p.sash,wall:p.wall,color:h.wallTone,base:p.base,foot:p.plinth?.color??(p.study==='eaves'?0x704638:0x968475),
    surround:p.surround,trim:p.surround==='plain'?h.wallTone:p.blinds?0xc6a080:trim,frame:p.frame,doubleGlazed:doubleGlazed(h),detail:true,transom:p.transom,seed:h.id};
  const endStyle={...style};
  if(p.loftFinish==='boards')Object.assign(endStyle,{wall:'upright',color:0x664937});
  if(p.loftFinish==='contrast')Object.assign(endStyle,{wall:'roughcast',color:0xae7962});
  const n=p.bays,unit=w/n,close=p.spacing==='close'&&n>1;
  const span=end?min(n===1?2.06:close?1.11:1.39,unit*.62):min(1.68,unit*.6),wing=p.wing?min(3.3,w*.235):0;
  const wx=w*(p.offset??0);
  const entryX=sideDoor?0:p.study==='eaves'?w*.375:p.garage?-w*.125:-w*.375;
  const doorSide=sideDoor?t.at(w/2,0,0,turn):front;
  const sill=p.study==='eaves'?.065:p.base;
  const run=steps(doorSide,entryX,sill,1.24,sill>.47,p.stepFoot);
  const entrance={point:doorSide.point(entryX,sill,0),width:1.24,
    apron:doorSide.point(entryX,0,run),outward:sideDoor?[1,0]:[0,1]};
  const door={x:entryX,w:1.03,h:2.12,y:sill+1.06,kind:'door',frame:'oak',entryStyle:entryStyle(h.id,p)};
  const bayX=i=>(i-(n-1)/2)*(close?min(span+.55,unit):unit);
  const openings=sideDoor?[]:[door];
  for(let i=0;i<n;i++){
    const x=bayX(i);
    if(!sideDoor&&abs(x-entryX)<max(1.48,unit*.52))continue;
    if(wing&&abs(x-wx)<wing*.5+span*.5+.2)continue;
    if(end&&p.loft==='bare')continue;
    if(p.garage&&i===0){
      openings.push({x,y:1.08,w:min(2.58,unit-.26),h:2.16,kind:'garage',frame:0x563a32});
      continue;
    }
    openings.push({...windowAt(x,span,end?p.base+1.49:1.55+p.base*.4,end?1.44:1.29),blind:p.blinds?.65:0,
      divisions:p.join?[.31,.7]:span>1.1?[.46]:[]});
  }
  if(p.levels===2){
    const y=level+p.base;
    for(let i=0;i<n;i++){
      const x=bayX(i);
      if(wing&&abs(x-wx)<wing*.5+span*.5+.2)continue;
      openings.push(i===1&&p.balcony?{...windowAt(x,1.13,y+1.07,2.14)}:windowAt(x,span,end?y+1.49:level+1.66,end?1.44:1.29));
    }
    if(p.balcony){
      const bw=min(w*.6,4.7);
      front.box('masonryBase',0xbaa695,0,y-.083,p.balcony/2,bw,.16,p.balcony);
      balustrade(front,0,y,p.balcony,bw);
      for(const sign of [-1,1])balustrade(front.at(sign*bw/2,0,p.balcony/2,turn*sign),0,y,0,p.balcony);
    }
  }
  facade(front,w,floor,e,openings,style);
  if(wing)bay(front,wx,wing,p.wing,e+.94,p.cap==='hip',{...style,color:0xcf814e},p.material,h.tone);
  const rows=(len,entry)=>{
    const m=Math.max(2,Math.floor(len/2.72));
    return sequence(m,i=>(i+.5)*len/m-len*.5).filter(x=>!entry||Math.abs(x)>1.6)
      .flatMap(x=>sequence(p.levels,k=>windowAt(x,min(1.28,len/m*.55),(end?p.base+1.49:1.65)+k*level)));
  };
  facade(t.at(0,0,-d/2,Math.PI),w,floor,e,rows(w,false),style);
  for(const s of [1,-1]){
    const has=s===1&&sideDoor,holes=p.join?[]:rows(d,has);
    if(has)holes.push(door);
    facade(t.at(s*w/2,0,0,s*turn),d,floor,e,holes,style);
  }
  const base=end?t.at(0,0,0,turn):t;
  const ends=[];
  if(!hip){
    for(const sign of [1,-1]){
      const g=base.at(sign*long/2,0,0,sign*turn);
      const section=gable(g,{half:across/2,eave:e,rise,clip:p.clip,loft:p.loft==='bare'?'blank':p.loft,style:endStyle});
      ends.push(section);
      if(end&&p.loftFinish!=='wall'){
        g.box('enamel',0x756354,0,e+.009,.03,across+.024,.035,.094);
        g.box('render',trim,0,e-.044,.019,across,.074,.046);
      }
    }
    const band=ends[0].shoulder-e;
    for(const sign of [1,-1]){
      base.at(0,0,sign*across/2,sign===1?0:Math.PI)
        .pane(style.wall,style.color,0,e+band/2,0,long,band,.94);
    }
  }
  roof(base,{length:long,depth:across,front:e,peak:e+rise,clip:hip?1:p.clip,
    cover:p.material,tone:h.tone,folds:p.material==='standing'&&h.id,party:p.party,trimEnds:p.party?.000001:p.join?.075:.36});
  for(const sign of [-1,1])downpipe(base.at(0,0,sign*across/2,sign===1?0:Math.PI),-long/2+.12,e,.36+.062);
  if(p.dormers&&rise>1.37){
    const m=p.dormers,y=e+rise*.20;
    for(let i=0;i<m;i++){
      const x=m===1?0:(i-.5)*w*.615;
      dormer(front.at(x,y,.36-(d/2+.36)*.20),{w:min(1.92,w*.19),h:min(1.26,rise*.45),
        slope:rise/(d/2+.36),run:min(2.4,d*.43),style:{color:0xffead1,base:-1},tone:h.tone,cover:p.material});
    }
  }
  if(p.canopy){
    const mount=doorSide.at(entryX,0,0),y=sill+2.42;
    mount.quad(p.material,h.tone,[-.95,y+.25,0],[-.95,y,1.03],[.95,y,1.03],[.95,y+.25,0]);
    mount.box('enamel',0x68584c,0,y-.03,1.03,1.94,.09,.04);
    for(const side of [-.81,.81]){
      mount.pipe('enamel',0x604e43,[side,y-.52,0],[side,y,.94],.032,6);
      mount.pipe('enamel',0x604e43,[side,y+.21,0],[side,y-.04,1.04],.04,6);
    }
  }
  if(h.parts.chimney){
    const x=hip&&p.plinth?-min(long*.21,max(0,(long-across)/2-.52)):-long*.21;
    base.box('courses',0xb7937d,x,e+(rise+.76)/2,0,.52,rise+.76,.57);
    base.box('masonryBase',0x6d6a63,x,e+rise+.78,0,.66,.1,.69);
    // Turn the apron up against the stack, then down each roof plane.
    const slope=rise/(across/2+.36);
    base.box('enamel',0x66554b,x,e+rise-.15,0,.56,.62,.61);
    for(const sign of [-1,1]){
      const flashing=(u,v)=>[x+u,e+rise+.032-slope*v,sign*v];
      base.quad('enamel',0x695e55,flashing(-.43,0),flashing(.43,0),flashing(.43,.51),flashing(-.43,.51));
      base.pipe('enamel',0x51473d,flashing(-.43,.51),flashing(.43,.51),.013,6);
    }
    base.box('enamel',0x423e39,x,e+rise+.84,0,.31,.026,.36);
  }
  return {eave:e,rise,entrance,ends,openings,garage:p.garage?front.point(-w*.375,0,0):null};
}
