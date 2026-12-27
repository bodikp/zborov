import {Group, Mesh, MeshStandardMaterial, DoubleSide} from 'three';
import {Strips, point as P, tint as C} from '../ground/geometry.js';
import {random} from '../vegetation/geometry.js';

// Proposed boundary, in metres. The road is at +depth. Each bay steps
// independently on a grade, but both halves of the gate share a datum.
// The horizontal timber and damp plinth study is described in scenes/locations/zborov/street-atlas/2026/sources.md.
export function gateway({width, depth, seed, grade=()=>0}) {
  if (!(width>=5 && width<=14 && depth>=.9 && depth<=3))
    throw RangeError('Gate needs 5–14 m frontage and 0.9–3 m approach');
  const root=new Group(), rng=random(Math.imul(seed^0x58f2a7,0x9e3779b9));
  const pick=list=>list[Math.floor(rng(0,list.length))];
  const masonry=new Strips(), steel=new Strips(), timber=new Strips(), grass=new Strips();
  const style=pick(['larch','rail','larch','paling']);
  const opening=Math.min(width-2, rng(2.86,3.37));
  root.userData={opening,style};
  root.name='Gateway · '+style;
  const wood=C(pick([0x4d3931,0x534339,0x382e29,0x643c2a,0x483632]));
  const iron=C(pick([0x343836,0x2e433e,0x393633,0x544139,0x40484d]));
  const bright=C(0xa7a69f), concrete=C(pick([0xb4aea1,0xb0b0a7,0xb7b6b4,0xc3b6a5]));
  const stoneHeight=style==='larch'?rng(.37,.54):rng(.21,.35);
  const height=rng(1.17,1.41), edge=width/2, jamb=opening/2+.092;

  function face(m,a,b,c,d,ca,cb=ca,cc=ca,cd=ca) {
    const i=m.vertex(a,ca);
    m.vertex(b,cb,0,1);m.vertex(c,cc,1,1);m.vertex(d,cd,1);
    m.face(i,i+1,i+2);m.face(i,i+2,i+3);
  }
  function box(m,x,y,z,w,h,d,col,open=false) {
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h;
    const A=P(l,y,f),B=P(r,y,f),D=P(l,t,f),E=P(r,t,f);
    const F=P(l,y,b),G=P(r,y,b),H=P(l,t,b),I=P(r,t,b);
    const foot=C(col,m===timber ? .73 : .91),top=C(col,1.07);
    face(m,A,B,E,D,foot,foot,top,top);
    face(m,G,F,H,I,foot,foot,top,top);
    face(m,F,A,D,H,col);face(m,B,G,I,E,col);
    if(!open){face(m,D,E,I,H,top);face(m,F,G,B,A,foot)}
  }

  // Patchy capillary staining follows ground level under a level coping.
  function plinth(a,b,top) {
    const z=.108,l=grade(a,z)-.08,r=grade(b,z)-.08;
    const color=C(concrete,rng(.84,1.05)), dark=C(color,.69);
    face(masonry,P(b,r,-z),P(a,l,-z),P(a,top,-z),P(b,top,-z),dark,dark,color,color);
    for(const x of [a,b]) {
      const y=x===a?l:r;
      face(masonry,P(x,y,z),P(x,y,-z),P(x,top,-z),P(x,top,z),dark,dark,color,color);
    }
    let prev;
    const count=Math.ceil((b-a)*7);
    for(let i=0;i<=count;i++){
      const x=a+(b-a)*(i===0||i===count?i:i+rng(-.35,.35))/count;
      const y=l+(r-l)*(x-a)/(b-a);
      const wet=P(x,y+Math.max(.025,(top-y)*rng(.25,.73)),z);
      const base=P(x,y,z),cap=P(x,top,z);
      const moss=C(color,rng(.36,.58)).lerp(C(0x43502e),rng(.22,.85));
      const dry=C(color,rng(.83,1.06)), rim=C(color,rng(.68,.75));
      if(prev){
        face(masonry,prev.base,base,wet,prev.wet,prev.moss,moss,dry,prev.dry);
        face(masonry,prev.wet,wet,cap,prev.cap,prev.dry,dry,rim,prev.rim);
      }
      prev={base,wet,cap,moss,dry,rim};
    }
    box(masonry,(a+b)/2,top,0,b-a,.042,.251,C(color,1.03));
    box(steel,(a+b)/2,top+.036,0,b-a,.012,.262,C(bright,.67));
  }

  function infill(a,b,bottom,top,leaf) {
    const w=b-a,mid=(a+b)/2,h=top-bottom;
    if(style==='larch'){
      const rows=leaf?8:4,step=h/rows;
      for(let i=0;i<rows;i++)
        box(timber,mid,bottom+i*step+.009,.011,w,step*(leaf ? .87 : .72),.046,C(wood,rng(.82,1.19)));
      return;
    }
    const bars=style==='rail', count=Math.ceil(w/(bars ? .142 : .149));
    for(let i=0;i<count;i++){
      const x=a+w*(i+.5)/count;
      if(bars)box(steel,x,bottom,0,.025,h,.025,iron,true);
      else box(timber,x,bottom+.008,.045,w/count-.026,h-.017,.024,C(wood,rng(.78,1.17)));
    }
    for(const y of [bottom,top-.042])box(steel,mid,y,0,w,.042,.072,iron);
  }

  // Matching leaves on capped square piers. Keep the bottom rail above
  // the highest paving point along the full opening.
  let floor=-Infinity;
  for(let i=0;i<=16;i++)floor=Math.max(floor,grade((i/16-.5)*opening,0));
  const base=floor+.105,head=floor+height;
  for(const s of [-1,1]){
    const span=edge-jamb-.082, bays=Math.ceil(span/2.15);
    let previous=head;
    for(let i=0;i<bays;i++){
      const x0=s*(jamb+span*i/bays), x1=x0+s*span/bays;
      const lo=grade(x0,0),hi=grade(x1,0),ground=Math.max(lo,hi);
      const top=ground+height,cap=ground+stoneHeight;
      const a=Math.min(x0,x1),b=Math.max(x0,x1);
      plinth(a,b,cap);
      infill(a+.025,b-.025,cap+.093,top,false);
      const x=i?x0:x0-s*.015, pier=i ? .094 : .154;
      const y=Math.max(previous,top)+.055;
      box(steel,x,lo-.08,0,pier,y-lo+.08,pier,iron);
      box(steel,x,y,0,pier+.033,.028,pier+.033,C(iron,1.34));
      previous=top;
      if(i===bays-1){
        box(steel,x1,hi-.06,0,.083,top-hi+.105,.083,iron);
        box(steel,x1,top+.045,0,.11,.021,.11,C(iron,1.36));
      }
    }
    const w=opening/2-.045;
    const mid=s*(w*.5+.012);
    infill(mid-w*.5+.021,mid+w*.5-.021,base+.05,head-.05,true);
    for(const x of [mid-w/2+.023,mid+w/2-.023])
      box(steel,x,base,-.008,.046,head-base,.093,iron);
    for(const y of [base,head-.05])box(steel,mid,y,-.008,w-.091,.05,.093,iron);
    for(const y of [base+.12,head-.21]){
      box(steel,s*(opening/2-.02),y,.041,.1,.081,.057,C(iron,1.17));
      box(steel,s*(opening/2-.016),y-.012,.073,.035,.109,.032,C(iron,1.48));
    }
  }
  box(steel,.047,base+.63,.054,.066,.197,.033,iron);
  box(steel,.105,base+.762,.105,.155,.023,.036,bright);
  box(steel,.048,base+.714,.089,.027,.073,.046,bright);
  if(rng()<.67){
    const x=pick([-jamb,jamb]),y=head-.389;
    box(steel,x,y,.147,.345,.269,.145,C(iron,1.47));
    box(steel,x,y+.25,.159,.371,.034,.181,iron);
    box(steel,x,y+.185,.221,.265,.025,.007,C(0x1b1a18));
    box(steel,x,y+.203,.232,.282,.026,.031,bright);
    box(steel,x,y+.084,.224,.022,.022,.015,bright);
  }

  // Staggered rows, clipped half blocks at the edges. Share the corner
  // heights with the joint bed to prevent paving crossing on steep verges.
  const widthPaved=opening+.072, start=-.505, end=depth-.056;
  const scheme=pick(['stone','stone','stripe','slab']);
  const cols=scheme==='slab'?5:10,rows=Math.ceil((end-start)/(scheme==='slab' ? .52 : .19));
  const du=widthPaved/cols,dv=(end-start)/rows;
  const tile=C(pick([0xb7afa5,0xada89d,0xaba59b,0xb9b6ad]));
  for(let j=0;j<rows;j++){
    const shift=scheme!=='slab'&&j%2 ? .5 : 0;
    for(let i=0;i<cols+shift;i++){
      const x0=Math.max(i-shift,0)*du-widthPaved/2,x1=Math.min(i+1-shift,cols)*du-widthPaved/2;
      const z0=start+j*dv,z1=z0+dv;
      const a=grade(x0,z0),b=grade(x1,z0),c=grade(x1,z1),d=grade(x0,z1);
      const slab=(u,v,h)=>P(x0+u*(x1-x0),a*(1-u)*(1-v)+b*u*(1-v)+c*u*v+d*(1-u)*v+h,z0+v*dv);
      const col=scheme==='stripe'&&(j%5<2)?C(0x995e4a):tile;
      const p=C(col,rng(.79,1.13)), q=C(p,.87), joint=C(0x66635b);
      const u=.0026/(x1-x0),v=.0026/dv;
      const A=slab(0,0,.018),B=slab(0,1,.018),D=slab(1,1,.018),E=slab(1,0,.018);
      face(masonry,A,B,D,E,joint);
      // Close exposed bed edges down into the verge.
      if(i===0)face(masonry,B,A,slab(0,0,-.047),slab(0,1,-.047),p,p,joint,joint);
      if(i+1>=cols+shift)face(masonry,E,D,slab(1,1,-.047),slab(1,0,-.047),p,p,joint,joint);
      if(j===0)face(masonry,A,E,slab(1,0,-.047),slab(0,0,-.047),p,p,joint,joint);
      if(j===rows-1)face(masonry,D,B,slab(0,1,-.047),slab(1,1,-.047),p,p,joint,joint);
      face(masonry,slab(u,v,.022),slab(u,1-v,.022),slab(1-u,1-v,.022),slab(1-u,v,.022),q,p,p,q);
    }
  }
  // Small volunteer clumps emerge along the wall and apron seams.
  for(const s of [-1,1])for(let j=0;j<16;j++){
    const x=s*rng(jamb+.08,edge-.16),z=rng(.159,.4),y=grade(x,z);
    const h=rng(.037,.198), color=C(pick([0x727c38,0x80854b,0x65723e,0xb7a06e]));
    for(let i=0;i<6;i++){
      const w=rng(.009,.022),u=x+rng(-.044,.044),v=z+rng(-.025,.025);
      const vein=grass.vertex(P(u-w,y-.018,v),C(color,.29));
      grass.vertex(P(u+w,y-.018,v+.013),C(color,.34));
      grass.vertex(P(u+rng(-.097,.097),y+h*rng(.43,1),v+rng(-.09,.09)),color);
      grass.face(vein,vein+1,vein+2);
    }
  }
  for(const [name,m,roughness,metalness] of [
    ['Plinth and paving',masonry,.9,0],['Frames',steel,.43,.42],
    ['Boards',timber,.71,0],['Verge',grass,.92,0]
  ]){
    if(!m.indices.length)continue;
    const mesh=new Mesh(m.geometry(),new MeshStandardMaterial({vertexColors:true,roughness,metalness,side:DoubleSide}));
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    root.add(mesh);
  }
  return root;
}
