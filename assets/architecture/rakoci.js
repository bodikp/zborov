// Public front of Hlavná 86. X runs towards No. 84, Z out to the pavement.
// Keep the individual mouldings in the same local frame as the camera marks.
import {elevation,wall,hip} from './stonework.js';

const pi=Math.PI, tau=2*pi, lime=0xfff9ea, pale=0xf7efe1, honey=0xd6b594;
const rose=0xc77c74, soot=0x302923, ochre=0xa7856a, slate=0x554f49;
const cut='carvedStone', wood='varnishedWood', bronze='castBronze';
const centre=7.03, spring=2.73, oriels=[2.12,11.08,15.76];

// A swept section on the front and two mitred ends. Each course has a
// physical soffit. Flat strips cast no shadow under the red dentils.
function course(f,x,w,profile,m=cut){
  for(let i=1;i<profile.length;i++){
    const [y,z]=profile[i-1], [h,d,c]=profile[i];
    const pt=(s,y,z)=>[x+s*(w/2+z*(f.mitre??1)),y,z];
    f.quad(m,c,pt(-1,y,z),pt(1,y,z),pt(1,h,d),pt(-1,h,d),.86);
    for(const s of [-1,1])f.quad(m,c,[x+s*w/2,y,0],pt(s,y,z),pt(s,h,d),[x+s*w/2,h,0]);
  }
}

// Both jambs continue into a semicircular head. The wall above is filled
// independently so the reveal can be inspected from either side.
function arch(f,m,c,x,y,h,r,z,R,d,n=20){
  for(const sign of [-1,1]){
    const a=x+sign*r,b=x+sign*R;
    const grain=m===wood?[[y,a],[y,b],[h,b],[h,a]]:null;
    f.quad(m,c,[a,y,z],[b,y,d],[b,h,d],[a,h,z],.82,grain);
  }
  const pt=(i,r,z)=>[x+r*Math.cos(pi*i/n),h+r*Math.sin(pi*i/n),z];
  for(let i=0;i<n;i++){
    const q=[pt(i,r,z),pt(i,R,d),pt(i+1,R,d),pt(i+1,r,z)];
    f.quad(m,c,...q,1,m===wood?q.map(([u,v])=>[v,u]):null);
  }
}
function shoulder(f,c,x,h,r,top){
  const pt=t=>[x+r*Math.cos(pi*t/20),h+r*Math.sin(pi*t/20),0];
  for(let i=0;i<20;i++){
    const a=pt(i),b=pt(i+1);
    f.quad('render',c,b,a,[a[0],top,0],[b[0],top,0]);
  }
}
function plaster(f,l,r,bottom,top,c=lime){
  if(r-l<.0001||top<=bottom)return;
  // Preserve a continuous wash across the wall joints. Rain collects
  // below ledges and at pavement level, with a sheltered zone behind each bay.
  const cols=Math.ceil((r-l)/.156),rows=Math.ceil((top-bottom)/.138);
  const sample=(i,j)=>{
    const x=l+(r-l)*i/cols,y=bottom+(top-bottom)*j/rows;
    const streak=.5+.25*Math.sin(x*29+y*.571)+.25*Math.cos(x*11-y*.08);
    const patch=Math.sin(x*1.36+y*2.12)*Math.sin(x*4.22-y*.89);
    const ledge=Math.exp(-Math.abs(y-5.13)*6)+Math.exp(-Math.abs(y-9.92)*4);
    const bay=f.mitre?0:Math.max(...oriels.map(u=>Math.exp(-((x-u)**2)*.88-((y-4.18)**2)*3.5)));
    const foot=Math.exp(-Math.max(0,y-.45)*2.6);
    const damp=foot*(.12+.24*streak+.18*Math.max(0,patch+.18));
    const drip=f.mitre?Math.exp(-Math.abs(y-4.45)*5):0;
    return .962+patch*.048-streak*.04-damp-(.1+.23*streak)*(ledge+drip)-.38*bay;
  };
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const quad=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
    f.quad('render',c,...quad.map(([u,v])=>[l+(r-l)*u/cols,bottom+(top-bottom)*v/rows,0]),
      quad.map(([u,v])=>sample(u,v)));
  }
}

// Tool-cut leaves taper to the tips. Pairing them around a stem gives the
// mirrored scrolls in the parapet panels and the much smaller sill frieze.
function leaf(f,x,y,z,w,h,c,lean=0){
  const p=(k,s)=>{
    const t=k/5;
    return [x+lean*t+w*s*Math.sin(pi*t)*.5,y+h*t,z+.002*Math.sin(pi*t)];
  };
  f.quad('skim',c,p(1,1),p(1,-1),p(0,1),p(0,1));
  for(let k=1;k<5;k++)f.quad('skim',c,p(k,-1),p(k+1,-1),p(k+1,1),p(k,1));
}
function flourish(f,x,y,z,w,h,c){
  leaf(f,x,y,z,.115*w,.69*h,c);
  for(const s of [-1,1]){
    leaf(f,x+.04*s*w,y,z,.099*w,.36*h,c,s*.23*w);
    leaf(f,x+.036*s*w,y+h*.42,z,.089*w,.46*h,c,s*.104*w);
    const arc=i=>{
      const a=(i/15*1.67-.98)*pi,r=.25-.01*i;
      return [x+s*w*(.28+r*Math.cos(a)),y+h*(.51+r*1.57*Math.sin(a))];
    };
    for(let i=0;i<15;i++)f.strip('skim',c,arc(i),arc(i+1),z,.032*w);
    const [u,v]=arc(15);
    leaf(f,u,v-.085*h,z,.084*w,.17*h,c);
  }
}

