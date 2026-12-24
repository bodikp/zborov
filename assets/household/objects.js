// Freestanding domestic objects, in metres. Dimensions are adjustable study values.
// The oven and range provide a matching visual port in their third configurations.
import * as T from 'three';

const pi = Math.PI, tau = 2*pi, xy = [pi/2,0,0], yz = [0,0,pi/2];
const cm = (en,sk,min,max,a,b,c,...variants) => [en,sk,'cm',min,max,1,a,b,c,...variants];
const pc = (en,sk,min,max,a,b,c) => [en,sk,'%',min,max,1,a,b,c];
const ang = (en,sk,min,max,a,b,c) => [en,sk,'°',min,max,1,a,b,c];
const lit = ['Light on','Zapnuté','',0,1,1,1,0,1];

export const specs = {
  '09': {
    width: cm('Overall width','Celková šírka',96,145,101,139,122),
    depth: cm('Depth of masonry','Hĺbka muriva',74,96,80,94,85),
    height: cm('Height','Výška',136,192,150,161,179),
    shelf: cm('Shelf projection','Presah police',10,26,13,21,23),
    door: ang('Firebox door','Dvierka kúreniska',0,93,0,18,30)
  },
  '10': {
    width: cm('Width','Šírka',84,128,92,115,103),
    depth: cm('Depth','Hĺbka',49,72,61,69,57),
    height: cm('Hotplate height','Výška platne',75,92,80,87,83),
    rings: ['Rings per burner','Kruhy na horáku','',2,6,1,3,5,4],
    door: ang('Oven door','Dvierka rúry',0,105,0,40,15)
  },
  '11': {
    diameter: cm('Body diameter','Priemer nádoby',16,32,23,29,21),
    height: cm('Height','Výška',11,26,22,17,15),
    opening: pc('Mouth / body','Hrdlo voči telu',72,100,74,86,98),
    grip: cm('Handle reach','Presah ucha',4,9,6,5,7),
    lid: cm('Lift lid','Zdvih pokrievky',0,16,0,0,0,'C')
  },
  '12': {
    diameter: cm('Top diameter','Horný priemer',24,40,30,28,38),
    height: cm('Depth','Hĺbka',18,36,32,29,20),
    taper: pc('Base / rim','Dno voči okraju',70,100,89,74,81),
    staves: ['Staves','Duhy','',10,22,1,15,12,12,'A'],
    swing: ang('Bail angle','Sklon držadla',0,90,19,0,78)
  },
  '15': {
    diameter: cm('Diameter','Priemer',17,32,24,29,21),
    height: cm('Depth','Hĺbka',3,7,6,4,3),
    well: pc('Well width','Šírka dna',49,74,62,53,66),
    petals: ['Border flowers','Kvety na okraji','',6,14,1,8,10,8,'B'],
    count: ['Stack height in plates','Počet tanierov','',1,3,1,1,1,3,'AC']
  },
  '16': {
    diameter: cm('Belly diameter','Priemer brucha',13,26,20,16,15),
    height: cm('Height','Výška',17,39,22,34,19),
    neck: pc('Neck / body','Hrdlo voči telu',31,64,56,37,57),
    reach: cm('Handle reach','Presah ucha',5,10,7,6,5)
  },
  '17': {
    diameter: cm('Glass reservoir','Sklenená nádržka',10,18,13,17,15),
    chimney: cm('Chimney height','Výška cylindra',18,28,22,20,24),
    shade: cm('Shade width','Šírka tienidla',28,46,34,42,37,'BC'),
    flame: ['Wick height','Výška knôtu','mm',0,8,1,4,5,6],
    lit
  },
  '18': {
    drop: cm('Cord drop','Dĺžka šnúry',15,125,24,86,56),
    globe: cm('Bulb diameter','Priemer banky',5,9,6,7,8),
    cup: cm('Ceiling rose','Stropná rozeta',8,15,9,11,13),
    shade: cm('Shade width','Šírka tienidla',20,41,25,27,31,'C'),
    lit
  },
  '19': {
    diameter: cm('Wheel diameter','Priemer kolesa',38,63,57,48,42),
    spokes: ['Spokes','Lúče','',8,16,1,12,10,8],
    offset: cm('Flyer clearance','Odstup krídla',15,28,22,20,18),
    drive: cm('Whorl diameter','Priemer kladky',4,9,7,6,5),
    turn: ang('Crank rotation','Otočenie kľuky',0,360,0,57,132)
  },
  '20': {
    width: cm('Outside width','Vonkajšia šírka',23,68,29,55,34),
    height: cm('Outside height','Vonkajšia výška',24,71,44,32,39),
    rail: cm('Moulding width','Šírka lišty',2,6,3,4,5),
    depth: cm('Case depth','Hĺbka rámu',3,9,3,4,8),
    hanger: cm('Hanging drop','Výška úchytu',2,9,4,6,5)
  }
};

function slab(k,name,m,x,y,z,w,h,d,r=.005,parent) {
  return k.box(name,m,[x,y,z],[w,h,d],undefined,parent,r);
}

// Construct a real recess. The pivot and all moving door hardware share a local frame.
function mouth(k,x,y,z,w,h,depth,angle,lining,finish,kind) {
  const t=.026, f=.031, rear=z-depth, hinge=x-w/2-f/2;
  const m=kind==='oven'?'black':'iron';
  slab(k,'backplate','soot',x,y,rear+t/2,w,h,t,0);
  for(const s of [-1,1]){
    slab(k,'chamber cheek',lining,x+s*(w/2-t/2),y,z-depth/2,t,h,depth,0);
    slab(k,'chamber lining',lining,x,y+s*(h/2-t/2),z-depth/2,w-2*t,t,depth,0);
    slab(k,'lintel',m,x,y+s*h/2,z+.012,w+f*2,f,.024);
    slab(k,'jamb',m,x+s*(w+f)/2,y,z+.012,f,h-f,.024);
  }
  for(let i=0;i<8;i++)k.rod('rack',finish,
    [x-w/2+t,y-h*.23,rear+.04+i*(depth-.065)/7],
    [x+w/2-t,y-h*.23,rear+.04+i*(depth-.065)/7],.005);
  const leaf=k.group('hinged cast door',[hinge,y,z+.043],[0,-angle*pi/180,0]);
  const mid=(w+f)/2;
  slab(k,'door',m,mid,0,0,w+f,h,.032,.008,leaf);
  slab(k,'raised panel',finish,mid,0,.019,w-.021,h-.034,.012,.005,leaf);
  slab(k,'recess',m,mid,0,.026,w-.042,h-.052,.005,.002,leaf);
  for(const s of [-1,1]){
    const pinY=s*h*.29;
    // A fixed pin runs through the moving hinge and seats in the jamb.
    k.rod('pin strap',m,[hinge,y+pinY,z+.022],[hinge,y+pinY,z+.043],.008);
    k.cyl('hinge pin','steel',[hinge,y+pinY,z+.043],.008,.008,h*.222);
    k.cyl('hinge',finish,[0,pinY,0],.016,.016,h*.18,undefined,leaf);
    for(const a of [-1,1])k.ball('rivet','steel',[mid+s*(w*.5-.025),a*h*.3,.03],[.006,.006,.004],leaf);
    k.rod('handle foot','iron',[mid+s*.052,h*.16,.027],[mid+s*.052,h*.16,.082],.008,leaf);
  }
  k.rod('handle',finish,[mid-.07,h*.16,.082],[mid+.07,h*.16,.082],.011,leaf);
  if(kind==='oven'){
    for(let i=-2;i<=2;i++)slab(k,'air slot','soot',mid+i*.022,-h*.19,.03,.009,.04,.003,.001,leaf);
    k.rod('damper slider','copper',[mid-.066,-h*.19,.037],[mid+.066,-h*.19,.037],.004,leaf);
  }
  k.assert(w>2*t+.12 && h>2*t+.055 && depth>.07 && z+.043-.016>=z+.024,'Door clearance');
}

