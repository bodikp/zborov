// North door. Interpret the silhouettes and folds in KE-WM-53024365.
// Depths and faces are conjectural. Coordinates are local to each scene.
import {moulding,ogee,profiledRib,floralBoss,cuspedArch} from './gothic.js';

const stone='carvedStone',light=0xd1c2ad,mid=0xb5a795,shade=0x8e8172;
const sides=[-1,1],pi=Math.PI;

export function carving(f,x,y){
  const stroke=(path,d,r,c=mid,n=6)=>moulding(f,stone,c,t=>{
    const [u,v]=path(t);
    return [x+u,y+v];
  },d,r,n);
  const line=(a,b,d,r,c)=>stroke(t=>a.map((v,i)=>v+(b[i]-v)*t),d,r,c,1);
  // A stack of elliptical sections, including the hidden return into
  // the ground of the relief. Offset the centre to turn the chin or hip.
  function volume(u,v,d,h,profile,c){
    let last;
    for(const [height,width,depth,shift=0] of profile){
      const ring=Array.from({length:10},(_,i)=>{
        const a=i*pi/5;
        return [x+u+h*(shift+width*Math.cos(a)),y+v+h*height,d+h*depth*Math.sin(a)];
      });
      if(last)for(let i=0;i<10;i++){
        const j=(i+1)%10;
        f.quad(stone,c,last[i],ring[i],ring[j],last[j]);
      }
      last=ring;
    }
  }
  function head(u,v,d,h,s,halo=false){
    if(halo)f.ring(stone,light,x+u,y+v,d-.024,.129*h,.03*h,18);
    volume(u,v,d,h,[[-.098,0,0,s*.026],[-.069,.052,.064,s*.021],
      [.014,.081,.087],[.064,.072,.069],[.094,.038,.041],[.1,0,0]],light);
    const p=(a,b)=>[u+h*(a+s*.019),v+h*b];
    line(p(0,.018),p(.011*s,-.033),d+h*.086,h*.013,mid);
    for(const k of sides){
      line(p(.012*k,.012),p(.046*k,.02),d+h*.08,h*.009,shade);
      stroke(t=>p(k*.074*Math.sin(t*2)-s*.017,.089-.148*t*t),d+h*.039,h*.025,mid);
    }
  }
  function robe(u,v,h,d,s,pose='fold'){
    if(f.stoneFigure)return f.stoneFigure(f,x+u,y+v,d,h,s,pose);
    const p=(a,b)=>[u+s*h*a,v+h*b];
    const seated=pose==='seat';
    line(p(.05,.746),p(.066,.869),d+.024*h,.048*h);
    volume(u,v,d,h,[[0,.162,.098],[.18,.124,.104,-s*.033],
      [.39,seated?.174:.095,seated?.181:.108],[.55,.104,.105,s*.027],
      [.718,.147,.096,s*.049],[.787,.051,.067,s*.058],[.85,0,0]],mid);
    for(let j=-2;j<=2;j++){
      stroke(t=>p(.056*j*(1-.48*t)+.084*t-.059*Math.sin(pi*t),.014+t*(.59+j*.032)),
        d+h*.105,h*.019,j%2?mid:light);
    }
    head(...p(.066,.871),d+h*.043,h,s,pose==='saint');
    for(const k of sides){
      const [a,b]=pose==='lift'?[.247,.963+k*.105]:pose==='seat'?[k*.223,.831]:
        pose==='reach'?[.282,.612+k*.096]:[.045-k*.044,.551-k*.066];
      const bend=p(k*.174+.05,pose==='lift'?.779:.49);
      line(p(.113*k+.036,.705),bend,d+.074*h,.057*h,mid);
      line(bend,p(a,b),d+.126*h,.046*h,light);
      line(p(a,b),p(a+.032,b+.052),d+.147*h,.03*h,mid);
    }
  }
  return {head,robe,line,stroke};
}