// The sgraffito has a continuous stem across the sills. Each pair of
// shoots hooks back into the next one, including on the folded returns.
function vine(f,u,dx,phase){
  const stem=t=>[u+dx*(t-.5),5.351+.071*Math.sin(t*tau)*phase];
  const c=0xede2c7;
  for(let j=0;j<18;j++)f.strip('skim',c,stem(j/18),stem((j+1)/18),.081,.019);
  for(const s of [-1,1]){
    const sign=s*phase,x=u+.25*s*dx,y=5.35+.032*sign;
    const p=i=>{
      const t=i/20,a=t*1.76*tau,r=1-t*.84;
      return [x+s*.173*dx*r*Math.cos(a),y+sign*.088*r*Math.sin(a)];
    };
    for(let j=0;j<20;j++)f.strip('skim',c,p(j),p(j+1),.082,.012);
    leaf(f,u,5.35,.082,.038,.102*sign,pale,-s*.098*dx);
    leaf(f,u+.022*s*dx,5.345,.082,.024,.084*sign,c,s*.042*dx);
  }
}
function frieze(f,l,r){
  const w=r-l,x=(l+r)/2,n=Math.max(1,Math.round(w/.59)),dx=w/n;
  course(f,x,w,[[5.06,0],[5.1,.085,honey],[5.14,.112,pale],[5.19,.112,honey],[5.21,.072,pale]]);
  // Extend the painted field to the same mitre as the two mouldings.
  f.pane('skim',0x928779,x,5.355,.074,w+2*.074*(f.mitre??0),.31);
  for(let i=0;i<n;i++){
    const u=l+dx*(i+.5);
    vine(f,u,dx,i%2?-1:1);
  }
  course(f,x,w,[[5.50,.075],[5.54,.117,pale],[5.62,.154,honey],[5.67,.169,pale],[5.70,.185,slate],[5.71,0,slate]]);
  course(f,x,w,[[7.86,0],[7.93,.088,honey],[8.01,.091,pale],[8.04,.132,honey],[8.11,.158,pale],[8.14,.16,slate],[8.15,0,slate]]);
}

// Separate panes keep a shallow bevel and a small change of plane at each
// rail. Their normal and sky contribution move with the viewer.
function upper(f,x,seed){
  const y=5.68,h=7.29,r=.241;
  shoulder(f,lime,x,h,r,8.72);
  arch(f,cut,pale,x,y,h,r,-.118,r+.006,.034);
  arch(f,cut,0xfff9e9,x,y,h,r+.006,.034,r+.119,.034);
  arch(f,cut,honey,x,y,h,r+.119,.034,r+.136,0);
  arch(f,wood,soot,x,y,h,r-.027,-.112,r,-.102);
  for(const s of [-1,1])f.box(cut,pale,x+s*(r+.066),h,.039,.156,.076,.11);
  const hues=[0xb8bfca,0xadb5bf,0xa9abb3,0xc1c5c8,0x9da6ad];
  const colour=i=>hues[(seed*7+i)%hues.length];
  f.arch('glass',colour(3),x,h-.035,-.124,2*r-.042,r+.015,r-.022,0,0,false);
  for(let i=0;i<4;i++){
    const low=y+(h-y)*i/4,high=y+(h-y)*(i+1)/4;
    const p=(s,v)=>[x+s*(r-.024),v,-.126+.005*s*Math.sin(seed*12+i)];
    for(const side of [-1,1]){
      f.box(wood,0x554338,x+side*(r-.033),(low+high)/2,-.108,.023,high-low,.031);
      f.box(wood,0x9b805a,x+side*(r-.05),(low+high)/2,-.11,.009,high-low,.014);
    }
    f.quad('glass',colour(Math.floor(i/2)),p(-1,low),p(1,low),p(1,high),p(-1,high),[.77,.92,1,.95]);
    if(i)f.box(wood,0x3d3430,x,low,-.098,r*2,.036,.045);
  }
}
function upperWall(f,l,r,windows,seed){
  let from=l;
  for(const [i,x] of windows.entries()){
    plaster(f,from,x-.241,5.68,8.72);
    upper(f,x,seed+i);
    from=x+.241;
  }
  plaster(f,from,r,5.68,8.72);
  frieze(f,l,r);
}

// A raised stroke with two angled faces. The arris catches light even
// when the flat band below it faces the shaded side of the street.
function forged(f,m,c,a,b,z,width,depth){
  const dx=b[0]-a[0],dy=b[1]-a[1],k=width/(2*Math.hypot(dx,dy));
  const edge=(p,i)=>[p[0]-i*dy*k,p[1]+i*dx*k,z+depth*(1-i*i)];
  for(const i of [-1,0])
    f.quad(m,c,edge(a,i),edge(b,i),edge(b,i+1),edge(a,i+1));
}

// Domed nail heads with a broad washer and a smaller hammered crown.
function nail(f,x,y,z,r){
  const pt=(j,k,d)=>[x+r*k*Math.cos(tau*j/10),y+r*k*Math.sin(tau*j/10),z+r*d];
  for(let j=0;j<10;j++){
    const band=(a,b,h,t,c)=>f.quad('metal',c,pt(j,a,h),pt(j+1,a,h),pt(j+1,b,t),pt(j,b,t));
    band(1,.74,0,.22,0x513e32);
    band(.74,.49,.22,.68,0x946f52);
    band(.49,0,.68,.79,0xa58060);
  }
}

