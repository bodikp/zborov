// St Michael, south of the cathedral. MP-180 way 25720528. Distances
// along and across the nave from the middle of the west porch, in metres.
import {elevation,wall,hip} from './stonework.js';
import {moulding,ogee} from './gothic.js';

export const michaelId='landmark.sk.kosice.ke-michael';
export const chapelFrame=wall(50.12,34.28,-.206);
const lime=0xe8e1cd,stone=0xb3a38c,edge=0xd5caba,grey=0x897e71,iron=0x303334;
const id=(b,s)=>b.part(michaelId+'.exterior.'+s);
const naveWidth=9.54,half=naveWidth/2,top=23.35,run=4.95,spring=top-1.8*run;
const dressed='dressedCourse',ashlar='bandStone',pi=Math.PI;

function flank(g,w){
  g.box('skim',lime,0,7.23,0,w,14.35,.21);
  for(const [y,h,d,c] of [[.44,.82,.18,grey],[.97,.135,.29,edge],[2.95,.15,.26,stone],[13.91,.22,.27,stone],[14.12,.16,.389,edge]])
    g.box(ashlar,c,0,y,.161,w+.024,h,d);
  const breadth=Math.min(2.146,w*.55),height=8.41;
  g.arch('glass',iron,0,4.98,.139,breadth,height,2.022,.206,stone);
  g.box(ashlar,edge,0,4.97,.248,breadth+.659,.23,.442);
  for(const s of [-1,1]){
    const path=t=>[s*(breadth*.5+.211)*(Math.cos(t*pi/3)*2-1),11.365+2.55*Math.sin(t*pi/3)];
    moulding(g,ashlar,edge,path,.202,.094);
    for(let k=0;k<2;k++)g.box(ashlar,k?edge:stone,s*(breadth*.5+.163*k),8.149,.196,.128,6.452,.213);
    g.arch('glass',0x253039,breadth*.241*s,4.98,.164,breadth*.44,7.178,.977,.087,edge);
  }
  for(let i=1;i<11;i++)g.pane('metal',iron,0,4.98+i*.622,.231,breadth,.032);
  for(const s of [-1,1]){
    const hood=t=>[s*(breadth*.5+.228)*(2*Math.cos(t*pi/3)-1),11.368+2.627*Math.sin(t*pi/3)];
    moulding(g,ashlar,lime,hood,.277,.049,16);
    const branch=t=>[s*.081*breadth*Math.sin(t*pi),11.389+.625*t];
    moulding(g,ashlar,edge,branch,.288,.037,12);
    g.box(ashlar,stone,s*(breadth*.5+.168),11.365,.244,.302,.132,.338);
  }
  g.box(ashlar,stone,0,8.266,.264,.117,6.663,.215);
  g.ring(ashlar,edge,0,12.437,.26,.358,.095,20);
}

function buttress(f,u,sign){
  for(const [lo,hi,depth,width] of [[.055,2.82,1.997,1.124],[2.82,7.149,1.722,1.053],[7.149,11.739,1.409,.974]]){
    f.box(dressed,stone,u,(lo+hi)/2,sign*(half+depth/2-.068),width,hi-lo,depth);
    f.box(ashlar,edge,u,hi-.046,sign*(half+depth/2),width+.155,.157,depth+.157);
    const p=(s,d)=>[u+s*width*.554,hi+.39*(1-d),sign*(half+depth*d)];
    f.quad(ashlar,stone,p(-1,0),p(1,0),p(1,1),p(-1,1));
  }
  const g=elevationFrame(f,u,sign*half,sign);
  for(const t of [-1,1]){
    g.strip(ashlar,grey,[0,12.385],[t*.6,11.739],1.368,.116);
    const a=[t*.6,11.739,1.412],b=[0,12.385,1.412];
    if(t>0)g.quad(dressed,stone,a,b,[-t*.6,11.739,1.412],[-t*.6,11.739,1.412]);
  }
}
function elevationFrame(f,u,z,sign){
  return {strip:(m,c,a,b,d,w)=>f.strip(m,c,[u+a[0],a[1]],[u+b[0],b[1]],z+sign*d,w),
    quad:(m,c,...pts)=>f.quad(m,c,...pts.map(([x,y,d])=>[x+u,y,z+sign*d]))};
}