function outlet(k,rear,wall,damper){
  const r=.06, length=rear-wall;
  k.assert(length>.06,'Flue collar too short');
  const port=k.group('wall connection',[0,.64,wall]);
  k.cyl('wall sleeve','iron',[0,0,length/2],r,r,length,xy,port);
  for(const z of [.01,length-.01])k.cyl('collar','black',[0,0,z],.074,.074,.02,xy,port);
  if(damper){
    k.rod('damper spindle','iron',[-.138,0,length/2],[.08,0,length/2],.005,port);
    k.rod('damper handle','brass',[-.138,0,length/2],[-.138,.098,length/2],.007,port);
  }
  k.root.userData.port={position:[0,.64,wall],diameter:r*2};
}

function oven(p,k) {
  const {variant:v}=p, w=p.width/100, d=p.depth/100, h=p.height/100, s=p.shelf/100;
  const rear=-.49, z=rear+d, mid=rear+d/2, ledge=v===1?.27:0;
  const left=-w/2+ledge, right=w/2, m=(left+right)/2, a=right-left;
  const body='lime', center=m-.04, fw=.262, fh=.205, y=.556;
  slab(k,'stone foot','stone',0,.056,mid,w,.112,d,.014);
  slab(k,'hearth base','plaster',0,.231,mid,w-.025,.238,d-.024,.022);
  if(ledge) {
    slab(k,'bench ledge','lime',left-ledge/2,.396,mid,ledge,.092,d-.008,.024);
    slab(k,'inset seat','oak',left-ledge/2,.457,mid,ledge-.03,.03,d-.064);
  }
  const front=z-.245, back=front-.21;
  // The lower mass stops at the cast plate. The chimney shoulder steps inwards.
  slab(k,'masonry core',body,m,.558,(rear+back)/2,a-.018,.416,back-rear,.024);
  for(const side of [-1,1]){
    const end=side<0?left+.009:right-.009, gate=center+side*fw/2;
    slab(k,'firebox pier',body,(end+gate)/2,.558,front-.105,Math.abs(end-gate),.416,.21,.012);
  }
  for(const [low,high] of [[.35,y-fh/2],[y+fh/2,.766]])slab(k,'hearth return',body,center,(low+high)/2,front-.105,fw,high-low,.21,.007);
  mouth(k,center,y,front,fw,fh,.21,p.door,'soot','iron','oven');
  slab(k,'cooking slab','black',m,.782,(rear+front)/2,a,.032,front-rear,.007);
  const shoulder=a*.91, throatD=d-.535, collar=rear+throatD, cap=h-.075;
  slab(k,'whitewashed chimney breast',body,m,(cap+.798)/2,rear+throatD/2,shoulder,cap-.798,throatD,.038);
  // Flat hotplate and lifting rings in front of the chimney breast.
  for(let j=0;j<3;j++)k.torus('lifting ring','steel',[m,.798,front-.14],.104-j*.03,.002,xy);
  slab(k,'mantel',v===2?'terracotta':'plaster',m,h-.078,rear+(throatD+s)/2,shoulder+.065,.052,throatD+s,.015);
  slab(k,'crown',body,m,h-.026,rear+(throatD+s*.78)/2,shoulder+.022,.052,throatD+s*.78,.014);
  if(v===2){
    for(let i=0;i<6;i++)slab(k,'hearth tile',i%2?'tile':'cream',m+(i-2.5)*shoulder/6,.925,collar+.009,shoulder/6-.004,.19,.018,.006);
    slab(k,'warming shelf','terracotta',m,h*.82,collar+s/2,shoulder-.03,.042,s,.009);
    for(const sign of [-1,1])k.beam('shelf corbel','lime',[m+sign*shoulder*.34,h*.82-.19,collar],[m+sign*shoulder*.34,h*.82-.021,collar+s*.74],.05,.05);
  } else {
    const X=m+shoulder*.22;
    slab(k,'cleanout','iron',X,1.08,collar+.012,.164,.157,.024);
    slab(k,'cleanout inset','black',X,1.08,collar+.028,.134,.125,.008);
    k.ball('thumb catch','brass',[X+.042,1.08,collar+.04],[.012,.012,.015]);
  }
  outlet(k,rear,-.62,v===2);
  k.assert(a>fw+.3 && collar<=front-.27 && (front+.043+Math.hypot(fw+.031,.093))<.63,'Oven sweep or hob clearance');
}