// The grille is wrought in long diamonds, with a small curled tie where
// the rods cross. Clip the bars to the actual opening, including the fanlight.
function lattice(f,x,y,z,w,h,round=false){
  const half=w/2,step=half/(round?2:2.5),slope=round?3.04:3.48;
  const spring=h-(round?half:0),dy=step*slope;
  for(let i=-3;i*dy<h+dy*3;i++){
    for(const s of [-1,1]){
      const a=i*dy,lo=Math.max(-half,-a/slope);
      let hi=Math.min(half,(h-a)/slope);
      if(round&&a+slope*hi>spring){
        const k=a-spring,disc=(1+slope*slope)*half**2-k*k;
        if(disc<0)continue;
        hi=Math.min(hi,(-slope*k+Math.sqrt(disc))/(1+slope*slope));
      }
      if(hi-lo<.002)continue;
      const p=t=>[x+s*t,y+a+t*slope];
      forged(f,'metal',round?0x958e86:0x81766b,p(lo),p(hi),z+s*.005,round?.016:.023,.014);
    }
    for(let j=-2;j<=2;j++){
      const v=(i+(j%2?.5:0))*dy;
      if(v<.09||v>spring-.05)continue;
      const u=x+j*step*.5;
      f.box('metal',0x968571,u,y+v,z+.012,.022,.037,.018);
      for(const side of [-1,1]){
        const curl=t=>[u+side*(.032+.029*Math.cos(t)),y+v+.032*Math.sin(t)];
        for(let k=0;k<9;k++)
          forged(f,'metal',0xaba292,curl(pi+k*.55),curl(pi+(k+1)*.55),z+.016,.009,.005);
      }
    }
  }
}
function lower(f,x,n){
  const w=n*1.02-.16,y=1.18,h=1.72;
  // Separate, slightly bowed lights behind the ironwork. The offset of
  // each pane breaks the reflected roofline at the central stone pier.
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*1.02;
    const p=(s,t)=>[u+s*.434,y+h*t,-.18+.009*s*Math.sin(u*7)+.012*t];
    f.quad('glass',0x849199,p(-1,0),p(1,0),p(1,1),p(-1,1),[.43,.51,1,.92]);
    for(const side of [-1,1])f.box(wood,0x574536,u+side*.417,y+h/2,-.145,.04,h,.046);
    f.box(wood,0x5a4736,u,y+1.18,-.139,.86,.045,.044);
  }
  const a=x-w/2,b=x+w/2;
  f.quad(cut,ochre,[a,y,0],[b,y,0],[b,y,-.19],[a,y,-.19]);
  f.quad(cut,ochre,[a,y+h,-.19],[b,y+h,-.19],[b,y+h,0],[a,y+h,0]);
  for(const s of [-1,1]){
    const u=x+s*w/2;
    f.box(cut,honey,u+s*.087,y+h/2,-.053,.175,h+.08,.29);
    f.box(cut,pale,u+s*.03,y+h/2,.09,.027,h,.046);
  }
  if(n===2)f.box(cut,honey,x,y+h/2,-.025,.16,h,.26);
  for(let i=0;i<n;i++)lattice(f,x+(i-(n-1)/2)*1.02,y,-.032,.86,h);
  course(f,x,w+.28,[[1.025,0],[1.067,.146,ochre],[1.143,.155,honey],[1.18,0,pale]]);
  course(f,x,w+.31,[[2.885,0],[2.90,.08,honey],[3.017,.08,honey],[3.046,.115,pale],
    [3.094,.121,ochre],[3.148,.19,honey],[3.179,.232,pale],[3.225,.237,honey],[3.236,0,slate]]);
}

// The carving fans out from one pendant into three flat faces (29987881).
// Curve each flute twice, first along its length, then across its width.
function support(b,x,outline){
  const f=elevation(b);
  const profile=[
    [3.60,.046],[3.67,.076],[3.745,.19],[3.856,.39],[3.938,.63],
    [3.96,.84],[4.00,.946],[4.06,.989],[4.15,1],[4.22,1.01]
  ];
  for(let j=0;j<3;j++){
    const [u,v]=outline[j], [r,s]=outline[j+1],count=j===1?13:7;
    function pt(i,k){
      const t=i/(count*6),[y,h]=profile[k],wave=Math.sin(pi*i/6)**2;
      // The flute rounds into the underside, then dies away under the lip.
      const shoulder=Math.sin(pi*k/9);
      const scale=h*(1+wave*shoulder*.089);
      return [x+(u+(r-u)*t)*scale,y-.064*wave*shoulder,.041+(v+(s-v)*t-.041)*scale];
    }
    const tone=(i,k)=>(.62+.38*Math.sin(pi*i/6))*(.47+.055*k);
    for(let i=0;i<count*6;i++)for(let k=0;k<profile.length-1;k++){
      const a=i%6;
      f.quad(cut,0xe2c7a7,pt(i,k),pt(i+1,k),pt(i+1,k+1),pt(i,k+1),
        [tone(a,k),tone(a+1,k),tone(a+1,k+1),tone(a,k+1)]);
    }
  }
  // Turned collar and undercut bead under the fan (29987881).
  const bead=[[3.555,0],[3.563,.054],[3.577,.082],[3.59,.086],
    [3.603,.069],[3.625,.094],[3.638,.096],[3.652,.072]];
  const point=(i,k)=>{
    const [y,r]=bead[k],a=pi*i/24;
    return [x+r*Math.cos(a),y,.023+r*Math.sin(a)];
  };
  for(let i=0;i<24;i++)for(let k=1;k<bead.length;k++)
    f.quad(cut,k===4?ochre:honey,point(i,k-1),point(i,k),point(i+1,k),point(i+1,k-1));

}

