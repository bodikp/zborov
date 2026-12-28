import {CatmullRomCurve3,Vector3} from 'three';
// Južný park, PO-WM-54553132. Freestanding study of the carved group.
// The back, submerged features and dimensions are inferred.
import {elevation,wall} from '../architecture/stonework.js';

const tau=Math.PI*2, stone=0xb6ac94, bronze=0xb28a43;
export function neptune(batch){
  const f=elevation(batch,wall(49.7,86.61,-.34));
  let state=23;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  // Sweep a taper along a curved centreline. Parallel frames keep the
  // elbow, locks of hair and folds from flattening on horizontal stretches.
  function sweep(colour,controls,n=12){
    const curve=new CatmullRomCurve3(controls.map(([x,y,z])=>new Vector3(x,y,z)));
    const steps=controls.length*4,frames=curve.computeFrenetFrames(steps,false);
    let prev;
    for(let j=0;j<=steps;j++){
      const u=j/steps,p=curve.getPointAt(u),k=curve.getUtoTmapping(u)*(controls.length-1);
      const lo=Math.min(Math.floor(k),controls.length-2);
      const radius=controls[lo][3]+(k-lo)*(controls[lo+1][3]-controls[lo][3]);
      const row=Array.from({length:n},(_,i)=>p.clone()
        .addScaledVector(frames.normals[j],radius*Math.sin(tau*i/n))
        .addScaledVector(frames.binormals[j],radius*Math.cos(tau*i/n)).toArray());
      if(prev)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        f.quad('carvedStone',colour,prev[i],row[i],row[k],prev[k]);
      }
      prev=row;
    }
  }
  // Sections are [y, centre x, centre z, half width, half depth].
  function loft(c,rows,n=14,m='carvedStone',wave=0){
    const ring=([y,x,z,w,d=w])=>Array.from({length:n},(_,i)=>{
      const a=tau*i/n,r=1+wave*Math.sin(a*5+y*7);
      return [x+w*r*Math.cos(a),y,z+d*r*Math.sin(a)];
    });
    let prev=ring(rows[0]);
    for(let j=1;j<rows.length;j++){
      const next=ring(rows[j]);
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        f.quad(m,c,prev[i],next[i],next[k],prev[k],.88);
      }
      prev=next;
    }
  }
  function stoneForm(c,x,y,z,w,h,d,n=10,wave=.04){
    const rows=[];
    for(let k=0;k<=6;k++){
      const a=Math.PI*(k/6-.5),r=Math.max(.012,Math.cos(a));
      rows.push([y+h*Math.sin(a),x,z,w*r,d*r]);
    }
    loft(c,rows,n,'carvedStone',wave);
  }
  // Alternating curved reaches of pale coping. Water has shallow concentric
  // ripples at the foot of the rocks, diminishing towards the wall.
  const point=(i,r,y)=>{
    const a=tau*i/144,k=r*(1+.048*Math.cos(8*a));
    return [k*Math.cos(a),y,k*Math.sin(a)];
  };
  const rim=[[4.38,.06],[4.38,.53],[4.45,.58],[4.45,.69],[4.38,.73],[4.03,.73],[3.98,.69],[3.98,.48]];
  for(let i=0;i<144;i++){
    for(let k=1;k<rim.length;k++){
      const a=rim[k-1],b=rim[k];
      f.quad('carvedStone',i%9===0?0xb4aea0:0xd6cdb9,point(i,...a),point(i,...b),point(i+1,...b),point(i+1,...a),.79);
    }
    const water=(i,k)=>point(i,k*.095,.55+.005*Math.sin(k*1.94+i*.349)*Math.exp(-k*.021));
    for(let k=4;k<43;k++)f.quad('glass',0x577062,water(i,k),water(i+1,k),water(i+1,k+1),water(i,k+1));
  }
  loft(0x55493a,[[.46,0,0,1.08],[.98,0,0,.91],[1.53,0,0,.54],[1.59,0,0,.02]],18,'carvedStone',.09);
  for(let k=0;k<6;k++)for(let i=0;i<22-k*2;i++){
    const a=tau*(i+.4*k)/(22-2*k),r=1.064-k*.126+.124*(random()-.5),w=.113+.174*random();
    stoneForm([0x5a503b,0x534835,0x635b49,0x716653][i%4],
      r*Math.cos(a),.598+k*.181+.157*(random()-.5),r*Math.sin(a),w,.109+.114*random(),w*.94,9,.24);
  }
  // Darker wet chips at the waterline interrupt the courses of rock.
  for(let i=0;i<420;i++){
    const a=random()*tau,t=random(),r=1.25-t*.658+.142*(random()-.5);
    const v=.022+random()*.089;
    stoneForm(i%2?0x584d36:0x413b2e,r*Math.cos(a),.55+t*1.02,r*Math.sin(a),v,v*.86,v*.89,7,.21);
  }
  // Small clumps of rushes at the outer waterline.
  for(const a of [.15,1.26,2.07,3.5,5.2]){
    const x=3.31*Math.cos(a),z=3.31*Math.sin(a);
    for(let j=0;j<45;j++){
      const u=x+.31*(random()-.5),v=z+.27*(random()-.5),h=.2+random()*.449;
      const lean=.15*(random()-.5),q=random()*tau;
      const tip=[u+lean,.54+h,v+.128*Math.cos(q)];
      const c=j%4?0x74813d:0x9d9347;
      f.quad('leaf',c,[u-.016,.53,v],[u+.016,.53,v],tip,tip,.54);
    }
  }
  // Stepping stance with a bent left knee and the rear heel lifted.
  for(const s of [-1,1]){
    const foot=s<0?1.58:1.66,knee=s<0?-.23:.306,z=s<0?.193:.063;
    stoneForm(0x75684e,s*.239,foot,z+.06,.086,.098,.179);
    loft(0x998b70,[[1.46,s*.24,z,.095],[foot+.088,s*.24,z,.065],
      [1.85,s*.24,z-.028,.093,.112],[1.99,knee,z,.083],[2.096,knee,z+.05,.096],
      [2.264,knee*.77,z+.033,.138,.161],[2.48,s*.132,.025,.172,.18],
      [2.633,s*.133,0,.146,.14]],18);
  }
  loft(stone,[[2.36,0,0,.236,.154],[2.59,-.014,0,.263,.163],[2.71,-.008,0,.212,.147],
    [2.852,-.026,0,.245,.173],[3.015,-.034,0,.313,.175],[3.088,-.04,0,.29,.147],
    [3.164,-.04,0,.097],[3.285,-.04,0,.081]],24);
  // Draped sash and its folds across the hips and over the raised arm.
  loft(0x948a73,[[2.181,.03,.201,.034],[2.319,.05,.179,.172,.089],
    [2.478,0,.062,.318,.242],[2.621,0,0,.301,.209],[2.674,0,0,.241,.171]],32,'carvedStone',.067);
  for(let i=0;i<5;i++){
    const y=2.326+i*.054;
    sweep(i%2?0xada084:0x99886e,[
      [-.245,y+.18,.094,.014],[-.144,y+.058,.206,.04],
      [.021,y,.272,.037],[.141,y-.024,.231,.026],[.214,y+.063,.172,.013]]);
  }
  loft(0x8c826b,[[2.4,.279,-.097,.044],[2.639,.306,-.063,.111],
    [3.069,.32,.012,.143],[3.203,.358,.053,.072]],22,'carvedStone',.125);
  stoneForm(stone,-.294,3.009,.011,.14,.137,.137);
  sweep(stone,[[-.296,3.022,.051,.112],[-.303,2.902,.129,.116],
    [-.237,2.818,.237,.081],[-.101,2.76,.32,.093],[.112,2.693,.336,.058],
    [.179,2.633,.32,.06]],18);
  for(let i=0;i<4;i++)stoneForm(0x95886d,.177+i*.014,2.612,.369,.014,.046,.024,9);
  for(const s of [-1,1])stoneForm(stone,-.035+.125*s,2.957,.123,.144,.094,.077,18,.012);
  stoneForm(0x95886d,.185,2.627,.31,.076,.095,.069);
  loft(stone,[[2.86,.325,.035,.099],[2.947,.373,.081,.087],[3.158,.402,.138,.057],
    [3.216,.413,.151,.074],[3.29,.416,.151,.041]]);
  for(let k=0;k<4;k++)stoneForm(stone,.43,3.181+.022*k,.189,.052,.017,.037,8);
  // Crown, curling beard and brow.
  stoneForm(stone,-.03,3.294,.055,.124,.164,.131,18);
  stoneForm(0xb4a486,.016,3.293,.181,.023,.053,.031);
  for(let i=0;i<13;i++){
    const a=i*tau/13;
    stoneForm(0x877b62,-.03+.114*Math.cos(a),3.185+.029*Math.sin(3*a),.097+.106*Math.sin(a),.048,.083,.046,8,.1);
    stoneForm(0x958768,-.04+.131*Math.cos(a),3.338+.032*Math.cos(4*a),.014+.085*Math.sin(a),.044,.067,.053,8,.1);
  }
  for(const s of [-1,1]){
    stoneForm(0x514839,.009+s*.046,3.319,.172,.02,.011,.013);
    stoneForm(stone,.009+s*.046,3.339,.169,.044,.014,.023);
  }
  loft(0xb1a177,[[3.398,-.039,.037,.137],[3.434,-.039,.037,.145],[3.45,-.039,.037,.126]],20);
  for(let i=0;i<9;i++){
    const x=-.039+.12*Math.cos(i*tau/9),z=.037+.12*Math.sin(i*tau/9);
    loft(0xb1a177,[[3.43,x,z,.046],[3.524,x,z,.004]],7);
  }
  for(let i=-4;i<=4;i++){
    const x=i*.019;
    sweep(i%2?0x84745a:0xa39478,[[x,3.257,.179,.013],[x+.011,3.211,.211,.021],
      [x-.007,3.169,.206,.014],[x+.014,3.132+.017*Math.cos(i*2),.198,.003]],7);
  }
  // Gilt fork and scrolled guard.
  loft(bronze,[[1.47,.283,.122,.024],[3.216,.42,.154,.018],[3.978,.484,.167,.014]],10,'castBronze');
  for(const s of [-1,0,1]){
    const x=.483+s*.114;
    loft(bronze,[[3.68,.457,.166,.013],[3.757,x,.166,.013],
      [3.96,x,.166,.011],[3.969,x,.166,.036],[4.06,x,.166,.001]],8,'castBronze');
    if(s)f.ring('castBronze',bronze,.461+s*.085,3.726,.186,.064,.014,22);
  }
  // Fish turning round the back of the figure with flared tails.
  for(const s of [-1,1]){
    loft(0x857960,[[1.386,s*.39,-.275,.163],[1.64,s*.501,-.21,.172],
      [1.809,s*.552,-.216,.123],[1.977,s*.543,-.177,.066],[2.139,s*.491,-.12,.046],
      [2.272,s*.529,-.096,.162,.062]],16,'carvedStone',.061);
    stoneForm(0xa69b7f,s*.504,1.658,-.043,.038,.041,.021);
  }
}
