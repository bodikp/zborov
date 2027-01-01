import {apronTone,pavingLayout} from '../materials/paving-layout.js';
import {strip} from './exterior.js';
import {sample} from '../architecture/resolve.js';
import {residentialFinish} from '../materials/residential.js';

export const boundaries={
  wire:['Wire mesh','Pletivo'],steel:['Vertical steel','Zvislé tyče'],iron:['Ornamental rail','Ozdobná mreža'],
  timber:['Timber pales','Drevené laty'],slat:['Horizontal slats','Vodorovné lamely'],masonry:['Capped wall','Múrik so strieškou']
};
export const mechanisms={swing:['Double leaf','Dvojkrídlová brána'],slide:['Sliding gate','Posuvná brána']};
const {ceil,sin,cos,PI,min,max,abs}=Math;
const granite=0x989082;

// X follows the kerb, local Z runs from the plot line towards the road.
// The same sections drive surfacing, gate clearances and planting masks.
export function accessPlan({width,gateZ,roadZ,start,drive,driveWidth=2.86,shared=false,bays=[],tracks=false,drainage='channel',mechanism='swing'}){
  const verge=roadZ-gateZ;
  if(!(driveWidth>=2.6&&driveWidth<=4.8)||shared&&(tracks||bays.length||mechanism==='slide')||
    ![width,gateZ,roadZ,...start,...drive].every(Number.isFinite)||verge<2||width<=0||
    !Object.hasOwn(mechanisms,mechanism)||!['ditch','channel','grass'].includes(drainage))
    throw RangeError('Invalid frontage');
  const roads=[];
  const openings=shared?[]:[['walk',start,1.12]];
  openings.push(['drive',drive,driveWidth]);
  for(const [role,[x,y,z],w] of openings){
    if(z>gateZ-.45)throw RangeError('No approach to gate');
    const path=[[x,y+.012,z,w],[x,.012,gateZ-.24,w],[x,.012,gateZ,w],[x,.012,gateZ+.24,w],
      [x,-.08,roadZ,w]];
    roads.push({role,x,width:w,gap:w+.42,tracks:tracks&&role==='drive',path});
  }
  // Two bays share a centred approach. Keep a full-width forecourt in
  // front of both doors, then taper gradually to the single gate.
  const vehicle=roads.at(-1);
  if(bays.length===2){
    const [[a,,z],[b,,face]]=bays;
    const span=b-a+vehicle.width;
    if(face!==z||b-a<2.86||Math.abs(vehicle.x-(a+b)/2)>.001||
       abs(vehicle.x)+span/2>width/2||gateZ-z<11)throw RangeError('Insufficient turning court');
    const x=vehicle.x;
    vehicle.court=[[x,.012,z,span],[x,.012,z+6.4,span],[x,.012,z+10,vehicle.width]];
    vehicle.path[0]=vehicle.court[2];
  }
  const sorted=[...roads].sort((a,b)=>a.x-b.x),spans=[];
  let left=-width/2;
  for(const r of sorted){
    if(r.x-r.gap/2-left<.48)throw RangeError('Overlapping or obstructed openings');
    spans.push([left,r.x-r.gap/2]);left=r.x+r.gap/2;
  }
  if(width/2-left<.48)throw RangeError('Insufficient return');
  spans.push([left,width/2]);
  if(mechanism==='slide'&&spans[1][1]-spans[1][0]<roads[1].gap+.55)throw RangeError('No room to slide');
  const grade=z=>.012-.092*max(0,z-gateZ-.24)/(verge-.24);
  return {roads,spans,shared,gateZ,roadZ,width,mechanism,drainage,grade,
    clear(x,z,margin=0){
      return roads.every(r=>{
        if(r.court&&z>=r.court[0][2]-margin&&z<=r.path[0][2]+margin){
          const [a,b,c]=r.court;
          const w=a[3]+(c[3]-a[3])*max(0,min(1,(z-b[2])/(c[2]-b[2])));
          return abs(x-r.x)>w/2+margin;
        }
        if(z<r.path[0][2]-margin||z>roadZ+margin)return true;
        const d=abs(x-r.x);
        if(r.tracks&&z>r.path[0][2]+.15&&(drainage==='grass'||z<gateZ-.14))return abs(d-.819)>.29+margin;
        return d>r.width/2+margin;
      });
    }};
}

