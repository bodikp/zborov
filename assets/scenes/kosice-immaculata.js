// Travertine memorial, OSM node 600209139. The figures are silhouette
// studies from KE-WM-198024957, not identifications of individual saints.
import {wall,elevation,turn} from '../architecture/stonework.js';

const stone=0xa49b87,light=0xc8bfa9,dark=0x716c5f,iron=0x353733;
const tau=2*Math.PI;
function figure(b,x,y,z,angle,size,halo=false){
  const local=wall(x,z,angle);
  const f=elevation(b,(u,h,v)=>local(size*u,y+h*size,size*v));
  // Offset the centres of successive sections. Folds twist from the
  // trailing hem up to the gathered cloth and over one shoulder.
  function carve(rows,fold,c){
    const point=([h,r,u,v,d],i)=>{
      const a=tau*i/24,t=r*(1+fold*Math.sin(8*a+5*h)+fold*.5*Math.cos(5*a-4*h));
      return [u+t*Math.cos(a),h,v+d*t*Math.sin(a)];
    };
    for(let j=1;j<rows.length;j++)for(let k=0;k<24;k++){
      const lo=i=>point(rows[j-1],i),hi=i=>point(rows[j],i);
      f.quad('bandStone',c,lo(k),hi(k),hi(k+1),lo(k+1),[.57,.93,1,.63]);
    }
  }
  carve([[0,.216,0,0,.84],[.045,.213,0,0,.85],[.14,.178,-.034,.013,.84],
    [.33,.156,-.023,.022,.77],[.49,.13,.016,.012,.74],[.63,.099,.018,0,.88],
    [.74,.143,.012,0,.83],[.813,.159,0,-.014,.71],[.858,.066,-.012,0,.96],
    [.912,.054,-.026,.014,1]],.143,stone);
  carve([[.851,.031,-.029,.055,1],[.89,.064,-.03,.057,1.13],[.95,.073,-.04,.036,1.19],
    [.989,.057,-.041,.023,1.2],[1,.003,-.042,.012,1]],.035,light);
  carve([[.739,.14,.017,-.069,.64],[.87,.095,-.016,-.041,.74],[.961,.087,-.037,-.006,.72],
    [1.006,.05,-.043,.012,.85],[1.019,.006,-.039,.013,1]],.132,dark);
  // Facial planes below the cowl, and a separate overlap of the mantle.
  const side=halo?1:Math.sin(angle*3+.54)>0?1:-1;
  for(const s of [-1,1]){
    const u=-.037+s*.024;
    relief(f,u,.941,.112,.011,stone,1.66);
    relief(f,u,.931,.115,.006,dark,1.58);
    relief(f,u,.918,.109,.014,light,1.28);
    relief(f,-.04+s*.063,.932,.046,.014,stone,.65);
  }
  relief(f,-.037,.918,.123,.016,light,.54);
  relief(f,-.035,.893,.112,.005,stone,2.96);
  const fold=(t,v)=>[side*(-.14+.28*t+.031*Math.sin(3*t)),
    .782-.241*t-.1*v-.077*Math.sin(t*3),.085+.059*Math.sin(Math.PI*t)+.019*Math.cos(v*6)];
  for(let j=0;j<12;j++)for(let k=0;k<4;k++)
    f.quad('bandStone',k===3?light:stone,fold(j/12,k/4),fold((j+1)/12,k/4),
      fold((j+1)/12,(k+1)/4),fold(j/12,(k+1)/4),[.65,.68,1,.99]);
  for(const s of [-1,1]){
    carve([[.59,.034,.144*s,.077,1],[.637,.072,.15*s,.046,.96],[.73,.062,.131*s,0,1],
      [.797,.055,.13*s,-.015,1],[.824,.014,.109*s,-.01,1]],.11,stone);
    const lowered=!halo&&s===side&&Math.cos(angle*5)<.42;
    const hand=lowered?[.128*s,.471,.102]:[s*(halo?-.047:.027),.765,.165];
    if(lowered)carve([[.465,.017,.13*s,.1,1],[.501,.032,.151*s,.094,1],
      [.599,.061,.16*s,.07,1],[.644,.042,.135*s,.052,1]],.069,stone);
    else carve([[.618,.049,.148*s,.097,1],[.674,.05,.114*s,.134,1],
      [.727,.031,.067*s,.147,1],[hand[1],.018,hand[0],hand[2],1]],.054,light);
    relief(f,...hand,.03,light,.72);
    for(let k=0;k<4;k++)relief(f,hand[0]+(k-1.5)*.009,hand[1]+(lowered?-.023:.018),hand[2]+.012,.015,light,.32);
  }
  if(halo){
    f.ring('metal',0xa3824d,-.04,.964,-.053,.164,.009,36);
    for(let k=0;k<12;k++){
      const u=-.04+.165*Math.cos(k*tau/12),h=.962+.165*Math.sin(k*tau/12);
      for(let j=0;j<3;j++){
        const v=s=>[u+s*.021*Math.cos(j*tau/6),h+s*.021*Math.sin(j*tau/6)];
        f.strip('metal',0xb39549,v(-1),v(1),-.044,.008);
      }
    }
  }
}

