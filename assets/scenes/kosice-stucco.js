import {curl,relief} from '../architecture/carved-figure.js';
import {upperOpening} from '../architecture/townhouse.js';
import {apron,consoleBlock,cornice,radialHead} from '../architecture/stucco.js';

// Group only the details visible on the elevations in the street survey.
// The dimensions of the plaster profiles and the pattern fills are inferred.
const panels=new Set([8,13,15,20,59,63,72,81,85,90,98,105,108,115]);
const orders=new Set([8,15,59,81,85,90,108,115]);
const arches=new Set([12,79,95,101,115,116]);

export function merchantTrim(f,a){
  const {width:w,bays:n,ground:g,eave:h,storey,trim,paint,levels}=a;
  const no=Number(a.address),step=w/n;
  const pier=a.accent??trim,frame=a.sashColour??trim;
  if(no===69||no===87)return;
  cornice(f,0,h,w-.08,trim,paint);
  if(no===22)return pairedSashes(f,a);
  if(orders.has(no)){
    // Slávia has its own divisions continuing through the curved parapet.
    for(let i=0;i<=n;i++){
      if(no===115&&![0,4,7,11].includes(i))continue;
      if(no===85&&i!==2&&i!==3)continue;
      if(a.turret&&i===0)continue;
      const u=step*i-w/2+(i===0?.24:i===n?-.24:0);
      const width=Math.min(.39,step*.13);
      f.box('skim',pier,u,(g+h-.55)/2,.087,width,h-g-.55,.215);
      f.pane('skim',paint,u,(g+h-.49)/2,.198,width*.49,h-g-1.58,[.68,.92,.88,.55]);
      for(const y of [g+.27,h-.9]){
        f.box('skim',trim,u,y,.137,width+.14,.21,.31);
        f.box('skim',pier,u,y+.132,.153,width+.23,.055,.343);
      }
      consoleBlock(f,u,h-.26,width,.522,.334,trim);
    }
  }
  for(let j=0;j<levels-1;j++)for(let i=0;i<n;i++){
    const {x:u,y,balcony,round,width,height}=upperOpening(a,i,j);
    if(a.turret&&u<2.75)continue;
    const x=u-w/2;
    const sill=y-height/2,head=y+height/2;
    if(round){
      if(arches.has(no))radialHead(f,x,head,width/2,trim,frame);
      continue;
    }
    const span=Math.min(step*.88,width+.57);
    if(!balcony)f.pane('render',paint,x,sill-.32,.016,span,.32,[.92,.92,.27,.27]);
    if(!panels.has(no))continue;
    if(!balcony&&sill-g-storey*j>.72)
      apron(f,x,sill-.265,span-.27,Math.min(.594,sill-g-storey*j-.49),trim,paint);
    for(const s of [-1,1]){
      const u=x+s*(width/2+.173);
      f.box('skim',pier,u,y,.18,.048,height+.175,.06);
      if(j===0)consoleBlock(f,x+s*(span/2-.183),head+.245,.156,.306,.298,pier);
    }
    // The ochre upper panels on 108 and the raised frames at 115.
    if((no===108&&j>0)||no===115){
      apron(f,x,head+.793,span-.13,.419,trim,paint);
      f.box('skim',pier,x,head+.822,.127,span+.063,.099,.294);
    }
    if(no===85||no===59||no===8){
      const peak=head+.69;
      for(const s of [-1,1]){
        f.quad('skim',paint,[x,head+.319,.203],[x+s*span/2,head+.319,.203],
          [x,peak,.203],[x,peak,.203],.54);
        f.strip('skim',pier,[x+s*span/2,head+.32],[x,peak],.321,.087);
        f.strip('skim',trim,[x+s*span/2,head+.39],[x,peak+.07],.342,.044);
      }
      f.ring('skim',trim,x,head+.478,.35,.103,.057,12);
    }
  }
}