function range(p,k) {
  const v=p.variant,w=p.width/100,d=p.depth/100,h=p.height/100;
  const back=-.36,z=back+d,mid=(z+back)/2,a=w-.06,b=d-.05;
  const y0=v===2?.17:.09, y1=h-.04, y=(y0+y1)/2;
  const m=['plaster','cream','black'][v],trim=v===2?'brass':'iron';
  const opening=a*.38, deep=.285, x=a*.22, doorHeight=(y1-y0)*.57;
  if(v===2){
    for(const i of [-1,1]) for(const j of [-1,1]){
      const X=i*(a/2-.047),Z=mid+j*(b/2-.047);
      k.cyl('tapered foot','iron',[X,y0/2,Z],.029,.018,y0);
      for(const u of [.009,y0-.009])k.cyl('foot bead',trim,[X,u,Z],.035,.035,.018);
    }
  } else slab(k,'kick plate','stone',0,y0/2,mid,a-.02,y0,b-.026);
  const front=mid+b/2;
  slab(k,'oven backing',m,0,y,mid-deep/2,a,y1-y0,b-deep);
  for(const j of [-1,1]){
    const edge=j*a/2,door=x+j*opening/2;
    slab(k,'range stile',m,(edge+door)/2,y,front-deep/2,Math.abs(edge-door),y1-y0,deep);
    const gy=(y1-y0-doorHeight)/2;
    slab(k,'range rail',m,x,y+j*(doorHeight+gy)/2,front-deep/2,opening,gy,deep);
  }
  if(v===1){
    for(const i of [-1,1]){
      const cols=Math.round(b/.136), rows=Math.round((y1-y0)/.14);
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        const ht=(y1-y0)/rows,wd=b/cols;
        slab(k,'glazed stove tile','tile',i*(a+.019)/2,y0+(r+.5)*ht,mid-b/2+(c+.5)*wd,.019,ht-.004,wd-.004,.005);
      }
    }
    for(let i=0;i<8;i++){
      const X=a*((i+.5)/8-.5);
      for(const Y of [y0+.045,y1-.045])slab(k,'border tile','tile',X,Y,front+.01,a/8-.003,.086,.02);
    }
  }
  mouth(k,x,y,front,opening,doorHeight,deep,p.door,'iron',trim,'range');
  for(const [cy,ht] of [[y+.084,.143],[y-.094,.124]]){
    const X=-a*.265;
    slab(k,'ash frame','iron',X,cy,front+.014,a*.34,ht,.028,.008);
    slab(k,'ash door','black',X,cy,front+.032,a*.34-.025,ht-.021,.014);
    for(let i=-2;i<=2;i++)slab(k,'air grille','iron',X+i*.027,cy,front+.042,.012,ht*.43,.006,.002);
    k.ball('ash catch',trim,[X+a*.123,cy,front+.048],[.016,.016,.024]);
  }
  slab(k,'cast hob','iron',0,h-.025,mid,w,.03,d,.006);
  for(const j of [-1,1]){
    const R=Math.min(w*.20,d*.405)*(j>0?.86:1);
    const at=j*w*.236, pitch=R/(p.rings+1);
    k.cyl('burner seat','black',[at,h-.008,mid],R,R,.004);
    k.cyl('removable plate','iron',[at,h-.003,mid],pitch-.001,pitch-.001,.006);
    for(let i=1;i<=p.rings;i++){
      const a=pitch*i+.001,b=pitch*(i+1)-.001;
      k.lathe('ring',i%2?'iron':'black',[at,h,mid],[[a,-.006],[b,-.006],[b,-.001],
        [b-.001,0],[a+.001,0],[a,-.001],[a,-.006]]);
    }
    k.assert(.236*w+R<w/2 && R<d*.5,'Burner seat');
  }
  for(const j of [-1,1])k.rod('rail foot',trim,[j*w*.4,h-.025,z],[j*w*.4,h-.025,z+.065],.009);
  k.rod('towel rail',trim,[-w*.46,h-.025,z+.065],[w*.46,h-.025,z+.065],.012);
  outlet(k,back+.025,-.45,false);
  k.assert(front+.043+Math.hypot(opening+.031,.093)<.9 && y+doorHeight/2+.04<h-.05,'Door travel');
}

// Cubic radial interpolation between profile points. Limiting the slopes
// keeps the lip, belly and grip attachment radii even at the slider limits.
function curved(points){
  const out=[], slopes=points.slice(1).map(([x,y],i)=>(x-points[i][0])/(y-points[i][1]));
  const tangent=points.map((_,i)=>{
    if(!i)return slopes[0];
    if(i===slopes.length)return slopes[i-1];
    const a=slopes[i-1], b=slopes[i];
    return a*b<=0?0:2*a*b/(a+b);
  });
  for(let i=0;i<slopes.length;i++){
    const [x,y]=points[i], [r,h]=points[i+1], dy=h-y;
    out.push(points[i]);
    if(dy>.006 && x!==r)for(const t of [1/3,2/3]){
      const f=1-t;
      out.push([x+(r-x)*t*t*(3-2*t)+t*f*dy*(f*tangent[i]-t*tangent[i+1]),y+dy*t]);
    }
  }
  return [...out,points.at(-1)];
}

// The profiles wind from bottom centre along the outside, then back through the mouth.
function pottery(k,m,contour,thick,floor,spout=0){
  if(contour.length>5)contour=curved(contour);
  const [r,y]=contour.at(-1);
  const shell=[[.0001,0],...contour,[r-thick,y],...contour.slice(0,-1).reverse()
    .filter(q=>q[1]-floor>1e-6).map(([u,v])=>[u-thick,v]),[contour[0][0]-thick,floor],[.0001,floor]];
  k.assert(Math.min(...contour.map(x=>x[0]))>thick && r-thick>.012,'Vessel opening');
  const geom=new T.LatheGeometry(shell.map(([x,y])=>new T.Vector2(x,y)),64);
  if(spout){
    const attr=geom.attributes.position;
    for(let i=0;i<attr.count;i++){
      const f=Math.max(0,attr.getY(i)/y-.88)/.12;
      const u=Math.max(0,-attr.getX(i)/Math.hypot(attr.getX(i),attr.getZ(i)));
      attr.setX(i,attr.getX(i)-spout*f*f*u**12);
    }
    geom.computeVertexNormals();
  }
  k.mesh('hollow body',m,geom);
}

function pot(p,k){
  const {variant:v}=p, r=p.diameter/200, h=p.height/100, n=r*p.opening/100, a=p.grip/100;
  const m=['terracotta','iron','enamel'][v],rim=['glaze','black','cobalt'][v];
  const thick=[.007,.004,.0025][v];
  pottery(k,m,[[r*.68,0],[r*.72,.004],[r*.73,.012],[r*.83,h*.12],[r*.96,h*.29],[r,h*.46],[r,h*.62],
    [r*.4+.6*n,h*.806],[n*.968,h*.92],[n,h*.958],[n,h]],thick,.009);
  k.torus('rolled rim',rim,[0,h-.003,0],n,.003,xy);
  const rr=r*.4+.6*n;
  if(v===0){
    for(let i=0;i<3;i++)k.torus('incised band',rim,[0,h*(.47+i*.055),0],r,.0013,xy);
    k.pipe('strap handle',m,[[rr-.002,.806*h,0],[r+a*.72,.855*h,0],[r+a,.63*h,0],[r+a*.62,.42*h,0],[r-.004,h*.46,0]],.009);
  } else {
    for(let i of [-1,1]){
      const X=i*rr, z=r*.31, at=i*Math.sqrt(rr**2-z**2);
      k.pipe('ear',rim,[[at-i*.003,.806*h,-z],[X+i*a*.82,.885*h,-z],[X+i*a,.93*h,0],
        [X+i*a*.82,.885*h,z],[at-i*.003,.806*h,z]],.0065);
      for(const j of [-1,1])k.ball('lug',m,[at,h*.806,j*z],[.009,.013,.012]);
    }
  }
  // The enamel model includes its own sized lid.
  if(v===2){
    const Y=h+p.lid/100, seat=n-thick-.001;
    const lid=k.group('lid assembly');lid.userData.detached=p.lid>0;
    k.lathe('fitted lid',m,[0,Y,0],[[.0001,.012],[seat-.003,.002],[seat-.003,-.002],[seat,-.002],[seat,0],[n+.003,0],[n+.003,.003],[n-.002,.005],[n*.69,.013],[n*.35,.018],[.0001,.019]],lid);
    k.torus('lid trim',rim,[0,Y+.002,0],n+.003,.002,xy,lid);
    k.cyl('knob shank','steel',[0,Y+.024,0],.009,.006,.014,null,lid);
    k.ball('lid knob','black',[0,Y+.033,0],[.019,.01,.019],lid);
    k.assert(seat<n-thick && seat>0 && Y>=h,'Lid seat');
  }
}