function oriel(b,x,seed){
  const f=elevation(b);
  const outline=[[-1.42,0],[-.826,.81],[.826,.81],[1.42,0]];
  support(b,x,outline);
  for(let j=0;j<3;j++){
    const [u,v]=outline[j], [r,s]=outline[j+1],w=Math.hypot(r-u,s-v);
    const g=elevation(b,wall(x+u,v,Math.atan2(s-v,r-u)));
    g.mitre=Math.tan(Math.atan2(.81,.594)/2);
    course(g,w/2,w,[[4.18,0],[4.22,.034,honey],[4.265,.025,pale],[4.34,.108,honey],
      [4.366,.147,pale],[4.41,.146,slate],[4.42,0,slate]]);
    plaster(g,0,w,4.39,5.69);
    upperWall(g,0,w,j===1?[w/2-.334,w/2+.334]:[w/2],seed*4+j);
    for(const y of [5.87,7.41])for(const u of [.064,w-.064]){
      const h=y>7?.39:1.27;
      g.pane('skim',0xa69782,u,y+h/2,.01,.061,h);
      for(let i=0;i<Math.floor(h/.103);i++)leaf(g,u,y+.098*i,.016,.035,.092,pale,.013);
    }
    g.box(cut,rose,w/2,8.565,.021,w,.21,.11);
    const n=Math.round(w/.149);
    for(let i=0;i<n;i++)g.box(cut,rose,(i+.5)*w/n,8.537,.107,.069,.137,.105);
    course(g,w/2,w,[[8.58,.02],[8.636,.175,rose],[8.725,.196,rose],
      [8.76,.238,slate],[8.79,.243,slate],[8.807,0,slate]]);
    // Clipped hip. The drip follows the angled returns all the way to
    // the facade instead of leaving dark horizontal triangles at the corners.
    const bottom=([a,z])=>[x+a*1.166,8.79,z*1.28];
    // From PO-F the plane of the hip is visible over the drip even at
    // pavement height. Allow for the line of sight rising towards the wall.
    const ridge=a=>[x+Math.sign(a)*.526,9.297,.14];
    const end=([a,z])=>z?ridge(a):[x+Math.sign(a)*.578,9.297,0];
    f.quad('metal',slate,bottom(outline[j]),bottom(outline[j+1]),end(outline[j+1]),end(outline[j]));
  }
  f.quad('metal',slate,[x-.578,9.297,0],[x+.578,9.297,0],[x+.526,9.297,.14],[x-.526,9.297,.14]);
}

// Paired sgraffito scrolls turn back under the outlets. PO-WM-21622803
// shows lobed leaves and a central drop. Wear and fine cuts are inferred.
function scroll(f,x,y,s,seed){
  const z=.039,c=seed%3?0xdcd3bd:0xd5c9b7;
  const arc=t=>{
    const a=t*1.48*pi-.41*pi,r=.398-.298*t;
    return [x+s*(.394+r*Math.cos(a)),y+.39+r*Math.sin(a)];
  };
  for(let i=0;i<24;i++)f.strip('skim',c,arc(i/24),arc((i+1)/24),z,.031-.011*i/24);
  for(let j=0;j<6;j++){
    const t=.09+.137*j,[u,v]=arc(t),a=t*1.48*pi-.41*pi;
    const turn=j%2?1:-1;
    const length=.175+.043*Math.sin(13*j+seed);
    const p=(q,k)=>{
      const l=q*length,w=k*.041*Math.sin(pi*q)**.7;
      const across=turn*(.084*q*q+w);
      return [u+s*(l*Math.sin(a)+across*Math.cos(a)),v-l*Math.cos(a)+across*Math.sin(a),z+.003*q];
    };
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6;
      f.quad('skim',c,p(b,-1),p(a,-1),p(a,1),p(b,1));
    }
  }
  const [u,v]=arc(1);
  f.ring('skim',c,u,v,z+.002,.046,.019,14);
  for(const q of [-1,1])leaf(f,x+s*.485,y+.47,.038,.071,.288,c,q*.147);
  leaf(f,x+s*.062,y+.048,.04,.062,.242,c,s*.035);
}

