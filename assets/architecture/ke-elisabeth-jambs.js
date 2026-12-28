// Five canopies and their figures above the two door leaves, KE-WM-53024365.
// The silhouettes, gestures and hem heights are distinct. The faces and
// smaller attributes are interpretations at this scale.
import {moulding,floralBoss} from './gothic.js';

const stone='carvedStone',ivory=0xf5ecd6,pale=0xe5d9bf,shadow=0x95897a;
const {PI,sin,cos}=Math;

export function jambFigure(f,x,y,d,h,index){
  const [hem,tilt,hand,cloak]=[
    [.201,.023,.574,1],[.156,-.014,.417,-1],[.041,0,.661,1],
    [.108,.016,.477,1],[.185,-.018,.552,-1]
  ][index+2];
  const point=(u,v,w)=>[x+(u+tilt*v)*h,y+v*h,d+w*h];
  function loft(rows,fold=0,n=16){
    const at=([v,u,w,a,b],j)=>{
      const angle=2*PI*j/n,pleat=1+fold*cos(8*angle+2.4*v);
      return point(u+a*sin(angle)*pleat,v,w+b*cos(angle)*pleat);
    };
    for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++)
      f.quad(stone,fold&&j%2?pale:ivory,at(rows[i-1],j),at(rows[i-1],j+1),at(rows[i],j+1),at(rows[i],j));
  }
  const line=(path,z,r,colour=ivory)=>moulding(f,stone,colour,t=>point(...path(t),0).slice(0,2),d+h*z,h*r,12,5);
  for(const s of [-1,1]){
    const u=s*.05;
    loft([[0,u,.039,.036,.079],[.044,u,.034,.033,.069],[.074,u,.007,.024,.038],[.248,u,.001,.034,.043]],0,8);
  }
  loft([[hem,0,.014,.122,.086],[hem+.019,0,.014,.123,.091],[.39,0,0,.104,.092],
    [.57,0,0,.092,.082],[.726,0,.003,.137,.091],[.786,0,.006,.124,.089],
    [.831,0,0,.054,.046],[.864,0,.005,.045,.046]],.114);
  // Layers of the mantle cross the chest, gather at one wrist, and
  // fold back over the tunic.
  for(let k=0;k<5;k++){
    const fold=t=>[cloak*(-.112+.218*t),.769-.032*k-.062*t-(.137+.024*k)*sin(PI*t)];
    line(fold,.099+k*.004,.013-k*.001,pale);
  }
  for(const s of [-1,1]){
    const v=s===cloak?hand:.417+.041*index;
    const elbow=t=>[s*(.113+.038*sin(PI*t)),.757-.179*t];
    line(elbow,.059,.039);
    line(t=>[s*(.118-.072*t),.578+(v-.578)*t],.125,.034);
    loft([[v-.031,s*.046,.144,.014,.019],[v,s*.046,.148,.027,.032],[v+.047,s*.041,.142,.019,.021]],0,9);
    line(t=>[s*(.087+.022*sin(PI*t)),hem+.016+(.518-hem)*t],.089,.009);
  }
  loft([[.822,0,.04,.028,.043],[.853,0,.033,.055,.061],[.91,0,.034,.063,.065],
    [.946,0,.024,.067,.063],[.982,0,.017,.048,.047],[.994,0,.014,.002,.003]]);
  for(const s of [-1,1]){
    line(t=>[s*(.009+.038*t),.908+.006*sin(t*PI)],.095,.005);
    line(t=>[s*(.013+.023*t),.896+.002*sin(t*PI)],.097,.0035,shadow);
    for(let j=0;j<3;j++)line(t=>[s*(.044+j*.009+.006*sin(11*t)),.951-(index===0?.19:.109)*t],.06-j*.012,.011,pale);
    const tip=point(0,.872,.125);
    f.quad(stone,ivory,point(0,.915,.097),point(s*.014,.868,.099),tip,tip);
  }
  line(t=>[.032*(t-.5),.854+.002*sin(PI*t)],.097,.003,shadow);
  if(index===0){
    for(let j=0;j<7;j++){
      const u=(j-3)*.018;
      f.box(stone,ivory,...point(u,.987,.054),.014*h,(j%2?.026:.049)*h,.028*h);
    }
    line(t=>[.052*sin(PI*t),.517+.13*t],.161,.015);
  }else if(Math.abs(index)===2){
    const s=Math.sign(index);
    line(t=>[-s*(.054+.058*t),.281+.466*t],.183,.011,pale);
    line(t=>[-s*(.067+.081*t),.67-.013*t],.183,.009);
  }else{
    f.box(stone,pale,...point(.04*cloak,hand+.039,.162),.097*h,.132*h,.037*h);
    f.box(stone,ivory,...point(.04*cloak,hand+.039,.183),.083*h,.117*h,.009*h);
  }
}

