// Alžbetina axis. KE-WM-11314642 and KE-WM-11395408 for the elevation,
// KE-WM-57760237 for the layers and the blind stone behind the arcade.
import {identify} from './ke-elisabeth-parts.js';
import {upperWestLight,recessedBay,quatrefoilRail,crocketedSpire} from './ke-elisabeth-bays.js';
import {moulding,cuspedArch,piercedLozenge,floralBoss,drapedFigure} from './gothic.js';

const stone='carvedStone',base=0xa99982,pale=0xd4c8b4,trim=0xe7dcc7;
const {PI,cos,sin}=Math;

function westTracery(f,span,spring,rise,z){
  const pitch=span/upperWestLight.lights;
  for(const i of [-1.5,-.5,.5,1.5])cuspedArch(f,i*pitch,spring-.159,z,pitch,.448,.071);
  // The seven lobed openings correspond to the leaded fields on the
  // organ side. The carved rim encloses the same outline as foilLight.
  for(const [x,y,r,n,rotation] of upperWestLight.foils){
    const outline=t=>{
      const a=t*2*PI,d=r*(.944+.192*cos(a*n));
      return [x+d*sin(a+rotation),y+d*cos(a+rotation)];
    };
    moulding(f,stone,pale,outline,z+.041,.073,n*12);
  }
  for(const s of [-1,1]){
    const branch=t=>[s*(span/2)*(1-t),spring+.344+.589*sin(t*PI)+.165*t];
    moulding(f,stone,trim,branch,z,.057,18);
    const leaf=t=>[s*(.525+1.529*t),spring+1.868-.552*t+.462*sin(PI*t)];
    moulding(f,stone,pale,leaf,z,.063,16);
    const stem=t=>[s*(.562-.562*t*t),spring+1.256+(rise-1.256)*t];
    moulding(f,stone,trim,stem,z,.062,14);
    for(const j of [-1,1])floralBoss(f,stone,base,s*.228,20.758+j*.228,z+.113,.136,5);
  }
}

export function westWindow(batch,f){
  identify(batch,'exterior.west.window');
  const width=10.71,lo=13.1,hi=23.4;
  recessedBay(f,{...upperWestLight,width,lo,hi,depth:.56},westTracery);
  f.pane('dressedCourse',base,0,(lo+hi)/2,-.66,width,hi-lo);
  for(const s of [-1,1]){
    f.box('dressedCourse',base,s*width/2,(lo+hi)/2,-.33,.041,hi-lo,.66);
    f.box('bandStone',base,s*3.325,19.118,.032,1.672,.132,.252);
    for(let i=0;i<4;i++){
      cuspedArch(f,s*(i+.5),22.492,.168,1,.633,.061);
      if(i){
        const y=[0,22.163,21.183,19.176][i];
        f.box(stone,pale,s*i,(y+23.065)/2,.09,.09,23.065-y,.224);
      }
    }
  }
  // Six lower quatrefoils with a separate tier of trefoils. The
  // projecting rail passes in front of the masonry below the window.
  identify(batch,'exterior.west.balustrade');
  const pitch=1.312;
  for(const y of [13.242,14.515,15.315])f.box('bandStone',base,0,y,.315,8.097,.134,.658);
  for(let i=0;i<6;i++){
    const u=(i-2.5)*pitch;
    piercedLozenge(f,u,13.895,.516,pitch/2,.602,.203,trim);
    cuspedArch(f,u,14.644,.545,pitch,.581,.072);
    f.box(stone,pale,u,13.105,.322,.172,.319,.674);
  }
  for(let i=-3;i<=3;i++)f.box(stone,pale,i*pitch,14.28,.503,.129,2.091,.267);
  for(let i=-10;i<=10;i++)f.box(stone,trim,i*.353,15.503,.528,.131,.274,.167);
  identify(batch,'exterior.west');
}

function roundel(f,x,y){
  // The outer rim has a return all the way back to the gable wall.
  const ring=(a,r,z)=>[x+r*cos(a),y+r*sin(a),z];
  for(let i=0;i<36;i++){
    const a=i*PI/18,b=(i+1)*PI/18;
    for(const r of [.883,1.053])f.quad(stone,base,ring(a,r,.097),ring(b,r,.097),
      ring(b,r,.406),ring(a,r,.406));
  }
  for(const [r,d,w] of [[.933,.419,.104],[1.052,.476,.041],[.862,.388,.045]])
    moulding(f,stone,trim,t=>ring(t*2*PI,r,d),d,w,36);
  for(let i=0;i<4;i++){
    const a=PI*i/2;
    const lobe=t=>{
      const p=a+(t-.5)*1.29*PI;
      return [x+.471*cos(a)+.385*cos(p),y+.471*sin(a)+.385*sin(p)];
    };
    moulding(f,stone,pale,lobe,.354,.067,18);
  }
  f.box(stone,base,x,y,.251,.342,.342,.33);
  floralBoss(f,stone,trim,x,y,.443,.319,8);
}