// Three recesses per scallop. The outer two triplets are blind at No. 86.
// Alternate wide decorated pilasters with the narrow herringbone strips.
export function attic(b,w,spans,main){
  const f=elevation(b),step=w/spans;
  const body=0xa49c8e,ground=0x90867a,paint=0xe4daca;
  f.box('render',body,w/2,11.82,-.247,w,3.44,.35);
  if(main){
    course(f,w/2,w-.22,[[9.87,0],[9.927,.056,rose],[9.974,.115,rose],[10.049,.12,rose],
      [10.113,.15,rose],[10.373,.149,rose],[10.456,.256,rose],[10.51,.266,rose],
      [10.54,.301,pale],[10.607,.312,honey],[10.663,0,pale]]);
    f.pane(cut,0x9e5a51,w/2,10.243,.153,w-.03,.251);
    for(let i=0;i<spans*6;i++)f.box(cut,rose,(i+.5)*step/6,10.235,.202,.148,.285,.181);
    // The lower edge carries small beads between the larger dentils.
    for(let i=0;i<spans*8;i++){
      const x=(i+.5)*step/8;
      f.ring(cut,0xce9380,x,9.877,.076,.024,.039,8);
    }
  }else f.box(cut,honey,w/2,10.397,.089,w,.443,.517);
  for(let j=0;j<spans;j++){
    for(let k=0;k<3;k++){
      const x=(j+.5)*step+(k-1)*(step-.096)/3,vent=k===1&&(!main||j>0&&j<spans-1);
      const tint=.93+.059*Math.cos(3.15*j+1.34*k);
      f.arch('skim',ground,x,10.6,-.061,.504,1.98,.241,0,0,false);
      // Water runs down the recessed beds, lightest below the capitals.
      for(let n=0;n<12;n++){
        const u=x-.243+n*.0405;
        const streak=tint+.075*Math.sin(j*18+k*97+n*8);
        f.pane('skim',ground,u+.02025,11.49,-.058,.0405,1.674,[streak*.83,streak*.81,streak,streak]);
      }
      arch(f,cut,0x9c8667,x,10.6,12.337,.244,-.057,.244,.129,12);
      arch(f,cut,pale,x,10.6,12.337,.244,.129,.293,.129,12);
      if(vent){
        f.arch('boards',0x211e17,x,11.474,-.049,.218,.498,.108,0,0,false);
        arch(f,cut,paint,x,11.474,11.864,.11,-.048,.126,.007,10);
      }
      for(let i=0;i<5;i++){
        if(vent&&(i===2||i===3))continue;
        const y=10.65+.368*i;
        const a=Math.sin(47*i+31*k+7*j);
        flourish(f,x+.011*a,y,-.049,.407+.027*a,.339-.009*a,(j+k+i)%3?0xc9bea7:0xbbae9a);
        if(i%2)leaf(f,x,y+.176,-.046,.079,.174,0xc9bda7,a*.06);
      }
      const wide=k===0,u=wide?step*j:x-step/6+.016,a=wide?.272:.129;
      f.box(cut,0xdac8ad,u,11.43,.061,a,1.676,.194);
      f.pane('skim',body,u,11.43,.164,a-.03,1.59);
      if(wide){
        for(let i=0;i<4;i++){
          const y=10.67+i*.386;
          flourish(f,u,y,.17,.218,.284,paint);
          leaf(f,u,y+.197,.172,.067,.166,paint);
        }
      }else for(let i=0;i<8;i++){
        const y=10.682+i*.185;
        for(const s of [-1,1])leaf(f,u,y,.17,.029,.159,paint,s*a*.286);
      }
      f.box(cut,honey,u,12.304,.083,a+.081,.144,.264);
      f.box(cut,pale,u,12.39,.098,a+.126,.043,.306);
      flourish(f,u,12.441,.109,a+.172,.215,paint);
      for(const sign of [-1,1]){
        const p=[u+sign*.018,12.401];
        f.strip('skim',paint,p,[u+sign*.144,12.614],.123,.024);
        leaf(f,u+sign*.048,12.511,.121,.052,.119,paint,sign*.047);
      }
    }
  }
  if(main)f.box(cut,honey,w-.075,11.48,.045,.176,1.84,.227);
  course(f,w/2,w-.25,[[12.668,0],[12.72,.126,pale],[12.79,.128,main?rose:body],
    [13.019,.137,main?rose:body],[13.066,.185,main?rose:honey],[13.151,.205,main?rose:honey],[13.182,0,slate]]);
  for(let i=0;i<spans;i++){
    // GO Prešov's parapet detail shows paired sweeps meeting at a point,
    // a small outlet at the low point and broad shoulders by the finials.
    const top=(u,z)=>{
      const p=Math.abs(2*u-1);
      return [(i+u)*step,14.074+.156*p+.332*p*p+.317*p**4,z];
    };
    const middle=(i+.5)*step;
    f.ring('metal',slate,middle,14.021,.061,.047,.041,12);
    f.strip('skim',0x857766,[middle,14.01],[middle-.01,13.897],.031,.024);
    leaf(f,middle,13.57,.036,.105,.256,paint);
    for(let j=0;j<24;j++){
      const a=top(j/24,.021),d=top((j+1)/24,.021);
      f.quad('skim',0xbcae98,[a[0],13.085,.021],[d[0],13.085,.021],d,a,[.89,.89,.73,.73]);
      f.quad('metal',slate,a,d,top((j+1)/24,-.318),top(j/24,-.318));
      f.strip('metal',slate,a,d,.034,.054);
    }
    for(const s of [-1,1]){
      scroll(f,middle,13.229,s,i*2+s);
      leaf(f,middle+s*.61,13.887,.035,.082,.247,paint,s*.09);
      leaf(f,middle+s*.512,13.956,.037,.076,.154,paint,s*.128);
    }
  }
  // No. 86 owns the post on the shared chord endpoint.
  for(let i=0;i<(main?spans+1:spans);i++){
    const x=i*step;
    f.box(cut,0xbda98e,x,13.804,.026,.267,1.364,.298);
    f.pane('skim',body,x,13.811,.179,.158,1.127);
    for(let j=0;j<8;j++)for(const s of [-1,1])leaf(f,x,13.294+.121*j,.183,.033,.122,paint,s*.055);
    for(const s of [-1,1]){
      f.box(cut,0xb1a189,x+.206*s,14.572,.052,.163,.212,.211);
      f.ring(cut,honey,x+.211*s,14.648,.171,.129,.105,20);
      f.ring(cut,ochre,x+.211*s,14.648,.14,.066,.05,12);
      f.strip(cut,0xcdc1a8,[x+s*.146,13.301],[x+s*.243,14.646],.098,.075);
    }
    f.box(cut,0xc6b398,x,14.658,-.044,.367,.437,.465);
    f.box(cut,ochre,x,14.906,-.033,.51,.126,.561);
    f.box(cut,0xdacaaf,x,15.103,-.029,.334,.293,.456);
    f.box(cut,0xe5d5b7,x,15.247,-.027,.395,.067,.514);
    // Round hood over the square post, with a recessed lunette.
    f.arch('skim',0x97836c,x,15.25,.151,.443,.313,.217,0,0,false);
    arch(f,cut,pale,x,15.26,15.324,.168,.163,.232,.174,14);
    arch(f,'metal',slate,x,15.258,15.324,.258,.192,.258,-.337,14);
  }
}

