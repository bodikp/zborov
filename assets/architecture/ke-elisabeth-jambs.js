import {moulding,floralBoss} from './gothic.js';

const stone='carvedStone',ivory=0xf5ecd6,pale=0xe5d9bf,shadow=0x95897a;
const {PI,sin,cos}=Math;

// KE-WM-64118206. The outer branches turn back towards the hinge,
// while the inner stems run diagonally towards the centre of the doors.
// The rectangular cut and small lock belong only to the left leaf.
export function doorStraps(f,side){
  const iron='metal',dark=0x443b39,edge=0x645752;
  const xy=(u,v)=>[side*(1.806-u),v];
  const stud=(u,y)=>{
    f.box(iron,dark,...xy(u,y),.269,.026,.026,.054);
    f.ring(iron,edge,...xy(u,y),.294,.014,.018,7);
  };
  function leaf(u,y,angle,size){
    const a=cos(angle)*size,b=sin(angle)*size;
    const point=(v,w,d)=>[...xy(u+a*v-b*w,y+b*v+a*w),d];
    for(const s of [-1,1]){
      const p=point(0,0,.277),q=point(.558,0,.301),r=point(1,0,.277);
      const l=point(.184,s*.397,.278),m=point(.523,s*.261,.284),n=point(.74,s*.387,.276);
      f.quad(iron,dark,p,l,m,q);
      f.quad(iron,dark,q,m,n,r);
    }
  }
  for(const y of [.787,2.179,3.521]){
    f.box(iron,dark,...xy(.481,y),.266,.98,.077,.036);
    for(const s of [-1,1]){
      const p=(u,v)=>[...xy(u,y+s*v),.284];
      f.quad(iron,dark,p(.945,0),p(.945,.038),p(1.413,.016),p(1.413,0));
      const sprig=(u,v,a,b,c,d,angle,r=.013)=>{
        const path=t=>xy((1-t)**2*u+2*t*(1-t)*a+t*t*c,y+s*((1-t)**2*v+2*t*(1-t)*b+t*t*d));
        moulding(f,iron,dark,path,.269,r,12,5);
        leaf(c,y+s*d,s*angle,.098);
      };
      const sweep=t=>xy(.072+.442*sin(t*PI*.74),y+s*.575*(1-cos(t*PI*.74))*.581);
      moulding(f,iron,dark,sweep,.27,.026,16,6);
      const [end,h]=sweep(1);
      leaf(1.806-side*end,h,s*2.499,.131);
      for(const t of [.24,.49,.79]){
        const [x,v]=sweep(t);
        stud(1.806-side*x,v);
      }
      sprig(.49,.422,.208,.624,.116,.394,-2.03);
      sprig(.36,.493,.39,.305,.279,.292,-2.423);
      sprig(.293,.084,.517,.255,.637,.18,-.652);
      sprig(.626,.021,1.002,.488,1.194,.378,-.691,.022);
      sprig(1.185,.381,1.36,.262,1.152,.207,-2.78);
      sprig(.954,.288,.836,.539,.768,.356,-2.075);
      sprig(.676,.067,.834,.185,.913,.111,-.622);
      sprig(.997,.021,1.154,.053,1.231,.148,.701);
    }
    leaf(1.37,y,0,.147);
    for(const u of [.064,.277,.545,.734,.927,1.137,1.351])stud(u,y);
  }
  for(const y of [1.48,2.881,4.164])for(let j=0;j<8;j++)stud(.109+j*.183,y);
  if(side<0){
    for(const u of [.683,1.522])f.pane('joinery',0x191416,...xy(u,1.382),.25,.012,2.49);
    f.pane('joinery',0x191416,...xy(1.102,2.624),.25,.851,.014);
    f.box(iron,dark,...xy(1.453,1.117),.271,.113,.262,.043);
    f.box(iron,edge,...xy(1.341,1.134),.311,.234,.027,.046);
    f.ring(iron,0xbdbbb2,...xy(.951,1.712),.288,.022,.02,12);
  }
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
