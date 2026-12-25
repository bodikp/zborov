// Construction studies for the household catalogue. Dimensions in metres.
// X spans the front, +Z opens out of the cabinet. Cloth coordinates use metres
// so that a wider table adds repeats instead of stretching an old pattern.
import * as T from 'three';

const { sin, cos, PI } = Math;
const sides = [-1, 1];
const tableLength = ['Length','Dĺžka','m',1,1.8,.05,1.1,1.4,1.7];
const tableDepth = ['Depth','Hĺbka','m',.64,.9,.01,.75,.8,.9];
const bedWidth = ['Inner width','Vnútorná šírka','m',.74,1.35,.01,.8,.94,1.27];
const bedLength = ['Inner length','Vnútorná dĺžka','m',1.62,2.06,.01,1.75,1.89,1.95];
const drawer = ['Drawer travel','Výsuv zásuvky','%',0,100,1,0,10,35];
export const specs = {
  '01': {
    length:tableLength, depth:tableDepth,
    height:['Top height','Výška dosky','m',.7,.82,.01,.74,.76,.78],
    boards:['Top boards','Počet dosiek','',3,7,1,4,5,4],
    inset:['End overhang','Presah dosky','cm',6,15,1,10,13,9],
    drawer:[...drawer,'BC'],
  },
  '02': {
    length:['Length','Dĺžka','m',1.25,2.04,.01,1.35,1.7,2],
    depth:['Seat depth','Hĺbka sedadla','m',.36,.49,.01,.38,.43,.48],
    height:['Seat height','Výška sedadla','m',.4,.48,.01,.43,.45,.46],
    back:['Backrest','Operadlo','m',.32,.59,.01,.38,.45,.51,'BC'],
    panels:['Back panels','Výplne','',2,5,1,2,3,4,'BC'],
    extension:['Bed extension','Výsuv lôžka','%',0,100,1,0,0,78,'C'],
  },
  '03': {
    width:['Width','Šírka','m',.36,.5,.01,.38,.43,.46],
    depth:['Seat depth','Hĺbka sedadla','m',.34,.46,.01,.38,.39,.42],
    height:['Seat height','Výška sedadla','m',.4,.5,.01,.43,.45,.46],
    back:['Back height','Výška operadla','m',.35,.56,.01,.41,.47,.52],
    splay:['Leg offset','Rozkročenie','cm',1,6,1,4,2,3],
  },
  '04': {
    length:tableLength, depth:tableDepth,
    endDrop:['End drop','Previs na krajoch','cm',7,32,1,9,18,29],
    drop:['Side drop','Bočný previs','cm',7,30,1,8,14,26],
    hem:['Hem width','Šírka lemu','cm',1,4,.5,1.5,2,3],
    stripe:['Stripe spacing','Rozstup pruhov','cm',4,14,1,6,8,11,'BC'],
  },
  '05': {
    width:bedWidth, length:bedLength,
    head:['Headboard','Výška čela','m',.8,1.26,.01,.81,1.14,1.05],
    rail:['Side rail','Výška bočnice','cm',12,20,1,13,17,18],
    legs:['Under-bed gap','Svetlá výška','cm',17,28,1,21,22,24],
  },
  '06': {
    width:bedWidth, length:bedLength,
    height:['Mattress thickness','Výška matraca','cm',10,20,1,13,14,16],
    loft:['Quilt loft','Hrúbka periny','cm',4,14,1,6,9,12],
    pillows:['Pillows','Vankúše','',1,3,1,1,2,3],
    fold:['Fold length','Dĺžka záhybu','cm',16,40,1,18,28,36,'BC'],
  },
  '07': {
    length:['Length','Dĺžka','m',.66,.97,.01,.71,.8,.88],
    width:['Width','Šírka','m',.32,.5,.01,.35,.4,.46],
    depth:['Side height','Výška bočníc','cm',17,32,1,22,24,27],
    drop:['Hanger length','Dĺžka závesu','m',.6,1.6,.05,.95,1.2,1,'AB'],
    gap:['Hook separation','Rozstup háčikov','cm',25,65,1,42,56,48,'AB'],
    rock:['Rock angle','Uhol hojdania','°',-12,12,1,-4,5,0],
  },
  '08': {
    length:['Length','Dĺžka','m',.65,1.44,.01,1.2,.89,1.04],
    height:['Height','Výška','m',.46,.78,.01,.66,.5,.61],
    depth:['Depth','Hĺbka','m',.39,.66,.01,.54,.47,.56],
    lid:['Lid opening','Otvorenie veka','°',0,88,1,52,0,14],
    bins:['Compartments','Priehradky','',2,5,1,3,2,2,'A'],
    drawer:[...drawer,'C'],
  },
  '13': {
    width:['Rack width','Šírka police','m',.72,1.75,.01,.9,1.25,1.58],
    depth:['Shelf depth','Hĺbka police','cm',13,27,1,21,15,19],
    space:['Clear shelf height','Svetlá výška','cm',22,39,1,25,30,34],
    diameter:['Plate diameter','Priemer taniera','cm',15,31,1,18,24,28],
    pegs:['Base hooks','Spodné kolíky','',3,11,1,4,6,8,'C'],
    samples:['Fit samples','Skúšobné taniere','',0,1,1,0,1,1],
  },
  '14': {
    width:['Width','Šírka','m',.98,1.8,.01,1.03,1.2,1.6],
    depth:['Lower depth','Hĺbka spodku','m',.4,.66,.01,.44,.5,.54],
    height:['Overall height','Celková výška','m',1.68,2.18,.01,1.77,1.95,2.07],
    shelves:['Upper shelves','Horné police','',1,3,1,2,2,2],
    panes:['Panes per door','Tabuľky na dverách','',1,4,1,2,2,3,'BC'],
    door:['Door angle','Uhol dvierok','°',0,88,1,15,0,26],
    drawer,
  },
};