// Simple brass strokes for the sign. Only the large lettering resolves at
// street distance. Do not invent legible plaque copy or temporary banners.
const letters={
  R:[[0,0,0,1,.76,1,1,.84,1,.63,.76,.49,0,.49],[.44,.49,1,0]],
  A:[[0,0,.5,1,1,0],[.21,.395,.79,.395]],
  Á:[[0,0,.5,1,1,0],[.21,.395,.79,.395],[.45,1.12,.74,1.36]],
  K:[[0,0,0,1],[1,1,0,.37],[.4,.61,1,0]],
  O:[[0,.19,0,.81,.21,1,.79,1,1,.81,1,.19,.79,0,.21,0,0,.19]],
  C:[[1,.82,.77,1,.21,1,0,.81,0,.19,.21,0,.77,0,1,.18]],
  I:[[.5,0,.5,1],[.14,1,.86,1],[.14,0,.86,0]],
  H:[[0,0,0,1],[0,.53,1,.53],[1,0,1,1]],
  P:[[0,0,0,1,.76,1,1,.84,1,.63,.76,.49,0,.49]],
  L:[[0,1,0,0,1,0]],
  S:[[1,.86,.78,1,.16,1,0,.8,.14,.61,.84,.44,1,.23,.82,0,.21,0,0,.15]],
  "'":[[.5,1.05,.41,.79]],
  M:[[0,0,0,1,.5,.42,1,1,1,0]],
  Ú:[[0,1,0,.17,.17,0,.83,0,1,.17,1,1],[.39,1.14,.68,1.39]],
  U:[[0,1,0,.17,.17,0,.83,0,1,.17,1,1]],
  Z:[[0,1,1,1,0,0,1,0]],
  E:[[1,1,0,1,0,0,1,0],[0,.5,.87,.5]]
};
function shield(f,x,y,z,w){
  f.pane(bronze,0x62472c,x,y,z,w,.84*w);
  for(const i of [-1,0,1])f.ring(bronze,0xf3c979,x+i*w*.263,y+w*.225,z+.003,.084*w,.025*w,8);
  for(const i of [0,1])f.pane(bronze,0xeccc87,x,y-w*(.03+.25*i),z+.004,w,w*.127);
}
// The enamel field above the oval is visible in 29987881 and 64025527.
// Resolve the quarters and bars, leaving the tiny devices and text schematic.
function enamel(f,x,y){
  f.box('skim',0xfffcf2,x,y,.022,.412,.531,.039);
  for(const s of [-1,1]){
    const u=x+s*.077;
    f.pane('skim',s<0?0x344b84:0xb13227,u,y+.129,.044,.154,.155);
    for(let i=-1;i<=1;i++)f.pane('skim',0xfac74d,u+.036*i,y+.131,.045,.02,.045-.012*Math.abs(i));
    const a=[x,y+.051,.044],b=[x+s*.154,y+.051,.044],c=[x+s*.132,y-.052,.044],d=[x,y-.127,.044];
    f.quad('skim',s<0?0xb13227:0x344b84,a,b,c,d);
    for(let i=0;i<3;i++)f.pane('skim',pale,x+s*(.073-.012*i),y+.02-.051*i,.046,.134-.028*i,.022);
  }
  for(const s of [-1,1])for(const t of [-1,1])f.ring('metal',ochre,x+s*.186,y+t*.244,.044,.006,.004,8);
}
// The number pair survives in both the 2017 threshold and 2020 oblique.
function address(f){
  const strokes={8:'abcdefg',6:'acdefg',2:'abdeg',9:'abcdfg',5:'acdfg'};
  const segments={a:[0,2,1,2],b:[1,2,1,1],c:[1,1,1,0],d:[1,0,0,0],
    e:[0,0,0,1],f:[0,1,0,2],g:[0,1,1,1]};
  for(const [i,str] of ['86','2985'].entries()){
    const x=4.788+i*.266,y=3.29,w=.252,ink=i?0x243255:0xb32835;
    f.box('skim',ink,x,y,.021,w,.186,.034);
    f.pane('skim',0xfffcfa,x,y,.039,w-.023,.164);
    for(const [j,digit] of [...str].entries()){
      const step=i?.05:.064,u=x+(j-str.length/2+.16)*step;
      const point=(p,q)=>[u+p*.68*step,y+(q-1)*.057];
      for(const key of strokes[digit]){
        const [a,b,c,d]=segments[key];
        f.strip('skim',ink,point(a,b),point(c,d),.042,.01);
      }
    }
  }
}
function signs(f){
  const x=9.47,y=2.55;
  address(f);
  enamel(f,9.324,3.38);
  const pt=(i,z)=>[x+.572*Math.cos(tau*i/48),y+.339*Math.sin(tau*i/48),z];
  for(let i=0;i<48;i++){
    const q=pt(i+1,.081);
    f.quad('burnishedSheet',0xc99a67,[x,y,.081],pt(i,.081),q,q);
    const lip=j=>[x+.555*Math.cos(tau*j/48),y+.322*Math.sin(tau*j/48),.094];
    f.quad(bronze,0xf0be86,pt(i,.081),q,lip(i+1),lip(i));
    f.quad(bronze,0x84623c,pt(i,.008),pt(i+1,.008),q,pt(i,.081));
  }
  f.box(bronze,0x775033,x,y+.231,.104,.218,.17,.046);
  shield(f,x,y+.231,.129,.214);
  for(const [i,ch] of [...'MÚZEUM'].entries()){
    const p=(a,k)=>[x+(i-2.5)*.144+(a[k]-.5)*.098,y-.142+a[k+1]*.153];
    for(const a of letters[ch])for(let j=2;j<a.length;j+=2)
      forged(f,bronze,0x573f30,p(a,j-2),p(a,j),.081,.026,.029);
  }
  for(const [i,v] of [2.062,2.481].entries()){
    const u=4.914;
    f.box(bronze,i?0xc79872:0xdfbb8e,u,v,.038,.504,.357,.065);
    // PO-WM-11490124. Cast titles, with the finer body type suggested
    // by broken lines of relief below the bilingual headings.
    shield(f,u-.172,v+.103,.076,.068);
    for(const side of [-1,1]){
      f.box(bronze,0x77543c,u,v+side*.174,.072,.498,.006,.005);
      f.box(bronze,0x967451,u+side*.248,v,.072,.005,.35,.005);
    }
    for(const [row,title] of (i?['RÁKOCIHO','PALÁC']:["RAKOCZI'S",'PALACE']).entries()){
      for(const [k,ch] of [...title].entries()){
        const point=(a,j)=>[u+.018+.024*(k-title.length/2)+.017*a[j],v+.116-row*.044+.024*a[j+1]];
        for(const a of letters[ch])for(let j=2;j<a.length;j+=2){
          f.strip(bronze,0x593a25,point(a,j-2),point(a,j),.076,.006);
          f.strip('burnishedSheet',0xf8ca88,point(a,j-2),point(a,j),.078,.003);
        }
      }
    }
    for(let j=0;j<8;j++){
      const n=j===7?4:9;
      for(let k=0;k<n;k++){
        const len=.041+.008*Math.sin(79*k+31*j);
        f.pane('burnishedSheet',0xe4bc87,u+(k-(n-1)/2)*.051,v+.016-j*.023,.075,len,.009);
      }
    }
  }
  f.box('metal',0x7f776e,8.65,1.261,.044,.162,.223,.078);
  f.pane('skim',pale,8.65,1.258,.087,.127,.18);
  for(let i=0;i<5;i++)f.box('metal',slate,8.65,1.29+i*.009,.089,.078,.004,.005);
  f.box('metal',0x9a958a,8.65,1.221,.091,.104,.045,.009);
  f.ring('metal',soot,8.676,1.222,.099,.013,.007);
  for(const i of [-1,1])for(const j of [-1,1])nail(f,8.65+i*.054,1.258+j*.077,.087,.005);
}
// Worn noses of the three threshold slabs. The chipped edge and staining
// are inferred from the doorway photograph, not individual surveyed chips.
function tread(f,x,w,back,front,bottom,top,c){
  const n=Math.ceil(w/.043);
  const profile=[[bottom,front-.02,.55],[bottom+.027,front-.02,.84],
    [top-.045,front-.02,1],[top-.032,front,.7],[top-.013,front,1],
    [top,front-.018,1],[top,front-.11,1],[top,back,1]];
  const section=i=>{
    const u=x+w*(i/n-.5),noise=Math.sin(u*173)*Math.cos(u*51);
    const loss=.015*Math.max(0,noise)**2;
    return profile.map(([y,z,t],j)=>{
      const edge=j>=3&&j<=5;
      return {p:[u,y-(edge?loss*.54:0),z-(edge?loss:0)],
        shade:t*(.89+.11*noise-(edge?loss*13:0))};
    });
  };
  let left=section(0);
  for(let i=1;i<=n;i++){
    const right=section(i);
    for(let j=1;j<profile.length;j++){
      const q=[left[j-1],right[j-1],right[j],left[j]];
      f.quad(cut,c,...q.map(v=>v.p),q.map(v=>v.shade));
    }
    left=right;
  }
  f.box(cut,c,x,(bottom+top-.01)/2,(front+back-.023)/2,w,top-bottom-.01,front-back-.023);
}
function portal(f,b){
  const x=centre,h=spring;
  // Concentric stone fillets continue down the jambs to the two foot blocks.
  const inset=.137;
  const section=[[1.206,-.176-inset],[1.206,.062,ochre],[1.248,.116,honey],[1.284,.131,pale],
    [1.315,.112,ochre],[1.35,.116,honey],[1.398,.151,honey],[1.44,.157,pale],[1.477,.076,ochre],[1.477,0,honey]];
  for(let i=1;i<section.length;i++){
    const [r,z]=section[i-1],[R,d,c]=section[i];
    arch(f,cut,c,x,.23,h,r,z,R,d,32);
    // Follow the actual section over the joints in the stone surround.
    for(const j of [0,4,8,12,20,24,28,32]){
      const pt=(k,r,z)=>[x+r*Math.cos(pi*k/32),h+r*Math.sin(pi*k/32),z+.001];
      f.quad(cut,0xaf8a69,pt(j-.027,r,z),pt(j-.027,R,d),pt(j+.027,R,d),pt(j+.027,r,z));
    }
  }
  for(const s of [-1,1]){
    // Foot blocks rest on the pavement at either side of the upper tread.
    f.box(cut,honey,x+s*1.353,.399,.039,.344,.719,.293);
    f.box(cut,0xe2c8a1,x+s*1.353,.77,.055,.37,.062,.297);
  }
  for(const [y,w,d] of [[3.932,.264,.226],[3.981,.244,.2],[4.215,.346,.256],[4.263,.391,.273]])
    f.box(cut,honey,x,y,d-.12,w,.07,.245);
  for(let j=0;j<8;j++){
    const pt=(s,k)=>[x+s*(.116+.0073*k),3.98+.029*k,.204+.00081*k*k];
    f.quad(cut,honey,pt(-1,j),pt(1,j),pt(1,j+1),pt(-1,j+1));
    for(const s of [-1,1]){
      const a=pt(s,j),b=pt(s,j+1);
      f.quad(cut,ochre,a,b,[b[0],b[1],.09],[a[0],a[1],.09]);
    }
  }
  // Two worn stone treads with a joint in the lower one.
  for(const s of [-1,1])
    tread(f,x+s*.861,1.714,.339,.81,.028,.199,s<0?0xded4bf:0xccc3ae);
  tread(f,x,2.537,-.177-inset,.403,.199,.336,0xe3dcd0);
  for(const s of [-1,1])f.box(cut,0xb8a98d,x+s*1.49,.113,.197,.44,.159,.308);
  signs(f);
  door(elevation(b,wall(0,-inset)),x,h);
}

