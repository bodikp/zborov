// Additional relief for the painted figures in the Košice finish study.
// All dimensions are fractions of the previously allocated statue height.
// The folds, faces, embroidery and hand positions are inferred at aisle scale.
const {sin,cos,PI}=Math;
const tau=2*PI,brass=0xe1a348,skin=0xe6b490,hair=0x68402d;

export function drapery(f,x,y,z,h,pigment,side=1,pendant=false){
  const phase=8.73*x+5.12*y+z;
  const pose=sin(phase)<0?-1:1;
  const turn=pendant?-.16:sin(phase*1.32)*.42;
  const P=(u,v,w)=>[x+h*side*(u*cos(turn)+w*sin(turn)),y+h*v,z+h*side*(w*cos(turn)-u*sin(turn))];
  const panel=(c,a,b,d,e)=>f.quad(c===brass?'burnishedSheet':'polychrome',c,P(...a),P(...b),P(...d),P(...e));
  // Closed cross sections with a changing phase, so gathers soften where
  // they are pulled taut. Keep the gilt hem on the same folded surface.
  function loft(rows,n,phaseOffset=0){
    const point=([v,u,w,a,b,,fold=0],j)=>{
      const t=tau*j/n,k=phaseOffset+t*7+3.5*v;
      const pleat=1+fold*(sin(k+.6*sin(t-v))+.44*cos(k*2.0+t));
      return [u+a*sin(t)*pleat,v,w+b*cos(t)*pleat];
    };
    for(let j=0;j<n;j++)for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      panel(b[5],point(a,j),point(a,j+1),point(b,j+1),point(b,j));
    }
  }
  function oval(c,u,v,w,a,b,d,n=10){
    loft(Array.from({length:7},(_,i)=>{
      const t=(i/6-.5)*PI;
      return [v+b*sin(t),u,w,a*cos(t),d*cos(t),c];
    }),n);
  }
  function limb(c,a,b,r1,r2){
    const [u,v,w]=a,[du,dv,dw]=b.map((x,i)=>x-a[i]);
    const d=Math.hypot(du,dv),l=Math.hypot(du,dv,dw);
    const section=(t,i)=>{
      const angle=i*tau/9,r=t?r2:r1;
      return [u+t*du+r*(cos(angle)*dv/d+sin(angle)*du*dw/(l*d)),
        v+t*dv+r*(-cos(angle)*du/d+sin(angle)*dv*dw/(l*d)),
        w+t*dw-r*sin(angle)*d/l];
    };
    for(let i=0;i<9;i++)panel(c,section(0,i),section(0,i+1),section(1,i+1),section(1,i));
  }
  const lean=.035*pose;
  const silk=pendant?0x303e62:0x8b2821;
  loft([[.021,-lean,0,.003,.003],[.023,-lean,0,.172,.103,pigment,.14],
    [.036,-lean,0,.168,.106,brass,.14],[.058,-lean,0,.162,.104,pigment,.14],
    [.066,-lean,0,.155,.104,brass,.14],[.175,-lean,0,.144,.112,pigment,.156],
    [.355,-lean,.019,.117,.099,pigment,.139],[.469,-lean/3,.004,.104,.086,pigment,.114],
    [.581,0,0,.094,.083,pigment,.11],[.604,0,0,.099,.085,brass,.09],
    [.706,0,0,.137,.091,pigment,.072],[.749,0,0,.147,.079,pigment,.04],
    [.775,0,0,.123,.073,pigment],[.804,0,0,.058,.043,brass],
    [.859,0,0,.037,.041,skin]],36,phase);
  const mantle=(t,s)=>[
    pose*(.139-.278*t+.015*sin(PI*t)),
    .743-.247*t-s*(.185+.161*t)-(.057+.094*s)*sin(t*PI),
    .061+.078*sin(t*PI)+.019*cos(4.7*PI*s+1.7*t)+.013*sin(4*t)];
  for(let i=0;i<14;i++)for(let j=0;j<18;j++){
    const m=(k,l)=>mantle((i+k)/14,(j+l)/18);
    panel(j===0||j===17?brass:silk,m(0,0),m(1,0),m(1,1),m(0,1));
  }
  oval(hair,.012*pose,.894,-.011,.083,.104,.071,14);
  oval(skin,.012*pose,.884,.038,.061,.079,.065,16);
  oval(skin,.012*pose,.879,.1,.01,.017,.015);
  for(const s of [-1,1]){
    oval(hair,.012*pose+s*.024,.893,.098,.012,.003,.003);
    for(let j=0;j<3;j++)oval(hair,.012*pose+s*(.063+j*.009),.867-j*.011,.031-j*.018,.019,.077,.02);
    const upper=[s*.102,.736,.018],elbow=[s*.141,.562,.062];
    const hand=[s*(pendant?.107:.042),s===pose?.639+.058*sin(phase):.485,.152];
    limb(pigment,upper,elbow,.063,.049);
    oval(pigment,...elbow,.052,.053,.055);
    limb(pigment,elbow,hand,.048,.035);
    limb(brass,hand.map((q,i)=>q*.84+.16*elbow[i]),hand,.04,.039);
    oval(skin,...hand,.026,.038,.032);
  }
  oval(0x994c39,.012*pose,.853,.098,.016,.003,.004);
  if(pendant||pigment===0xd5a349){
    loft([[.939,0,0,.081,.078],[.957,0,0,.084,.08,brass],[.987,0,0,.104,.09,brass,.06]],20);
  }
  f.ring('burnishedSheet',brass,x,y+.904*h,z-.066*side*h,.109*h,.011*h,28);
}

// Two painted faces on the central medallion, including both small figures.
export function medallionGroup(f,y){
  for(const s of [-1,1]){
    drapery(f,0,y-.884,.064*s,1.91,0xa82b22,s,true);
    drapery(f,.287*s,y+.054,.293*s,.527,0xf1ce8b,s);
    f.box('burnishedSheet',brass,-s*.396,y+.164,s*.334,.027,.996,.028);
    f.ring('burnishedSheet',brass,-s*.396,y+.685,s*.334,.061,.017,16);
  }
  f.ring('burnishedSheet',brass,0,y-.94,0,.132,.07,24);
}
