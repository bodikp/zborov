// Modern garden studies. Each interval is already clear of paths and gates.
// Root at the centre, +X along a fence, Y up. Dimensions are envelopes in m.
import {sample} from '../architecture/resolve.js';
import {random,tau} from '../ground/catalog.js';

const {abs,min,max,sin,cos}=Math;
export const gardenForms=[
  {id:'hedge',name:'Clipped hedge',sk:'Strihaný živý plot',width:3,height:1.34,depth:.95,sources:['BJ-WM-16868287']},
  {id:'bank',name:'Flowering bank',sk:'Kvitnúci lem',width:1.65,height:.47,depth:.74,sources:['BJ-WM-173517296']},
  {id:'screen',name:'Upright evergreen',sk:'Stĺpovitá drevina',width:.98,height:2.58,depth:.98,sources:['BJ-WM-173517296']},
  {id:'loose',name:'Loose hedge',sk:'Voľne rastúci živý plot',width:3,height:1.56,depth:1.24,sources:[]},
  {id:'round',name:'Rounded shrub',sk:'Guľovitý ker',width:1.32,height:1.09,depth:1.18,sources:['BJ-WM-16878538']},
  {id:'spread',name:'Spreading conifer',sk:'Rozložitý ihličnan',width:1.8,height:.92,depth:1.44,sources:['BJ-WM-16899634']}
];

// Normalised crown radii from skirt to leader. Power < 1 squares a cut face.
// Separate habits carry shape and colour only. Species and planting ages are unknown.
const profiles={
  hedge: {r:[.55,.92,.98,1,.97,.95,.9,.02],power:.22,rough:.04,base:.02,green:[0x48612b,0x617937,0x455a25]},
  bank:  {r:[.54,.86,.98,1,.91,.75,.48,.02],power:1,rough:.30,base:.02,green:[0x73824a,0x64733a,0x778862]},
  screen:{r:[.47,.9,1,.88,.69,.49,.20,.02],power:1,rough:.17,base:.058,green:[0x314927,0x465d2c,0x3e5628]},
  loose: {r:[.41,.86,.99,1,.83,.64,.25,.02],power:1,rough:.31,base:.06,green:[0x607833,0x5e7034,0x788d41]},
  round: {r:[.31,.78,.95,1,.97,.77,.52,.02],power:1,rough:.09,base:.09,green:[0x566a27,0x7e8d34,0x84933a]},
  spread:{r:[.42,.91,1,.88,.69,.56,.37,.02],power:1,rough:.25,base:.06,green:[0x405d4e,0x526d5e,0x3d584b]}
};
const levels=[0,.11,.28,.49,.69,.86,.975,1];
const wood=0x4a3b2b;
const mix=(a,b,t)=>a+(b-a)*t;

// A compact inflorescence. The flower stream is independent of the plant.
function bloom(t,[x,y,z],r,phase){
  const petal=a=>[x+r*cos(a),y+r*(.36+.33*sin(2*a)),z+r*sin(a)];
  const centre=[x,y,z];
  for(let i=0;i<5;i++){
    const a=phase+i*tau/5;
    t.quad('leaf',0xffce28,centre,petal(a),petal(a+.94),petal(a+.94),.83);
  }
}

