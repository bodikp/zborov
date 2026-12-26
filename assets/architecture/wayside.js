import {parts,identity} from './landmarkParts.js';

// Survey-grid anchors in metres. The belfry retains the visitor scene's
// earlier entrance anchor. The statue uses OSM n2823268157 at the crossing.
// Collision bounds below use the same local axes and dimensions as the model.
export const wayside=[
  {id:'belfry',name:'Timber belfry',sk:'Drevená zvonica',year:2026,source:'G05',
    anchor:[515.44,-70.15,-1.16],viewOffset:.23,width:4.16,height:7.02,build:belfry},
  {id:'nepomuk',name:'St John of Nepomuk',sk:'Sv. Ján Nepomucký',year:2026,source:'SJ-02',
    anchor:[133.4,139.3,.32],viewOffset:-.49,rise:.21,width:1.82,height:3.93,build:shrine},
];

function cross(P,y,s){
  P.box('metal',0x352f28,0,y+s/2,0,s*.065,s,s*.065);
  P.box('metal',0x352f28,0,y+.7*s,0,s*.45,.057*s,.061*s);
}
function belfry(batch,point=identity,solid=()=>{}){
  const P=parts(batch,point),oak=0x574235,iron=0x332f29;
  // BEL-01 and G05 show a paved pad and an inclined row of low tablets.
  // Leave inscriptions unresolved, including the colour of each plate.
  P.box('flags',0x968b78,0,-.06,0,4.13,.25,4.14);
  // The tablets stand just beyond the rear legs. Leave the centre of
  // the entrance open, even when crossing the pad diagonally.
  P.box('flags',0x968b78,.45,-.06,-2.56,3.48,.25,1);
  for(let i=-2;i<=2;i++){
    const x=.45+i*.636,z=-2.56,F=P.sub(x,0,z);
    F.profile('masonryBase',0x776e60,[[.054,.314,.407],[.21,.278,.351],[.21,.273,.345]]);
    F.box('ashlar',0x827969,0,.23,0,.604,.064,.686);
    F.quad('ashlar',i%2?0xaea998:0xc1baa6,[-.286,.262,.314],[.286,.262,.314],[.286,.456,-.314],[-.286,.456,-.314]);
    F.box('ashlar',0x958b76,0,.35,-.318,.578,.206,.035);
    for(const side of [-1,1]){
      const a=side*.286;
      F.quad('ashlar',0x91856f,[a,.25,.314],[a,.25,-.314],[a,.456,-.314],[a,.262,.314]);
    }
    solid(x,.23,z,.636,.46,.814);
  }
  // G05 and BEL-01 constrain the fit. Keep the roof peak and scale fixed
  // while fitting the splay, the open stage and both eave widths.
  const foot=1.65,post=y=>foot-.99*(y-.13)/4.5;
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*foot,z=j*foot;
    P.sub(x,0,z).profile('masonryBase',0x999583,[[-.54,.21],[.082,.21],[.132,.174],[.132,.002]]);
    P.beam('weatherboard',oak,[x,.13,z],[i*.66,4.63,j*.66],.194,.203);
    solid(x,.1,z,.46,.54,.46);
    solid(i*post(1.2),1.19,j*post(1.2),.41,2.14,.41);
    for(const y of [.18,1.88]){
      const a=post(y);
      P.box('metal',iron,i*a,y,j*a,.245,.047,.245);
    }
  }
  for(let j=0;j<4;j++){
    const F=P.sub(0,0,0,j*Math.PI/2);
    for(const y of [2.16,3.53,4.5]){
      const l=post(y);
      F.box('weatherboard',oak,0,y,l,2*l+.18,.152,.165);
      for(const i of [-1,1])F.box('metal',iron,i*l,y,l+.094,.043,.043,.022);
    }
    for(const i of [-1,1]){
      F.beam('weatherboard',oak,[i*post(1.62),1.62,post(1.62)],[i*.85,2.16,post(2.16)],.092);
      F.beam('weatherboard',oak,[i*post(4.28),4.28,post(4.28)],[i*.6,4.51,post(4.51)],.08);
    }
    for(let k=-4;k<=4;k++)F.beam('weatherboard',oak,[.27*k,2.214,1.966],[.15*k,2.78,1.33],.08,.086);
  }
  // The two upper bands on the skirt have a much steeper pitch. The
  // underside is boarded, with a thin dark edge below the first course.
  const roofs=[[2.28,2.08,2.94,1.27,5],[2.94,1.27,3.65,1.07,2],[4.58,1.54,6.55,.034,11]];
  for(const [y,r,top,t,count] of roofs){
    if(y!==2.94){
      for(let j=0;j<22;j++){
        const w=(2*r-.12)/22;
        P.box('weatherboard',j%3?0x544335:0x5a493a,(j-10.5)*w,y-.052,0,w-.004,.074,2*r-.12);
      }
    }
    const step=(r-t)/count,rise=(top-y)/count;
    for(let k=0;k<count;k++){
      const a=r-step*k,b=a-step,h=y+k*rise;
      P.profile('oldShake',0x41372f,[[h-.018,a-.036],[h,a-.015],[h+rise,Math.max(.006,b-.031)]]);
      for(let j=0;j<4;j++){
        const F=P.sub(0,0,0,j*Math.PI/2);
        // Clip each split shingle at the hips. Stagger the joints, expose
        // end grain and break the ruler-straight drip line by a few mm.
        const n=Math.ceil(a*2/.14),pitch=2*a/n;
        for(let i=0;i<n;i++){
          const v=Math.sin(101*i+47*j+231*k),lip=.006*v;
          const left=-a+pitch*i,right=left+pitch;
          const u=Math.min(b,Math.max(-b,left)),w=Math.min(b,Math.max(-b,right));
          const L=[left+.0015,h+lip,a],R=[right-.0015,h+lip,a];
          F.quad('oldShake',v>.45?0x756759:v<-.55?0x625748:0x695f52,
            L,R,[w,h+rise,b-.025],[u,h+rise,b-.025]);
          F.quad('oldShake',0x453629,[L[0],h+lip-.021,a-.017],[R[0],h+lip-.021,a-.017],R,L);
        }
      }
    }
  }
  P.profile('metal',0x925238,[[6.416,.155],[6.55,.036],[6.56,.001]]);
  cross(P,6.52,.5);
}