const metre = n => n / 100;
const panelCount = (span,max) => Math.max(2,Math.ceil(span/max));
const between = (n,span,fn) => {for(let i=0;i<n;i++) fn((i-(n-1)/2)*span/n,i,span/n);};
const board=(k,mat,pos,size,g,name='board',round=.002)=>k.box(name,mat,pos,size,undefined,g,round);
const tack=(k,x,y,z,g,mat='iron',r=.006)=>k.cyl('pin',mat,[x,y,z],r*.88,r,.004,[PI/2,0,0],g,8);
function knob(k,x,y,z,g) {
  tack(k,x,y,z,g,'brass',.018);
  k.rod('shank','brass',[x,y,z],[x,y,z+.019],.007,g);
  k.ball('pull','brass',[x,y,z+.024],[.016,.016,.012],g);
}
function frame(k,w,h,rail,depth,mat,at,g) {
  const [x,y,z]=at;
  for(const s of sides){
    board(k,mat,[x+s*(w-rail)/2,y,z],[rail,h,depth],g,'stile');
    board(k,mat,[x,y+s*(h-rail)/2,z],[w-rail*2,rail,depth],g,'rail');
  }
}
function rosette(k,x,y,z,r,g) {
  // Relief pinwheel inset, using the same compass radius for each petal.
  const a=PI/6+(k.rand()-.5)*.12;
  for(let i=0;i<6;i++) {
    const t=i*PI/3+a;
    const p=k.ball('petal',i%2?'cream':'redwood',[x+cos(t)*r*.55,y+sin(t)*r*.55,z],[r*.45,r*.13,.0018],g);
    p.rotation.z=t;
  }
  tack(k,x,y,z,g,'gold',r*.15);
}
function boxDrawer(k,x,y,z,w,h,d,travel,wood,g) {
  // z is the opening plane. Leave at least 30% of each runner engaged.
  const offset=d*.7*metre(travel);
  const tray=k.group('drawer',[x,y,z+offset],undefined,g);
  const wall=.014;
  board(k,wood,[0,0,.01],[w-.005,h-.006,.02],tray,'drawer face');
  board(k,'pine',[0,-h/2+.010,-d/2],[w-.02,wall,d],tray,'drawer bottom');
  for(const s of sides) {
    board(k,'pine',[s*(w-.02-wall)/2,0,-d/2],[wall,h-.034,d],tray,'runner');
  }
  board(k,'pine',[0,0,-d+wall/2],[w-.02-wall*2,h-.034,wall],tray,'drawer back');
  knob(k,0,0,.02,tray);
  k.assert(offset<=d*.71 && h>.052 && w>.12,'Drawer has lost its runner');
}
function crest(k,w,h,d,mat,x,y,z,g,hole=false) {
  // Arched silhouette with a heart-shaped through-cut in the board itself.
  const s=new T.Shape();
  s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h*.72);
  s.bezierCurveTo(w*.28,h*.65,w*.19,h,0,h);
  s.bezierCurveTo(-w*.19,h,-w*.28,h*.65,-w/2,h*.72);s.closePath();
  if(hole){
    const p=new T.Path(),r=Math.min(w*.19,h*.31),cy=h*.5;
    p.moveTo(0,cy-r*.82);
    for(const side of [1,-1]){
      const b=side*r;
      if(side>0)p.bezierCurveTo(b*1.72,cy+r*.46,b*.48,cy+1.1*r,0,cy+r*.47);
      else p.bezierCurveTo(b*.48,cy+1.1*r,b*1.72,cy+r*.46,0,cy-r*.82);
    }
    s.holes.push(p);
  }
  const shape=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10});
  k.mesh('arched panel',mat,shape,[x,y,z-d/2],undefined,g);
}
// Dress the ends of each stretcher to the same slope as its supporting legs.
function mitre(geo,axis,slope,length) {
  const a=geo.attributes.position;
  const j=axis==='x'?0:2;
  for(let i=0;i<a.count;i++){
    const f=a.getComponent(i,j);
    a.setComponent(i,j,f*(1-2*slope*a.getY(i)/length));
  }
  geo.computeVertexNormals();
}
function table(p,k) {
  const {length:w,depth:d,height:h,boards:n,variant:v}=p;
  const y=h-.041,x=w/2-metre(p.inset),z=d/2-.083;
  const wood=['oak','pine','oak'][v],leg=['walnut','oak','sage'][v];
  between(n,d,(u,i,t)=>board(k,wood,[0,y+.0205,u],[w,.041,t-.0008],undefined,'plank',.003));
  if(v===0){
    const depth=d-.27,span=2*x;
    const a=.072;
    for(const s of sides){
      for(const f of sides)board(k,leg,[s*(x-a/2),y/2,f*(depth-a)/2],[a,y,a],undefined,'corner post');
      board(k,leg,[s*(x-a/2),(y+.035)/2,0],[.03,y-.203,depth-2*a],undefined,'end panel');
      for(const level of [.077,y-.042]){
        board(k,leg,[0,level,s*(depth-.051)/2],[span-2*a,.084,.051],undefined,'rim');
        board(k,leg,[s*(x-a/2),level,0],[.051,.084,depth-2*a],undefined,'crossrail');
      }
      between(3,y-.203,(u,i,t)=>board(k,'oak',[0,u+(y+.035)/2,s*(depth-.048)/2],[span-2*a,t-.001,.024],undefined,'chest plank'));
    }
    between(3,span-2*a,(u,i,t)=>{
      const size=Math.min(.255,t-.023);
      frame(k,t-.01,size,.014,.01,'walnut',[u,y*.53,depth/2-.007]);
      rosette(k,u,y*.53,depth/2-.011,Math.min(.077,(t-.045)/2));
    });
    board(k,'pine',[0,.129,0],[span-2*a,.02,depth-.072],undefined,'base');
    k.assert(depth>.3 && y>.60,'Storage base too shallow');
  } else {
    const span=v===1?.052:.071,front=z+span/2;
    const opening=2*x-span,drawW=opening*.49;
    const spread=v===1?.10:0;
    for(const i of sides){
      for(const f of sides){
        const post=board(k,leg,[i*x,y/2,f*(z-spread/2)],[span,y,v===1?.116:span],undefined,'leg',.003);
        if(spread){
          const m=new T.Matrix4().makeShear(0,0,0,-f*spread/y,0,0);
          post.geometry = post.geometry.applyMatrix4(m);
        }
        tack(k,i*x,y-.047,f*(z-spread+.5*(v===1?.116:span)+spread*.047/y));
      }
      for(const [level,t,thickness,name] of [[y-.060,.12,span,'bearer'],[.16,.065,.044,'foot rail']]){
        const len=2*(z-spread*level/y)-(v===1?.116:span);
        const cross=board(k,leg,[i*x,level,0],[thickness,t,len],undefined,name);
        if(spread)mitre(cross.geometry,'z',spread/y,len);
      }
      board(k,leg,[i*(drawW+opening)/4,y-.065,front-spread-(v===1?.018:.014)],[.5*(opening-drawW),.13,.028],undefined,'apron');
      board(k,leg,[i*(drawW/2+.009),y-.069,.0015],[.018,.136,(front-spread)*2-.067],undefined,'guide');
      board(k,leg,[i*(drawW/2-.023),y-.1175,.0015],[.046,.017,(front-spread)*2-.067],undefined,'slide');
    }
    board(k,leg,[0,.16,0],[2*x-.044,.057,.048],undefined,'stretcher');
    board(k,leg,[0,y-.065,-front+spread+.019],[opening,.13,.032],undefined,'apron');
    const slide=front-spread;
    boxDrawer(k,0,y-.058,slide,drawW,.108,Math.min(.34,slide*1.6),p.drawer,leg);
    k.assert(x+span/2<w/2 && Math.min(.34,slide*1.6)+ .036<2*slide,'Table runner clearance');
  }
}

