import {parts} from './landmarkParts.js';

// Circa 1910, metres in a courtyard frame. +Z looks out from the four-bay
// garden end, +X towards the terrace. This is not a surveyed parcel fit.
export const estate={id:'rakoczi',name:'Rákóczi manor & St Sophia',sk:'Rákociho kaštieľ a Kostol sv. Žofie',
  year:1910,source:'RK-01',anchor:[0,0,0],width:84,height:30.3,build:residence};
const cream=0xf5eedc,field=0xe2d9c2,stone=0xab987c,slate=0x59534a,iron=0x383933;
const {PI,sin,cos}=Math;
const face=PI/2;

// A slightly arched sash with a shadowed reveal, plaster archivolt,
// paired opening leaves and a separate projecting hood on the piano nobile.
function windowBay(F,x,y,upper,w=1.17,h=upper?2.18:1.42){
  const P=F.sub(x,y,0),r=w/2,top=h-.155;
  // The reveal casts a continuous shadow along the sill and jambs.
  P.sill(-.18,w+.27);
  P.box('ashlar',0xb4a78f,0,-.18,.112,w+.27,.075,.205);
  P.pane('plain',0x3a3028,0,top/2,.018,w+.17,top+.08,.67);
  P.pane('glass',upper?0x454745:0x283136,0,top/2,.047,w,top);
  const crown=(i,depth)=>[r*sin(i*PI/10-PI/2),top+.155*sin(i*PI/10),depth];
  for(let i=0;i<10;i++)P.quad('glass',0x42423a,crown(i,.047),crown(i+1,.047),[0,top-.025,.047],[0,top-.025,.047]);
  P.arch('skim',cream,0,top,.174,r+.041,.166,.128,.145,10);
  P.box('skim',cream,0,-.085,.125,w+.52,.158,.346);
  for(const a of [-1,1]){
    const edge=a*(r+.03);
    P.quad('joinery',0x796853,[edge,0,.041],[edge,0,.175],[edge,top,.175],[edge,top,.041],.67);
  }
  P.box('casement',0x594d39,0,top/2,.074,.056,top+.15,.059);
  P.box('casement',0x695c44,0,top*.68,.074,w,.053,.057);
  for(const side of [-1,1]){
    P.box('skim',cream,side*(r+.101),top/2,.098,.133,top,.152);
    P.box('casement',0x655338,side*(r-.023),top/2,.072,.052,top,.057);
    if(!upper){
      for(let k=1;k<4;k++)P.box('metal',iron,side*k*w/8,top/2,.146,.018,top,.023);
    }else{
      // Frames hinged outward in RK-01. Their centres stay open.
      const wing=P.sub(side*r,.003,.18,-side*.48);
      for(const k of [0,1])wing.box('casement',0x6e6049,side*(r-.025)*k,top*.34,0,.046,top*.68,.048);
      for(const k of [0,1])wing.box('casement',0x6e6049,side*r/2,top*.68*k,0,r,.051,.053);
    }
  }
  if(upper){
    P.arch('skim',cream,0,h+.28,.231,r+.43,.285,.142,.21,12);
    P.arch('skim',0xdecead,0,h+.224,.15,r+.34,.235,.06,.138,12);
    P.box('skim',cream,0,h+.24,.147,.175,.236,.136);
  }
}