function pail(p,k){
  const v=p.variant, r=p.diameter/200,h=p.height/100,b=r*p.taper/100;
  const t=v===0?.012:.003, slope=(r-b)/h;
  if(v===0){
    for(let i=0;i<p.staves;i++){
      const a=tau*i/p.staves;
      const shape=[[b,0],[r,h],[r-t,h],[b-t,0],[b,0]].map(([x,y])=>new T.Vector2(x,y));
      const count=Math.ceil(48/p.staves),arc=tau/p.staves-.002;
      // Wedge ends close the small reveals between individual staves.
      const g=new T.LatheGeometry(shape,count,a,arc);
      const stride=shape.length, end=stride*count;
      g.setIndex([...g.index.array,0,1,2,0,2,3,end+2,end+1,end,end+3,end+2,end]);
      k.mesh('stave',i%3?'oak':'wood',g);
    }
    k.cyl('inset base','oak',[0,.018,0],b+.024*slope-t,b+.012*slope-t,.012);
  } else {
    pottery(k,v===1?'steel':'enamel',[[b,0],[b+slope*.012,.012],[r,h]],t,.004);
    k.torus('rolled lip',v===1?'iron':'cobalt',[0,h-.003,0],r,.004,xy);
  }
  const bands=v===0?[.12,.72,.937]:v===1?[.1,.75]:[.065,.145];
  for(const f of bands){
    const y=f*h, radius=b+slope*y, w=v===0?.009:.003;
    k.lathe('hoop',v===2?'cobalt':'iron',[0,y,0],[[radius-w*slope,-w],[radius-w*slope+.002,-w],[radius+w*slope+.002,w],[radius+w*slope,w]]);
  }
  const y=h-.033, x=r+.026, pivotRadius=b+slope*y;
  const swing=k.group('bail hinge',[0,y,0],[p.swing*pi/180,0,0]);
  for(const i of [-1,1]){
    k.rod('lug','iron',[i*pivotRadius,y,0],[i*(x+.008),y,0],.008);
    k.torus('eye','steel',[i*x,0,0],.012,.004,[0,pi/2,0],swing);
    k.cyl('washer','brass',[i*(x+.008),y,0],.011,.011,.004,yz);
    k.cyl('saddle','iron',[i*(pivotRadius+.004),y,0],.021,.021,.008,yz);
  }
  const pts=[];
  for(let j=0;j<=18;j++){
    const u=pi*j/18;
    pts.push([x*Math.cos(u),.013+x*Math.sin(u),0]);
  }
  k.pipe('iron bail','iron',pts,.0035,swing,48);
  k.rod('grip',v===2?'cobalt':'walnut',[-.042,x+.011,0],[.042,x+.011,0],.011,swing);
  // A bail outside this sphere cannot strike the rim at any position of its hinge.
  k.assert(x-.011>Math.hypot(r+.004,h-y),'Bail radial clearance');
}


// A petal printed onto a surface parameterized by two local coordinates.
// Sample the ellipse edge explicitly to avoid floating dots on flared pottery.
function motifs(k,name,color,parent,paint){
  const positions=[], indices=[], uv=[];
  function oval(u,v,a,b,t,project){
    const n=12, base=positions.length/3;
    const vertex=(i,j)=>{
      positions.push(...project(u+i*a*Math.cos(t)-j*b*Math.sin(t),v+i*a*Math.sin(t)+j*b*Math.cos(t)));
      uv.push((i+1)/2,(j+1)/2);
    };
    vertex(0,0);
    for(let j=0;j<n;j++){
      vertex(Math.cos(j*tau/n),Math.sin(j*tau/n));
      indices.push(base,base+1+j,base+1+(j+1)%n);
    }
  }
  paint(oval);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  k.mesh(name,color,g,null,null,parent);
}

function plate(p,k){
  const v=p.variant, h=p.height/100,r=p.diameter/200, well=r*p.well/100;
  const count=v===1?1:p.count;
  const materials=[['glaze','terracotta'],['ceramic','cobalt'],['enamel','cobalt']];
  const [m,edge]=materials[v], foot=.8*well,T=v===2?.002:.004, pitch=.01;
  const shape=[
    [.0001,.01-T],[foot-.005,.01-T],[foot-.004,0],[foot,0],[foot+.001,.01-T],
    [well,.01-T],[r-.003,h-T],[r,h-T],[r,h],[r-.003,h],[well,.01],[.0001,.01]
  ];
  for(let j=0;j<count;j++){
    const dish=k.group('plate',[0,v===1?r+.0016:j*pitch,0],v===1?xy:undefined);
    k.lathe('dish',m,[0,0,0],shape,dish,64);
    k.torus('rim',edge,[0,h-.001,0],r,.0016,xy,dish);
    if(v===1){
      const b=(well+r-.003)/2, ring=(r-.003-well)*.5;
      const raise=rho=>.01+(rho-well)*(h-.01)/(2*ring);
      const map=(x,z)=>[x,raise(Math.hypot(x,z))+.00065,z];
      const motif=(color,radius,amount)=>{
        motifs(k,'painted flowers',color,dish,oval=>{
          for(let n=0;n<p.petals;n++){
            const t=tau*n/p.petals;
            for(let i=0;i<amount;i++){
              const phi=t+i*tau/amount;
              oval(b*Math.cos(t)+radius*Math.cos(phi),b*Math.sin(t)+radius*Math.sin(phi),
                ring*(amount===1?.13:.278),ring*(amount===1?.13:.118),phi,map);
            }
          }
        });
      };
      motif('cobalt',ring*.41,6);motif('red',0,1);
      for(const u of [-.82,.82])k.torus('pinstripe','cobalt',[0,raise(b+u*ring),0],b+u*ring,.0008,xy,dish);
      // Flat plate coordinates rotate to wall coordinates with +Y facing the room.
      for(const s of [-1,1])k.rod('wire mount','brass',[s*foot*.6,0,-foot*.8],[0,-.007,-foot*1.24],.0015,dish);
    } else {
      k.torus('line',edge,[0,.01,0],well*.94,.001,xy,dish);
    }
  }
  // Lower rim and upper plate use the same slope. The foot is the highest
  // vertical separation required by the section, on the flat well.
  k.assert(foot+.001<well && .01>T && (count===1 || pitch>=.01),'Stacked plate clearance');
}