// A cantilevered slatted bed base telescopes under the bench from the front.
// Fixed boards run between the rear and front rails. Moving boards slide on
// alternate centres through the gaps, bearing on the front and clear of the legs.
function bench(p,k){
  const {length:w,depth:d,height:h,variant:v}=p;
  const mat=['pine','redwood','sage'][v], accent=v?'cream':'walnut';
  const x=w/2-.06, z=d/2-.035, base=h-.035, rail=.056;
  for(const s of sides) {
    for(const f of sides) {
      const tall=f<0&&v;
      const high=tall?h+p.back-.02:base;
      board(k,mat,[s*x,high/2,f*z],[rail,high,rail],undefined,'bench leg',.003);
      if(tall){
        board(k,mat,[s*x,high+.009,f*z],[.076,.018,.076],undefined,'finial foot');
        k.ball('finial',accent,[s*x,high+.036,f*z],[.024,.021,.024]);
      }
    }
    board(k,mat,[s*x,base-.047,0],[.04,.094,2*z-rail],undefined,'side rail');
    board(k,mat,[0,base-.039,s*z],[2*x-rail,.078,.042],undefined,'long rail');
    if(!v)board(k,'oak',[s*x,.134,0],[.035,.042,2*z-rail],undefined,'brace');
  }
  if(v){
    const gap=2*x-rail, y=h+.06, height=p.back-.10;
    board(k,mat,[0,y,-z],[gap,.054,.034],undefined,'bottom rail');
    between(p.panels,gap,(u,i,t)=>{
      crest(k,t-.003,height,.022,mat,u,y+.027,-z,undefined,v===1);
      if(v===2){
        frame(k,t-.057,height*.54,.013,.009,'redwood',[u,y+.027+height*.34,-z+.0155]);
        rosette(k,u,y+.027+height*.34,-z+.011,Math.min(height*.17,.067));
      }else for(const side of sides)tack(k,u+side*t*.31,y+height*.34,-z+.011,undefined,'gold',.005);
    });
  }
  if(v===2){
    const extension=metre(p.extension), y=(base+h)/2, reach=d-.16, move=reach*extension;
    const group=k.group('pull-out',[0,0,move]);
    const opening=2*x-rail-.008, slats=2*Math.ceil(opening/.16)+1, gap=.003;
    const shoe=.046, front=d/2+.029;
    for(const s of sides) {
      board(k,mat,[s*(opening-shoe)/2,base/2,front],[shoe,base,shoe],group,'pull-out leg');
      board(k,'oak',[s*x,y,.024],[rail,.035,d-.08],undefined,'outer side');
    }
    board(k,mat,[0,base-.057,front],[opening-2*shoe,.114,shoe],group,'slide rail');
    for(const f of sides){
      board(k,'iron',[f*.27*opening,base-.046,front+shoe/2+.002],[.074,.022,.004],group,'folded handle');
      k.rod('handle','brass',[f*.27*opening-.031,base-.051,front+shoe/2+.008],[f*.27*opening+.031,base-.051,front+shoe/2+.008],.004,group);
    }
    between(slats,opening,(u,i,t)=>{
      const slides=i%2===0;
      const a=-d/2+.018,b=slides?front+shoe/2:d/2-.004;
      board(k,slides?'oak':'pine',[u,y,(a+b)/2],[t-gap,.035,b-a],slides?group:undefined,'nesting slat');
    });
    k.assert(-d/2+.018+move < z-.015 && opening/slats-gap>shoe,'Pull-out bearing or side clearance');
  }else{
    const clear=v?d-.074:d;
    between(2,clear,(u,i,t)=>board(k,'oak',[0,(base+h)/2,u+(d-clear)/2],[w,.035,t-.001],undefined,'seat plank',.004));
    if(!v)board(k,'oak',[0,.135,0],[x*2-.035,.053,.034],undefined,'stretcher');
    for(const s of sides)tack(k,s*x,base-.046,z+rail/2);
    k.assert(clear>=.28 && clear/2>z-.08,'Seat support');
  }
}

