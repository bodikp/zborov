import {CatmullRomCurve3,Vector3} from 'three';
// Južný park, PO-WM-54553132. Freestanding study of the carved group.
// The back, submerged features and dimensions are inferred.
import {elevation,wall} from '../architecture/stonework.js';

const tau=Math.PI*2, stone=0xb6ac94, bronze=0xb28a43;
export function neptune(batch){
  const f=elevation(batch,wall(49.7,86.61,-.06));
  let state=23;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const {sweep,loft,stoneForm}=carving(f);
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
    const water=(i,k)=>{
      const p=point(i,k*.095,.55),[x,,z]=p;
      p[1]+=.0038*Math.sin(27*Math.hypot(x,z)+.8*Math.cos(z*5))*Math.exp(-k*.032)
        +.0019*Math.cos(7*x-14*z);
      return p;
    };
    for(let k=4;k<43;k++){
      const q=[water(i,k),water(i+1,k),water(i+1,k+1),water(i,k+1)];
      f.quad('basinWater',0x777343,...q,q.map(([x,,z])=>.64+.22*Math.sin(x*3+z)*Math.cos(z*2)+.15*k/43),
        q.map(([x,,z])=>[x,-z]));
    }
  }
  loft(0x55493a,[[.46,0,0,1.08],[.98,0,0,.91],[1.53,0,0,.54],[1.59,0,0,.02]],18,'wetRock',.09);
  for(let k=0;k<6;k++)for(let i=0;i<22-k*2;i++){
    const a=tau*(i+.4*k)/(22-2*k),r=1.064-k*.126+.124*(random()-.5),w=.113+.174*random();
    stoneForm([0x736348,0x776448,0x887957,0x8b8169][i%4],
      r*Math.cos(a),.598+k*.181+.157*(random()-.5),r*Math.sin(a),w,.109+.114*random(),w*.94,11,.31,'wetRock');
  }
  // Darker wet chips at the waterline interrupt the courses of rock.
  for(let i=0;i<420;i++){
    const a=random()*tau,t=random(),r=1.224-t*.665+.161*(random()-.5);
    const v=.023+random()*.104;
    stoneForm(i%2?0x86734c:0x756141,r*Math.cos(a),.55+t*1.02,r*Math.sin(a),v,v*.86,v*.89,7,.29,'wetRock');
  }
  // Small clumps of rushes at the outer waterline.
  for(const a of [.15,1.26,1.86,2.58,3.5,5.2]){
    const radius=a>1.8&&a<3?2.12:3.31;
    const x=radius*Math.cos(a),z=radius*Math.sin(a);
    f.box('metal',0x393321,x,.528,z,.298,.063,.321);
    for(let j=0;j<45;j++){
      const u=x+.31*(random()-.5),v=z+.27*(random()-.5),h=.2+random()*.449;
      const lean=.354*(random()-.5),q=random()*tau;
      const tip=[u+lean,.54+h,v+.128*Math.cos(q)];
      const c=j%4?0x74813d:0x9d9347;
      const w=.004+.007*random(),dx=w*Math.cos(q),dz=w*Math.sin(q);
      const mid=[u+lean*.24,.54+h*.69,v+.041*Math.cos(q)];
      const a=[mid[0]-dx,mid[1],mid[2]-dz],b=[mid[0]+dx,mid[1],mid[2]+dz];
      f.quad('leaf',c,[u-dx,.53,v-dz],[u+dx,.53,v+dz],b,a,.54);
      f.quad('leaf',c,a,b,tip,tip,.87);
      if(j%7===2)stoneForm(0xa08247,...tip,.008,.043,.008,6,.1,'leaf');
    }
  }
  // The right-hand spout in PO-WM-54553132 has a broad throat, folded
  // rear legs and a narrow outlet between the lips. Opposite station
  // inferred from the crossing stream. Keep both jets clear of the figure.
  for(const a of [.59,3.81]){
    const x=3.12*Math.cos(a),z=3.12*Math.sin(a);
    const local=(u,y,d)=>[x+u*Math.sin(a)-d*Math.cos(a),y,z-u*Math.cos(a)-d*Math.sin(a)];
    const blob=(c,u,y,d,w,h,l)=>stoneForm(c,...local(u,y,d),w,h,l,14,.028,'castBronze');
    const limb=(c,...points)=>sweep(c,points.map(([u,y,d,r])=>[...local(u,y,d),r]),10,'castBronze');
    stoneForm(0x786f4e,x,.592,z,.478,.269,.442,13,.19,'wetRock');
    for(let j=0;j<16;j++){
      const t=j*tau/16;
      stoneForm(0x837558,...local(.369*Math.cos(t),.627+random()*.08,.346*Math.sin(t)),
        .144,.094+random()*.117,.121,10,.24,'wetRock');
    }
    const skin=0x78683e,belly=0xad9359;
    limb(skin,[0,.874,-.237,.079],[0,.949,-.079,.164],[0,1.045,.078,.145],[0,1.131,.18,.113]);
    blob(belly,0,1.032,.163,.118,.118,.114);
    blob(skin,0,1.146,.186,.154,.084,.154);
    for(const s of [-1,1]){
      blob(skin,.143*s,.921,-.151,.106,.106,.121);
      limb(skin,[s*.148,.924,-.132,.087],[s*.229,.849,-.042,.049],[s*.163,.838,-.229,.028]);
      limb(skin,[s*.083,1.056,.044,.058],[s*.191,.913,.073,.045],[s*.103,.856,.24,.023]);
      for(let j=-1;j<=1;j++)
        limb(belly,[s*.103,.856,.24,.014],[s*(.103+j*.031),.836,.306,.008]);
      blob(skin,s*.107,1.208,.192,.051,.054,.05);
      blob(0x25241b,s*.112,1.214,.224,.032,.031,.032);
      blob(0xd4c3a2,s*.113,1.227,.251,.008,.008,.008);
      for(let j=0;j<3;j++)limb(0x594f34,[s*(.038+j*.031),1.174,.104,.014],
        [s*(.043+j*.031),1.115,-.016,.015],[s*(.039+j*.026),1.039,-.163,.008]);
    }
    for(const [y,c] of [[1.139,belly],[1.158,0x302a1f],[1.179,skin]])
      limb(c,[-.124,y-.03,.228,.018],[0,y,.331,.016],[.124,y-.03,.228,.018]);
    // Ballistic water stream. Break up the falling end into separate
    // glints and drops. Speed and operating state are illustrative.
    const arc=t=>local(0,1.161+2.42*t-4.905*t*t,.344+3.02*t);
    const curve=Array.from({length:18},(_,i)=>[...arc(i*.035),.0115-.00032*i]);
    sweep(0xb6ccc1,curve,7,'glass');
    for(let j=0;j<128;j++){
      const t=.385+.298*random(),r=.005+.073*((t-.385)/.298)**2;
      const [u,y,v]=arc(t);
      stoneForm(j%3?0xdce9dd:0x838f8a,u+r*(random()-.5),y+r*(random()-.5),v+r*(random()-.5),
        .004,.009,.005,5,.02,'glass');
    }
  }
  // Stepping stance with a bent left knee and the rear heel lifted.
  for(const s of [-1,1]){
    const foot=s<0?1.64:1.706,knee=s<0?-.263:.287,z=s<0?.206:-.044;
    stoneForm(0x75684e,s*.239,foot,z+.06,.086,.098,.179);
    for(let j=0;j<5;j++)stoneForm(0x867658,s*.24+(j-2)*.028,foot-.028,z+.193-.005*j,.017,.029,.059,9);
    loft(0xada185,[[1.46,s*.24,z,.095],[foot+.088,s*.24,z,.065],
      [1.828,s*.244,z-.028,.086,.095],[1.933,s*.254,z-.035,.087,.094],[1.99,knee,z,.083],[2.066,knee,z+.028,.092,.101],[2.128,knee*.962,z+.038,.102,.117],
      [2.289,knee*.91,z+.009,.121,.151],[2.48,s*.132,.025,.172,.18],
      [2.633,s*.133,0,.146,.14]],32);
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
    [-.254,2.811,.244,.079],[-.124,2.759,.309,.084],[.112,2.693,.336,.058],
    [.179,2.633,.32,.06]],32);
  for(let i=0;i<4;i++)stoneForm(0x95886d,.177+i*.014,2.612,.369,.014,.046,.024,9);
  for(const s of [-1,1])stoneForm(stone,-.035+.125*s,2.957,.123,.144,.094,.077,18,.012);
  stoneForm(0x95886d,.185,2.627,.31,.076,.095,.069);
  loft(stone,[[2.86,.325,.035,.099],[2.947,.373,.081,.087],[3.158,.402,.138,.057],
    [3.216,.413,.151,.074],[3.29,.416,.151,.041]]);
  for(let k=0;k<4;k++)stoneForm(stone,.43,3.181+.022*k,.189,.052,.017,.037,8);
  // Crown, curling beard and brow.
  // Carved face. The eye sockets are undercut beneath a continuous
  // ridge, the nose and chin project in profile past the curled beard.
  loft(stone,[[3.153,-.019,.111,.046,.063],[3.191,-.018,.106,.086,.089],
    [3.233,-.017,.105,.098,.097],[3.271,-.018,.098,.109,.099],
    [3.304,-.021,.075,.112,.108],[3.332,-.023,.069,.119,.115],
    [3.358,-.026,.061,.121,.124],[3.415,-.03,.047,.119,.121],
    [3.45,-.03,.044,.097,.091],[3.476,-.03,.041,.026,.028]],28);
  loft(0xbcad8e,[[3.261,-.012,.201,.012,.014],[3.271,-.012,.211,.027,.026],
    [3.289,-.014,.213,.021,.027],[3.34,-.016,.176,.016,.024]],14);
  for(const s of [-1,1]){
    const cheek=-.017+s*.061;
    stoneForm(stone,cheek,3.268,.167,.047,.035,.027,13,.009);
    stoneForm(0x413932,-.014+s*.021,3.271,.222,.008,.004,.004,8);
    stoneForm(0x645b49,-.018+s*.047,3.309,.172,.032,.015,.014,12);
    stoneForm(0x9e9278,-.018+s*.046,3.309,.179,.022,.011,.009,12);
    stoneForm(0x463f36,-.012+s*.046,3.309,.188,.006,.007,.003,8);
    sweep(stone,[[-.017+s*.009,3.326,.181,.014],[-.017+s*.045,3.337,.183,.014],
      [-.017+s*.075,3.335,.162,.011],[-.017+s*.093,3.315,.141,.004]],9);
    stoneForm(0x9e9076,-.025+s*.115,3.282,.066,.023,.046,.021);
    sweep(0x9c896a,[[-.016,3.253,.207,.013],[-.016+s*.042,3.25,.211,.016],
      [-.016+s*.066,3.228,.199,.014],[-.016+s*.075,3.24,.193,.003]],9);
    for(let i=0;i<5;i++){
      const u=-.022+s*(.083+.01*i),z=.074-.034*i;
      sweep(0x97886c,[[u,3.412,z,.021],[u+s*.044,3.363,z+.017,.026],
        [u+s*.038,3.32,z-.02,.021],[u+s*.051,3.285,z-.009,.016],
        [u+s*.037,3.299,z+.004,.004]],8);
    }
  }
  stoneForm(0x655341,-.014,3.232,.207,.035,.009,.004);
  stoneForm(0xb1a487,-.014,3.222,.209,.028,.008,.009);
  loft(0xb1a177,[[3.398,-.039,.037,.148],[3.434,-.039,.037,.151],[3.45,-.039,.037,.126]],20);
  for(let i=0;i<9;i++){
    const x=-.039+.12*Math.cos(i*tau/9),z=.037+.12*Math.sin(i*tau/9);
    loft(0xb1a177,[[3.43,x,z,.046],[3.524,x,z,.004]],7);
  }
  for(let i=-4;i<=4;i++){
    const x=i*.019;
    sweep(i%2?0x84745a:0xa39478,[[x,3.211,.183,.013],[x+.011,3.181,.215,.021],
      [x-.007,3.155,.212,.014],[x+.014,3.138+.017*Math.cos(i*2),.198,.003]],7);
  }
  // The cloak is gathered at the hip and again at the supporting wrist.
  for(let j=0;j<6;j++){
    const t=j/5;
    sweep(j%2?0x9d8e71:0xb6a688,[[.369+.036*t,3.195,.159,.017],
      [.314+.103*t,3.05,.189-.12*t,.029],[.301+.106*t,2.822,.185-.149*t,.035],
      [.241+.146*t,2.596,.181-.209*t,.044],[.277+.089*t,2.369+.115*t,.066-.136*t,.011]],9);
    sweep(j%2?0xa4967c:0xb2a78d,[[-.233,2.637,-.122,.034],[-.32,2.729,-.226+.08*t,.053],
      [-.25,2.827+.083*t,-.26,.047],[-.048,2.865+.017*t,-.167,.021]],9);
  }
  for(let j=0;j<4;j++){
    const y=2.506-.094*j;
    sweep(j%2?0xb8aa90:0xa99a79,[[-.113+.017*j,y,.258,.036],[-.081,y-.061,.31,.042],
      [.019,y-.029,.34,.025],[.09-.019*j,y-.062,.315,.037],[.081-.013*j,y-.142,.27,.012]],10);
  }
  // Gilt fork and scrolled guard.
  loft(bronze,[[1.47,.283,.122,.024],[3.216,.42,.154,.018],[3.978,.484,.167,.014]],10,'castBronze');
  stoneForm(bronze,.445,3.568,.159,.032,.034,.032,12,.012,'castBronze');
  for(const s of [-1,0,1]){
    const x=.483+s*.114;
    loft(bronze,[[3.68,.457,.166,.013],[3.757,x,.166,.013],
      [3.96,x,.166,.011],[3.969,x,.166,.036],[4.06,x,.166,.001]],8,'castBronze');
    if(s)sweep(bronze,[[.462,3.864,.167,.011],[.462+s*.04,3.748,.167,.011],
      [.462+s*.124,3.709,.167,.011],[.462+s*.167,3.741,.167,.01],[.462+s*.153,3.794,.167,.009],
      [.462+s*.136,3.789,.167,.006]],9,'castBronze');
  }
  // The tail bends back on itself before it opens into a ribbed fan.
  // The far flank is hidden in the photograph.
  for(const s of [-1,1]){
    const curl=[
      [s*.344,1.458,-.143,.151],[s*.415,1.681,-.319,.172],
      [s*.318,1.886,-.348,.119],[s*.298,2.105,-.278,.074],
      [s*.344,1.986,-.184,.079],[s*.447,1.848,-.104,.067],
      [s*.663,1.866,-.112,.059],[s*.689,2.097,-.104,.047]];
    sweep(0xa69675,curl,17);
    stoneForm(0x94866b,s*.414,1.616,-.257,.164,.173,.194,16,.084);
    for(let j=-5;j<=5;j++){
      const t=j/5,w=.16*t;
      sweep(j%2?0xb4a588:0x9d9073,[[s*.689,2.066,-.104,.034],
        [s*(.697+.25*w),2.147,-.076+.056*t,.019],
        [s*(.697+.87*w),2.214+.046*t*t,-.075+.086*t,.018],
        [s*(.704+w),2.22+.056*t*t,-.068+.104*t,.004]],8);
    }
    for(let j=0;j<5;j++){
      const h=j*.043;
      sweep(0x746649,[[s*.472,1.633+h,-.196,.012],
        [s*.556,1.692+h,-.253,.021],[s*.512,1.704+h,-.39,.008]],8);
    }
  }
}