// Both the dark interior and the outer leaf sprays follow the same branching
// profile. Every spray starts on a crown triangle, never on a camera-facing card.
function grow(t,seed,form,w,h,d,budget,flowers,shootsOnly,leanX=0,leanZ=0){
  const p=profiles[form],rng=random(seed),petals=random(seed^(shootsOnly?0x53ad:0x36dc5));
  const upright=form==='screen',evergreen=upright||form==='spread';
  const leaf=p.green[Math.floor(rng()*p.green.length)],angle=rng()*tau;
  // Broad crowns need the shoulder rings even in the compact mesh.
  // Otherwise a few long triangles run from the skirt to the leader and
  // the same number of small sprays leaves conspicuous bare planes.
  const compact=budget<1000,span=max(w,d,h);
  const broad=form==='loose'&&span>1.25;
  // Keep a wide specimen from stretching a handful of flat faces across
  // several metres. Use the same rings for the core and attached shoots.
  const wide=compact&&(form==='round'||form==='spread')&&span>2;
  const shoulders=broad||wide;
  const reach=min(shoulders?.235:.17,w*.18,d*.18,h*.235);
  const rx=w/2-reach,rz=d/2-reach;
  const q=2/p.power;
  const y0=h*p.base+reach*.14,y1=h-reach;
  const sides=wide?min(16,Math.ceil(3*span)):0;
  const n=compact?max(sides,shoulders?8:6):budget>2400?14:10,limbs=compact?3:n+2;
  // Offset each stem from a common root. The attached limbs follow its
  // axis and each ring stays inside the reserved horizontal footprint.
  const top=[leanX,mix(y0,y1,.84),leanZ];
  const radius=min(.038,rx*.17,leanX||leanZ?h*.06:Infinity);
  const foot=leanX||leanZ?radius:0;
  if(!shootsOnly)t.pipe('joinery',wood,[0,foot,0],top,radius,5,.006);
  for(let j=0;j<limbs;j++){
    const a=angle+j*2.39996,k=j%4+1;
    const y=mix(y0,y1,levels[k]);
    const start=.018+y*(upright?.80:.45)*rng();
    const t0=max(0,(start-foot)/(top[1]-foot));
    const t1=min(1,y/top[1]);
    if(!shootsOnly)t.pipe('joinery',wood,[leanX*t0,max(foot,start),leanZ*t0],
      [leanX*t1+rx*p.r[k]*cos(a)*.8,y,leanZ*t1+rz*p.r[k]*sin(a)*.8],min(.014,rx*.12),4,.005);
  }
  const rows=compact&&!shoulders?[0,2,4,6,7]:levels.map((_,i)=>i);
  const rings=rows.map(j=>levels[j]).map((level,j)=>Array.from({length:n},(_,i)=>{
    const a=angle+tau*(i+.26*(j%2)+.25*rng())/n;
    const r=p.r[rows[j]]*(1-p.rough*rng())/(abs(cos(a))**q+abs(sin(a))**q)**(1/q);
    const jitter=j?min(p.rough*.33,(level-levels[rows[j-1]])*.8):0;
    const y=mix(y0,y1,level-jitter*rng());
    const shift=min(1,y/top[1]);
    return [leanX*shift+rx*cos(a)*r,y,leanZ*shift+rz*sin(a)*r];
  }));
  let blooms=0;
  const surfaces=n*(rows.length-1);
  // A screen presents a continuous face. Break up the silhouette with
  // finer, overlapping sprays while the near-detail cell is resident.
  const sprays=evergreen?72:broad?26:36;
  // The five-sided stem and four-sided branches are open ended.
  const woodFaces=10+8*limbs;
  const leaves=max(1,Math.floor((budget-woodFaces-2*surfaces)/(2*surfaces)));
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n,A=rings[j][i],B=rings[j+1][i],C=rings[j+1][k],D=rings[j][k];
    const light=(.73+.56*levels[rows[j]])*(.77+rng()*.48);
    if(!shootsOnly)t.quad('leaf',leaf,A,B,C,D,[.21,.39,.31,.22].map(v=>v*light));
    const outward=angle+tau*(i+.67)/n;
    // Extra shoots are sampled on the exact same rest surface. A separate
    // stream prevents detail from moving subsequent coarse attachments.
    const spray=shootsOnly?random(seed^Math.imul(j*n+i+1,0x7a526f)):rng;
    for(let l=0;l<(shootsOnly?sprays:leaves);l++){
      const u=spray(),v=spray();
      // Barycentric points on either side of the AC diagonal used by the batch.
      const origin=A.map((a,k)=>mix(a,C[k],min(u,v))+(u>v?B[k]-a:D[k]-a)*abs(u-v));
      const azimuth=outward+(spray()-.5)*2.69;
      const pitch=max(-origin[1]/reach,(upright?.77:-.05)+.86*levels[rows[j]]+(spray()-.5)*2.05);
      const len=reach*(.44+.55*spray()),half=len*(evergreen?(shootsOnly?.145:.22):shootsOnly?.21:.31);
      const axis=[len*cos(pitch)*cos(azimuth),len*sin(pitch),len*cos(pitch)*sin(azimuth)];
      const tip=origin.map((x,k)=>x+axis[k]);
      const tilt=.66+spray()*.34,up=(spray()-.5)*1.36;
      const side=s=>[origin[0]+.43*axis[0]+s*half*sin(azimuth)*tilt,
        max(0,origin[1]+.43*axis[1]+half*(.23+s*up)),origin[2]+.43*axis[2]-s*half*cos(azimuth)*tilt];
      const value=light*(.62+spray()*1.14)*(shootsOnly&&evergreen?1.42:1);
      t.quad('leaf',leaf,origin,side(1),tip,side(-1),[.31*value,.98*value,1.23*value,.75*value]);
      if(flowers&&rows[j]>=3&&petals()<.12&&len<reach*.76){
        bloom(t,tip,reach*.225,petals()*tau);
        blooms++;
      }
    }
  }
  return {triangles:(shootsOnly?2*sprays*surfaces:woodFaces+2*surfaces*(leaves+1))+5*blooms,blooms};
}