// A sheared post preserves horizontal bearing planes on the unevenly splayed chair.
function chair(p,k) {
  const {height:h,width:w,depth:d,variant:v,back}=p;
  const wood=['oak','walnut','blue'][v];
  const y=h-.032,foot=metre(p.splay),x=w/2-.05,z=d/2-.049;
  const post=.037;
  const railY=[y-.041,.16];
  for(const s of sides){
    for(const f of sides){
      const leg=board(k,wood,[s*(x+foot/2),y/2,f*(z+foot/2)],[post,y,post],undefined,'chair leg',.0025);
      const m=new T.Matrix4().makeShear(0,0,-s*foot/y,-f*foot/y,0,0);
      leg.geometry=leg.geometry.applyMatrix4(m);
    }
    for(const level of railY) {
      const off=foot*(1-level/y);
      const rr=level>.25?.061:.026;
      const along=2*(z+off)-post,across=2*(x+off)-post;
      const side=board(k,wood,[s*(x+off),level,0],[.023,rr,along],undefined,'side stretcher');
      const cross=board(k,wood,[0,level,s*(z+off)],[across,rr,.023],undefined,'cross stretcher');
      mitre(side.geometry,'z',foot/y,along);
      mitre(cross.geometry,'x',foot/y,across);
    }
    board(k,wood,[s*x,h+back/2,-z],[post,back,post],undefined,'rear upright');
    tack(k,s*x,h+back*.84,-z+post/2,undefined,'brass');
  }
  between(3,w,(u,i,t)=>board(k,'oak',[u,h-.016,0],[t-.0007,.032,d],undefined,'seat',.003));
  const clear=2*x-post;
  if(v===1){
    for (const frac of [.45,.85])board(k,wood,[0,h+back*frac,-z],[clear,.086,.03],undefined,'back rail');
  }else{
    const span=back*(v===2?.51:.78), start=h+back-span;
    crest(k,clear,span,.026,wood,0,start,-z,undefined,v===2);
    if(v===2)board(k,wood,[0,h+back*.29,-z],[clear,.053,.025],undefined,'lower back rail');
    else rosette(k,0,start+span*.5,-z+.013,.065);
  }
  k.assert(x+post/2<w/2 && z+post/2<d/2 && clear>.20,'Chair post beyond seat');
}

// Indexed cloth panels. Equal-distance UV coordinates keep warp and weft
// independent of board dimensions, including the portions hanging at the ends.
function surface(k,name,mat,cols,rows,fn,g,reverse=false){
  const pos=[],uv=[],idx=[];
  for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
    const [x,y,z,u,v]=fn(i/cols,j/rows);
    pos.push(x,y,z); uv.push(u,v);
    if(i===0||j===0)continue;
    const a=pos.length/3-1, b=a-1, c=b-cols-1, d=c+1;
    if(reverse)idx.push(c,d,b,b,d,a);
    else idx.push(c,b,d,b,a,d);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(idx);
  geometry.computeVertexNormals();
  const mesh=k.mesh(name,mat,geometry,undefined,undefined,g);
  if (mesh.material.side!==T.DoubleSide) {
    // Allow both sides of a single fabric sheet.
    mesh.material=mesh.material.clone();
    mesh.material.side=T.DoubleSide;
  }
  return mesh;
}
function cloth(p,k) {
  const {length:w,depth:d,variant:v}=p;
  const ax=w/2,bz=d/2,ex=metre(p.endDrop),ez=metre(p.drop),hem=metre(p.hem);
  const lift=Math.hypot(ex,ez), pitch=metre(p.stripe);
  // The rounded edge takes the cloth through 90 degrees. Where both
  // overhangs meet, gravity pulls the corner down, leaving a folded pleat.
  function drape(u,t){
    const x=Math.max(0,Math.abs(u)-ax),z=Math.max(0,Math.abs(t)-bz);
    const a=Math.min(ax,Math.abs(u)),b=Math.min(bz,Math.abs(t));
    const r=Math.hypot(x,z);
    if(r<1e-7)return [u,lift,t,u/.42,t/.42];
    const turn=Math.atan2(z,x);
    const crimp=Math.sin(2*turn);
    const sway=1-Math.exp(-r/.075);
    const pleat=crimp*(.09+.10*Math.pow(sin(3*turn),2));
    const pleats=sin(b*30+a*22)+.33*sin(a*33-b*19);
    const flap=.009*(1-Math.exp(-r/.009))+r*(.034+pleat+sway*.055*(1.35+pleats));
    const fall=Math.sqrt(Math.max(.000000001,r*r-flap*flap));
    return [Math.sign(u)*(a+flap*x/r),lift-fall,Math.sign(t)*(b+flap*z/r),u/.42,t/.42];
  }
  const A=ax+ex,B=bz+ez;
  // Yarn-dyed bands run continuously from the tabletop down both sides.
  // Include the exact fold and hem positions in the tessellation. Near
  // coincident stripe boundaries are merged rather than making sliver faces.
  const edges=[-A,-A+hem,-ax,ax,A-hem,A],stripes=[];
  function stripeAt(x,width,material){
    for(const side of sides){
      const a=side*x-width/2,b=side*x+width/2;
      stripes.push([a,b,material]);edges.push(a,b);
    }
  }
  if(v){
    for(let i=1;i<=2;i++){
      const at=ax-(i-.5)*pitch;
      stripeAt(at,pitch*(i===1?.17:.08),'redcloth');
      if(v===2){
        stripeAt(at+pitch*.18,pitch*.047,'rug');
        stripeAt(at-pitch*.18,pitch*.047,'rug');
      }
    }
    stripeAt(ax+(ex-hem)*.57,(ex-hem)*.16,'redcloth');
  }
  const grid=edges.sort((a,b)=>a-b).filter((x,i,a)=>i===0||x-a[i-1]>.00035);
  const side=[-B,-B+hem,-bz,bz,B-hem,B];
  for(let i=0;i<grid.length-1;i++)for(let j=0;j<side.length-1;j++){
    const x0=grid[i],x1=grid[i+1],z0=side[j],z1=side[j+1];
    const mid=(x0+x1)/2;
    const border=A-Math.abs(mid)<hem||j===0||j===side.length-2;
    const band=stripes.find(([a,b])=>mid>a&&mid<b);
    const mat=border?(v?'redcloth':'lace'):band?band[2]:(v===2?'homespun':'linen');
    surface(k,'woven band',mat,Math.max(1,Math.ceil((x1-x0)*60)),Math.max(1,Math.ceil((z1-z0)*68)),
      (u,t)=>drape(x0+(x1-x0)*u,z0+(z1-z0)*t));
  }
  const lowest=new T.Box3().setFromObject(k.root,true).min.y;
  for(const band of k.root.children)band.position.y-=lowest;
  k.root.userData.top=lift-lowest;
  k.assert(hem<ex&&hem<ez&&drape(A,B)[1]<drape(ax,B)[1],'Drape has no free corner');
}