function elevation(F,length,count,margin=0){
  const pitch=(length-Math.abs(margin))/count;
  for(const [y,h,z,w]of [[.19,.38,.035,.11],[3.45,.09,.061,.146],[3.58,.17,.092,.216],
      [3.72,.069,.055,.14],[8.65,.175,.07,.184],[8.84,.124,.155,.32],[9.003,.162,.22,.49]]){
    F.box(y<1?'ashlar':'skim',cream,0,y,z,length+.085,h,w);
  }
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*pitch+margin/2;
    windowBay(F,x,.53,false);
    windowBay(F,x,4.51,true,1.23,2.23);
    // The narrow panels and curved eyebrow leave relief below the cornice.
    for(const v of [7.96,8.43])F.box('skim',cream,x,v,.044,pitch-.411,.068,.105);
    for(const sign of [-1,1]){
      const a=x+sign*(pitch/2-.165);
      F.box('skim',cream,a,6.17,.048,.111,4.83,.126);
      F.box('skim',cream,a,1.95,.048,.111,2.95,.118);
    }
    if(i>0){
      const k=x-pitch/2;
      // The circular stucco between the upper windows catches raking light.
      F.arch('skim',cream,k,6.12,.132,.19,.19,.044,.079,8);
      F.arch('skim',cream,k,6.12,.132,.19,-.19,.044,.079,8);
      F.box('skim',cream,k,4.05,.087,.34,.39,.11);
    }
  }
}

// The gate sits between the two close-set sashes (RK-01 and R04).
// The last two bays step back to the width of the far tower in LM-004.
function gateRange(P){
  const x=-4.1,rad=1.53,length=26.8,depth=6.15,mid=-12.4;
  const F=P.sub(mid,0,-21+depth/2),side=x-mid;
  for(const sign of [-1,1]){
    const w=length/2-sign*side-rad;
    F.box('limewash',field,side+sign*(rad+w/2),1.49,0,w,3.06,depth);
  }
  F.box('limewash',field,0,5.96,0,length,5.94,depth);
  const stub=P.sub(-29.6,0,-18.4);
  stub.box('limewash',field,0,4.4,0,7.6,9,5.2);
  stub.profile('oldShake',slate,[[9.07,4.04,2.91],[11.22,3.69,.012]]);
  for(const sign of [-1,1]){
    const a=sign===1?0:PI;
    const front=F.sub(0,0,sign*depth/2,a);
    elevation(stub.sub(0,0,sign*2.6,a),7.6,2);
    const K=front.sub(sign*side,0,0);
    for(const [y,h,z,w] of [[3.45,.09,.061,.146],[3.58,.17,.092,.216],
      [3.72,.069,.055,.14],[8.65,.175,.07,.184],[8.84,.124,.155,.32],[9.003,.162,.22,.49]]){
      front.box('skim',cream,0,y,z,length+.085,h,w);
    }
    for(const offset of [-18.52,-14.29,-10.06,-5.22,-1.6,1.6,3.93]){
      const u=sign*offset;
      windowBay(K,u,4.51,true,1.23,2.23);
      if(Math.abs(u)>2)windowBay(K,u,.53,false);
      const half=Math.abs(u)>4?1.75:1.02;
      for(const i of [-1,1])K.box('skim',cream,u+i*half,6.17,.048,.105,4.83,.126);
      for(const v of [7.96,8.43])K.box('skim',cream,u,v,.044,2*half,.068,.105);
    }
    const spring=1.62,rise=1.29;
    K.arch('skim',cream,0,spring,.166,rad,rise,.195,depth/2+.166);
    for(let i=0;i<16;i++){
      const pt=j=>[-rad*cos(j*PI/16),spring+rise*sin(j*PI/16),0];
      const l=pt(i),r=pt(i+1);
      K.quad('limewash',field,l,r,[r[0],3.04,0],[l[0],3.04,0]);
    }
    K.box('skim',cream,0,3,.202,.276,.36,.17);
    for(const s of [-1,1])K.box('skim',cream,s*(rad+.1),spring/2,.08,.2,spring,.19);
    // R04 resolves a projecting relief centred between the two windows.
    // Indicate its mass without inventing a crest.
    K.profile('skim',0xe8deca,[[6.18,.045,.1],[6.54,.31,.21],[7.41,.435,.22],[7.59,.24,.12]]);
    for(const u of [-14.29,-5.22,2.1])dormer(K.sub(sign*u,9.94,-.19));
    K.box('metal',0x615b4b,-4.75*sign,4.51,.21,.075,8.84,.09);
  }
  // A continuous stone threshold and the cooler inner reveal remain
  // visible from both approaches. Keep the full barrel open to the yard.
  F.box('flags',0x766d59,side,.012,0,3.14,.035,depth+.33);
  for(const i of [-1,1]){
    F.box('ashlar',0x776e5b,side+i*rad,.828,0,.043,1.616,depth-.14);
    F.box('ashlar',0x665949,side+i*(rad-.023),.182,0,.112,.34,depth-.04);
  }
  F.box('joinery',0x392f28,0,11.62,0,26.78,.147,3.82);
  F.profile('oldShake',slate,[[9.07,13.74,3.45],[11.65,13.33,1.86],[11.7,13.44,1.95],[14,12.65,.01]]);
  F.box('metal',iron,0,14,0,25.42,.088,.12);
}