export function gardenShrub(t,id,form,options={}){
  const record=gardenForms.find(f=>f.id===form);
  if(!record)throw RangeError('Unknown garden form '+form);
  if(id==null||id==='')throw TypeError('Missing garden ID');
  const {width=record.width,height=record.height,depth=record.depth,flowers=form==='bank'}=options;
  if(![width,height,depth].every(v=>Number.isFinite(v)&&v>=.2)||width>60||height>7||depth>5)
    throw RangeError('Invalid garden dimensions');
  if(typeof flowers!=='boolean')throw TypeError('Expected a flowering state');
  if(flowers&&form!=='bank')throw RangeError('Only the flowering bank has blooms');
  const hedge=form==='hedge'||form==='loose';
  const spacing=hedge?max(.77,depth*.72):form==='screen'?depth:form==='bank'?depth*.82:depth*1.35;
  const count=max(1,Math.round(width/spacing));
  // Overlap individuals without growing across the ends of the reserved run.
  const step=width/(count+(hedge?.91:form==='bank'?.62:.24)),w=width-(count-1)*step;
  // A whole settlement can carry a coarser tessellation of the same
  // envelope. Keep the same root count, seed and dimensions for each run.
  const budget=options.compact?195:hedge?1980*width/count:form==='bank'?1680:5300;
  const roots=[];
  let triangles=0,blooms=0;
  for(let i=0;i<count;i++){
    const key=sample(id,'garden/'+form+'/'+i);
    const x=(i-(count-1)/2)*step;
    const h=height*(count===1?1:1-profiles[form].rough*key);
    roots.push(t.point(x,0,0));
    const root=t.at(x,0,0),seed=Math.floor(key*4294967296);
    const shootsOnly=options.compact&&options.shootsOnly;
    if(form==='loose'&&min(w,depth,h)>.35){
      // One stool with a taller leader and two shorter spreading stems.
      // The fork, lean and height must agree across mesh detail levels.
      const fork=random(seed^0x7bc93);
      const phase=tau*fork();
      if(!shootsOnly)root.pipe('joinery',wood,[0,0,0],[0,.105*h,0],.032,5,.022);
      triangles+=shootsOnly?0:10;
      for(let j=0;j<3;j++){
        const a=phase+j*tau/3+.58*(fork()-.5);
        const scale=j===0?.67:.51+.14*fork();
        const rise=j===0?h:h*(.48+.41*fork());
        const lean=(1-scale)*.49;
        const plant=grow(root,Math.floor(fork()*4294967296),form,w*scale,rise,depth*scale,
          (budget-10)/3,false,shootsOnly,w*lean*cos(a),depth*lean*sin(a));
        triangles+=plant.triangles;
      }
    }else{
      const plant=grow(root,seed,form,w,h,depth,budget,flowers,shootsOnly);
      triangles+=plant.triangles;
      blooms+=plant.blooms;
    }
  }
  return {id,form,width,height,depth,roots,triangles,blooms};
}

// Choose only within a clear planting envelope. A surveyed patch says
// nothing about the species or the height of an individual shrub.
export function gardenMix(id,width,depth){
  const pool=width>2 ? ['loose','hedge','bank','hedge','loose','screen'] :
    ['round','bank','spread','screen','bank','round','loose','hedge'];
  const form=pool[Math.floor(sample(id,'shape')*pool.length)];
  const typical=gardenForms.find(f=>f.id===form);
  return {form,width,depth:min(depth,typical.depth),height:typical.height*(.73+.39*sample(id,'height'))};
}