function bed(p,k){
  const {length:l,width:w,head:h,variant:v}=p;
  const mat=['pine','green','redwood'][v], lip=['oak','sage','walnut'][v];
  const rail=metre(p.rail),feet=metre(p.legs),x=w/2+.033,z=l/2+.033;
  const height=feet+rail,cleat=feet+.035;
  for(const s of sides){
    const top=s===-1?h:h*.73+.038;
    const start=feet+.116,span=top-.046-start;
    for(const end of sides){
      board(k,mat,[end*x,top*.5,s*z],[.066,top,.066],undefined,'corner leg',.004);
      board(k,lip,[end*x,top+.011,s*z],[.082,.022,.082],undefined,'cap');
      if(v) {
        k.lathe('turned knob',lip,[end*x,top+.022,s*z],[[.018,0],[.023,.006],[.017,.021],[.021,.030],[.026,.043],[.021,.061],[.0001,.068]]);
      }
      for(const level of [feet+.028,height-.032])
        tack(k,end*x,level,s*(z+.033),undefined,'brass',.008);
    }
    board(k,mat,[s*(x-.012),feet+rail/2,0],[.042,rail,l],undefined,'side board',.003);
    board(k,lip,[s*(x+.013),height-.027,0],[.008,.009,l],undefined,'rail bead');
    board(k,'oak',[s*(w/2-.016),cleat,0],[.032,.039,l],undefined,'slat support');
    board(k,mat,[0,(feet+start)/2,s*z],[w,start-feet,.038],undefined,'bed end');
    if(v===2)crest(k,w,span,.038,mat,0,start,s*z);
    else{
      board(k,mat,[0,start+span/2-.018,s*z],[w,span-.036,.032],undefined,'head panel',.003);
      board(k,lip,[0,start+span-.018,s*z],[w,.036,.051],undefined,'moulding');
    }
    for(const side of sides){
      const level=start+span*(v===2?.36:.43);
      const relief=s*z+side*(v===2?.019:.016);
      if(v)between(v===2?3:2,w,(u,i,t)=>{
        const H=(v===2?.56:.69)*span;
        frame(k,t-.034,H,.013,.008,lip,[u,level,relief+side*.004]);
        if(side===1)rosette(k,u,level,relief,Math.min(H*.34,.064));
      });
    }
  }
  if(w>=1.08){
    board(k,'oak',[0,cleat-.013,0],[.053,.065,l],undefined,'centre stringer');
    board(k,'oak',[0,(cleat-.0455)/2,0],[.053,cleat-.0455,.067],undefined,'centre foot');
  }
  const slat=panelCount(l,.128);
  between(slat,l,(u,i,t)=>board(k,'pine',[0,cleat+.032,u],[w-.003,.025,t-.019],undefined,'bed slat',.001));
  k.root.userData.mattressY=cleat+.0445;
  k.assert(height<.73*h && w-.003>w-.064 && l/slat>.08,'Slat span or footboard clearance');
}

function cushion(k,name,material,w,d,h,q,g,tuft=false){
  // Rectangular cotton case, rounded sides, overlocked piping and shallow
  // dimples at the quilt ties. A flat central underside supports each layer.
  const group=k.group(name,q,undefined,g);
  const rise=tuft?.18:.12;
  const edge=Math.min(h*.24,.041),n=tuft?48:20;
  const wave=(x,y)=>Math.sin(PI*x)*Math.sin(PI*y);
  const dimples=(x,y)=>tuft?.16*Math.pow(Math.cos(PI*5*x)*Math.cos(PI*9*y),14):0;
  function point(u,t,face){
    const x=2*u-1,z=2*t-1;
    const width=w/2-edge*(Math.pow(z,8)+.34*Math.pow(x,12));
    const depth=d/2-edge*(Math.pow(x,8)+.34*Math.pow(z,12));
    const sewn=(x*width+z*depth)*38;
    const middle=Math.max(0,wave(u,t));
    const coverage=Math.min(1,middle*(name==='mattress'?5:tuft?3:1));
    const dome=rise*Math.pow(coverage,.45);
    const edgeWrinkle=.011*Math.sin(sewn)*Math.pow(1-coverage,3);
    const y=face? h*(1-rise+dome-dimples(u,t)*middle+edgeWrinkle):h*(.13-Math.min(.13,3*dome));
    return [x*width,y,z*depth,u*w/.42,t*d/.42];
  }
  for(const side of [0,1])surface(k,name,material,n,n,(u,t)=>point(u,t,side),group,!side);
  for(let side=0;side<4;side++){
    const pair=t=>[ [t,0],[1,t],[1-t,1],[0,1-t] ][side];
    const wall=(u,t)=>{
      const [m,l]=pair(u),top=point(m,l,1),bottom=point(m,l,0),round=Math.sin(t*PI);
      return [top[0]+(m*2-1)*edge*.32*round,bottom[1]+(top[1]-bottom[1])*t,top[2]+(l*2-1)*edge*.32*round,u*(side%2?d:w)/.42,t*h/.42];
    };
    surface(k,'boxing',material,n,8,wall,group);
    const points=Array.from({length:17},(_,i)=>wall(i/16,.52).slice(0,3));
    k.pipe('piped seam',tuft?'redcloth':'linen',points,.0028,group,20);
  }
}
function bedding(p,k){
  const {length:l,width:w,variant:v}=p;
  const loft=metre(p.loft),h=metre(p.height),fold=metre(p.fold);
  const width=w-.02,length=l-.016;
  cushion(k,'mattress','stripe',width,length,h,[0,0,0]);
  const rowCount=Math.min(p.pillows,Math.max(1,Math.floor(width/.43)));
  const pillowWidth=Math.min(width/rowCount-.014,.73);
  between(rowCount,rowCount*(pillowWidth+.014),(x,i)=>{
    const layers=Math.floor((p.pillows-i-1)/rowCount)+1;
    for(let j=0;j<layers;j++){
      cushion(k,'pillow',j%2?'stripe':'lace',pillowWidth,.36,.115,[x,h+j*.115,-length/2+.208]);
    }
  });
  const span=length-.45;
  if(v===2){
    // Folded quilts displayed as an independent stack at the foot.
    const size=.35+fold;
    for(let i=0;i<3;i++)
      cushion(k,'folded quilt',['linen','redcloth','stripe'][i],width-.03*i,size,loft,
        [0,h+i*loft,length/2-.094-size/2],undefined,true);
  }else{
    cushion(k,'duvet',v?'redcloth':'stripe',width-.008,span,loft,[0,h,.225],undefined,true);
    if(v===1)cushion(k,'fold','linen',width-.011,fold,loft,[0,h+loft,.45-length/2+fold/2],undefined,true);
  }
  k.assert(length>.45+fold+.45 && pillowWidth>=.38 && h>0.085,'Bedding exceeds frame');
}