export function judgment(f){
  const {robe,line,stroke,head}=carving(f,0,5.17);
  // KE-WM-11118762. The procession ends left of centre. A diagonal
  // chain leads down over the slab to the jaws at the lower right.
  for(let j=0;j<11;j++){
    const u=-1.16+j*.221,v=.797+.057*Math.cos(2*j);
    line([u+.037,.291],[u,v-.078],.627,.097);
    for(const s of sides)line([u,v-.127],[u+s*.091,v-.31],.641,.061,light);
    head(u,v,.663,.887,j<6?1:-1);
  }
  for(const [u,v,h,d,s,pose] of [
    [-1.246,.015,.673,.793,1,'reach'],[-1.022,.012,.598,.763,-1,'fold'],
    [-.831,.021,.808,.737,-1,'fold'],[-.641,.092,.578,.83,1,'reach'],
    [-.438,.014,.677,.803,-1,'saint'],[-.266,.122,.702,.697,-1,'fold'],
    [-.088,.159,.589,.82,-1,'reach']
  ])robe(u,v,h,d,s,pose);
  for(const [u,v,tilt] of [[.161,.804,-.147],[.422,.702,.096],[.742,.794,-.139],[1.132,.876,-.224]]){
    head(u,v,.758,.84,-1);
    const hip=u+tilt;
    stroke(t=>[u+tilt*t+.047*Math.sin(pi*t),v-.057-.331*t],.739,.073);
    for(const s of sides){
      const elbow=[u+s*.164,v-.114+s*.083];
      line([u,v-.117],elbow,.791,.036,light);
      line(elbow,[u+s*.096,v+.021+s*.101],.817,.027,mid);
      line([hip,v-.369],[hip+s*.109,v-.482],.768,.051);
      line([hip+s*.109,v-.482],[hip+s*.086,v-.588],.791,.036);
    }
  }
  line([-.312,.018],[.072,.363],.784,.057,light);
  line([-.012,.313],[.356,.138],.807,.072,mid);
  for(let i=0;i<14;i++){
    const t=i/13;
    f.ring(stone,i%2?mid:light,.071+.065*i,5.522+.269*t*t,.857,.035,.018,8);
  }
  for(let j=0;j<5;j++){
    const jaw=t=>[.371+.96*t,.038+.056*j+(.362+.071*j)*t**3+.033*Math.sin(17*t+j*.5)];
    stroke(jaw,.787+.009*j,.043,j%2?mid:light,24);
  }
  head(.639,.341,.789,.773,-1);
  head(.927,.427,.783,.816,1);
  // Two ranks look towards the seated figure. The scrolls curl back
  // in front of the groups at both springings.
  for(const s of sides){
    for(let j=0;j<5;j++){
      const u=s*(.298+j*.171);
      robe(u,.992,.798-j*.079,.684-.008*j,-s,j===1?'lift':j===2?'reach':'fold');
      const v=1.841-j*.119;
      line([u,1.239],[u+s*.035,v-.037],.611,.086);
      head(u+s*.035,v,.646,.743,-s);
    }
    for(let j=-1;j<=1;j++)stroke(t=>[s*(1.154+.142*Math.sin(6*t)+.024*j),
      1.016+t*.502+.026*j],.766,.033,j?mid:light,18);
    stroke(t=>[s*(.113+.265*t),1.233+.104*Math.sin(pi*t)],.794,.038,light);
    stroke(t=>[s*(.109+.271*t),1.986+.128*t],.671,.038,mid);
    head(.421*s,1.923,.704,.839,-s);
  }
  line([-.201,1.617],[-.306,2.088],.751,.038,light);
  line([-.529,1.905],[-.124,1.997],.751,.036,light);
  robe(-.044,1.209,1.008,.786,1,'seat');
}