// Lobed cloud forms and winged reliefs on the taper. Local positive
// depth faces outward from the stone. Keep the backs inside the shaft.
function relief(f,u,h,v,r,c,stretch=1){
  const point=(j,k)=>{
    const a=tau*k/9,t=(j/5-.5)*Math.PI;
    return [u+r*stretch*Math.cos(a)*Math.cos(t),h+r*Math.sin(t),v+r*.72*Math.sin(a)*Math.cos(t)];
  };
  for(let j=0;j<5;j++)for(let k=0;k<9;k++)
    f.quad('bandStone',c,point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1),[.57,.9,1,.68]);
}
function curl(f,material,c,x,y,z,r,width,s){
  const p=t=>[x+s*r*(1-t*.81)*Math.cos(t*8),y+r*(1-t*.81)*Math.sin(t*8)];
  for(let i=0;i<19;i++)f.strip(material,c,p(i/19),p((i+1)/19),z,width);
}
function cloud(f,h,v,r,seed){
  const warm=0xb09a72;
  for(let j=-1;j<=1;j++){
    const size=r*(j===0?1:.66);
    const u=j*r*.71,dy=h+.116*Math.sin(j+seed);
    relief(f,u,dy,v,size,warm);
    if(!j)curl(f,'bandStone',0xd4bf9b,u,dy,v+.69*size,.72*size,.053,seed%2?1:-1);
  }
  if(seed%3)return;
  const z=v+r*.63;
  relief(f,0,h+.079,z+.12,.152,light,.86);
  for(const s of [-1,1]){
    for(let k=0;k<3;k++){
      const feather=t=>[s*(.08+t*(.27-.043*k)),h+.06-k*.072+t*(.165-.036*k),z+.159-.114*t];
      const a=feather(0),c=feather(1);
      f.quad('bandStone',k%2?stone:light,a,c,[c[0],c[1]+.061,c[2]],[a[0],a[1]+.112,a[2]+.068]);
    }
    for(let j=0;j<3;j++)relief(f,s*(.124-.035*j),h+.146+j*.036,z+.182,.068,stone);
    relief(f,s*.054,h+.094,z+.212,.024,dark);
  }
  relief(f,0,h+.056,z+.234,.037,light,.64);
}

// Two closed leaves align with the paved path through the southern bed.
function gate(f,mid){
  const half=1.34;
  for(const s of [-1,1]){
    const x=mid+s*half/2;
    f.box('metal',iron,x,.173,0,half,.233,.088);
    for(const y of [.33,.62,1.29,1.51])f.box('metal',iron,x,y,0,half,.049,.077);
    for(let i=0;i<=8;i++){
      const u=mid+s*half*i/8;
      const top=i===0?1.84:i===8?1.76:1.53;
      f.box('metal',iron,u,(top+.24)/2,0,i%8?.026:.053,top-.24,.043);
      f.strip('metal',iron,[u-.038,top],[u,top+.105],.018,.038);
      f.strip('metal',iron,[u+.038,top],[u,top+.105],.018,.038);
      if(i<8)f.ring('metal',iron,u+s*.084,1.405,.027,.065,.017,10);
    }
    for(const side of [-1,1]){
      f.strip('metal',iron,[x+side*.51,.64],[x-side*.51,1.28],.035,.022);
      curl(f,'metal',iron,x+side*.368,.476,.055,.132,.024,side);
      curl(f,'metal',iron,x+side*.243,1.541,.024,.191,.03,side);
    }
    f.ring('metal',iron,x,.969,.056,.103,.038,12);
    f.box('metal',iron,mid+s*(half+.041),.93,0,.097,1.79,.127);
  }
}

