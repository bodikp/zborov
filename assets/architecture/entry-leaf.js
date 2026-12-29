import {sample} from './resolve.js';

// Recessed fields with mitred bevels. All dimensions are relative to
// the face of the closed leaf, independently of the wall thickness.
function field(t,wood,x,y,w,h){
  const inset=.022;
  const rim=(u,v,d)=>[[-u,-v],[u,-v],[u,v],[-u,v]].map(([a,b])=>[x+a,y+b,d]);
  const base=rim(w/2,h/2,-.068);
  const outer=rim(w/2,h/2,-.043),inner=rim(w/2-inset,h/2-inset,-.061);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    t.quad('casement',wood,base[i],base[j],outer[j],outer[i],.78);
    t.quad('casement',wood,outer[i],outer[j],inner[j],inner[i],[1,1,.65,.65]);
  }
  t.quad('joinery',wood,...inner,[.88,.88,.72,.72]);
}

export function entryLeaf(t,{entryStyle,w,h,seed},wood,depth){
  const leaf=t.at(0,0,.09-depth);
  const narrow=entryStyle==='narrow',top=entryStyle==='toplight';
  const width=w*(narrow?.27:.61),height=h*(narrow?.57:top?.20:.34);
  const cy=h*(narrow?.12:top?.31:.205),cx=narrow?-w*.19:0;
  const light=leaf.at(cx,cy,0);
  leaf.box('joinery',wood,0,0,-.076,w-.085,h-.08,.022);
  for(const sign of [-1,1]){
    leaf.box('joinery',wood,sign*(w/2-.103),0,-.062,.11,h-.094,.039);
    leaf.box('joinery',wood,0,sign*(h/2-.106),-.062,w-.316,.117,.039);
    light.box('joinery',wood,sign*(width/2+.012),0,-.004,.03,height+.058,.039);
    light.box('joinery',wood,0,sign*(height/2+.012),-.004,width,.03,.039);
  }
  light.box('casement',wood,0,0,-.044,width+.082,height+.085,.054);
  // A pressed privacy light has a smooth exterior. The vertical
  // ribs on the inside scatter the view into a dark hallway.
  const ribs=Math.ceil(width/.019),pitch=width/ribs;
  const tint=sample(seed,'privacy')<.36?0x786449:0x425055;
  for(let i=0;i<ribs;i++){
    const l=i*pitch-width/2,r=l+pitch;
    const tone=.64+.19*sample(seed,'rib/'+i);
    const edge=(a,b,d,e,k)=>light.quad('glass',tint,
      [a,-height/2,d],[b,-height/2,e],[b,height/2,e],[a,height/2,d],
      [.42*k,.42*k,k,k]);
    edge(l,l+pitch*.46,-.016,-.012,tone);
    edge(l+pitch*.46,r,-.012,-.016,tone*.67);
  }
  light.pane('glazing',0x8ea6b1,0,0,-.003,width,height);
  for(const sign of [-1,1]){
    light.box('plain',0x25211f,sign*(width/2-.007),0,0,.012,height,.011);
    light.box('plain',0x25211f,0,sign*(height/2-.007),0,width,.012,.011);
  }
  if(narrow){
    for(const k of [-1,1])light.box('joinery',wood,0,k*height/6,.001,width,.037,.026);
    field(leaf,wood,w*.135,cy,w*.31,height+.04);
  }else if(!top)light.box('joinery',wood,0,0,.001,.037,height,.026);
  const low=-h/2+.165,high=cy-height/2-.082;
  const span=w-.316,rows=top?2:1,cols=narrow?1:2;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    field(leaf,wood,span*((i+.5)/cols-.5),low+(high-low)*(j+.5)/rows,
      span/cols-.017,(high-low)/rows-.025);
  }
  const latch=w/2-.112,y=Math.min(1,h*.47)-h/2;
  const metal=sample(seed,'hardware')<.5?0x957850:0x777776;
  leaf.box('enamel',metal,latch,y-.035,-.026,.052,.213,.04);
  leaf.pipe('metal',0x302821,[latch,y-.085,-.007],[latch,y-.085,.003],.012,8);
  leaf.pipe('metal',metal,[latch,y,-.009],[latch,y,.043],.015,10);
  leaf.box('enamel',metal,latch-.054,y,.042,.133,.023,.025);
  leaf.box('enamel',0x8b8274,0,-h/2+.1,-.034,w-.145,.079,.017);
  t.box('casement',0x5c5551,-w/2-.084,-.015,.04,.067,.123,.085);
  t.pipe('enamel',0xe5d4b3,[-w/2-.084,-.015,.081],[-w/2-.084,-.015,.09],.018,8);
}