function jug(p,k){
  const v=p.variant,r=p.diameter/200,h=p.height/100,n=r*p.neck/100, a=p.reach/100;
  const m=['terracotta','glaze','ceramic'][v], ink=['cream','green','cobalt'][v];
  const low=[.31,.23,.28][v], high=[.56,.43,.53][v];
  const rim=n*1.12;
  const contour=[
    [.59*r,0],[.63*r,.004],[.63*r,.009],[.73*r,h*.09],[.935*r,h*low*.65],
    [r,h*low],[r,h*high],[.935*r,h*(high+.083)],[(n+r)*.49,h*(high+.16)],
    [n,h*(high+.23)],[n,h*.86],[n*1.03,h*.93],[rim,h*.97],[rim,h],[rim-.002,h+.001]
  ];
  pottery(k,m,contour,.004,.01,v===2?.021:0);
  const lower=h*(low+high)/2;
  k.pipe('loop grip',ink,[[n-.001,h*.86,0],[r+a*.55,h*.9,0],[r+a,h*.78,0],[r+a*.92,h*.58,0],
    [r+a*.6,h*.51,0],[r-.002,lower,0]],.009);
  k.ball('thumb rest',ink,[n+.009,h*.87,0],[.012,.01,.01]);
  for(const u of [low,high,.833,.85])k.torus('trailed slip',ink,[0,u*h,0],u>.8?n:r,.0012,xy);
  // The band is cylindrical. A row of brushmarks follows its actual radius.
  const dy=h*(high-low);
  motifs(k,'slip band',ink,null,oval=>{
    const project=(x,y)=>[(r+.00065)*Math.cos(x/r),lower+y,(r+.00065)*Math.sin(x/r)];
    for(let j=1;j<=23;j++)oval(tau*r*j/24,0,Math.min(.008,r*.087),dy*.33,(j%2?1:-1)*.31,project);
  });
  k.assert(a-.018>.029 && h*.86-lower>.057 && n*1.12>.013,'Jug grip or spout');
}

function lamp(p,k){
  const v=p.variant,r=p.diameter/200,h=p.chimney/100,s=p.shade/200;
  const base=.039,rise=.12+r*.34,y=base+rise;
  const metal=v===1?'iron':'brass';
  k.lathe('flared foot',metal,[0,0,0],[[.0001,0],[r*.77,0],[r*.79,.004],[r*.77,.013],[r*.52,.022],
    [r*.32,.026],[r*.33,.034],[r*.58,base],[.0001,base]]);
  k.lathe('reservoir','glass',[0,base,0],[[.0001,0],[r*.58,0],[r*.82,rise*.066],[r*.98,rise*.24],
    [r,rise*.44],[r*.95,rise*.569],[r*.72,rise*.66],[r*.49,rise*.689],[r*.43,rise*.77],[.0001,rise*.78]]);
  // The lower fluid meniscus sits inside the clear reservoir.
  k.lathe('lamp oil','#b88232',[0,base+.004,0],[[.0001,0],[r*.56,0],[.79*r,rise*.066],[.93*r,rise*.234],[.95*r,rise*.405],[.0001,rise*.405]]);
  for(let i=0;i<3;i++)k.torus('crimped collar',metal,[0,y-.032+i*.006,0],.022,.002,xy);
  k.cyl('burner',metal,[0,y-.018,0],.027,.023,.036);
  k.cyl('spun rim',metal,[0,y-.003,0],.031,.031,.006);
  k.rod('wick spindle',metal,[0,y-.016,0],[.048,y-.016,0],.0022);
  k.cyl('adjuster','copper',[.048,y-.016,0],.009,.009,.004,yz);
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    k.rod('burner air hole','soot',[.025*Math.sin(a),y-.01,.025*Math.cos(a)],[.027*Math.sin(a),y-.01,.027*Math.cos(a)],.0019);
  }
  const chimney=curved([[.026,0],[.026,.011],[.033,h*.12],[.04,h*.20],[.041,h*.27],[.037,h*.37],
    [.025,h*.50],[.021,h*.61],[.021,h*.94],[.024,h]]);
  k.lathe('chimney','glass',[0,y,0],[...chimney,...chimney.toReversed().map(([u,v])=>[u-.0018,v])]);
  const flame=p.flame/1000;
  k.cyl('wick carrier','brass',[0,y+.009,0],.006,.011,.018);
  slab(k,'wick','black',0,y+.018+flame*.5,0,.01,.003+flame,.001,.0003);
  if(p.lit){
    const Y=y+.019+flame;
    k.lathe('flame','light',[0,Y,0],[[.002,0],[.007,.004],[.006,.011],[.003,.016+flame],[.0001,.027+flame]]);
  }
  if(v===0){
    k.pipe('carrying loop',metal,[[r*.95,.077,0],[r+.04,.101,0],[r+.062,.076,0],[r+.046,.034,0],[r*.63,.019,0]],.005);
    k.torus('burner gallery',metal,[0,y+.004,0],.03,.002,xy);
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      k.rod('retainer',metal,[.03*Math.sin(a),y,.03*Math.cos(a)],[.031*Math.sin(a),y+.015,.031*Math.cos(a)],.002);
    }
  }else{
    const crown=y+h+.075, shoulder=y+h*.598, shellRise=v===1?.031:.093;
    const top=shoulder+shellRise;
    const skin=v===1?[[.034,shellRise],[s,0]]:[ [.034,shellRise],[s*.42,shellRise*.94],[s*.73,shellRise*.73],[s*.9,shellRise*.44],[s,0]];
    k.lathe('shade',v===1?'enamel':'ceramic',[0,shoulder,0],[...skin,...skin.toReversed().map(([u,y])=>[u,y+.003])]);
    k.torus('shade binding',v===1?'green':'brass',[0,shoulder,0],s,.004,xy);
    k.torus('shade ring',metal,[0,top,0],.036,.0035,xy);
    k.torus('foot ring',metal,[0,.012,0],r*.8,.004,xy);
    for(const i of [-1,1]){
      k.pipe('hanger arm',metal,[[i*r*.79,.012,0],[i*(r+.033),.051,0],[i*(s+.033),shoulder-.06,0],
        [i*(s+.018),shoulder+.037,0],[i*s*.56,crown-.028,0],[0,crown,0]],.0045);
      k.rod('shade pin',metal,[i*s,shoulder,0],[i*(s+.035),shoulder,0],.003);
    }
    k.torus('ceiling eye',metal,[0,crown+.022,0],.022,.004);
    k.assert(crown>top+.02 && s>r+.02,'Shade hanger');
  }
  k.assert(y-.036<=base+rise*.78 && .019+flame+.027+flame<h*.4,'Burner alignment');
}