export function carving(f){
  // Sweep a taper along a curved centreline. Parallel frames keep the
  // elbow, locks of hair and folds from flattening on horizontal stretches.
  function sweep(colour,controls,n=12,m='carvedStone'){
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
        f.quad(m,colour,prev[i],row[i],row[k],prev[k]);
      }
      prev=row;
    }
  }
  // Sections are [y, centre x, centre z, half width, half depth].
  function loft(c,rows,n=14,m='carvedStone',wave=0){
    const ring=([y,x,z,w,d=w])=>Array.from({length:n},(_,i)=>{
      const a=tau*i/n;
      const r=m==='wetRock'?1+wave*(.64*Math.sin(5*a+11*y)+.31*Math.cos(3*a-17*y)+.26*Math.cos(a+32*y)):
        1+wave*Math.sin(a*5+y*7);
      return [x+w*r*Math.cos(a),y,z+d*r*Math.sin(a)];
    });
    // Round the changing sections of carved anatomy while preserving
    // the intentionally sharp sheet edges and profiles of the metalwork.
    if(m==='carvedStone'&&n>=18&&rows.length>=6){
      const dense=[];
      for(let j=0;j<rows.length-1;j++){
        const a=rows[Math.max(0,j-1)],b=rows[j],q=rows[j+1],d=rows[Math.min(j+2,rows.length-1)];
        for(let k=0;k<3;k++){
          const t=k/3;
          dense.push(Array.from({length:5},(_,i)=>{
            const value=row=>row[i]??row[3];
            const start=value(b),end=value(q),u=(end-value(a))*.5,v=(value(d)-start)*.5;
            const f=start+(end-start)*t*t*(3-2*t)+t*(1-t)*((1-t)*u-t*v);
            return i<3?f:Math.max(.001,f);
          }));
        }
      }
      rows=[...dense,rows.at(-1)];
    }
    let prev=ring(rows[0]);
    for(let j=1;j<rows.length;j++){
      const next=ring(rows[j]);
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        f.quad(m,c,prev[i],next[i],next[k],prev[k],m==='wetRock'?.75:.98);
      }
      prev=next;
    }
  }
  function stoneForm(c,x,y,z,w,h,d,n=10,wave=.04,m='carvedStone'){
    const rows=[];
    for(let k=0;k<=6;k++){
      const a=Math.PI*(k/6-.5),r=Math.max(.012,Math.cos(a));
      rows.push([y+h*Math.sin(a),x,z,w*r,d*r]);
    }
    loft(c,rows,n,m,wave);
  }
  return {sweep,loft,stoneForm};
}