// KE-WM-43764084. The display and dark string courses wrap the corner.
// The tower and the middle of the long elevation have different silhouettes.
export function turretReturn(f,side,a){
  const {width:w,ground:g,storey,eave:h,depth:d,accent,trim,paint}=a;
  const dark=0x634136;
  for(const [face,span] of [[side,d],[f,w]]){
    for(const y of [g-.083,g+storey,h-.527]){
      face.box('skim',accent,0,y,.204,span,.177,.277);
      face.box('standing',dark,0,y+.109,.234,span,.052,.346);
    }
    for(let i=0;i<span/.49-1;i++)consoleBlock(face,-span/2+.31+i*.49,g-.192,.156,.241,.252,trim);
  }
  // The glazed diagonal under the turret closes both shop runs.
  const corner=(u,y,v)=>[-w/2-.389+(u-v)*Math.SQRT1_2,y,.389+(u+v)*Math.SQRT1_2];
  const panel=(m,c,x,y,v,width,height,shade)=>{
    const at=(i,j)=>corner(x+i*width/2,y+j*height/2,v);
    f.quad(m,c,at(-1,-1),at(1,-1),at(1,1),at(-1,1),shade);
  };
  panel('joinery',dark,0,1.97,0,1.24,3.94);
  panel('glass',0x415155,0,1.98,.018,1.024,2.81,[.26,.36,.91,.77]);
  for(const s of [-1,1]){
    panel('joinery',accent,s*.549,1.91,.032,.069,3.81);
    const p=(t,y)=>corner(s*.62,y,-t);
    f.quad('joinery',dark,p(0,0),p(.29,0),p(.29,3.94),p(0,3.94));
  }
  for(const y of [.55,2.85,3.49])panel('joinery',accent,0,y,.041,1.19,.089);
  panel('metal',0xb29246,0,3.695,.043,1.18,.262);
  cornice(side,0,h,d,trim,paint);
  for(let i=0;i<Math.floor(d/3);i++){
    const x=-d/2+1.65+i*3;
    side.box('joinery',dark,x,1.991,.224,2.36,3.815,.148);
    side.pane('glass',0x485459,x,2.05,.305,1.996,2.928,[.36,.53,1,.85]);
    for(const t of [-1,1]){
      side.box('joinery',accent,x+t*1.064,1.998,.314,.114,3.69,.088);
      side.box('joinery',dark,x+t*.345,2.05,.328,.059,2.941,.091);
    }
    side.box('joinery',dark,x,2.959,.335,2.136,.129,.118);
    for(let j=0;j<2;j++){
      const y=g+storey*(j+.48);
      side.box('skim',accent,x,y+1.244,.216,1.88,.111,.182);
      apron(side,x,y-1.19,1.629,.533,trim,paint);
    }
    for(let k=0;k<19;k++)side.box('skim',accent,x+1.412,g+.367+k*.453,.113,.231,.332,.153);
  }
  const level=g+storey;
  f.box('carvedStone',trim,0,level,.559,6.324,.222,1.26);
  for(const x of [-2.71,-1.01,1.01,2.71])consoleBlock(f,x,level-.133,.34,.653,.91,accent);
  for(const y of [.182,1.026])f.box('metal',dark,0,level+y,1.137,6.29,.05,.069);
  for(let i=-18;i<=18;i++){
    const x=i*.169;
    f.box('metal',dark,x,level+.589,1.137,.029,.863,.033);
    if(i%2===0)f.ring('metal',dark,x,level+.633,1.149,.153,.024,14);
  }
  for(const s of [-1,1]){
    f.box('metal',dark,s*3.113,level+1.026,.59,.052,.056,1.147);
    for(let i=0;i<7;i++)f.box('metal',dark,s*3.113,level+.59,.114+i*.167,.037,.86,.035);
  }
}