function cradle(p,k) {
  const {length:l,width:w,variant:v}=p;
  const h=metre(p.depth),x=l/2,z=w/2;
  const a=p.rock*PI/180;
  const wood=v===2?'sage':'oak';
  const suspended=v!==2;
  const d=suspended?p.drop:0,hooks=metre(p.gap)/2;
  const fy=suspended ? .018 : .15;
  const crib=k.group('cradle body',[0,fy,0]);
  if(suspended){
    // A rigid two-point bridle rotates about the line between the hangers.
    const axis=fy+h+d+.041;
    crib.position.set(0,axis-(axis-fy)*cos(a),(fy-axis)*sin(a));
    crib.rotation.x=a;
    const beamY=axis+.041;
    board(k,'beam',[0,beamY,0],[Math.max(l,2*hooks+.125),.07,.068],undefined,'beam section');
    for(const side of sides) {
      k.torus('suspension eye','iron',[side*hooks,axis,0],.019,.004,[0,PI/2,0]);
      k.rod('eyebolt','iron',[side*hooks,axis+.019,0],[side*hooks,beamY,0],.005);
      for(const front of sides){
        const start=[side*(x-.035),h+.021,front*(z-.016)];
        const end=[side*hooks,axis-fy,0];
        k.rod('cord','rope',start,end,.005,crib);
        k.ball('knot','rope',start,[.011,.01,.011],crib);
        const eye=new T.Vector3(...end).applyEuler(crib.rotation).add(crib.position);
        k.assert(Math.abs(eye.z)<1e-6 && Math.abs(eye.y-axis)<1e-6,'Detached cradle cord');
      }
    }
  }else{
    const radius=.81, arc=.43;
    // Circular shoes roll without slipping. Contact at -angle stays on the arc.
    crib.rotation.x=a;
    crib.position.set(0,radius-(radius-fy)*cos(a),radius*a+(fy-radius)*sin(a));
    for(const s of sides) {
      const arcPath=[];
      for(let j=0;j<=32;j++){
        const angle=(j/16-1)*arc;
        arcPath.push([s*(x-.086),radius-fy-(radius-.024)*cos(angle),(radius-.024)*sin(angle)]);
      }
      k.pipe('rocker',wood,arcPath,.024,crib,48);
      for(const f of sides){
        const zz=f*(z-.045);
        const y=radius-fy-Math.sqrt((radius-.024)**2-zz**2);
        k.rod('rocker support',wood,[s*(x-.086),y,zz],[s*(x-.086),0,zz],.021,crib);
      }
    }
    k.assert(Math.abs(a)<arc && radius*sin(arc)>z,'Rocker exceeds available arc');
  }
  for(const s of sides){
    board(k,wood,[0,h,s*(z-.016)],[l,.036,.032],crib,'handrail',.004);
    board(k,wood,[s*(x-.015),h,0],[.03,.036,w-.064],crib,'end rail',.004);
  }
  if(v===0){
    // Open sling, pinned at both long rails, with narrow gathered ends.
    const sling=(u,t)=>{
      const b=2*t-1, sag=h*(1-b*b);
      return [(u-.5)*(l-.07),h-sag+.003*sin(u*40)*Math.abs(b),b*(z-.018),u*l/.42,t*w/.42];
    };
    surface(k,'canvas sling','stripe',40,32,sling,crib);
    for(const s of [0,1]){
      surface(k,'canvas end','linen',30,6,(u,t)=>{
        const [tx,ty,tz]=sling(s,.002+u*.996);
        return [tx,ty+(h+.005-ty)*t,tz,u,t];
      },crib);
    }
  }else{
    board(k,'pine',[0,.013,0],[l-.04,.026,w-.044],crib,'cradle base');
    for(const s of sides){
      board(k,wood,[0,h*.5-.009,s*(z-.011)],[l-.04,h-.018,.022],crib,'cradle side');
      board(k,wood,[s*(x-.01),h*.5-.009,0],[.02,h-.018,w],crib,'cradle end');
      board(k,'trim',[0,.027,s*(z+.0045)],[l,.025,.009],crib,'edging');
    }
    between(3,l-.09,u=>rosette(k,u,h*.53,z,.044,crib));
    cushion(k,'pad','linen',l-.06,w-.058,.065,[0,.026,0],crib);
  }
  // Standalone previews align the moving body to the ground. Installation
  // instead uses hangerY so that the support beam remains fixed while rocking.
  const lowest=new T.Box3().setFromObject(k.root,true).min.y;
  for(const o of k.root.children)o.position.y-=lowest;
  if(suspended)k.root.userData.hangerY=fy+h+d+.082-lowest;
}

