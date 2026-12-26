import {parts,identity} from './landmarkParts.js';

// Survey-grid anchors in metres. The belfry retains the visitor scene's
// earlier entrance anchor. The statue uses OSM n2823268157 at the crossing.
// Collision bounds below use the same local axes and dimensions as the model.
export const wayside=[
  {id:'belfry',name:'Timber belfry',sk:'Drevená zvonica',year:2026,source:'G05',
    anchor:[515.44,-70.15,-1.16],viewOffset:.23,width:4.76,height:7.02,build:belfry},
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
  for(let i=-2;i<=2;i++){
    const F=P.sub(i*.502,0,-1.38);
    F.box('masonryBase',0x827969,0,.115,0,.49,.184,.59);
    F.quad('ashlar',i%2?0xaea998:0xc1baa6,[-.239,.21,.28],[.239,.21,.28],[.239,.39,-.28],[-.239,.39,-.28]);
    F.box('ashlar',0x958b76,0,.27,-.292,.48,.24,.04);
    for(const side of [-1,1]){
      const x=side*.239;
      F.quad('ashlar',0x91856f,[x,.19,.28],[x,.19,-.28],[x,.39,-.28],[x,.21,.28]);
    }
    solid(i*.502,.21,-1.38,.5,.38,.59);
  }
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*1.69,z=j*1.69;
    const foot=P.sub(x,0,z);
    foot.profile('masonryBase',0x999583,[[-.54,.265],[.1,.265],[.16,.215],[.16,.002]]);
    P.beam('weatherboard',oak,[x,.13,z],[i*.86,5.17,j*.86],.205,.21);
    solid(x,.1,z,.54,.54,.54);
    solid(i*1.52,1.19,j*1.52,.39,2.14,.39);
    for(const y of [.27,1.93,4.1]){
      const a=1.69-.83*(y-.13)/5.04;
      P.box('metal',iron,i*a,y,j*a,.31,.06,.31);
    }
  }
  for(let j=0;j<4;j++){
    const F=P.sub(0,0,0,j*Math.PI/2);
    for(const [y,l]of [[2.15,1.41],[3.68,1.19],[5.02,.94]]){
      F.box('weatherboard',oak,0,y,l,2*l+.28,.185,.17);
      for(const i of [-1,1])F.box('metal',iron,i*l,y,l+.092,.065,.062,.016);
    }
    for(const i of [-1,1]){
      F.beam('weatherboard',oak,[i*1.46,1.53,1.42],[i*.83,2.14,1.37],.13);
      F.beam('weatherboard',oak,[i*.96,4.64,.94],[i*.57,5.03,.89],.092);
    }
    // Keep the vertical ends behind the shingle lip and below the belt.
    for(let k=-13;k<=13;k++){
      const u=k/13;
      F.beam('weatherboard',k%3?0x554033:0x604a3b,[u*1.143,3.375,1.163],[u*1.095,3.708,1.124],.084,.035);
    }
    for(let k=-5;k<=5;k++)F.beam('weatherboard',oak,[.26*k,2.1,2.29],[.15*k,2.77,1.33],.084,.115);
  }
  function skirt(y,r,top,t,count){
    P.box('weatherboard',0x3b3029,0,y-.062,0,2*r-.036,.12,2*r-.036);
    const edge=k=>r+(t-r)*k/count,level=k=>y+(top-y)*k/count;
    for(let k=0;k<count;k++){
      // Overlapping eaves cast an actual shadow at grazing angles.
      P.profile('oldShake',[0x665749,0x61564a,0x695d50][k%3],
        [[level(k)-.018,edge(k)-.033],[level(k),edge(k)],[level(k+1),Math.max(.01,edge(k+1)-.034)]]);
    }
  }
  P.profile('weatherboard',0x36291f,[[3.39,1.142],[3.665,1.101]]);
  skirt(2.23,2.38,2.95,1.34,5);
  skirt(3.04,1.38,3.47,1.22,2);
  skirt(5.07,1.72,6.63,.038,10);
  P.profile('metal',0x79503c,[[6.54,.175],[6.67,.036],[6.68,.001]]);
  cross(P,6.62,.4);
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
    F.quad('casement',0x64432c,[-.79,2.97,.58],[.79,2.97,.58],[0,3.4,.58],[0,3.4,.58]);
    F.quad('standing',0x796b51,[.87,2.94,.75],[.87,2.94,-.75],[0,3.44,-.75],[0,3.44,.75]);
    for(const j of [-1,1])F.beam('joinery',0x68503c,[0,3.43,.75],[j*.88,2.93,.75],.072,.082);
  }
  // The photo resolves a light silhouette only. No invented inscription.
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