// The square uses a left-hand origin, unlike the centred street ornaments.
export function squareTrim(f,a){
  const {width:w,eave:h,ground:g,bays:n,paint,trim,id}=a;
  cornice(f,w/2,h,w-.06,trim,paint);
  if(id==='ke-30')return;
  for(let i=0;i<n;i++)for(let j=0;j<a.levels-1;j++){
    const {x,y,width,height,balcony}=upperOpening(a,i,j);
    const head=y+height/2,sill=y-height/2,span=Math.min(w/n*.89,width+.598);
    if(!balcony&&sill>g+j*a.storey+.72){
      f.pane('render',paint,x,sill-.333,.014,span,.329,[.86,.86,.33,.33]);
      if(id!=='ke-41')apron(f,x,sill-.255,span-.22,.395,trim,paint);
    }
    if(id==='ke-41'){
      // Broad white four-light windows with a high transom on Mlynská.
      if(j){
        f.pane('metal',0x392d22,x,h-.887,.06,.163,.164);
        f.ring('skim',trim,x,h-.887,.113,.12,.075,16);
      }
      f.box('skim',trim,x,head+.214,.186,span,.082,.393);
      for(const s of [-1,1])consoleBlock(f,x+s*(span/2-.166),head+.18,.161,.322,.267,trim);
    }
    if(id==='ke-36'||id==='ke-38'){
      const colour=id==='ke-36'?0xb87732:0xf3d1b3;
      for(const s of [-1,1]){
        f.box('skim',colour,x+s*(width/2+.14),y,.181,.058,height+.171,.055);
        f.box('skim',trim,x+s*.484,head+.251,.148,.121,.164,.17);
      }
      if(id==='ke-38')for(let k=0;k<12;k++){
        const p=t=>[x+Math.cos(t*Math.PI/12)*.834,head+.171+.46*Math.sin(t*Math.PI/12)];
        f.strip('skim',trim,p(k),p(k+1),.248,.071);
      }
    }
    if(id==='ke-32'||id==='ke-34'){
      for(const s of [-1,1])consoleBlock(f,x+s*(width/2+.071),head+.215,.147,.287,.22,trim);
      if(!j&&id==='ke-34')for(const s of [-1,1])
        f.strip('skim',trim,[x,head+.647],[x+s*span/2,head+.287],.285,.114);
    }
  }
  if(id==='ke-32'||id==='ke-34'){
    const count=Math.round(w/.412);
    for(let i=0;i<count;i++)consoleBlock(f,(i+.5)*w/count,h-.242,.146,.315,.327,trim);
  }
  if(id==='ke-34')for(const y of [g,g+a.storey])for(const x of [-1.97,-.69,.69,1.97])
    consoleBlock(f,w/2+x,y-.034,.255,.564,.884,0x89776b);
}

// KE-WM-20756879. Four paired axes, with pale lower joinery and broad
// iron-red upper frames. The curled foliage is a study of the relief.
function pairedSashes(f,a){
  const {width:w,ground:g,eave:h,paint,trim,storey}=a;
  const rust=0x914833,stone=0xbfae94;
  const level=g+storey,y=level+.105;
  for(let i=0;i<=4;i++){
    const u=(i/4-.5)*w+(i===0?.226:i===4?-.226:0);
    for(const v of [level-1.07,h-1.226]){
      f.ring('skim',stone,u,v,.173,.224,.094,20);
      for(let k=0;k<12;k++){
        const angle=k*Math.PI/6;
        relief(f,u+.245*Math.cos(angle),v+.245*Math.sin(angle),.199,.056,stone);
      }
      for(let k=-2;k<=2;k++)f.pane('skim',rust,u+k*.068,v-.427,.066,.031,.291);
    }
    for(let j=0;j<5;j++)f.pane('skim',rust,u,g+.43+j*.503,.034,.522,.032);
  }
  for(let i=0;i<4;i++){
    const x=((i+.5)/4-.5)*w;
    apron(f,x,g+.991,3.16,.514,rust,paint);
    apron(f,x,level+.957,3.245,1.741,rust,paint);
    apron(f,x,h-.79,3.319,.587,rust,paint);
    for(const s of [-1,1]){
      const u=x+s*1.088;
      for(let k=0;k<3;k++){
        f.pane('skim',rust,x+s*(.419+.083*k),y+.411,.073,.038,.869);
        f.pane('skim',rust,x+s*(.419+.083*k),h-1.082,.077,.034,.465);
        curl(f,'skim',stone,u+s*.078*k,y-.418+.348*k,.174,.214-.029*k,.046,s);
        f.strip('skim',stone,[u,y-.588],[u+s*.12*(k-1),y+.204],.155,.063);
      }
      f.box('skim',rust,x+s*1.549,level+2.46,.152,.128,3.204,.147);
    }
    f.box('skim',rust,x,level+2.491,.138,.398,3.112,.191);
    for(const v of [level+1.009,level+3.946])f.box('skim',rust,x,v,.157,3.221,.179,.191);
    relief(f,x,y-.758,.219,.155,stone,1.35);
  }
}