function door(f,x,h){
  // Dark boarded door with an inset arched light, narrow rails and studs.
  f.arch(wood,0x713427,x,.316,-.179,2.426,3.637,1.203,0,0,false);
  // The vertical boarding continues above the curved frame.
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const a=x+s*(.002+i*.095),b=a+s*.095;
    const top=u=>h+Math.sqrt(1.2**2-(u-x)**2);
    f.quad(wood,0x75291e,[a,3.12,-.156],[b,3.12,-.156],[b,top(b),-.156],[a,top(a),-.156],
      1,[[3.12,a],[3.12,b],[top(b),b],[top(a),a]]);
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const u=.479+i*.196;
    // Clip each board to the curve of the arch. Square ends give a
    // staircase of pale gaps above the two outer studs in raking light.
    const a=x+s*u-.096,b=x+s*u+.096;
    const top=p=>h+Math.sqrt(1.20**2-(p-x)**2);
    const dye=[0x813129,0x752c29,0x612723,0x532421][i];
    f.quad(wood,dye,[a,.306,-.134],[b,.306,-.134],[b,top(b),-.134],[a,top(a),-.134],
      [.64,.75,.88,.71],[[.306,a],[.306,b],[top(b),b],[top(a),a]]);
    const rows=i===0?[.626,.93,1.23,1.535,2.13,2.43,2.72]:[1.014,2.72];
    for(const y of rows)nail(f,x+s*(i?u:.521),y,-.132,.031);
  }
  for(const s of [-1,1])nail(f,x+s*.196,.715,-.109,.034);
  // Continuous curved timber behind the nail heads in the fan.
  arch(f,wood,0x773022,x,.318,h-.003,.46,-.132,.685,-.132,32);
  for(const r of [.378,.428,.681,.749]){
    arch(f,wood,r<.5?0x7b3024:0x58261e,x,.318,h-.003,r,-.10,r+.036,-.099);
    arch(f,wood,0x7b3220,x,.318,h-.003,r+.036,-.099,r+.048,-.139);
  }
  for(let i=1;i<6;i++){
    const a=i*pi/6;
    nail(f,x+.521*Math.cos(a),h+.521*Math.sin(a),-.132,.032);
  }
  f.arch('glass',0x3e464a,x,.855,-.133,.738,2.279,.369,0,0,false);
  lattice(f,x,.863,-.102,.728,2.249,true);
  f.box(wood,0x722618,x,.59,-.138,.782,.535,.043);
  f.box(wood,0x511812,x,.359,-.105,.776,.063,.04);
  // A flat recessed kick panel is captured between the two cross rails.
  for(const s of [-1,1])f.box(wood,0x8a2c1b,x+s*.346,.596,-.095,.048,.453,.035);
  f.pane(wood,0x692116,x,.597,-.109,.638,.414,[.7,.7,.82,.82]);
  f.box(wood,0x301d17,x,.839,-.105,.801,.043,.042);
  for(const s of [-1,1]){
    // Slender lever on a tapered escutcheon. The pin and circular rose
    // stand forward of both the iron diamond grille and the latch plate.
    const u=x+s*.446;
    f.box('metal',0x30231e,u,1.885,-.064,.071,.248,.061);
    for(const sign of [-1,1]){
      const y=1.885+sign*.122;
      f.ring('metal',0x594636,u,y,-.026,.028,.034,16);
      nail(f,u,y,-.019,.009);
    }
    f.ring(bronze,0x966631,u,1.926,-.025,.037,.019,20);
    const p=(j,t,r,z)=>[u+s*t,1.926+r*Math.cos(j*tau/14),z+r*Math.sin(j*tau/14)];
    const sections=[[-.019,.021,.065],[.025,.023,.069],[.034,.015,.073],
      [.089,.014,.076],[.124,.021,.075],[.146,.018,.066],[.153,0,.062]];
    f.box('metal',0x735132,u,1.926,.019,.031,.032,.102);
    for(let j=0;j<14;j++)for(let k=1;k<sections.length;k++){
      const a=sections[k-1],d=sections[k];
      f.quad('burnishedSheet',0xba8955,p(j,-a[0],a[1],a[2]),p(j+1,-a[0],a[1],a[2]),
        p(j+1,-d[0],d[1],d[2]),p(j,-d[0],d[1],d[2]));
    }
  }
  for(const y of [1.72,1.968])f.box('metal',0x28231f,x,y,-.071,.818,.027,.041);
  // The panel sits behind the grille. The diamonds continue in front.
  f.pane('metal',0x191915,x,1.84,-.123,.699,.214);
}