function dormer(F){
  F.box('joinery',0x6c604e,0,.4,-.535,1.02,.84,1.12);
  F.pane('plain',0x332e26,0,.425,.042,.79,.69);
  F.box('skim',stone,0,.026,.065,1.01,.088,.174);
  for(const i of [-1,1])F.box('casement',0x766858,i*.436,.41,.051,.073,.77,.106);
  F.sub(0,0,-.44).profile('oldShake',slate,[[.805,.71,.693],[1.237,.066,.46]]);
}

function pavilion(F){
  const r=2.95;
  F.profile('limewash',field,[[-.04,r],[9,r],[9,.003]],32);
  for(const y of [.31,3.53,8.68,8.94])F.profile('skim',cream,
    [[y-.12,r-.015],[y,r+.176],[y+.08,r+.176],[y+.105,r-.015]],32);
  for(let j=-2;j<=2;j++){
    const a=j*PI/4,wall=F.sub(r*sin(a),0,r*cos(a),a);
    windowBay(wall,0,.51,false,.92);
    windowBay(wall,0,4.55,true,1.43);
    for(const s of [-1,1])wall.box('skim',cream,.757*s,6.16,-.095,.14,4.76,.14);
  }
  F.profile('oldShake',slate,[[9.03,3.23],[9.18,3.02],[9.48,2.85],[9.96,2.63],[10.38,2.15],[10.72,1.53],[10.84,.58],[10.88,.001]],32);
  F.profile('metal',iron,[[10.84,.088],[11.04,.166],[11.2,.015]],10);
}