function west(batch){
  const g=elevation(batch,(u,y,d)=>chapelFrame(1.97-d,y,u));
  id(batch,'west.portal');
  g.box('skim',lime,0,7.231,0,9.53,14.38,.216);
  for(const [h,w,c] of [[14.362,9.61,stone],[3.44,9.61,edge],[.421,9.67,grey]])g.box(ashlar,c,0,h,.15,w,h<1?.741:.142,.237);
  for(const t of [-1,1]){
    const p=r=>[t*half*(1-r),14.4+8.95*r,.109];
    g.quad(dressed,stone,p(0),p(1),[0,14.4,.109],[0,14.4,.109]);
    // Deep recess beneath the bell stage. Bring the crown and both
    // spandrels forward above the tall west opening.
    const arc=v=>[t*3.494*(2*Math.cos(v*pi/3)-1),7.115+6.226*Math.sin(v*pi/3)/.8660254];
    for(let i=1;i<=18;i++){
      const a=arc((i-1)/18),b=arc(i/18);
      g.quad(dressed,grey,[...a,.084],[...b,.084],[...b,1.443],[...a,1.443]);
      g.quad(dressed,stone,[...a,1.443],[...b,1.443],[b[0],14.724,1.443],[a[0],14.724,1.443]);
    }
    for(const [d,w,c] of [[1.451,.179,grey],[1.597,.092,edge],[1.26,.112,stone]])
      moulding(g,ashlar,c,arc,d,w,18);
    g.box(dressed,stone,t*3.796,7.337,.841,.73,14.685,1.684);
    g.box(dressed,stone,t*3.792,3.488,.947,1.043,6.985,1.914);
    g.box(ashlar,edge,t*3.792,7.009,.951,1.248,.244,2.139);
    g.box(ashlar,grey,t*3.768,.388,.978,1.238,.736,2.036);
    g.arch(dressed,grey,t*2.13,4.938,.152,.892,3.41,.922,.129,edge);
    g.box(ashlar,edge,t*2.13,6.13,.237,.391,1.719,.241);
    g.strip(ashlar,grey,[t*1.438,4.604],[0,8.509],.308,.224);
    g.box(ashlar,edge,t*1.224,3.114,.213,.217,5.974,.31);
    for(const a of [-1,1]){
      g.strip(ashlar,stone,[t*2.13+a*.571,7.911],[t*2.13,8.808],.291,.13);
    }
    for(const y of [2.55,4.72,6.7,8.144,10.27,12.19,13.979])
      g.box(ashlar,grey,t*4.537,y,.143,.488,.392,.209);

    const tri=[t*4.193,14.963,1.406],cap=[t*1.818,20.62,1.406],root=[0,14.963,1.406];
    g.quad(dressed,stone,tri,cap,[0,20.62,1.406],root);
    g.quad(ashlar,grey,tri,cap,[cap[0],cap[1],0],[tri[0],tri[1],0]);
    g.strip(ashlar,edge,tri,cap,1.495,.126);
    g.arch('glass',iron,t*2.373,15.345,1.44,.725,1.864,.655,.108,grey);
  }
  for(const [h,d] of [[14.63,.23],[14.915,.164]])g.box(ashlar,edge,0,h,.779,8.372,d,1.712);
  g.arch('joinery',0x341f18,0,.139,.216,1.967,4.58,1.631,.181,grey);
  g.arch('glass',0x1c1714,0,.13,.25,1.495,3.574,1.329,.09,stone);
  g.arch(dressed,grey,0,4.819,.197,1.229,2.094,1.38,.124,stone);
  g.ring('glass',iron,0,10.35,.155,.561,1.12,32);
  for(let i=0;i<8;i++){
    const a=pi*i/4;
    g.ring(ashlar,grey,.614*Math.cos(a),10.35+.614*Math.sin(a),.208,.237,.057);
  }
  for(const [r,w] of [[1.013,.165],[1.185,.11]])g.ring(ashlar,stone,0,10.35,.251,r,w,32);
  // The two glazed shoulders run down to the gable cornice.
  for(const s of [-1,1]){
    const a=[s*1.617,15.312,1.437],b=[s*3.631,15.312,1.437],c=[s*1.617,18.64,1.437];
    g.quad('glass',0x343c43,a,b,c,c);
    g.strip(ashlar,edge,b,c,1.493,.142);
    for(let k=0;k<4;k++){
      const x=s*(1.79+k*.457),h=2.94-k*.771;
      g.box(ashlar,stone,x,15.31+.5*h,1.495,.096,h,.124);
    }
  }
  g.arch('glass',iron,0,15.194,1.457,1.627,4.339,1.34,.209,stone);
  g.box(ashlar,stone,0,16.767,1.525,.168,2.595,.16);
}