function bulb(p,k){
  const v=p.variant, r=p.globe/200, s=p.shade/200;
  const neck=r*2.44, socket=neck+.035, end=neck+.016+.064, Y=end+p.drop/100;
  const base=p.cup/200, porcelain=v===0?'white':'ceramic';
  k.lathe('bulb glass','glass',[0,0,0],[[.0001,0],[r*.36,r*.065],[r*.655,r*.237],[r*.914,r*.577],[r,r*.929],
    [r*.969,r*1.19],[r*.72,r*1.62],[.016,r*2.066],[.014,neck],[.0001,neck]]);
  for(const i of [-1,1]) {
    k.rod('filament post','steel',[i*.005,neck,0],[i*r*.38,r,0],.00068);
    k.rod('filament',p.lit?'light':'black',[i*r*.38,r,0],[0,r*.76,0],.0009);
  }
  k.cyl('screw cap','copper',[0,neck+.008,0],.014,.014,.016);
  for(let i=0;i<4;i++) k.torus('screw thread','brass',[0,neck+.002+i*.004,0],.014,.0014,xy);
  k.lathe('socket',porcelain,[0,neck+.016,0],[[.0001,0],[.022,0],[.024,.005],[.024,.016],[.018,.022],
    [.017,.048],[.012,.058],[.006,.064],[.0001,.064]]);
  k.torus('socket seam','iron',[0,socket+.002,0],.02,.002,xy);
  if(v===2){
    k.lathe('shade','enamel',[0,socket,0],[[.022,.002],[.04,0],[s*.78,-.031],[s,-.042],[s,-.046],[s*.78,-.035],[.04,-.004],[.022,-.002]]);
    k.torus('rolled edge','cobalt',[0,socket-.044,0],s,.0034,xy);
  }
  if(v===1){
    for(const i of [-1,1]){
      const path=[], turns=Math.round(p.drop/4), samples=turns*6;
      for(let a=0;a<=samples;a++) path.push([i*.0026*Math.sin(a*pi/3),end+a/samples*(Y-end),i*.0026*Math.cos(a*pi/3)]);
      k.pipe('braided cord',i<0?'black':'beam',path,.00249,null,samples);
    }
  } else k.cyl('cord','black',[0,(Y+end)/2,0],.0033,.0033,Y-end);
  k.lathe('ceiling rose',porcelain,[0,Y,0],[[.0001,0],[.011,0],[.013,.009],[base*.55,.019],[base*.9,.023],[base,.029],[base,.039],[.0001,.039]]);
  const cordRadius=v===1?.0026+.00249:.0033;
  k.assert(Y>end && cordRadius<.006 && base>cordRadius,'Cord seat');
  // The shade flares out beyond the bulb before it falls to the neck.
  if(v===2)k.assert(s*.78>r && socket-.035>=neck-1e-9,'Shade over bulb');
}