function panel(t,id,length,pattern,metal,gate=false){
  const h=1.28,foot=gate?.084:pattern==='wire'?.08:.26;
  const c=metal.color,m=metal.key,w=length;
  if(!gate&&pattern!=='wire'){
    t.box('masonryBase',granite,0,.073,0,w,.31,.187);
    t.box('masonryBase',0xb5afa1,0,.24,0,w,.046,.213);
  }
  if(pattern==='masonry'&&!gate){
    t.box('render',0xe6d7bb,0,.735,0,w,.98,.177);
    t.box('ceramic',0x775448,0,1.25,0,w,.065,.223);
    return;
  }
  if(pattern==='masonry')pattern='slat';
  if(pattern==='slat'){
    for(let y=foot+.07;y<h-.025;y+=.13)t.box(m,c,0,y,0,w,.112,.026);
  }else{
    const wire=pattern==='wire',wood=pattern==='timber',arch=pattern==='iron';
    const n=max(2,Math.round(w/(wood?.135:wire?.114:.128)));
    for(let i=0;i<n;i++){
      const f=(i+.5)/n,x=w*(f-.5),top=h+(arch?.15*sin(f*PI):0);
      if(wire)t.pane(m,c,x,(foot+h)/2,0,.007,h-foot);
      else if(wood){
        const seed=sample(id,'pale'+i);
        t.box('upright',seed<.32?0x885237:seed<.87?0x96593b:0x9c6348,x,(foot+top)/2,0,.101,top-foot,.028);
        for(const y of [foot+.16,h-.155])t.pane('zinc',granite,x,y,.0145,.012,.012);
      }else{
        t.box(m,c,x,(foot+top)/2,0,.024,top-foot,.024);
        if(arch){
          t.pipe(m,c,[x,top-.02,0],[x,top+.061,0],.032,5,.003);
          const p=j=>[x+.048*cos(j*PI/4),.83+.097*sin(j*PI/4),.018];
          if(i%2===0)for(let j=0;j<8;j++)t.pipe(m,c,p(j),p(j+1),.007,4);
        }
      }
    }
    if(wire)for(let y=foot+.04;y<h;y+=.14)t.pane(m,c,0,y,.007,w,.007);
    for(const y of [foot+.16,h-.155])t.box(m,c,0,y,-.025,w,wire?.016:.041,.029);
  }
  if(!gate)return;
  for(const d of [-1,1])t.box(m,c,d*(w/2-.024),(foot+h)/2,-.026,.048,h-foot+.025,.062);
  for(const y of [foot,h])t.box(m,c,0,y,-.026,w,.045,.062);
  if(pattern==='timber'||pattern==='wire')
    t.pipe(m,c,[-w/2+.025,foot+.025,-.066],[w/2-.025,h-.025,-.066],.019,5);
}