// Inferred low borders against the front wall or following a garden path.
// All positions are in plan metres. The caller owns the actual clearances
// and can refuse an entire run, including the ground under its foliage.
export function entranceBeds({id,door,normal,line,w,publicFront},reserve){
  const offset=([x,z],[u,v],d)=>[x+u*d,z+v*d];
  const right=([x,z])=>[-z,x];
  const [start,next]=line;
  const length=Math.hypot(next[0]-start[0],next[1]-start[1]);
  if(length<.8)return;
  const tangent=next.map((v,i)=>(v-start[i])/length);
  const first=sample(id,'bed-side')<.5?-1:1;
  // A clipped foreground alone reads as a line of cones. Let the loose
  // mid-height planting step down into lower flowering ground cover.
  const long=length>7;
  const profile=sample(id,'border-type');
  const accent=profile<.36?2:profile<.8?1:-1;
  let count=0;
  for(const sign of [first,-first]){
    const key=id+'/front/'+sign;
    const wall=right(normal).map(v=>sign*v);
    const path=length>4.5&&sample(key,'line')<.5;
    for(const along of [path,!path]){
      if(along&&length<4.5)continue;
      const bed=key+(along?'/walk':'/wall');
      const axis=along?tangent:wall;
      const origin=along?offset(start,right(tangent),sign*(w/2+1.1)):
        offset(offset(door,normal,1.47),axis,w/2+.65);
      let cursor=along?.4:0;
      const span=along?min(7.6,length-1.05):publicFront?7.4:5.5;
      let placed=false;
      for(let i=0;i<3;i++){
        const seed=bed+'/'+i;
        const width=min(1.52+sample(seed,'width')*1.43,span-cursor);
        if(width<.96)break;
        const at=offset(origin,axis,cursor+width/2);
        const habit=sample(seed,'habit');
        const form=i===accent?(habit<.65?'loose':'round'):
          habit<.55?'bank':habit<.81?'spread':i===0?'round':'bank';
        const depth=form==='bank'?.92:1.23;
        const height=(form==='loose'?1.19:form==='round'?.93:form==='spread'?.69:.44)*
          (.86+sample(seed,'height')*.4);
        if(!reserve({id:seed,bed,along,at,axis,form,width,height,depth}))break;
        cursor+=width+.08;
        count++;
        placed=true;
      }
      if(placed)break;
    }
    if(count&&!long&&sample(id,'paired-beds')<.44)break;
  }
}

// Spiral attachments shared by the detailed plot and village mesh.
export function rosette(rng,size,emit,count=16){
  for(let i=0;i<count;i++){
    const l=i*16/count,a=l*2.4+(rng()-.5)*.38,r=size*(1-l*.056);
    emit([r*sin(a),size*(.38+.045*l),r*cos(a)],size*(.21+.26*rng()),.53+.63*rng(),1.16*rng()-.58);
  }
}

export function kitchenRow(t,id,width){
  const rng=random(Math.floor(sample(id,'row')*4294967296)),n=Math.floor(width/.37);
  // Two soil ridges follow the terrain through the planting frame. Keep
  // the crowns level at the roots and bury the perimeter in the grass.
  // A separate stream keeps leaf placement independent of soil detail.
  const earth=random(Math.floor(sample(id,'tilth')*4294967296));
  const crown=.066,span=max(1,Math.ceil(width/.17)),end=min(.12,width*.22);
  let last;
  for(let i=-1;i<=span+1;i++){
    const edge=i<0||i>span;
    const x=edge?(i<0?-1:1)*(width/2-earth()*end*.46):(i/span-.5)*(width-2*end);
    const section=[-.43,-.32,-.2,-.09,0,.09,.2,.32,.43].map(z=>{
      const d=abs(z),toe=d===.43;
      let h=-.022;
      if(!edge&&!toe)h=d===.2 ? crown : d===0 ? .009+.015*earth() : .032+.027*earth();
      const offset=toe?-Math.sign(z)*earth()*.053:d===.2?0:(earth()-.5)*.035;
      return {point:[x,h,z+offset],light:(.74+earth()*.43)*(d===0 ? .68 : 1)};
    });
    if(last)for(let j=1;j<section.length;j++){
      const strip=[last[j-1],last[j],section[j],section[j-1]];
      t.quad('plain',0x62472e,...strip.map(p=>p.point),strip.map(p=>p.light));
    }
    last=section;
  }
  for(const z of [-.2,.2])for(let k=0;k<n;k++){
    const x=((k+.5)/n-.5)*width+(rng()-.5)*.04;
    rosette(rng,.13+.07*rng(),([dx,h,dz],w,v,twist)=>{
      const a=Math.atan2(dx,dz)+twist;
      const side=s=>[x+.48*dx+s*w*cos(a),crown+.85*h,z+.48*dz-s*w*sin(a)];
      t.quad('leaf',0x658251,[x,crown,z],side(1),[x+dx,crown+h,z+dz],side(-1),[.38*v,v,.86*v,.72*v]);
    },8);
  }
}