export function panel(f,x,y,i){
  const {robe,line,head,stroke}=carving(f,x,y);
  if(i===0){
    // Cross above the two kneeling attendants.
    for(const s of sides){
      robe(s*.317,.044,.782,.658,-s,'lift');
      line([s*.032,1.127],[0,1.309],.748,.083,mid);
      line([s*.071,1.169],[s*.436,1.562],.772,.059,light);
      line([s*.067,.683],[s*.092,.398],.766,.071,mid);
      line([s*.092,.398],[.031,.112],.781,.053,light);
    }
    head(-.031,1.317,.789,1.12,-1,true);
    for(let j=-2;j<=2;j++)line([.039*j,1.179],[.026*j,.654],.752,.042,light);
    for(let j=0;j<4;j++)line([-.146,.773-j*.044],[.158,.697-j*.043],.813,.033,mid);
  }else if(Math.abs(i)===1){
    for(let j=-1;j<=1;j++)robe(j*.254,.433,1.1-.093*j*j,.621,-i);
    if(i<0){
      robe(-.284,.047,.905,.72,1,'reach');
      robe(.181,.061,1.065,.77,-1,'saint');
      for(let j=0;j<4;j++)stroke(t=>[-.225+t*.577,.393-.18*Math.sin(pi*t)-j*.056],.901,.023,light);
    }else{
      robe(.201,.041,1.105,.72,-1,'reach');
      robe(-.247,.029,1.201,.762,1,'saint');
      line([.018,.057],[.018,.849],.876,.032,light);
    }
  }else{
    for(const s of sides){
      robe(.221*s,.716,.854,.639,-s,'reach');
      robe(.294*s,.052,.793,.715,-s,'lift');
      if(i>0)ogee(f,stone,light,x+s*.211,y+.661,.808,.426,.276,.023);
    }
    robe(.026,.041,.866,.76,-1,'fold');
  }
  // Projecting tracery and pendant under the merlon course.
  for(const s of sides)stroke(t=>[s*(.237+.207*Math.cos(pi*t)),1.597+.139*Math.sin(pi*t)],.914,.026,light,12);
  f.box(stone,mid,x,y+1.713,.889,.057,.365,.174);
  f.ring(stone,light,x,y+1.519,.982,.048,.048,8);
}

// KE-WM-53024365. Two shallow arches meet at each projecting pendant.
// The outer panels have a second pair hanging free below the narrative.
const fillet=[[-.69,.825],[-.51,.904],[-.23,.931],[.23,.931],[.51,.904],[.69,.825]];
function pendant(f,x,y){
  for(const s of sides){
    const arc=Array.from({length:11},(_,k)=>{
      const a=k*pi/20;
      return [x+s*(.035+.218*(1-Math.cos(a))),y-.212+.192*Math.sin(a)];
    });
    profiledRib(f,light,arc,.043,fillet);
    const spur=t=>[x+s*(.155*(1-t)**2+.016),y-.251+.289*t];
    moulding(f,stone,light,spur,.963,.019,9);
  }
  f.box(stone,mid,x,y-.116,.895,.067,.362,.142);
  for(const [d,w] of [[.217,.152],[.252,.123],[.287,.092]])
    f.box(stone,light,x,y-d,.944,w,.035,w);
  floralBoss(f,stone,light,x,y-.349,.966,.072,5);
}

export function canopy(f,x,y,i){
  // Wrap the cornice back to the wall at each side. Recess the frieze
  // behind the teeth so the joints are legible in profile.
  for(const [h,w,d,c] of [[1.793,.061,.822,mid],[1.851,.069,.909,light],
    [1.941,.128,.788,mid],[2.021,.051,.899,light],[-.031,.067,.895,light],
    [-.094,.071,.859,mid],[-.155,.046,.895,light]]){
    f.box(stone,c,x,y+h,(d+.273)/2,1.183,w,d-.273);
  }
  for(const j of [-1,0,1]){
    const u=x+j*.488;
    f.box(stone,mid,u,y+2.136,.596,.198,.194,.463);
    f.box(stone,light,u,y+2.248,.599,.237,.043,.526);
  }
  for(const s of sides){
    const u=x+s*.517;
    f.box(stone,light,u,y+.877,.708,.099,1.867,.326);
    profiledRib(f,light,[[u,y+.047],[u,y+1.735]],.054,fillet);
    for(const h of [.112,1.597]){
      for(const [dy,w] of [[-.033,.129],[.012,.181],[.057,.146]])
        f.box(stone,light,u,y+h+dy,.806,w,.044,.269);
      floralBoss(f,stone,light,u,y+h,.943,.078,6);
    }
    cuspedArch(f,x+s*.284,y+1.609,.853,.446,.173,.029);
    if(Math.abs(i)===2)cuspedArch(f,x+s*.294,y-.408,.834,.543,.233,.033);
  }
  pendant(f,x,y+1.803);
  if(Math.abs(i)===2)pendant(f,x,y-.169);
  for(let j=-5;j<=5;j++)floralBoss(f,stone,light,x+j*.095,y-.093,.86,.053,5);
}