function boundary(t,plan,{id,pattern,metal}){
  if(!Object.hasOwn(boundaries,pattern))throw RangeError('Unknown fence');
  const gate=t.at(0,0,plan.gateZ);
  const masonry=['masonry','timber','iron'].includes(pattern);
  const post=masonry?.254:.082;
  for(const [l,r] of plan.spans){
    const n=ceil((r-l)/2.35),step=(r-l)/n;
    for(let i=0;i<=n;i++){
      const x=l+i*step;
      if(masonry){
        gate.box(pattern==='masonry'?'render':'ashlar',pattern==='masonry'?0xdfd3c1:granite,x,.645,0,post,1.435,post);
        gate.box('masonryBase',0xb8b7aa,x,1.385,0,.321,.063,.321);
        for(let j=0;j<4;j++){
          const a=gate.at(x,1.415,0,j*PI/2);
          a.polygon('masonryBase',0xd0cbbd,[[-.16,0,.16],[.16,0,.16],[0,.077,0]]);
        }
      }else{
        gate.box(metal.key,metal.color,x,.64,0,post,1.415,post);
        gate.box('plain',0x464942,x,1.36,0,post+.013,.035,post+.013);
      }
      if(i<n)panel(gate.at(x+step/2,0,0),id+'/'+x,step-post,pattern,metal);
    }
  }
  for(const r of plan.roads){
    const slide=r.role==='drive'&&plan.mechanism==='slide',n=r.role==='walk'||slide?1:2;
    const length=r.gap-post-.046;
    const mount=gate.at(r.x,0,slide?-.19:0);
    for(let j=0;j<n;j++){
      const x=length*((j+.5)/n-.5);
      panel(mount.at(x,0,0),id+'/'+r.role+j,length/n-.02,pattern,metal,true);
      const edge=(j===0?-1:1)*(length/2+.01);
      if(!slide)for(const y of [.24,1.095]){
        mount.pipe('zinc',0x72736a,[edge,y-.076,.044],[edge,y+.076,.044],.028);
        mount.box(metal.key,metal.color,edge-Math.sign(edge)*.066,y,.029,.192,.032,.033);
      }
    }
    if(slide){
      const side=Math.sign(plan.roads[0].x-r.x);
      mount.box('zinc',0x87827b,side*length*.5,.029,0,length*2+.25,.021,.047);
      for(const d of [-1,1])mount.pipe('enamel',0x363431,[d*length*.37,.071,-.045],[d*length*.37,.071,.034],.048,10);
    }
    const latch=n===1?length/2-.105:.052;
    mount.box('enamel',0x31332e,latch,.89,.041,.068,.204,.035);
    mount.box('zinc',0xbfbdb6,latch-.043,.94,.082,.163,.024,.046);
  }
  const postX=plan.roads[0].x-plan.roads[0].gap/2;
  gate.box('enamel',0x354139,postX,1.015,.19,.314,.38,.135);
  gate.box('enamel',0x2d3334,postX,1.218,.196,.343,.033,.173);
  gate.pane('plain',0x161c20,postX,1.118,.261,.228,.029);
  gate.pane('zinc',0xbbaa81,postX,.993,.262,.157,.044);
}