function church(P){
  // LM-004 fig. 29 gives relative spans. Use the 15.8 m nave as a
  // starting scale. The centre gable and portal face into the courtyard.
  const F=P.sub(-47.3,0,-12.8,face),wall=0xe6dfcd;
  F.box('limewash',wall,0,5.61,-1.8,15.8,11.38,21.04);
  F.sub(0,0,-1.8).profile('oldShake',slate,[[11.3,8.38,11.3],[19.48,.015,7.25]]);
  function light(A,x,y,w,h){
    const B=A.sub(x,y,0);
    B.sill(-.11,w+.42);
    B.pane('glass',0x33332f,0,h/2,.016,w,h);
    B.box('skim',cream,0,-.065,.12,w+.4,.134,.24);
    B.box('skim',stone,0,h+.16,.104,w+.68,.105,.201);
    for(const k of [-1,1]){
      B.box('skim',cream,k*(w/2+.066),h/2,.088,.13,h,.136);
      B.beam('skim',stone,[0,h+.74,.15],[k*(w/2+.42),h+.164,.15],.13,.23);
    }
  }
  for(const s of [-1,1]){
    const A=F.sub(s*7.91,0,-1.8,s*face);
    for(const [y,h]of [[.5,.5],[5.05,.19],[11.2,.3]])A.box('skim',cream,0,y,.05,21.12,h,.26);
    for(const x of [-7.45,-2.47,2.47,7.45]){
      light(A,x,5.22,1.35,3.82);
      if(x===2.47&&s===-1){
        A.pane('joinery',0x594935,x,1.6,.02,1.94,3.2);
        A.box('ashlar',stone,x,3.32,.148,2.37,.23,.32);
      }else light(A,x,2.91,1.29,.73);
    }
    const T=F.sub(s*5.6,0,11.3);
    T.box('limewash',wall,0,11.71,0,5.2,23.52,5.2);
    for(const y of [1,6.6,11.32,18.36,21.02,23.38]){
      T.box('skim',stone,0,y,0,5.44,.151,5.44);
      T.box('skim',cream,0,y+.116,0,5.61,.082,5.61);
    }
    for(let j=0;j<4;j++){
      const B=T.sub(0,0,0,j*face).sub(0,0,2.61);
      light(B,0,6.78,.83,3.08);
      light(B,0,12.06,.83,2.31);
      light(B,0,15.08,.79,2.25);
      for(const x of [-1.1,1.1]){
        for(const dy of [-.09,.09])B.box('plain',iron,x,22.14+dy,.034,.227,.228,.04);
        B.box('plain',iron,x,22.14,.036,.432,.224,.04);
      }
      if(j===0&&s===-1){
        B.box('ashlar',stone,0,19.78,.081,1.35,1.52,.16);
        for(const d of [-1,1])B.arch('skim',iron,0,19.78,.188,.517,d*.517,.057,.038);
      }else B.pane('plain',iron,0,19.71,.028,.38,.36);
      for(const k of [-1,1])B.box('skim',cream,k*2.42,11.69,.032,.36,23.31,.116);
    }
    T.profile('oldShake',0x514f46,[[23.5,3.03],[23.68,2.78],[23.89,2.65],
      [24.41,2.56],[24.82,2.36],[25.18,2.05],[25.5,1.61],[25.88,.95],[25.89,.02]]);
    T.profile('oldShake',0x514f46,[[25.83,1.02],[26.02,1.23],[26.19,1.09],[26.41,.95],
      [27.12,.94],[27.37,1.21],[27.45,1.27],[27.6,1.01],[27.99,.87],[28.26,.68],[28.48,.39],[28.64,.127],[28.74,.01]],16);
    T.profile('metal',0x555044,[[28.62,.05],[28.77,.19],[28.95,.085]],12);
    T.box('metal',iron,0,29.5,0,.093,1.6,.093);
    T.box('metal',iron,0,29.82,0,.87,.087,.093);
  }
  const G=F.sub(0,0,12.74);
  G.box('limewash',wall,0,8.71,-2.05,6,17.5,4.11);
  G.quad('limewash',wall,[-3,17.42,.01],[3,17.42,.01],[0,20.2,.01],[0,20.2,.01]);
  for(const y of [6.6,11.32,17.48])G.box('skim',stone,0,y,.092,6,.17,.27);
  for(const s of [-1,1]){
    G.beam('skim',stone,[0,20.2,.16],[3.12*s,17.46,.16],.19,.31);
    G.quad('oldShake',slate,[0,20.2,0],[3.15*s,17.44,0],[3.15*s,17.44,-4.1],[0,20.2,-4.1]);
    G.pane('glass',iron,s*1.58,15.14,.02,.42,1.07);
    G.box('ashlar',stone,s*1.28,2.15,.158,.34,4.3,.295);
  }
  G.pane('joinery',0x483c32,0,2.15,.022,2.22,4.3);
  G.box('ashlar',stone,0,4.44,.156,3.32,.26,.39);
  for(let i=0;i<3;i++)G.box('ashlar',stone,0,.07+.14*i,.67-.24*i,4.76-.4*i,.146,1.36-.48*i);
  light(G,0,6.76,1.08,3.06);
  G.pane('glass',iron,0,12.66,.02,.86,1.73);
  G.pane('glass',iron,0,15.68,.02,.89,1.92);
}