function chest(p,k){
  const {length:w,depth:d,height:h,variant:v}=p;
  const mat=['oak','redwood','blue'][v],accent=['walnut','green','redwood'][v];
  const boxW=w-.026,boxD=d-.03,th=.028;
  const top=h-.032,base=v===2?.196:.074,span=top-base;
  const x=boxW/2,z=boxD/2;
  const free=boxW-2*th;
  for(const s of sides){
    for(const f of sides) {
      board(k,accent,[s*(x-.043),.027,f*(z-.042)],[.076,.054,.074],undefined,'block foot',.005);
    }
    board(k,mat,[s*(x-th/2),(top+.074)/2,0],[th,top-.074,boxD-2*th],undefined,'end wall');
    k.torus('iron bail','iron',[s*x,(base+top)/2-.021,0],.047,.005,[0,PI/2,0]);
    k.rod('ring pin','iron',[s*(x-.008),(base+top)/2+.022,0],[s*(x+.009),(base+top)/2+.022,0],.008);
  }
  board(k,accent,[0,.064,0],[boxW,.02,boxD],undefined,'plinth');
  board(k,'pine',[0,base+.013,0],[free,.026,boxD-2*th],undefined,'case bottom');
  board(k,mat,[0,(top+.074)/2,-(z-th/2)],[boxW,top-.074,th],undefined,'back');
  between(v===2?2:3,span,(y,i,step)=>board(k,mat,[0,base+span/2+y,z-th/2],[boxW,step-.0006,th],undefined,'face plank'));
  if(v===2) {
    const drawD=boxD-.059;
    board(k,'pine',[0,.0755,0],[free,.003,drawD],undefined,'drawer runner',0);
    boxDrawer(k,0,(base+.074)/2,z-.02,free-.022,base-.074,drawD,p.drawer,'sage');
    for(const side of sides)board(k,accent,[side*(x-.02),.135,z-.014],[.04,.122,.028],undefined,'drawer ends');
  }
  if(v){
    between(2,boxW-.11,(u,i,t)=>{
      const height=span-.055;
      frame(k,t-.044,height,.015,.009,accent,[u,base+span/2,z+.0045]);
      const r=Math.min(.066,height*.26,t*.19);
      rosette(k,u,base+span/2,z+.001,r);
      for(const s of sides) {
        k.ball('painted bud','gold',[u+s*r*1.53,base+span/2,z+.001],[r*.2,r*.11,.002]);
        for(const f of sides){
          const leaf=k.ball('leaf','sage',[u+s*r*1.38,base+span/2+f*r*.32,z+.001],[r*.24,r*.09,.002]);
          leaf.rotation.z=s*f*.41;
        }
      }
    });
  }
  const count=v?1:p.bins,cell=free/count;
  for(let i=1;i<count;i++){
    board(k,'pine',[-free/2+cell*i,base+span/2+.008,0],[.018,span-.037,boxD-2*th],undefined,'divider');
  }
  // Each lid pivots along its own back edge. Keep the hinges attached to
  // the case when changing the number of compartments or opening the lids.
  const lidW=w/count,gap=.003;
  between(count,w,(u,i,t)=>{
    const lid=k.group('lid',[u,top,-d/2],[-p.lid*PI/180,0,0]);
    board(k,mat,[0,.016,d/2],[t-gap,.032,d],lid,'lid board',.004);
    const hw=t*.32;
    for(const s of sides){
      const px=s*hw;
      k.rod('hinge pin','iron',[u+px-.022,top,-d/2],[u+px+.022,top,-d/2],.008);
      board(k,'iron',[px,.034,.065],[.021,.004,.13],lid,'forged strap',0);
      for(const a of [.025,.103])k.cyl('strap rivet','brass',[px,.037,a],.004,.004,.003,undefined,lid,8);
      board(k,'iron',[px,.016,-.002],[.021,.032,.004],lid,'hinge leaf',0);
      board(k,'iron',[u+px,top-.042,-z-.003],[.024,.084,.006],undefined,'hinge strap');
    }
    board(k,'iron',[0,.017,d+.003],[.047,.03,.006],lid,'hasp');
    board(k,'iron',[u,top-.037,z+.004],[.04,.071,.008],undefined,'escutcheon');
    tack(k,u,top-.026,z+.009,undefined,'brass',.007);
    k.assert(hw+.023<lidW/2 && p.lid*PI/180<PI/2,'Lid hinge exceeds its compartment');
  });
  k.assert(cell>.115 && span>.18,'Chest compartments too narrow or low');
}

function rack(p,k){
  const {variant:v,width:w}=p;
  const d=metre(p.depth),t=.024,diameter=metre(p.diameter);
  const clear=Math.max(metre(p.space),diameter+.024);
  const levels=v+1,step=clear+t,width=w-2*t;
  const bottom=v===2?.14:.056,mat=['oak','green','blue'][v];
  const count=Math.floor((width-.018)/(diameter+.014));
  const slots=[];
  const height=levels*step+bottom;
  k.root.userData.plateSlots=slots;
  for(const s of sides){
    board(k,mat,[s*(w-t)/2,height/2,0],[t,height,d],undefined,'side cheek',.003);
    board(k,'oak',[s*(w/2-.092),height-.029,-d/2+.036],[.062,.048,.02],undefined,'wall block');
    tack(k,s*(w/2-.092),height-.029,-d/2+.047,undefined,'iron');
  }
  // The open retaining groove is bounded by two raised lips. The foremost
  // dowel stops a plate tipped towards the viewer.
  for(let row=0;row<levels;row++){
    const y=bottom+row*step;
    board(k,mat,[0,y-t/2,0],[width,t,d],undefined,'shelf');
    board(k,'oak',[0,y+diameter*.67,-d/2+.009],[width,.065,.018],undefined,'back rail');
    if(v===2 && row===0)continue;
    const radius=.008,lip=.009;
    for(const f of sides)board(k,'pine',[0,y+.007,f*.018],[width,.014,lip],undefined,'plate groove',.001);
    k.rod('retaining rail','oak',[-width/2,y+diameter*.35,d/2-.018],[width/2,y+diameter*.35,d/2-.018],radius);
    between(count,width,(u,i,m)=>{
      slots.push([u,y+diameter/2,0]);
      for(const s of sides) {
        if(s===1 && i<count-1)continue;
        const x=u+s*(i===0&&s===-1||i===count-1&&s===1?m/2-.006:m/2);
        k.rod('divider peg',mat,[x,y,0],[x,y+.078,0],.004);
      }
      if(p.samples){
        // A removable plate-size gauge. Full ceramic vessels are catalogue 15.
        const R=diameter/2;
        k.lathe('plate gauge',row?'linen':'ceramic',[u,y+R,0],[[.0001,-.016],[.55*R,-.016],[.95*R,-.004],[R,0],[R,.003],[.95*R,.003],[.55*R,-.009],[.0001,-.009]],undefined,32).rotation.x=PI/2;
        const ink=['cobalt','red','green','walnut'][(i+row)%4];
        k.torus('painted rim',ink,[u,y+R,.003],R-.006,.002);
        k.torus('painted well',ink,[u,y+R,-.007],R*.53,.0018);
        // Low relief brushstrokes on the face. Alternate the petals and
        // colours to break up the repetition across long shelves.
        const petals=5+(i+row)%3;
        for(let j=0;j<petals;j++){
          const a=j*2*PI/petals+i*.37;
          k.ball('petal',ink,[u+.29*R*Math.cos(a),y+R+.29*R*Math.sin(a),-.008],
            [.155*R,.062*R,.0015],undefined,8).rotation.z=a+.28;
        }
        k.ball('medallion','gold',[u,y+R,-.008],[.115*R,.115*R,.002],undefined,10);
      }
    });
    k.assert(width/count>=diameter+.014 && diameter+.02<clear,'Plate slot too small');
  }
  frame(k,width,.058,.009,.026,mat,[0,height-.029,-d/2+.013]);
  if(v===2){
    board(k,'oak',[0,.066,d/2-.024],[width,.098,.04],undefined,'peg rail');
    between(p.pegs,width,(x)=>{
      k.rod('hook',mat,[x,.054,d/2-.007],[x,.082,d/2+.067],.009);
      k.ball('hook tip','brass',[x,.082,d/2+.067],[.014,.013,.013]);
    });
  }
}