export function immaculata(b,level){
  const x=-58.67,z=-289.64,ground=level(z)+.035;
  b.part('sk.kosice.hlavna.immaculata');
  const lathe=(X,Z,profile,n=16)=>turn(b,X,Z,profile.map(([h,r,c=stone])=>[ground+h,r,c,'bandStone']),n);
  lathe(x,z,[[0,3.09],[.14,3.09],[.16,2.82,light],[.32,2.82],[.34,2.55,light],[.51,2.55],
    [.56,2.18],[.81,2.18,dark],[.9,1.97],[1.12,1.97],[1.24,1.77,light],
    [2.42,1.59],[2.54,1.88,dark],[2.66,1.95,light],[2.78,1.95],[2.84,1.45],
    [3.09,1.45],[3.29,1.17],[3.45,1.2,light],[3.69,.85],[10.78,.49],[11.06,.34],[11.38,.02]],24);
  turn(b,x,z,[[10.59,.21],[10.74,.421],[10.97,.478],[11.21,.415],[11.37,.258],[11.41,.021]]
    .map(([y,r])=>[ground+y,r,0xe3af44,'metal']),24);
  figure(b,x,ground+11.38,z,-.31,2.38,true);
  for(let j=0;j<6;j++){
    const a=j*tau/6-.31,pt=wall(x,z,a),[X,,Z]=pt(0,0,1.71);
    lathe(X,Z,[[.49,.63],[.91,.57],[1.06,.47],[2.38,.41],[2.48,.56],[2.65,.56],[2.66,0]],8);
    const f=elevation(b,(u,h,v)=>pt(u,ground+h,v));
    f.ring('bandStone',light,0,1.74,2.18,.287,.081,20);
    if(j%2===0)figure(b,X,ground+2.66,Z,a,1.99);
    for(let i=0;i<10;i++){
      const h=3.65+i*.727+.275*(j%2)+.104*Math.sin(4*j+i);
      const r=.355+.068*Math.sin(i+3*j)-.009*i;
      cloud(f,h,.77-.036*i,r,i+j);
    }
  }
  // The outer vertices are the inner edge of mapped bed 955814831.
  const fence=[[-61.68,-280.89],[-64.36,-290.71],[-60.99,-296.7],[-54.91,-293.81],[-50.88,-284.33]];
  for(let i=0;i<fence.length;i++){
    const [X,Z]=fence[i],[U,V]=fence[(i+1)%fence.length];
    const w=Math.hypot(U-X,V-Z),a=Math.atan2(V-Z,U-X),pt=wall(X,Z,a);
    const f=elevation(b,(u,h,v)=>pt(u,ground+h,v));
    const entrance=i===fence.length-1,n=Math.ceil(w/.161);
    if(entrance)gate(f,w/2);
    const spans=entrance?[[0,w/2-1.37],[w/2+1.37,w]]:[[0,w]];
    for(const [start,end] of spans){
      f.box('bandStone',stone,(start+end)/2,.149,0,end-start,.264,.354);
      f.box('bandStone',light,(start+end)/2,.271,0,end-start,.063,.407);
      for(const y of [.34,1.06,1.21])f.box('metal',iron,(start+end)/2,y,0,end-start,.044,.049);
    }
    for(let k=0;k<n;k++){
      const u=w*k/n;
      if(entrance&&Math.abs(u-w/2)<1.41)continue;
      f.box('metal',iron,u,.79,0,.026,1.07,.027);
      f.box('metal',iron,u,1.32,0,.049,.074,.049);
      if(k%3===1)f.ring('metal',iron,u,.85,.026,.15,.017,12);
    }
    for(const u of w>9&&!entrance?[0,w*.5]:[0]){
      for(const [h,d,r] of [[.18,.49,.87],[.49,.15,.79],[.97,.91,.65],[1.43,.13,.84],[1.55,.111,.95]])
        f.box('bandStone',h===.97?stone:light,u,h,0,r,d,r);
      for(const s of [-1,1]){
        curl(f,'bandStone',light,u,.953,.339,.251,.064,s);
        f.box('bandStone',stone,u+s*.277,1.17,.34,.052,.44,.09);
      }
      const [px,,pz]=pt(u,0,0);
      figure(b,px,ground+1.6,pz,Math.atan2(x-px,pz-z),1.87+.09*Math.cos(i));
    }
  }
}