function residence(batch){
  const P=parts(batch),main=P.sub(9,0,-4);
  main.box('limewash',field,0,4.4,0,16,9,34);
  for(const s of [-1,1]){
    // The garden elevation leaves a wider blank pier at the courtyard end.
    elevation(main.sub(0,0,s*17,s===1?0:PI),16,4,1.96*s);
    elevation(main.sub(s*8,0,0,s*face),34,10);
    // Narrow returns join the projecting round pavilions to the end wall.
    main.box('limewash',field,9.8,4.4,s*15.62,3.64,9,2.76);
    for(const y of [3.58,8.86])main.box('skim',cream,9.8,y,s*15.62,3.68,.187,3);
    main.box('oldShake',slate,9.8,9.002,s*15.62,3.69,.165,3);
    pavilion(main.sub(11.45,0,s*17,s===1?PI/4:3*PI/4));
  }
  main.profile('oldShake',slate,[[9.08,8.43,17.43],[11.65,5.34,15.26],[11.71,5.65,15.5],
    [11.86,5.55,15.44],[14.1,3.21,13.74],[14.17,3.46,13.98],[14.32,3.31,13.92],[16.45,.015,11.28]]);
  for(const [y,x,z] of [[11.62,5.65,15.5],[14.07,3.46,13.98]]){
    main.box('joinery',0x392f28,0,y,0,2*x,.22,2*z);
    main.box('metal',iron,0,y+.15,0,2*x+.1,.092,2*z+.1);
  }
  main.box('metal',iron,0,16.45,0,.1,.105,22.61);
  for(const s of [-1,1]){
    for(const z of [-11.35,11.35]){
      const C=main.sub(s*2.5-.25,0,z);
      C.box('skim',cream,0,15.24,0,.61,4.96,.85);
      C.box('ashlar',stone,0,17.6,0,.78,.15,1.02);
      C.box('skim',cream,0,17.76,0,.83,.17,1.04);
      C.box('plain',iron,0,17.85,0,.43,.018,.69);
    }
    for(const k of [-1,0,1])dormer(main.sub(s*7.76,9.74,7*k,s*face));
  }
  for(const z of [-11.28,11.28])main.sub(0,.25,z).profile('metal',iron,[[16.05,.043],[16.3,.063],[16.4,.144],[16.55,.049],[16.65,.002]],10);
  gateRange(P);
  church(P);
  const fence=(F,l)=>{
    F.box('ashlar',0xbfae8f,0,.128,0,l,.256,.391);
    F.box('skim',cream,0,.964,0,l,.158,.385);
    const count=Math.ceil(l/.44);
    for(let i=0;i<count;i++){
      const x=(i+.5)*l/count-l/2;
      F.sub(x,0,0).profile('skim',cream,[[.22,.104],[.32,.116],[.52,.06],[.79,.115],[.91,.114]],8);
    }
  };
  fence(P.sub(12.75,0,16.75),23.5);
  fence(P.sub(24.5,0,-4,face),41.5);
  fence(P.sub(12.75,0,-24.75),23.5);
  // K25 shows a raised terrace. The fall toward the camera is provisional.
  for(let k=0;k<9;k++){
    const y=.055-k*.26;
    P.box('ashlar',stone,12.75,y,-24.75,23.86,.251,.41);
    P.box('ashlar',stone,24.5,y,-4, .41,.251,41.5);
  }
  P.box('ashlar',0xc1ae8b,12.75,.074,-22.84,23.5,.17,3.83);
  P.box('courtyard',0xb6a588,12.75,.168,-22.8,23.4,.021,3.6);
  P.box('ashlar',stone,12.75,-1.016,-13,23.5,2.05,23.5);
  // Separate stone coping and a narrow gravel walk around the terrace.
  P.box('ashlar',0xc1ae8b,12.75,.074,14.85,23.5,.17,3.75);
  P.box('courtyard',0xb6a588,12.75,.168,14.8,23.4,.021,3.64);
  P.box('ashlar',0xc1ae8b,20.75,.074,-4,7.5,.17,34);
  P.box('courtyard',0xb6a588,20.71,.168,-4,7.42,.021,33.92);
  return {sills:P.sills,runoff:.28};
}