function base(f,l,r,vents){
  const joints=[l,...vents.flatMap(u=>[u-.273,u+.273]),r];
  for(let j=1;j<joints.length;j++){
    const a=joints[j-1],b=joints[j],u=(a+b)/2;
    if(j%2===0){
      f.pane('metal',0x251f1a,u,.246,.008,b-a,.414);
      for(let i=0;i<4;i++)f.box('metal',0x675447,u,.101+.079*i,.091,b-a,.022,.03);
    }else{
      const n=Math.ceil((b-a)/1.176),w=(b-a)/n;
      for(let i=0;i<n;i++)f.box(cut,(i+j)%3?0xbfae95:0xcab59b,a+(i+.5)*w,.209,.058,w-.007,.444,.119);
    }
    f.box(cut,honey,u,.46,.066,b-a-.003,.066,.143);
  }
}

export function palace(b,w){
  const f=elevation(b),id='landmark.sk.presov.palac';
  b.part(id+'.front');
  f.box('render',lime,w/2,5.078,-5.28,w,10.156,9.44);
  hip(f,'clay',0x985041,w/2,-5.1,w,9.72,10.12,2.42,13);
  // Lay out each wall around the actual apertures. The shallow backing
  // remains behind every frame, never between the glass and the viewer.
  const l=centre-1.206,r=centre+1.206;
  for(const [left,right,windows] of [[0,l,[[1.21,1],[3.26,1]]],[r,w,[[11.38,2],[15.38,2]]]]){
    let from=left;
    for(const [x,n] of windows){
      const a=x-(1.02*n-.16)/2,d=2*x-a;
      plaster(f,from,a,0,5.68);
      plaster(f,a,d,0,1.18);
      plaster(f,a,d,2.9,5.68);
      lower(f,x,n);
      from=d;
    }
    plaster(f,from,right,0,5.68);
  }
  shoulder(f,lime,centre,spring,1.206,5.68);
  base(f,0,centre-1.501,[2.31,5.064]);
  base(f,centre+1.501,w,[11.38,15.38]);
  upperWall(f,0,w,[6.013,6.699,7.385,13.04,13.723],3);
  plaster(f,0,w,8.72,10.238);
  for(const x of [.052,w-.052]){
    f.box('metal',0x7a7066,x,5.074,.057,.082,10.148,.093);
    for(let j=0;j<5;j++)f.box('metal',slate,x,.532+j*2.02,.062,.109,.054,.114);
  }
  b.part(id+'.portal');
  portal(f,b);
  b.part(id+'.oriels');
  oriels.forEach((x,i)=>oriel(b,x,i));
  b.part(id+'.attic');
  attic(b,w,9,true);
}