// Spinning wheel. Both pulleys share a belt plane, the crank lives outside
// the front bearing and a rigid pitman drives a rocking treadle.
function wheel(p,k){
  const v=p.variant,R=p.diameter/200,r=p.drive/200,gap=p.offset/100;
  const t=p.turn*pi/180, phi=[0,.57,pi/2][v], D=R+r+gap;
  const x=-D*Math.cos(phi)/2, y=.255+R, X=-x, Y=y+D*Math.sin(phi);
  const wood=v===2?'walnut':'oak', edge=v===2?'oak':'walnut', sp= v===1?'redwood':wood;
  const z=.012, left=x-(v===2?.21:.188), right=X+(v===2?.21:.13);
  const footY=.17;
  slab(k,'bench',wood,(left+right)/2,footY,0,right-left,.046,.296,.012);
  for(const a of [left+.047,right-.05])for(const j of [-1,1]){
    const u=[a,footY-.022,j*.084], b=[a+(a>0?1:-1)*.036,.011,j*.136];
    k.rod('splayed leg',wood,u,b,.018);
    k.cyl('pad',edge,[b[0],b[1],b[2]],.027,.023,.022);
    k.ball('leg turning',edge,[(a+b[0])/2,.079,j*.11],[.023,.026,.023]);
  }
  function maiden(name,u,h,start,j){
    const d=h-start;
    const profile=[[.0001,0],[.025,0],[.024,d*.11],[.016,d*.19],[.017,d*.32],[.022,d*.36],
      [.017,d*.39],[.013,d*.6],[.024,d*.79],[.023,d*.85],[.019,d*.88],[.021,d*.94],
      [.021,d+.021],[.013,d+.024],[.017,d+.035],[.0001,d+.046]];
    k.lathe(name,wood,[u,start,j*.116],profile,null,18);
    k.cyl('bearing',edge,[u,h,j*.116],.019,.019,.055,xy);
  }
  const benchTop=footY+.023;
  for(const j of [-1,1]){
    maiden('fork',x,y,benchTop,j);
    if(v===0)maiden('flyer support',X,Y,benchTop,j);
    else if(v===1){
      const end=Y-.175;
      k.beam('incline brace',edge,[x,y-.12,j*.116],[X,end,j*.116],.032,.036);
      k.beam('support',wood,[X-.05,benchTop,j*.116],[X,end,j*.116],.033,.04);
      maiden('flyer support',X,Y,end,j);
    } else {
      // The central fork goes up both sides of the rim, clear of the belt.
      k.rod('upper fork',wood,[x,y+.025,j*.116],[X,Y-.19,j*.116],.017);
      maiden('flyer support',X,Y,Y-.19,j);
    }
  }
  const drive=k.group('wheel',[x,y,0],[0,0,t]);
  const rimProfile=[[R-.029,-.019],[R-.023,-.025],[R-.009,-.025],[R-.002,-.02],
    [R,-.017],[R,-.007],[R-.004,-.003],[R,.001],[R+.0015,.008],[R,.01],[R,z],[R,.014],[R+.0015,.016],
    [R,.019],[R-.008,.024],[R-.022,.024],[R-.029,.018],[R-.029,-.019]];
  k.lathe('rim',wood,[0,0,0],rimProfile,drive,88).rotation.x=pi/2;
  k.torus('inlay',edge,[0,0,.024],R-.012,.0018,null,drive);
  for(let i=0;i<p.spokes;i++){
    const a=i*tau/p.spokes, u=Math.sin(a), f=Math.cos(a);
    const ray=(l)=>[u*l,f*l,0];
    const turned=[[.0059,.034],[.006,.056],[.0076,.062],[.006,.069],[.0048,R-.081],
      [.0075,R-.069],[.0075,R-.054],[.006,R-.046],[.0065,R-.028]];
    k.lathe('spoke',sp,[0,0,0],turned,drive,12).rotation.z=-a;
    for(const l of [.047,R-.055]){
      const rad=l<.06?.0074:.0095;
      k.rod('spoke collar',edge,ray(l-.006),ray(l+.006),rad,drive);
      k.rod('peg',sp,ray(l+.006),ray(l+.015),.0075,drive);
    }
  }
  k.cyl('hub',edge,[0,0,0],.036,.036,.132,xy,drive);
  for(const j of [-1,1]){
    k.cyl('boss',wood,[0,0,j*.055],.042,.042,.018,xy,drive);
    k.cyl('bushing','brass',[0,0,j*.076],.026,.026,.02,xy,drive);
  }
  k.rod('axle','iron',[x,y,-.157],[x,y,.164],.009);

  const flyer=k.group('flyer',[X,Y,0],[0,0,t*R/r]);
  k.cyl('whorl',edge,[0,0,z],r,r,.016,xy,flyer);
  for(const j of [-1,1]) k.cyl('whorl lip',sp,[0,0,z+j*.01],r+.002,r+.002,.004,xy,flyer);
  k.rod('flyer pin','iron',[X,Y,-.151],[X,Y,.157],.006);
  k.cyl('bobbin','linen',[0,0,-.042],.02,.02,.053,xy,flyer);
  for(const j of [-1,1]) k.cyl('bobbin cheek',wood,[0,0,-.042+j*.028],.026,.026,.005,xy,flyer);
  slab(k,'flyer crosspiece',edge,0,0,-.08,.089,.009,.008,.003,flyer);
  for(const j of [-1,1]){
    k.rod('flyer arm',wood,[j*.04,0,-.08],[j*.04,0,-.009],.005,flyer);
    for(let i=0;i<5;i++)k.rod('flax hook','brass',[j*.04,0,-.068+i*.011],[j*.04,.011,-.068+i*.011],.0012,flyer,8);
  }
  // External common tangents and their two complementary contact arcs.
  const theta=Math.acos((R-r)/D), belt=.00145;
  function tangent(u,h,rho,a){return [u+(rho+belt)*Math.cos(a),h+(rho+belt)*Math.sin(a),z]}
  for(const j of [-1,1]){
    const t=phi+j*theta;
    const A=tangent(x,y,R,t),B=tangent(X,Y,r,t);
    k.rod('drive band','rope',A,B,belt);
    const dot=(B[0]-A[0])*Math.cos(t)+(B[1]-A[1])*Math.sin(t);
    k.assert(Math.abs(dot)<1e-7,'Belt tangency');
  }
  for(const [u,h,rho,start,len] of [[x,y,R,phi+theta,tau-2*theta],[X,Y,r,phi-theta,2*theta]]){
    k.mesh('wrapped band','rope',new T.TorusGeometry(rho+belt,belt,8,56,len),[u,h,z],[0,0,start]);
  }

  const crank=.035, axleZ=.193, px=x-.154, py=.074, L=.154, rod=y-py;
  const bx=x+crank*Math.cos(t),by=y+crank*Math.sin(t);
  const d=Math.hypot(bx-px,by-py);
  const alpha=Math.atan2(by-py,bx-px)-Math.acos((L*L+d*d-rod*rod)/(2*L*d));
  const cx=px+L*Math.cos(alpha),cy=py+L*Math.sin(alpha);
  k.rod('crank arm','iron',[x,y,.163],[bx,by,.163],.007);
  k.rod('crank pin','brass',[bx,by,.163],[bx,by,.207],.006);
  k.rod('pitman',wood,[bx,by,axleZ],[cx,cy,axleZ],.007);
  for(const [u,h] of [[bx,by],[cx,cy]])k.cyl('pitman eye',edge,[u,h,axleZ],.013,.013,.016,xy);
  k.rod('treadle axle','iron',[px,py,.14],[px,py,.302],.006);
  k.rod('axle arm',wood,[left+.09,.15,.122],[px,py,.166],.013);
  const pedal=k.group('treadle',[px,py,.248],[0,0,alpha]);
  slab(k,'pedal',wood,.065,0,0,.203,.017,.127,.006,pedal);
  for(let i=0;i<5;i++)slab(k,'pedal ribs',edge,.022+i*.021,.009,0,.007,.004,.114,.001,pedal);
  k.assert(Math.abs(Math.hypot(cx-bx,cy-by)-rod)<1e-7 && cy>.02 && cy<.135,'Pitman length or pedal clearance');
  k.assert(y-R-.0015-belt*2>benchTop && D>R+.0015+r+.002 && r>.01,'Wheel support and pulley separation');
  if(v===0){
    const u=right-.032;
    k.rod('distaff',wood,[u,benchTop,-.051],[u,Y+.38,-.051],.009);
    k.lathe('flax bundle','straw',[u,Y+.14,-.051],[[.009,0],[.033,.04],[.052,.11],[.044,.17],[.025,.21],[.004,.248]]);
    for(let i=0;i<3;i++)k.torus('flax tie','redcloth',[u,Y+.245+i*.007,-.051],.052,.002,xy);
  }
}


