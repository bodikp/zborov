// Local origin at the top of the door opening, +Z away from the wall.
// A folded metal hood drains forward. Its brackets bear on the wall,
// independent of the ground level at either side of the landing.
export function entryCanopy(t,{span,depth,clearance,tone}){
  const half=span/2,iron=0x52483e;
  const back=Math.min(.52,clearance-.034),front=Math.max(.112,back-.19);
  const y=z=>back+(front-back)*z/depth;
  const cap=[[-half,back,0],[-half,front,depth],[half,front,depth],[half,back,0]];
  const base=cap.map(([x,h,z])=>[x,h-.052,z]);
  t.quad('enamel',tone,...cap);
  t.quad('joinery',0x896b4e,...base.slice().reverse());
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    t.quad('enamel',tone,cap[i],base[i],base[j],cap[j]);
  }
  t.box('enamel',tone,0,back+.01,.014,span,.044,.03);
  t.box('enamel',iron,0,front-.052,depth,span+.018,.025,.021);
  const panels=Math.ceil(span/.52);
  for(let i=1;i<panels;i++){
    const x=span*i/panels-half;
    t.pipe('enamel',tone,[x,back,.01],[x,front,depth],.012,4);
  }
  for(const side of [-1,1]){
    const x=side*(half-.11),end=depth-.085;
    t.box('enamel',iron,x,back-.38,.023,.082,.68,.052);
    t.pipe('enamel',iron,[x,y(.02)-.07,.02],[x,y(end)-.07,end],.034,6);
    const foot=end*.85;
    t.pipe('enamel',iron,[x,back-.66,.042],[x,y(foot)-.07,foot],.024,6);
    for(const drop of [.17,.58])t.pipe('metal',0x8f8a82,[x,back-drop,.046],[x,back-drop,.065],.015,6);
  }
}

// Local origin at the tie beam. The jambs bear on stone pads outside
// the treads. Return the two slopes into the wall under the main roof.
export function porchGable(t,{span,height,cover,wall,paint}){
  const half=span/2,peak=half*.65,timber=0x604936;
  t.box('joinery',timber,0,0,1.08,span,.14,.16);
  t.box('boards',0x776451,0,.055,.56,span,.052,1.11);
  const apex=[0,peak,1.14];
  t.quad(wall,paint,[-half,.05,1.14],[half,.05,1.14],apex,apex);
  for(const side of [-1,1]){
    const x=side*(half-.09);
    t.box('ashlar',0x736557,x,.01-height,1.08,.235,.43,.235);
    t.box('joinery',timber,x,-height/2+.04,1.08,.134,height-.18,.14);
    t.pipe('joinery',timber,[x,-.42,1.08],[x-side*.38,-.03,1.08],.058,4);
    const edge=side*(half+.11);
    const a=[edge,.04,1.31],b=[edge,.04,0],c=[0,peak+.12,0],d=[0,peak+.12,1.31];
    t.quad(cover,0x68554a,...(side===1?[a,b,c,d]:[d,c,b,a]));
    t.pipe('boards',timber,a,d,.066,4);
    t.box('boards',timber,edge,0,.655,.047,.108,1.31);
  }
}