function turret(batch,f){
  id(batch,'west.belfry');
  f.box(dressed,stone,2.45,20.621,0,3.98,11.224,3.758);
  for(const y of [20.6,25.938,26.22])f.box(ashlar,edge,2.45,y,0,4.214,.225,4.029);
  for(let i=0;i<4;i++){
    const a=i*pi/2,r=i%2?1.99:1.879;
    const g=elevation(batch,(x,y,d)=>chapelFrame(2.45+Math.cos(a)*x-Math.sin(a)*(d+r),y,
      Math.sin(a)*x+Math.cos(a)*(d+r)));
    g.arch('glass',iron,0,21.096,.05,1.444,4.258,1.28,.218,grey);
    g.box(ashlar,stone,0,22.617,.177,.145,3.114,.17);
    for(const t of [-1,1]){
      g.arch('glass',0x283340,t*.326,21.173,.127,.619,3.116,.764,.082,edge);
      ogee(g,ashlar,edge,t*.326,23.461,.251,.626,.723,.054);
      for(let j=1;j<=4;j++)g.box('metal',iron,t*.335,21.153+j*.537,.211,.548,.026,.035);
    }
    g.ring(ashlar,edge,0,24.628,.159,.287,.094,18);
    for(const s of [-1,1]){
      const x=1.575*s;
      g.box(ashlar,stone,x,23.396,.086,.293,5.372,.233);
      g.arch(dressed,grey,x,24.655,.161,.441,.817,.428,.062,edge);
    }
  }
  id(batch,'roof.belfry');
  const g=elevation(batch,(u,y,d)=>chapelFrame(2.45-d,y,u));
  hip(g,'clay',0x62534b,0,0,4.359,4.321,26.298,3.103,3.29);
  for(const s of [-1,1]){
    f.box('metal',iron,2.45,29.896,s*1.65,.109,1.227,.108);
    f.box('metal',iron,2.45,30.35,s*1.65,.128,.093,.722);
    g.ring('metal',iron,s*1.65,30.233,0,.188,.132);
  }
}

export function buildStMichaelChapel(batch){
  const f=elevation(batch,chapelFrame);
  id(batch,'nave.flanks');
  const bays=[1.942,7.319,11.783,15.652];
  for(const sign of [-1,1]){
    for(let i=1;i<bays.length;i++){
      const x=(bays[i-1]+bays[i])*.5;
      flank(elevation(batch,(u,y,d)=>chapelFrame(x+u,y,sign*(half+d))),bays[i]-bays[i-1]);
    }
    for(const u of [3.015,7.319,11.783,15.652])buttress(f,u,sign);
  }
  id(batch,'choir.apse');
  const rim=[[15.652,-half],[18.342,-3.121],[19.42,-.022],[18.321,3.189],[15.652,half]];
  for(let i=1;i<rim.length;i++){
    const [x,z]=rim[i-1],[p,q]=rim[i],a=Math.atan2(q-z,p-x);
    const side=wall((x+p)*.5,(z+q)*.5,a);
    flank(elevation(batch,(u,y,d)=>chapelFrame(...side(u,y,-d))),Math.hypot(p-x,q-z));
    const ridge=[14.59,top,0],eave=([u,v])=>[u,spring,v];
    f.quad('diamondSlate',0xffffff,eave(rim[i-1]),eave(rim[i]),ridge,ridge);
  }
  id(batch,'roof.nave');
  for(const s of [-1,1]){
    const a=[1.81,spring,s*run],b=[15.652,spring,s*run],c=[14.59,top,0],d=[1.81,top,0];
    f.quad('diamondSlate',0xffffff,...(s<0?[b,a,d,c]:[a,b,c,d]));
    f.quad('diamondSlate',0xffffff,b,[15.652,spring,s*half],c,c);
    f.box('metal',iron,8.731,spring,s*run,13.919,.146,.132);
  }
  f.box(ashlar,grey,8.222,top,0,12.764,.12,.152);
  f.box('metal',iron,14.59,23.863,0,.075,1.158,.083);
  id(batch,'north.sacristy');
  f.box('skim',lime,12.49,4.635,-6.613,6.316,9.271,3.872);
  hip(f,'diamondSlate',0x8a7b72,12.49,-6.613,6.534,4.128,9.241,3.429,4.274);
  west(batch);
  turret(batch,f);
}