// A bridge replaces the depression at each opening. Hollow tubes stop at
// the two headwalls. Use the same grade for path surfaces and their decks.
function verge(t,plan,low=[]){
  const {width,gateZ:g,roadZ:z,drainage,grade}=plan;
  const center=(g+z)/2+.08,dip=drainage==='ditch';
  const slope=[[g,0],[g+.24,0],[center-.7,0],[center-.24,-.46],[center+.24,-.46],[center+.7,0],[z,0]];
  const sections=dip?slope:[[g,0],[g+.24,0],[z,0]];
  // The frame lifts this plot above the terrain. End turf behind the
  // channel, otherwise a green ribbon appears under the grates and
  // between the dropped kerb and the public paving.
  if(drainage==='channel')sections.splice(-1,0,[z-.39,0]);
  // Extra samples pick up the narrow contact under the fence and the
  // broken strip of dry turf next to traffic, even on deep verges.
  if(!dip){
    const stop=drainage==='channel'?z-.39:z;
    const n=ceil((stop-g-.24)/.4);
    for(let j=1;j<n;j++)sections.splice(1+j,0,[g+.24+(stop-g-.24)*j/n,0]);
  }
  for(let i=1;i<sections.length;i++){
    const bedding=drainage==='channel'&&i===sections.length-1;
    const pair=sections.slice(i-1,i+1),m=bedding?'gravel':pair[0][1]||pair[1][1]?'earth':'meadow';
    const n=ceil(width/.37);
    for(let j=0;j<n;j++){
      const x=-width/2+width*(j+.5)/n;
      const color=bedding?0x897e70:m==='earth'?(pair[0][1]&&pair[1][1]?0x665646:0x927a53):0x677730;
      const points=pair.flatMap(([v,h])=>[-1,1].map(s=>[x+s*width/(2*n),grade(v)+h-.018,v]));
      const [a,b,c,d]=points;
      const shade=([u,,v])=>{
        const tone=.82+.12*sin(u*2.6+cos(v*5.3))+.16*cos(u*1.4-v*.93)+.07*sin(u*3.2+cos(u*.76));
        if(dip||bedding)return tone;
        const entry=min(...plan.roads.map(r=>abs(u-r.x)-r.width/2));
        const contact=min(v-g,entry,z-v);
        const cover=low.some(b=>abs(u-b.p)<b.width/2+.1&&v-g<b.depth+.36);
        return tone*(.48+.52*max(0,min(1,contact*2.1)))*(cover?.53:1);
      };
      t.quad(m,color,a,c,d,b,[a,c,d,b].map(shade));
    }
  }
  for(const {x,width:w} of plan.roads){
    if(dip){
      const y=grade(center),b=w/2+.13;
      for(const s of [-1,1]){
        const a=t.at(x+s*b,y-.247,center,s*PI/2);
        // Raised lip and a continuous cast headwall. The dark inside of
        // the pipe runs through the full width of the bridge.
        a.box('masonryBase',0x7f796b,0,-.215,0,1.17,.109,.23);
        a.box('masonryBase',0x999485,0,.224,.054,1.48,.127,.149);
        a.box('masonryBase',0xb6ad99,0,.294,.054,1.49,.022,.17);
        for(let i=0;i<24;i++){
          function ring(j,out){
            const u=PI*j/12,c=cos(u),d=sin(u),scale=out?.207/max(abs(c),abs(d)):.153;
            return [scale*c,scale*d,0];
          }
          const A=ring(i,false),B=ring(i+1,false);
          a.quad('masonryBase',0xb2ac9d,A,B,ring(i+1,true),ring(i,true));
          const rim=(p,r,d)=>[p[0]*r,p[1]*r,d];
          a.quad('masonryBase',0x514b43,A,B,rim(B,1,-b),rim(A,1,-b));
          a.quad('masonryBase',0x91877a,A,B,rim(B,1,.085),rim(A,1,.085));
          a.quad('masonryBase',0xb3ab98,rim(A,1,.085),rim(B,1,.085),rim(B,1.23,.085),rim(A,1.23,.085));
          a.quad('masonryBase',0x716a5e,rim(A,1.23,.085),rim(B,1.23,.085),rim(B,1.23,0),rim(A,1.23,0));
        }
        for(const d of [-1,1])a.box('masonryBase',granite,d*.46,-.018,-b/2,.51,.466,b);
      }
      const top=v=>grade(v)-.004;
      const l=x-b,r=x+b,a=center-.735,c=center+.735;
      for(const v of [a,c])t.quad('masonryBase',granite,[l,top(v),v],[r,top(v),v],
        [r,top(v)-.11,v],[l,top(v)-.11,v]);
      strip(t,'masonryBase',granite,[[x,top(a),a,2*b],[x,top(c),c,2*b]]);
      for(const u of [l,r])t.quad('masonryBase',granite,[u,top(a),a],[u,top(c),c],
        [u,top(c)-.068,c],[u,top(a)-.068,a]);
    }
    if(plan.drainage==='channel'){
      t.box('plain',0x352e24,x,grade(z-.22)+.001,z-.22,w,.016,.187);
      const n=ceil(w/.046);
      for(let j=0;j<n;j++)t.box('weathered',0x746854,x+w*((j+.5)/n-.5),grade(z-.22)+.013,z-.22,.021,.009,.178);
    }

  }
  if(drainage==='channel')for(const [a,b] of kerbRuns(plan)){
    const profile=([x,h])=>[[x,-.102,z-.176],[x,h,z-.176],[x,h,z-.021],[x,h-.016,z-.005],[x,-.102,z-.005]];
    const left=profile(a),right=profile(b);
    const color=[0xb7b3a8,0xaaa69b,0xaaa99d,0xb3ad9d][Math.floor(sample(a[0],'kerb')*4)];
    for(let k=0;k<4;k++)t.quad('masonryBase',color,left[k],left[k+1],right[k+1],right[k],[.69,1,.9,.7][k]);
    for(const cap of [left,right]){
      const [l,m,n,o,p]=cap===left?cap:[...cap].reverse();
      t.quad('masonryBase',color,l,m,n,o,.59);
      t.quad('masonryBase',color,l,o,p,p,.59);
    }
  }
}