// The straps branch from the OUTSIDE jamb of each door. Their scrolls
// turn towards the central trumeau. Keep a clear line at the meeting edge.
export function doorStraps(f,side){
  const iron='metal',dark=0x312925,edge=0x564941;
  const xy=(u,v)=>[side*(1.806-u),v];
  for(const y of [.86,2.12,3.37]){
    f.box(iron,dark,...xy(.693,y),.293,1.386,.039,.042);
    for(let j=0;j<10;j++)f.ring(iron,edge,...xy(.066+.137*j,y),.319,.012,.021,8);
    for(const s of [-1,1]){
      for(const [x,r] of [[.01,.387],[.527,.29],[.84,.226]]){
        const vine=t=>xy(x+r*(1.25*t+.27*sin(PI*t)),y+s*r*(1.17*t-.211*sin(PI*t)));
        moulding(f,iron,dark,vine,.301,.019,15,5);
        const curl=t=>{
          const a=t*PI*1.74,R=r*(.357-.261*t);
          return xy(x+1.25*r+R*sin(a),y+s*(.813*r+R*cos(a)));
        };
        moulding(f,iron,dark,curl,.302,.014,19,5);
        for(let k=1;k<6;k++)f.ring(iron,edge,...vine(k/6),.317,.012,.014,7);
      }
    }
  }
  f.box(iron,edge,...xy(1.163,1.746),.293,.087,.269,.039);
  f.ring(iron,0xa58a59,...xy(1.163,1.74),.331,.064,.018,16);
}

// KE-WM-53024365 and 11083245. A flat head bridges the two vertical
// branches. An open trefoil hangs below it, clear of the door leaves.
export function doorHead(f,x){
  const curve=(s,path,r=.032,d=.582)=>{
    const at=t=>{
      const [u,y]=path(t);
      return [x+s*u,y];
    };
    moulding(f,stone,pale,at,d,r,16,8);
    moulding(f,stone,ivory,at,d+r,.37*r,16,5);
  };
  for(const s of [-1,1]){
    const outer=t=>[.817-.377*t*t,3.944+1.032*t];
    for(let j=0;j<14;j++){
      const edge=(t,d)=>{
        const [u,y]=outer(t/14);
        return [x+s*u,y,d];
      };
      f.quad(stone,shadow,edge(j,.248),edge(j+1,.248),edge(j+1,.551),edge(j,.551));
    }
    curve(s,outer,.052,.551);
    curve(s,t=>[.895-.356*t*t,3.943+1.039*t],.029,.494);
    curve(s,t=>[.412,4.445+.473*t],.035);
    curve(s,t=>[.033+.379*t,4.903-.458*t*t],.035);
    curve(s,t=>[.784-.384*t,3.967+.482*Math.sin(PI*t/2)],.038);
    curve(s,t=>[.768-.261*t,4.038+.105*t+.099*sin(PI*t)],.026);
    curve(s,t=>[.507+.066*sin(PI*t)-.103*t,4.143+.302*t],.026);
    curve(s,t=>[.408-.318*t,4.442+.127*t+.091*sin(PI*t)],.028);
    curve(s,t=>[.174*sin(2.59*t),4.721+.179*cos(2.59*t)],.029);
    const u=x+s*.399;
    f.box(stone,shadow,u,4.416,.487,.12,.117,.212);
    floralBoss(f,stone,pale,u,4.392,.631,.094,7);
    floralBoss(f,stone,ivory,u,4.384,.691,.063,5);
  }
  f.box(stone,pale,x,4.938,.537,.898,.074,.158);
}