function dresser(p,k){
  const {width:w,depth:d,height:h,variant:v}=p;
  const mat=['oak','sage','blue'][v],accent=['walnut','green','whitewood'][v];
  const n=v===2?3:2,base=.099,counter=.86,draw=.14;
  const f=.03,span=w-.05,depth=d-.03,doorHeight=counter-draw-base-.055;
  const W=(span-(n+1)*f)/n,doorW=W-.009;
  const H=h-counter-.10,upperD=d*.57;
  function door(x,y,z,side,height,glass) {
    // Swing the panel out around the outside face of the hinge stile.
    const u=side*doorW/2,rad=side*p.door*PI/180;
    const leaf=k.group('hinged door',[x+u,y,z],[0,rad,0]);
    const rail=.046;
    frame(k,doorW,height,rail,.026,mat,[-u,0,-.013],leaf);
    for(const s of sides){
      const j=s*(height*.5-.076);
      board(k,'brass',[x+u+side*.006,j+y,z-.0145],[.006,.064,.029],undefined,'hinge mount',0);
      k.rod('hinge','brass',[x+u,j+y-.032,z],[x+u,j+y+.032,z],.006);
    }
    if(glass){
      const count=p.panes;
      const gap=.014,slot=(height-2*rail+gap)/count;
      for(let j=0;j<count;j++){
        const level=slot*(j-(count-1)*.5);
        board(k,'glass',[-u,level,-.015],[doorW-2*rail,slot-gap,.003],leaf,'pane',0);
        if(j>0)board(k,mat,[-u,level-slot/2,-.013],[doorW-2*rail,gap,.017],leaf,'glazing bar');
      }
      k.assert(slot-gap>.071,'Glazing bar crowding');
    }else{
      board(k,accent,[-u,0,-.016],[doorW-rail*2,height-rail*2,.014],leaf,'raised door panel');
      frame(k,doorW-.062,height-.062,.011,.009,accent,[-u,0,.0045],leaf);
      if(v){
        const radius=Math.min(.064,doorW*.18);
        rosette(k,-u,0,-.008,radius,leaf);
        for(const s of sides){
          k.rod('painted stem','gold',[-u,s*.071,-.009],[-u,s*.15,-.009],.0025,leaf,6);
          k.ball('bud','redwood',[-u,s*.157,-.009],[.008,.014,.002],leaf);
          for(const f of sides){
            const sprig=k.ball('sprig',v===2?'sage':'gold',[-u+f*.016,s*.115,-.009],[.024,.008,.002],leaf);
            sprig.rotation.z=.65*s*f;
          }
        }
      }
    }
    knob(k,-2*u+side*rail*.5,-height*.19,.001,leaf);
  }
  for(const s of sides){
    for(const f of sides){
      board(k,mat,[s*(span/2-.058),base/2-.012,f*(depth/2-.058)],[.072,base-.024,.072],undefined,'dresser foot');
    }
  }
  board(k,accent,[0,base-.012,0],[span,.024,depth],undefined,'foot plinth');
  board(k,'oak',[0,counter-.016,0],[w,.032,d],undefined,'worktop',.005);
  board(k,mat,[0,(base+counter-.032)/2,-depth/2+.01],[span,counter-base-.032,.02],undefined,'lower back');
  board(k,mat,[0,counter+H/2,-depth/2+.009],[span,H,.018],undefined,'upper back');
  const upperCenter=-depth/2+upperD/2+.018;
  const yBase=base+doorHeight;
  for(let i=0;i<=n;i++){
    const x=(i-n*.5)*(W+f);
    board(k,mat,[x,(counter+base-.032)/2,.01],[f,counter-base-.032,depth-.02],undefined,'partition');
    board(k,mat,[x,counter+H/2,upperCenter],[f,H,upperD],undefined,'upper partition');
  }
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*(W+f),side=i===n-1?1:-1;
    for(const y of [base+.013,base+doorHeight*.52,yBase+.0115]){
      board(k,'pine',[x,y,0],[W,.023,depth-.052],undefined,'lower shelf');
    }
    board(k,'pine',[x,yBase+.0245,0],[W,.003,depth-.052],undefined,'drawer runner',0);
    boxDrawer(k,x,yBase+.023+draw/2,depth/2,W,draw,depth-.045,p.drawer,mat);
    door(x,base+doorHeight/2,depth/2+.029,side,doorHeight-.009,false);
    for(let j=0;j<=p.shelves;j++){
      const y=counter+.217+j*(H-.24)/p.shelves;
      board(k,'pine',[x,y,upperCenter-.014],[W,.022,upperD-.028],undefined,'upper shelf');
      board(k,mat,[x,y,upperCenter+upperD/2-.015],[W,.032,.021],undefined,'shelf nosing');
    }
    if(v)door(x,counter+.216+(H-.216)/2,upperCenter+upperD*.5+.029,side,H-.225,true);
    k.assert(doorW< W && depth-.045<depth-.021 && W>2*.046+.09,'Drawer or panel exceeds divider');
  }
  board(k,mat,[0,counter+H+.012,upperCenter],[span,.024,upperD+.036],undefined,'crown rail');
  board(k,accent,[0,counter+H+.036,upperCenter],[w,.024,upperD+.054],undefined,'cornice');
  if(v===2)crest(k,span,.052,.026,mat,0,h-.052,upperCenter+upperD*.39);
  else board(k,mat,[0,h-.026,upperCenter],[w,.052,upperD+.054],undefined,'crown cap');
}
const generators = {
  '01':table,'02':bench,'03':chair,'04':cloth,'05':bed,
  '06':bedding,'07':cradle,'08':chest,'13':rack,'14':dresser,
};
export function build(id,p,k){
  k.assert(Object.hasOwn(generators,id),'Unknown furniture generator');
  generators[id](p,k);
}