function shrine(batch,point=identity,solid=()=>{}){
  const P=parts(batch,point);
  P.profile('masonryBase',0x96836b,[[-1.03,.91,.77],[.34,.91,.77],[.38,.95,.81],[.45,.95,.81],[.49,.78,.62],[.49,.002,.002]]);
  P.box('limewash',0xe4d1a8,0,.785,0,1.29,.6,1.08);
  P.box('ashlar',0xb09a7d,0,1.13,0,1.54,.14,1.26);
  solid(0,1.38,0,1.82,3.4,1.54);
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const x=.673*i,z=.541*j;
      P.beam('casement',0x775940,[x,1.15,z],[x,2.93,z],.085);
      P.box('casement',0x483f33,.673*i,2.84,.541*j,.132,.13,.13);
    }
    const F=P.sub(0,0,0,i===1?0:Math.PI);
    F.box('joinery',0x775940,0,2.94,.54,1.49,.134,.13);
    F.box('metal',0x574736,0,2.05,.553,.032,1.68,.032);
    F.pane('glazing',0xb4cac6,0,2.05,.539,1.36,1.7);
    F.sub(.67,0,0,Math.PI/2).pane('glazing',0xb4cac6,0,2.05,0,1.09,1.7);
  }
  // SJ-05 separates the intersecting gables from the house behind
  // SJ-01. Join the roof planes along valleys leading to the corners.
  for(let i=0;i<4;i++){
    const F=P.sub(0,0,0,i*Math.PI/2);
    const w=i%2?.75:.87,d=i%2?.87:.75;
    F.quad('casement',0x64432c,[-w,2.94,d-.018],[w,2.94,d-.018],[0,3.42,d-.018],[0,3.42,d-.018]);
    for(const j of [-1,1]){
      F.quad('standing',0xa49e8c,[0,3.42,0],[0,3.42,d],[j*w,2.95,d],[j*w,2.95,d]);
      F.beam('joinery',0x68503c,[0,3.42,d],[j*w,2.95,d],.071,.078);
    }
    F.beam('standing',0xb4a895,[0,3.43,0],[0,3.43,d],.037,.062);
  }
  // The evidence resolves a light silhouette only. No invented inscription.
  P.box('ashlar',0xc8b392,0,1.29,0,.65,.18,.56);
  P.profile('skim',0xd4c6ac,[[1.38,.245,.19],[1.44,.25,.195],[1.455,.228,.18],[1.53,.225,.176],
    [1.88,.178,.139],[2.12,.163,.122],[2.35,.224,.143],[2.42,.212,.13],[2.47,.112,.111],
    [2.49,.068,.073],[2.524,.082,.092],[2.56,.106,.102],[2.62,.122,.113],[2.69,.112,.109],
    [2.74,.082,.083],[2.77,.036],[2.775,.002]],20);
  P.profile('skim',0xbeb19c,[[2.18,.244,.178],[2.22,.231,.169],[2.42,.247,.15],[2.46,.163,.113],[2.49,.079]],16);
  for(const i of [-1,1]){
    P.beam('skim',0xc4b8a0,[i*.197,2.35,0],[i*.182,2.12,.127],.095,.117);
    P.beam('skim',0xc4b8a0,[i*.182,2.12,.127],[i*.038,2.207,.191],.076,.084);
  }
  cross(P,3.4,.53);
}