export function westGable(batch,f){
  identify(batch,'exterior.west.gable');
  const y=23.4,peak=33.38,half=5.35;
  const top=[0,peak,.106];
  f.quad('dressedCourse',0xa49785,[-half,y,.106],[half,y,.106],top,top);
  for(const s of [-1,1]){
    const slope=t=>[s*half*(1-t),y+(peak-y)*t];
    for(const [d,r] of [[.186,.202],[.392,.108],[.527,.066]])
      moulding(f,stone,pale,slope,d,r,2);
    for(let j=1;j<19;j++){
      const [u,v]=slope(j/19);
      f.strip(stone,base,[u,v],[u+s*.174,v+.193],.325,.175);
      floralBoss(f,stone,trim,u+s*.174,v+.193,.305,.155,5);
    }
    const u=s*1.106;
    cuspedArch(f,u,25.713,.433,2.097,1.009,.067,5);
    cuspedArch(f,s*3.137,24.659,.449,1.782,1.146,.084);
    for(const side of [-1,1]){
      const hood=t=>[u+side*1.064*(2*cos(t*PI/3)-1),25.671+2.185*sin(t*PI/3)];
      moulding(f,stone,trim,hood,.482,.084,18);
      const leaf=t=>[u+side*(.496+.421*cos(t*1.44*PI)),26.659+.405*sin(t*1.44*PI)];
      moulding(f,stone,pale,leaf,.485,.056,16);
    }
    f.box(stone,pale,s*2.212,25.532,.407,.208,4.51,.452);
    for(const t of [-1,1])f.box(stone,trim,s*2.212+t*.092,25.541,.599,.076,4.51,.138);
    crocketedSpire(batch,f,s*2.212,27.563,.523,1.982,.197);
    roundel(f,s*1.036,28.856);
  }
  roundel(f,0,30.65);
  f.box('bandStone',base,0,27.741,.283,4.389,.113,.464);
  for(const v of [23.47,24.625])f.box('bandStone',pale,0,v,.33,9.085,.169,.513);
  quatrefoilRail(f,8.846,8,24.034,.512);
  f.box(stone,trim,0,24.725,.47,.188,2.71,.429);
  f.box(stone,base,0,26.037,.511,.498,.163,.703);
  drapedFigure(batch,f,0,26.114,.638,1.368,4,false,true);
  for(const u of [-2.212,0,2.212])floralBoss(f,stone,trim,u,23.25,.632,.284,7);
  floralBoss(f,stone,pale,0,33.714,.299,.302,6);
  f.box(stone,base,0,33.463,.196,.201,.53,.322);
  identify(batch,'exterior.west');
}

// KE-WM-80649081. The screen on the north arm has three figure shafts,
// two high cusped arches and a low arch under each rake. There is masonry
// behind the screen. The figures stand clear of it, above the balustrade.
export function northGable(batch,f){
  const half=5.35,y=23.4,peak=33.44,top=[0,peak,.105];
  f.quad('dressedCourse',base,[-half,y,.105],[half,y,.105],top,top);
  for(const s of [-1,1]){
    const rake=t=>[s*half*(1-t),y+(peak-y)*t];
    for(const [d,r] of [[.18,.201],[.396,.115],[.543,.071]])
      moulding(f,stone,pale,rake,d,r,2);
    for(let i=1;i<19;i++){
      const [u,v]=rake(i/19);
      f.strip(stone,base,[u,v],[u+s*.185,v+.16],.42,.195);
      floralBoss(f,stone,trim,u+s*.185,v+.16,.414,.168,6);
    }
    roundel(f,s*1.06,28.947);
    const u=s*1.112;
    cuspedArch(f,u,25.69,.639,2.205,1.076,.081,7);
    cuspedArch(f,s*3.191,24.521,.584,1.914,1.107,.095,5);
    for(const j of [-1,1]){
      const arch=t=>[u+j*1.115*(2*cos(PI*t/3)-1),25.69+2.301*sin(PI*t/3)];
      moulding(f,stone,pale,arch,.58,.117,18);
      moulding(f,stone,trim,arch,.713,.052,18);
      cuspedArch(f,u+j*.54,27.76,.574,1.045,.443,.049);
      const lobe=t=>[u+j*(.446+.356*cos(t*PI*1.37)),26.933+.409*sin(t*PI*1.37)];
      moulding(f,stone,pale,lobe,.641,.066,14);
    }
    crocketedSpire(batch,f,s*4.43,25.1,.788,3.97,.345);
  }
  roundel(f,0,30.795);
  for(const v of [23.47,24.566,27.737])
    f.box('bandStone',pale,0,v,.351,v>27?4.47:8.94,.141,.603);
  quatrefoilRail(f,8.91,8,24.035,.59);
  for(const i of [-1,0,1]){
    const u=i*2.224,y=i?25.66:26.53;
    f.box(stone,pale,u,(23.4+y)/2,.482,.229,y-23.4,.757);
    for(const j of [-1,1])f.box(stone,trim,u+j*.115,(23.4+y)/2,.834,.074,y-23.4,.131);
    floralBoss(f,stone,base,u,23.312,.814,.293,7);
    for(const [v,w] of [[-.224,.39],[-.121,.505],[-.031,.619],[1.631,.559]])
      f.box(stone,pale,u,y+v,.815,w,.108,w);
    drapedFigure(batch,f,u,y,.873,1.57,i+3,false,true);
    crocketedSpire(batch,f,u,y+1.675,.807,i?2.451:4.24,.278);
  }
  f.box(stone,pale,0,33.474,.245,.25,1.151,.304);
  floralBoss(f,stone,trim,0,33.943,.281,.319,6);
}

