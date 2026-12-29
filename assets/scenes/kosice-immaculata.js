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
  for(const s of [-1,1]){
    carve([[.59,.034,.144*s,.077,1],[.637,.072,.15*s,.046,.96],[.73,.062,.131*s,0,1],
      [.797,.055,.13*s,-.015,1],[.824,.014,.109*s,-.01,1]],.11,stone);
    carve([[.618,.049,.148*s,.097,1],[.674,.05,.114*s,.134,1],
      [.727,.031,.067*s,.147,1],[.786,.018,.023*s,.149,1]],.054,light);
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

export function immaculata(b,level){
  const x=-58.67,z=-289.64,ground=level(z)+.035;
  b.part('sk.kosice.hlavna.immaculata');
  const lathe=(X,Z,profile,n=16)=>turn(b,X,Z,profile.map(([h,r,c=stone])=>[ground+h,r,c,'bandStone']),n);
  lathe(x,z,[[0,3.09],[.14,3.09],[.16,2.82,light],[.32,2.82],[.34,2.55,light],[.51,2.55],
    [.56,2.18],[.81,2.18,dark],[.9,1.97],[1.12,1.97],[1.24,1.77,light],
    [2.42,1.59],[2.54,1.88,dark],[2.66,1.95,light],[2.78,1.95],[2.84,1.45],
    [3.09,1.45],[3.29,1.17],[3.45,1.2,light],[3.69,.74],[10.78,.49],
    [10.94,.76,dark],[11.16,.84],[11.24,.81,light],[11.41,.49],[11.53,.02]],12);
  figure(b,x,ground+11.38,z,-.31,2.38,true);
  for(let j=0;j<6;j++){
    const a=j*tau/6-.31,pt=wall(x,z,a),[X,,Z]=pt(0,0,1.71);
    lathe(X,Z,[[.49,.63],[.91,.57],[1.06,.47],[2.38,.41],[2.48,.56],[2.65,.56],[2.66,0]],8);
    const f=elevation(b,(u,h,v)=>pt(u,ground+h,v));
    f.ring('bandStone',light,0,1.74,2.18,.287,.081,20);
    if(j%2===0)figure(b,X,ground+2.66,Z,a,1.99);
    for(let i=0;i<9;i++){
      const [u,,v]=pt(.21*Math.sin(i+j),0,.67-i*.024);
      const h=3.47+i*.84+.29*(j%2),r=.18+.173*Math.abs(Math.sin(i+3*j));
      lathe(u,v,[[h,0],[h+.17,r*.86,dark],[h+.35,r],[h+.56,r*.65,light],[h+.62,0]],9);
    }
  }
  // The outer vertices are the inner edge of mapped bed 955814831.
  const fence=[[-61.68,-280.89],[-64.36,-290.71],[-60.99,-296.7],[-54.91,-293.81],[-50.88,-284.33]];
  for(let i=0;i<fence.length;i++){
    const [X,Z]=fence[i],[U,V]=fence[(i+1)%fence.length];
    const w=Math.hypot(U-X,V-Z),a=Math.atan2(V-Z,U-X),pt=wall(X,Z,a);
    const f=elevation(b,(u,h,v)=>pt(u,ground+h,v));
    const n=Math.ceil(w/.132);
    for(const y of [.27,1.06,1.21])f.box('metal',iron,w/2,y,0,w,.044,.049);
    for(let k=0;k<n;k++){
      const u=w*k/n;
      f.box('metal',iron,u,.79,0,.026,1.07,.027);
      f.box('metal',iron,u,1.32,0,.049,.074,.049);
      if(k%3===1)f.ring('metal',iron,u,.85,.026,.15,.017,12);
    }
    for(const u of w>9?[0,w*.5]:[0]){
      for(const [h,d,r] of [[.18,.49,.87],[.49,.15,.79],[.97,.91,.65],[1.43,.13,.84],[1.55,.111,.95]])
        f.box('bandStone',h===.97?stone:light,u,h,0,r,d,r);
      const [px,,pz]=pt(u,0,0);
      figure(b,px,ground+1.6,pz,Math.atan2(x-px,pz-z),1.87+.09*Math.cos(i));
    }
  }
}
