import {parts} from './landmarkParts.js';

// Circa 1910, metres in a courtyard frame. +Z looks out from the four-bay
// garden end, +X towards the terrace. This is not a surveyed parcel fit.
export const estate={id:'rakoczi',name:'Rákóczi manor & St Sophia',sk:'Rákociho kaštieľ a Kostol sv. Žofie',
  year:1910,source:'RK-01',anchor:[0,0,0],width:76.9,height:29.5,build:residence};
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

function elevation(F,length,count,gate=-1,margin=0){
  const pitch=(length-Math.abs(margin))/count;
  for(const [y,h,z,w]of [[.19,.38,.035,.11],[3.45,.09,.061,.146],[3.58,.17,.092,.216],
      [3.72,.069,.055,.14],[8.65,.175,.07,.184],[8.84,.124,.155,.32],[9.003,.162,.22,.49]]){
    if(gate>=0&&y<3)continue;
    F.box(y<1?'ashlar':'skim',cream,0,y,z,length+.085,h,w);
  }
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*pitch+margin/2;
    if(i!==gate)windowBay(F,x,.53,false);
    windowBay(F,x,4.51,true,1.23,2.23);
    // The narrow panels and curved eyebrow leave relief below the cornice.
    for(const v of [7.96,8.43])F.box('skim',cream,x,v,.044,pitch-.411,.068,.105);
    for(const sign of [-1,1]){
      const a=x+sign*(pitch/2-.165);
      F.box('skim',cream,a,6.17,.048,.111,4.83,.126);
      if(i!==gate)F.box('skim',cream,a,1.95,.048,.111,2.95,.118);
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

function gateRange(P){
  const F=P.sub(-13.7857,0,-15.2),n=9,pitch=23/7,gate=6,x=2*pitch,rad=1.49;
  for(const sign of [-1,1]){
    const w=n*pitch/2-sign*x-rad;
    F.box('limewash',field,x+sign*(rad+w/2),1.76,0,w,3.59,8.4);
  }
  F.box('limewash',field,0,6.225,0,n*pitch,5.39,8.4);
  for(const sign of [-1,1]){
    const front=F.sub(0,0,sign*4.2,sign===1?0:PI);
    elevation(front,n*pitch,n,sign===1?gate:n-1-gate);
    const K=front.sub(sign*x,0,0);
    K.arch('skim',cream,0,1.87,.166,rad,1.38,.195,4.372);
    for(let i=0;i<16;i++){
      const pt=j=>[-rad*cos(j*PI/16),1.87+1.38*sin(j*PI/16),0];
      const a=pt(i),b=pt(i+1);
      K.quad('limewash',field,a,b,[b[0],3.55,0],[a[0],3.55,0]);
    }
    K.box('skim',cream,0,3.26,.202,.276,.36,.17);
    for(const s of [-1,1])K.box('skim',cream,s*(rad+.1),.935,.08,.2,1.87,.19);
  }
  F.box('joinery',0x392f28,0,11.62,0,29.12,.147,5.58);
  F.profile('oldShake',slate,[[9.07,15.04,4.55],[11.65,14.44,2.68],[11.7,14.53,2.76],[13.38,13.34,.01]]);
  F.box('metal',iron,0,13.38,0,26.8,.088,.12);
  for(const sign of [-1,1])for(const k of [-1.5,-.5,.5,1.5])dormer(F.sub(6.4*k,9.63,sign*4.18,sign===1?0:PI));
}

function dormer(F){
  F.box('joinery',0x6c604e,0,.4,-.32,1.02,.84,.7);
  F.pane('plain',0x332e26,0,.425,.035,.83,.64);
  F.box('skim',stone,0,.026,.065,1.01,.088,.174);
  F.sub(0,0,-.35).profile('oldShake',slate,[[.8,.71,.56],[1.3,.24,.205],[1.31,.001,.001]]);
}

function pavilion(F){
  const r=2.16;
  F.profile('limewash',field,[[-.04,r],[9,r],[9,.003]],32);
  for(const y of [.31,3.53,8.68,8.94])F.profile('skim',cream,
    [[y-.12,r-.015],[y,r+.176],[y+.08,r+.176],[y+.105,r-.015]],32);
  for(let j=-2;j<=2;j++){
    const a=j*PI/4,wall=F.sub(r*sin(a),0,r*cos(a),a);
    windowBay(wall,0,.51,false,.92);
    windowBay(wall,0,4.55,true,1.08);
    for(const s of [-1,1])wall.box('skim',cream,.757*s,6.16,-.095,.14,4.76,.14);
  }
  F.profile('oldShake',slate,[[9.03,2.51],[9.18,2.3],[9.59,2],[10.12,1.83],[10.54,1.53],[10.82,1.03],[10.98,.39],[11,.001]],32);
  F.profile('metal',iron,[[10.98,.088],[11.16,.166],[11.32,.015]],10);
}

function church(P){
  // The existing Sophia shells supply the principal spans only. R04 and
  // Myskovszky's elevation show a different roofline from either later era.
  const F=P.sub(-42.46,0,-15.2,face),wall=0xe6dfcd;
  F.box('limewash',wall,0,5.61,-2.88,15.8,11.38,21.04);
  F.sub(0,0,-2.88).profile('oldShake',slate,[[11.3,8.38,11.3],[20.66,.015,7.25]]);
  for(const s of [-1,1]){
    const A=F.sub(s*7.91,0,-2.88,s*face);
    for(const [y,h]of [[.5,.5],[5.05,.19],[11.2,.3]])A.box('skim',cream,0,y,.05,21.12,h,.26);
    for(const x of [-7.45,-2.47,2.47,7.45]){
      windowBay(A,x,5.85,true,1.5,3.83);
      windowBay(A,x,1.3,false,1.06,1.92);
    }
    const T=F.sub(s*6.25,0,10.7);
    T.box('limewash',wall,0,11.29,0,6.4,22.72,6.4);
    for(const y of [1,6.6,11.32,17.73,20.08,22.52]){
      T.box('skim',stone,0,y,0,6.69,.151,6.69);
      T.box('skim',cream,0,y+.116,0,6.84,.082,6.84);
    }
    for(let j=0;j<4;j++){
      const A=T.sub(0,0,0,j*face).sub(0,0,3.21);
      for(const y of [2.73,7.32,12.15]){
        A.pane('glass',0x4d4840,0,y+1.22,.024,.86,2.44);
        for(const k of [-1,1]){
          A.box('skim',cream,k*.512,y+1.22,.08,.144,2.5,.146);
          A.beam('skim',cream,[0,y+3.17,.16],[k*.88,y+2.56,.16],.148,.256);
        }
        A.box('skim',cream,0,y+2.51,.093,1.64,.138,.221);
      }
      for(const x of [-1.52,0,1.52])A.pane('plain',iron,x,21.18,.032,.345,.5);
      for(const k of [-1,1])A.box('skim',cream,k*2.78,11.3,.032,.44,22.46,.116);
    }
    T.profile('oldShake',0x514f46,[[22.64,3.76],[23.07,3.33],[23.78,3.1],[24.4,2.68],[24.96,1.77],[25.34,1.16],
      [25.43,1.46],[25.59,1.06],[26.35,.97],[26.54,1.41],[26.95,1.13],[27.47,.87],[27.88,.34],[28.04,.01]]);
    T.box('metal',iron,0,28.68,0,.093,1.55,.093);
    T.box('metal',iron,0,28.98,0,.87,.087,.093);
  }
  const G=F.sub(0,0,12.71);
  G.box('limewash',wall,0,8.87,-2.79,6.13,17.81,5.59);
  G.quad('limewash',wall,[-3.07,17.7,.01],[3.07,17.7,.01],[0,21,.01],[0,21,.01]);
  for(const s of [-1,1]){
    G.beam('skim',cream,[0,20.96,.16],[3.18*s,17.58,.16],.24,.43);
    G.quad('oldShake',slate,[0,21,0],[3.15*s,17.66,0],[3.15*s,17.66,-5.6],[0,21,-5.6]);
  }
  G.pane('joinery',0x624838,0,2.1,.022,2.22,4.2);
  G.arch('skim',cream,0,4.16,.14,1.11,.67,.23,.18);
  windowBay(G,0,12.05,true,1.03,3.42);
}

function residence(batch){
  const P=parts(batch),main=P.sub(9,0,-3);
  main.box('limewash',field,0,4.4,0,16,9,32);
  for(const s of [-1,1]){
    // The garden elevation leaves a wider blank pier at the courtyard end.
    elevation(main.sub(0,0,s*16,s===1?0:PI),16,4,-1,1.96*s);
    elevation(main.sub(s*8,0,0,s*face),32,10);
    pavilion(main.sub(8,0,s*16,s===1?PI/4:3*PI/4));
  }
  main.profile('oldShake',slate,[[9.08,8.43,16.43],[11.73,6.46,14.46],[11.77,6.73,14.73],
    [11.91,6.65,14.65],[13.96,4.19,12.19],[14.02,4.46,12.46],[14.21,4.31,12.31],[16.2,.015,8.14]]);
  for(const [y,x,z] of [[11.675,6.74,14.74],[13.94,4.48,12.48]]){
    main.box('joinery',0x392f28,0,y,0,2*x,.22,2*z);
    main.box('metal',iron,0,y+.15,0,2*x+.1,.092,2*z+.1);
  }
  main.box('metal',iron,0,16.2,0,.1,.105,16.36);
  for(const s of [-1,1]){
    for(const z of [-10.59,10.81]){
      const C=main.sub(s*4.52,0,z);
      C.box('skim',cream,0,15.05,0,.61,4.7,.85);
      C.box('ashlar',stone,0,17.37,0,.78,.15,1.02);
      C.box('skim',cream,0,17.52,0,.83,.17,1.04);
      C.box('plain',iron,0,17.613,0,.43,.018,.69);
    }
    for(const k of [-1,0,1])dormer(main.sub(s*7.93,9.74,7*k,s*face));
  }
  main.sub(0,0,8.14).profile('metal',iron,[[16.05,.043],[16.3,.063],[16.4,.144],[16.55,.049],[16.65,.002]],10);
  gateRange(P);
  church(P);
  const fence=(F,l)=>{
    F.box('ashlar',0xbfae8f,0,.128,0,l,.256,.391);
    F.box('skim',cream,0,.763,0,l,.178,.385);
    const count=Math.ceil(l/.44);
    for(let i=0;i<count;i++){
      const x=(i+.5)*l/count-l/2;
      F.sub(x,0,0).profile('skim',cream,[[.22,.104],[.32,.116],[.49,.06],[.65,.115],[.71,.115]],8);
    }
  };
  fence(P.sub(11,0,16),20);
  fence(P.sub(21,0,-3,face),38);
  fence(P.sub(11,0,-22),20);
  // K25 shows a raised terrace. The fall toward the camera is provisional.
  for(let k=0;k<5;k++){
    const y=.055-k*.26;
    P.box('ashlar',stone,11,y,-22,20.36,.251,.41);
    P.box('ashlar',stone,21,y,-3, .41,.251,38);
  }
  P.box('ashlar',0xc1ae8b,11,.074,-20.54,20,.17,3.08);
  P.box('courtyard',0xb6a588,11,.168,-20.49,19.9,.021,2.91);
  P.box('ashlar',stone,11,-.648,-12,20,1.32,20);
  // Separate stone coping and a narrow gravel walk around the terrace.
  P.box('ashlar',0xc1ae8b,11,.074,14.52,20,.17,3.04);
  P.box('courtyard',0xb6a588,11,.168,14.45,19.9,.021,2.91);
  P.box('ashlar',0xc1ae8b,19,.074,-3,4,.17,32);
  P.box('courtyard',0xb6a588,18.96,.168,-3,3.92,.021,31.92);
  return {sills:P.sills,runoff:.28};
}