// In KE-WM-139698967 the rectangular doors sit well inside a pointed
// surround. A tall empty niche overlaps the foot of the west window.
export function westPortal(batch,f){
  const oak=0x41261b,iron=0x382f2b;
  for(const i of [-1,0,1]){
    const u=i*6.41,w=i?1.58:2.38,h=i?4.11:4.47;
    f.box('joinery',oak,u,h/2,.071,w,h,.125);
    for(let j=-5;j<=5;j++)f.pane('joinery',iron,u+j*w/12,h/2,.139,.019,h);
    for(const s of [-1,1]){
      for(const y of [.47,2.14,h-.39]){
        f.box('metal',iron,u+s*w*.31,y,.157,w*.35,.065,.039);
        f.ring('metal',iron,u+s*w*.147,y,.18,.083,.038);
      }
      f.ring('metal',iron,u+s*.117,1.23,.212,.089,.029);
    }
    f.arch(stone,base,u,h,.163,w,w*.697,w*.69);
    f.box(stone,trim,u,h,.256,w+.371,.153,.42);
    const n=i?3:6;
    for(let j=0;j<n;j++){
      const r=w*.5+j*.127,d=.215+.109*j;
      for(const s of [-1,1]){
        const path=t=>[u+s*r*(2*cos(t*PI/3)-1),h+1.573*r*sin(t*PI/3)];
        f.box(stone,pale,u+s*r,h*.5,d,.18,h,.276);
        for(const [v,z] of [[.281,.434],[2.28,.124],[h,.195]])
          f.box(stone,trim,u+s*r,v,d,.246,z,.344);
        moulding(f,stone,j%2?pale:trim,path,d,.112,18);
        if(j){
          const back=t=>[u+s*(r-.127)*(2*cos(t*PI/3)-1),h+1.573*(r-.127)*sin(t*PI/3),d-.109];
          for(let k=0;k<18;k++)f.quad(stone,base,back(k/18),back((k+1)/18),
            [...path((k+1)/18),d],[...path(k/18),d]);
        }
      }
    }
    for(let j=-2;j<=2;j++)drapedFigure(batch,f,u+j*w*.152,h+.097,.286,(.424-.084*Math.abs(j))*w,j+2);
    for(const s of [-1,1]){
      const x=u+s*(w*.5+n*.127+.111);
      f.box(stone,pale,x,3.084,.321,.31,6.168,i?.51:.947);
      for(const v of [-1,1])f.box(stone,trim,x+v*.131,3.18,i?.58:.827,.095,6.36,.153);
      crocketedSpire(batch,f,x,6.11,i?.464:.697,i?1.107:2.304,.236);
      if(i)continue;
      const slope=t=>[s*(2.08-1.41*t),6.165+.91*t];
      moulding(f,stone,pale,slope,.847,.117,4);
      for(let j=1;j<8;j++){
        const [x,y]=slope(j/8);
        floralBoss(f,stone,trim,x,y+.138,.862,.117,5);
      }
      f.box(stone,pale,s*.732,7.764,.68,.145,2.875,.567);
      crocketedSpire(batch,f,s*.732,9.123,.758,1.613,.142);
      moulding(f,stone,trim,t=>[s*.731*(2*cos(t*PI/3)-1),8.685+1.362*sin(t*PI/3)],.947,.099,14);
    }
  }
  f.arch(stone,base,0,6.67,.48,1.393,3.169,1.103,.109,trim);
  f.box(stone,pale,0,6.733,.627,1.651,.19,.863);
  cuspedArch(f,0,8.587,.923,1.306,.774,.059,5);
  crocketedSpire(batch,f,0,9.749,.927,1.327,.142);
}