// Mitres share corner coordinates through every layer of the moulding.
// Each face has UVs running along that rail, independent of frame aspect.
function rails(k,material,w,h,profile){
  for(let i=0;i<4;i++){
    const positions=[],uv=[],indices=[];
    for(let j=0;j<profile.length;j++){
      const [inset,z]=profile[j];
      for(let s=0;s<2;s++){
        const q=(i+s)%4;
        positions.push((q===0||q===3? -1:1)*(w*.5-inset),q<2?inset:h-inset,z);
        uv.push((i%2?h:w)*s,(inset+z)*3);
      }
      const b=j*2;
      if(j>0)indices.push(b-2,b-1,b,b,b-1,b+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
    k.mesh('mitred moulding',material,g);
  }
}

function picture(p,k){
  const w=p.width/100,h=p.height/100,t=p.rail/100,d=p.depth/100,v=p.variant;
  const a=w-2*t,b=h-2*t,u=Math.min(a,b),back=v===2?.008:d-.018;
  const profile=[[0,0],[0,d-.006],[t*.11,d],[t*.23,d],[t*.31,d-.005],
    [t*.50,d-.008],[t*.61,d-.007],[t*.72,d-.003],[t*.86,d-.003],
    [t,d-.008],[t,0],[0,0]];
  rails(k,['walnut','oak','redwood'][v],w,h,profile);
  rails(k,v===1?'walnut':'gold',w,h,[[t*.70,d-.0027],[t*.79,d-.002],[t*.87,d-.0027]]);
  if(v===2)rails(k,'brass',w,h,[[t*.09,d-.001],[t*.12,d+.0005],[t*.18,d+.0005]]);
  slab(k,'backing','wood',0,h/2,back/2,a,b,back,0);
  slab(k,'paper ground',v===1?'#eac99f':'#efe2bc',0,h/2,back+.0003,a,b,.0006,0);
  slab(k,'picture glass','glass',0,h/2,d-.01,a,b,.0012,0);
  const A=k.group('original artwork',[0,h/2,back+.001]);
  // All illustrations are drawn from primitives here, with no photo textures.
  if(v===1){
    k.cyl('setting sun','#d58145',[a*.235,b*.235,.00025],u*.111,u*.111,.0005,xy,A,48);
    for(const [i,m] of ['#b8906b','#5a7771','#294849'].entries()){
      const points=[-a*.5,-b*.5,0],idx=[];
      for(let f=0;f<=32;f++){
        const X=f/32-.5,Y=.066*Math.sin((X+i*.26)*16)+.07*Math.sin(X*8+i*2)-.156*i+.053+k.rand()*.03;
        points.push(a*X,b*Y,0);
      }
      // Triangle strip with matching bottom edge, including the end columns.
      const geo=new T.BufferGeometry(),data=[],uv=[];
      for(let j=1;j<=33;j++){
        const X=points[3*j],Y=points[3*j+1];
        data.push(X,-b*.5,0,X,Y,0);uv.push(j/33,0,j/33,1);
        const n=(j-1)*2;
        if(j>1)idx.push(n-2,n,n+1,n-2,n+1,n-1);
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(idx);geo.computeVertexNormals();
      k.mesh('layered hills',m,geo,[0,0,.0008+i*.00065],null,A);
    }
    for(let j=0;j<18;j++){
      const x=((j+.5)/18-.5)*a,y=-b*.446,ht=(k.rand()*.29+.088)*u;
      for(let i=0;i<3;i++){
        const half=Math.min(u*.041,a*.026)*(1-i*.19),sy=y+ht*i*.231;
        const geom=new T.ShapeGeometry(new T.Shape([new T.Vector2(x-half,sy),
          new T.Vector2(x+half,sy),new T.Vector2(x,sy+ht*.54)]));
        k.mesh('fir silhouette','#142e2e',geom,[0,0,.00225+i*.0001+j*.000023],null,A);
      }
    }
  } else {
    const halo=v===2?'#ad6c34':'#346b76';
    k.cyl('roundel',halo,[0,0,.0002],u*.385,u*.385,.0004,xy,A,60);
    k.torus('gold border','gold',[0,0,.00075],u*.361,u*.006,null,A);
    // The leaves and buds sit on a single support rather than stretching with aspect.
    for(const [i,color] of ['#84ae89','#e3a866','#a23b2a'].entries()){
      motifs(k,'flower garland',color,A,oval=>{
        const proj=(x,y)=>[x,y,.0018+i*.0004];
        for(let j=0;j<16;j++){
          const angle=j*tau/16,c=Math.cos(angle),s=Math.sin(angle);
          if(i===0)oval(.303*u*c,.303*u*s,.059*u,.016*u,angle+.93,proj);
          else if(i===1){
            for(let f=0;f<6;f++){
              const at=f*pi/3;
              oval(.303*u*c+.021*u*Math.cos(at),.303*u*s+.021*u*Math.sin(at),u*.016,u*.009,at,proj);
            }
          } else oval(.303*u*c,.303*u*s,u*.013,u*.013,angle,proj);
        }
      });
    }
    if(v===0){
      slab(k,'cross vertical','gold',0,0,.003,u*.047,u*.417,.0005,0,A);
      slab(k,'cross horizontal','gold',0,u*.074,.0035,u*.245,u*.047,.0005,0,A);
    }else{
      // A shallow floral relief in the deep case. Use the same scale for X and Y.
      const L=u*.01;
      for(const i of [-1,0,1]){
        const x=13*L*i, y=(i===0?15:6)*L;
        k.pipe('sprig','green',[[0,-13*L,.001],[x*.32,-4*L,.0012],[x,y,.0016]],.008*u,A,10);
        for(let j=0;j<8;j++){
          const a=j*tau/8;
          k.ball('petal',i?'#ffc868':'#f6e8c3',[x+L*4*Math.cos(a),y+L*4*Math.sin(a),.0025],
            [3.6*L,1.9*L,.0021],A).rotation.z=a;
        }
        k.ball('heart','#9c2e25',[x,y,.003],[L*2.6,L*2.6,.0025],A);
      }
      for(const i of [-1,1])k.ball('leaf','green',[i*L*7,-L*8,.0018],[L*9,L*2.5,.0015],A).rotation.z=i*.51;
      k.ball('urn','#3d6566',[0,-L*15,.003],[L*7,L*7.5,.0028],A);
      for(const y of [-21,-10])slab(k,'urn band','gold',0,y*L,.005,L*12,L*1.6,.002,0,A);
    }
    for(const i of [-1,1])for(const j of [-1,1]){
      k.cyl('corner rosette','#96513e',[i*(a*.5-u*.07),j*(b*.5-u*.07),.00047],u*.022,u*.022,.0007,xy,A);
    }
  }
  // Corner pads keep the hanging wire clear of the wall.
  const top=h-t*.5,low=top-p.hanger/100;
  for(const i of [-1,1]){
    k.rod('picture wire','brass',[i*a*.43,low,-.002],[0,top,-.002],.0012);
    k.cyl('wire screw','brass',[i*a*.43,low,-.001],.005,.005,.004,xy);
    for(const y of [t/2,h-t/2])k.cyl('wall pad','walnut',[i*(w-t)/2,y,-.003],.008,.008,.006,xy);
  }
  k.assert(a>.1 && b>.1 && low>.05 && back+.005<d-.0106,'Frame opening, wire or glass clearance');
}

const models = {'09':oven,'10':range,'11':pot,'12':pail,'15':plate,'16':jug,
  '17':lamp,'18':bulb,'19':wheel,'20':picture};

export function build(id,p,k){
  const model=models[id];
  if (!model) throw new RangeError('Unknown household object '+id);
  model(p,k);
}