// Full-size stones between openings, short slopes down to the grate on
// each side. Work along the actual skew verge with no change to gate fits.
export function kerbRuns({width,roads,grade,roadZ}){
  const sorted=[...roads].sort((a,b)=>a.x-b.x);
  const blocks=[],low=grade(roadZ)+.02;
  let start=-width/2;
  for(const road of [...sorted,null]){
    const end=road?road.x-road.width/2:width/2;
    const up=start>-width/2,down=!!road;
    const length=min(.72,(end-start)/(up+down||1));
    const l=start+(up?length:0),r=end-(down?length:0);
    const block=(a,y,b,h)=>blocks.push([[a+.004,y],[b-.004,h]]);
    if(up)block(start,low,l,.03);
    const n=ceil(r-l);
    for(let i=0;i<n&&r-l>.02;i++)block(l+(r-l)*i/n,.03,l+(r-l)*(i+1)/n,.03);
    if(down)block(r,.03,end,low);
    if(road)start=road.x+road.width/2;
  }
  return blocks;
}

// Subdivide in local metres so the paving follows the same skew grade
// as the verge. Keep a single course origin all the way through the gate.
function apron(t,finish,path,drive){
  const [x,y,z,w]=path[0],count=ceil(w/.28);
  const metric=pavingLayout([x-w/2,y,z],[x+w/2,y,z]);
  let row;
  for(let i=1;i<path.length;i++){
    const [,h,a]=path[i-1],[,k,b]=path[i],n=ceil((b-a)/.38);
    for(let j=row?1:0;j<=n;j++){
      const next=Array.from({length:count+1},(_,l)=>{
        const offset=(l/count-.5)*w;
        const p=[x+offset,h+(k-h)*j/n,a+(b-a)*j/n];
        const tone=apronTone(offset,{drive,edge:l===0||l===count,lip:i===path.length-1&&j===n});
        return {p,tone};
      });
      if(row)for(let l=0;l<count;l++){
        const corners=[row[l],next[l],next[l+1],row[l+1]];
        const points=corners.map(c=>c.p);
        t.quad(finish.key,finish.color,...points,corners.map(c=>c.tone),points.map(metric));
      }
      row=next;
    }
  }
}

export function buildEdge(t,plan,{id,pattern,palette,low}){
  boundary(t,plan,{id,pattern,metal:palette.metal});
  verge(t,plan,low);
  for(const r of plan.roads){
    const f=r.role==='walk'?residentialFinish('paving','pavers'):palette.paving;
    // Close the wearing course down onto the verge, including at the lip
    // of the crossing. Keep the slopes in step with the paved surface.
    for(const s of [-1,1]){
      if(r.tracks&&plan.drainage==='grass')continue;
      const x=r.x+s*r.width/2;
      for(const [a,b] of [[plan.gateZ,plan.gateZ+.24],[plan.gateZ+.24,plan.roadZ]]){
        const y=plan.grade(a),v=plan.grade(b);
        t.quad(f.key,f.color,[x,y,a],[x,v,b],[x,v-.045,b],[x,y-.045,a]);
      }
    }
    if(r.court)strip(t,'masonryBase',0x92897e,r.court);
    if(!r.tracks)apron(t,f,r.path,r.role==='drive');
    else{
      const [[x,y,z,w],,,atGate,end]=r.path;
      const full=plan.drainage==='grass';
      for(const s of [-1,1]){
        const pos=x+s*.819;
        const last=full?plan.roadZ:plan.gateZ-.14;
        const n=ceil((last-z)/.52);
        for(let i=0;i<n;i++){
          const section=(j,margin)=>{
            const v=z+(last-z)*j/n+margin;
            return [pos,plan.grade(v),v,.58];
          };
          const a=section(i,i?.012:0),b=section(i+1,0);
          const c=sample(id,'track/'+s+'/'+i)>.64?0xa2988a:f.color;
          strip(t,f.key,c,[a,b]);
          for(const dx of [-.29,.29]){
            const u=pos+dx;
            t.quad(f.key,c,[u,a[1],a[2]],[u,b[1],b[2]],[u,b[1]-.05,b[2]],[u,a[1]-.05,a[2]]);
          }
        }
      }
      if(!full)apron(t,f,[[x,y,plan.gateZ-.14,w],atGate,end],true);
    }
  }
}
