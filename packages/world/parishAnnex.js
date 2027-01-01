import {Group} from 'three';
import {painter} from './villageCraft.js';

// Standalone study batch in final church coordinates. The west-tower warp
// otherwise bends the long side wall across a change of scale.
export function sideAnnex([u,v,y,a],{annex:[left,right,outer,front,corner,back,h,door],lights,hips,axis},{pigments=false}={}){
  const group=new Group(),P=painter({},group,[],'St Margaret side entrance');
  P.trace('51103422');
  P.frame(u,v,a,y);
  const ivory=0xeee8d9,lead=0x494747,wood=0x63361e;
  const nave=axis.nave;
  // The porch in LM-MARG-06 has a rusty red standing seam roof.
  const sheet=pigments?0x994931:lead,base=pigments?0xaca9a1:ivory;
  const plan=[[left,front],[right,front],[outer,corner],[outer,back],[left,back]];
  const peak=[left+.49,h+1.86,front-1.08];
  const secondary=[left+.45,h+1.54,back+.4];
  if(pigments){
    // Each pan terminates under a folded cover along its true intersection
    // with the next facet. The folded sides return below the sheet.
    const cover=(a,b)=>{
      const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
      const at=([x,y,z],[s,t])=>[x+s*dz/w,y+t,z-s*dx/w];
      const folds=[[-.066,-.035],[-.055,.021],[0,.062],[.055,.021],[.066,-.035]];
      for(let j=1;j<folds.length;j++){
        const l=folds[j-1],r=folds[j];
        P.face('hipCap',0x803723,at(a,l),at(a,r),at(b,r),at(b,l));
      }
    };
    // The left eave abuts the nave. Roll the sheet into the wall here
    // instead of running a raised hip through the projecting masonry.
    for(let i=1;i<=3;i++)cover([plan[i][0],h,plan[i][1]],i<3?peak:secondary);
    const apron=(x,y,z)=>[x,y,z];
    const end=apron(6.22,h+.013,front+.006);
    P.face('hipCap',0x723424,end,apron(6.22,h+.124,front+.006),
      [peak[0],peak[1]+.109,peak[2]],[peak[0],peak[1]+.013,peak[2]]);
    cover(peak,secondary);
  }
  for(let i=0;i<plan.length;i++){
    const [x,z]=plan[i],[X,Z]=plan[(i+1)%plan.length];
    const w=Math.hypot(X-x,Z-z),{B,Q,f}=P.turned((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x));
    const ridge=t=>{
      if(i===4)return secondary.map((v,j)=>v+(peak[j]-v)*(t+.5));
      if(i===2)return peak.map((v,j)=>v+(secondary[j]-v)*(t+.5));
      const tip=i===3?secondary:peak;
      return [tip[0]+(X-x)*t*.001,tip[1],tip[2]+(Z-z)*t*.001];
    };
    P.face(pigments?'panRoof':'metal',sheet,f(-w/2,h,0),f(w/2,h,0),ridge(.5),ridge(-.5));
    const n=Math.ceil(w/.6);
    // In the finished view the mapped 600 mm joints replace the narrow
    // overlay triangles. Drawing both creates two sets of crossing seams.
    for(let k=1;!pigments&&k<n;k++){
      const t=k/n-.5;
      P.face('metal',sheet,f(t*w-.01,h+.01,0),f(t*w+.01,h+.01,0),ridge(t+.01),ridge(t-.01));
    }
    if(i>=4)continue;
    B('metal',lead,0,h-.047,-.038,w+.024,.094,.09);
    const wall=(l,r,b,t)=>{
      if(r-l<.001||t-b<.001)return;
      B('wall',ivory,(l+r)/2,(t+b)/2,-.26,r-l,t-b,.28);
      if(b<.49&&t>.49)B('wall',base,(l+r)/2,(b+.49)/2,-.18,r-l,.49-b,.22);
    };
    let start=-w/2-.04;
    if(i===0){
      // Paved landing along the west wall, meeting both stair courses.
      B(pigments?'stone':'wall',pigments?0xafa494:ivory,0,-.104,.43,w-.06,.186,1.39);
      if(pigments){
        // Stone nose and supporting riser above the gravel, in front of
        // the recessed pair of oak leaves.
        const u=door-(x+X)/2-.124;
        B('stone',0x88847e,u,.019,-.006,1.56,.066,.56);
        B('stone',0xb9ae99,u,.057,-.006,1.64,.027,.609);
        B('metal',0x514d47,u,.049,.293,1.56,.009,.019);
      }
      B('metal',lead,0,h-.126,-.065,w,.05,.157);
    }
    if(i===0){
      // The broad mouth of the recess and the narrower leaf frame are
      // distinct in both obliques. The paving continues to the sill.
      const c=door-(x+X)/2-.124;
      wall(start,c-.73,-.63,h-.08);
      wall(c+.73,w/2+.04,-.63,h-.08);
      porchDoor({B,Q},c,h-.08,axis.head,pigments);
      continue;
    }
    const openings=i===2?[0,1,2].map(j=>(z+Z)/2-lights[0]+lights[1]*j):[];
    for(const c of openings){
      const r=.157,b=.76,t=lights[2]-r;
      wall(start,c-r,-.63,h-.08);
      wall(c-r,c+r,-.63,b);
      wall(c-r,c+r,t+r,h-.08);
      start=c+r;
      const arc=(j,R,d)=>[c+R*Math.sin(j*Math.PI/20),t+R*Math.cos(j*Math.PI/20),d];
      for(let j=-10;j<10;j++){
        const p=arc(j,r,-.12),q=arc(j+1,r,-.12);
        Q('wall',ivory,p,q,[q[0],t+r,-.12],[p[0],t+r,-.12]);
        Q('wall',ivory,p,q,arc(j+1,r,-.37),arc(j,r,-.37));
        Q('oak',wood,arc(j,r,-.36),arc(j+1,r,-.36),arc(j+1,r*.84,-.36),arc(j,r*.84,-.36));
        Q(pigments?'glass':'plain',lead,arc(j,r*.84,-.38),arc(j+1,r*.84,-.38),arc(j+1,.001,-.38),arc(j,.001,-.38));
      }
      B(pigments?'glass':'plain',lead,c,(t+b)/2,-.39,2*r,t-b,.025);
      B('metal',lead,c,b,-.235,2*r+.04,.045,.33);
      B('wall',ivory,c,b-.056,-.16,.363,.082,.245);
      B('metal',lead,c,b-.008,-.102,.369,.023,.241);
      B('metal',wood,c,(b+t)/2,-.25,.017,t-b,.038);
      for(const side of [-1,1])B('metal',lead,c+side*.087,(b+t)/2,-.128,.015,t-b,.025);
      for(const y of [b+.12,t-.11])B('metal',lead,c,y,-.115,.32,.018,.023);
    }
    wall(start,w/2+.04,-.63,h-.08);
  }
  {
    // A downpipe returns under the end of the gutter along the window wall.
    const {B,Q}=P.turned(outer,back,Math.PI/2);
    B('metal',lead,-.07,h-.15,.018,.11,.3,.102);
    B('metal',lead,-.54,(h-.56)/2,.025,.113,h-.24,.106);
    for(const d of [-.025,.075])
      Q('metal',lead,[-.125,h-.23,d],[-.015,h-.29,d],[-.49,h-.49,d],[-.59,h-.425,d]);
    for(const v of [.4,1.55])B('metal',lead,-.54,v,-.017,.14,.053,.23);
    B('metal',lead,-.54,.08,.112,.14,.15,.28);
  }
  southLights(P,hips,nave,pigments);
  P.finish();
  return group;
}

// Section through the door in LM-MARG-06 and -31. The buried ends
// of the returns and the concealed back of the frame are estimates.
function porchDoor({B,Q},c,top,head,pigments){
  const pane=pigments?'glass':'plain',tint=pigments?0x57646a:0x494747;
  const plaster=0xeee8d9,oak=0x63361e,lead=0x494747;
  const t=head-.6,r=.608,b=.08;
  const point=(i,w,h,d)=>[c+w*Math.sin(i*Math.PI/24),t+h*Math.cos(i*Math.PI/24),d];
  const outer=i=>point(i,.73,.617,-.12);
  const back=i=>point(i,r,.60,-.719);
  const light=i=>point(i,r-.106,.496,-.722);
  for(let i=-12;i<12;i++){
    const p=outer(i),q=outer(i+1);
    Q('wall',plaster,p,q,[q[0],top,-.12],[p[0],top,-.12]);
    Q('wall',plaster,p,back(i),back(i+1),q);
    Q('oak',oak,back(i),light(i),light(i+1),back(i+1));
    const d=pigments?-.722:-.753;
    Q(pane,tint,light(i),[c,t,d],[c,t,d],light(i+1));
  }
  for(const side of [-1,1]){
    const x=c+side*r/2;
    Q('wall',plaster,outer(side*12),[c+side*.73,b,-.12],[c+side*r,b,-.719],back(side*12));
    B(pane,tint,x,(b+t)/2,-.761,r,t-b,.045);
    B('oak',oak,x,(b+.716)/2,-.712,r,.716-b,.081);
    for(const sign of [-1,1])
      B('oak',oak,x+sign*(r/2-.052),(b+t)/2,-.683,.104,t-b,.092);
    for(const y of [b+.066,.729,t])B('oak',oak,x,y,-.679,r,.115,.106);
    for(let k=-1;k<=1;k++)B('oak',oak,x+k*.127,.425,-.666,.116,.459,.029);
    B('oak',oak,c+side*.049,t+.269,-.691,.098,.56,.074);
  }
  B('metal',lead,c-.061,1.134,-.612,.031,.185,.068);
  B('wall',plaster,c,.054,-.459,1.435,.05,.613);
  B('wall',plaster,c,.01,-.409,1.465,.045,.769);
}

// Recesses in the outer masonry. Inner embrasures still need a reverse view.
function southLights(P,hips,nave,pigments){
  const light=pigments?'glass':'plain';
  const {B,Q}=P.turned(6.18,0,Math.PI/2);
  const stone=0xe5dfd5,lead=0x555655;
  let from=3.18;
  // Return to the tower shoulder below a continuous projecting drip.
  B('wall',stone,3.24,3.52,-.835,.16,7.71,1.67);
  for(const [height,depth,width] of [[7.36,.05,.26],[7.46,.135,.36],[7.54,.225,.47]])
    B('wall',stone,9.38,height,depth-.22,12.6,.108,width);
  B('metal',lead,9.38,7.626,.263,12.68,.11,.185);
  Q('metal',lead,[3.04,7.68,.34],[15.72,7.68,.34],[15.72,8.16,-.64],[3.04,8.16,-.64]);
  {
    B('wall',stone,3.65,2.58,.23,.82,5.52,.57);
    for(const v of [3.48,5.32]){
      B('wall',stone,3.65,v,.28,.89,.118,.65);
      Q('metal',lead,[3.2,v+.06,.63],[4.1,v+.06,.63],[4.1,v+.44,0],[3.2,v+.44,0]);
    }
  }
  // Sweep a closed section along the offsets under the eave and at the outlet.
  const path=[[4.24,7.65,.16],[4.24,5.52,.16],[4.39,5.3,.16],
    [4.69,.53,.16],[4.77,.42,.22],[4.77,.03,.22]];
  for(const p of path)p[0]+=.72;
  const ring=([x,h,d],j)=>[x+.065*Math.sin(j*Math.PI/6),h,d+.065*Math.cos(j*Math.PI/6)];
  for(let i=1;i<path.length;i++)for(let j=0;j<12;j++){
    const a=path[i-1],b=path[i];
    Q('metal',lead,ring(a,j),ring(a,j+1),ring(b,j+1),ring(b,j));
  }
  B('metal',lead,path.at(-1)[0],.09,.33,.15,.15,.33);
  for(const h of [.46,2.69,5.02,7.14])
    B('metal',lead,(.72)+(h>5.5?4.24:4.39+.3*(5.3-h)/4.77),h,.128,.16,.052,.25);
  // The oratory wall starts .195 behind the roof edge. Keep the
  // shaft on the annex side of both the wall and the gutter.
  const edge=-hips[0][1],shaft=edge-.23,end=edge+.62;
  B('wall',stone,(15.7+end)/2,3.515,-.22,end-15.7,7.73,.44);
  B('metal',lead,(15.72+end)/2,7.626,.263,end-15.72,.11,.185);
  Q('metal',lead,[15.72,7.68,.34],[end,7.68,.34],[end,8.16,-.64],[15.72,8.16,-.64]);
  Q('metal',lead,[edge,7.13,.24],[edge,7.13,1.12],[end,7.68,.34],[edge,7.68,.34]);
  B('metal',lead,shaft,5.68,.19,.158,3.06,.158);
  B('metal',lead,shaft+.115,7.15,.19,.36,.16,.18);
  B('metal',lead,shaft,4.17,.48,.18,.17,.72);
  B('metal',lead,shaft,3.96,.78,.18,.46,.15);
  for(const y of [4.45,5.56,6.83])B('metal',lead,shaft,y,.15,.203,.064,.32);
  const pier=(l,r,b,t)=>B('wall',stone,(l+r)/2,(b+t)/2,-.22,r-l,t-b,.44);
  for(const c of nave.slice(1)){
    const r=.46,b=2.99,t=nave[0]-r*Math.sqrt(1.72);
    pier(from,c-r,-.35,7.38);
    pier(c-r,c+r,-.35,b);
    pier(c-r,c+r,t+.69,7.38);
    from=c+r;
    function arc(i,d,R){
      const a=i*Math.PI/24;
      return [c+R*Math.sin(a),t+R*Math.sqrt(Math.max(0,1.36**2-(Math.abs(Math.sin(a))+.36)**2)),d];
    }
    for(let i=-12;i<12;i++){
      const m=arc(i,0,r),n=arc(i+1,0,r);
      Q('wall',stone,m,n,[n[0],t+.69,0],[m[0],t+.69,0]);
      Q('wall',stone,m,n,arc(i+1,-.205,.4),arc(i,-.205,.4));
      Q(light,lead,arc(i,-.205,.4),arc(i+1,-.205,.4),arc(i+1,-.205,.001),arc(i,-.205,.001));
    }
    for(const s of [-1,1]){
      Q('wall',stone,[c+s*r,b,0],[c+s*.4,b,-.205],[c+s*.4,t,-.205],[c+s*r,t,0]);
    }
    B(light,lead,c,(b+t)/2,-.225,.8,t-b,.04);
    if(pigments){
      for(const k of [-1,0,1])B('metal',0x82776c,c+k*.382,(b+t)/2,-.189,.024,t-b,.034);
      for(let y=b+.253;y<t;y+=.267)B('metal',0x655e55,c,y,-.193,.796,.013,.029);
    }
    for(const h of [4.018,4.823])B('oak',stone,c,h,-.183,.805,.055,.052);
    B('metal',lead,c,b,.016,1.2,.074,.49);
  }
  pier(from,15.7,-.35,7.38);
  for(const c of [8.04,12.12]){
    // Set the leading support behind the annex fascia. Cap sides
    // extend down into the pitch to avoid a visible gap at the flashing.
    const u=c<10?8.985:12.69,depth=c<10?.886:1.025;
    const frontHeight=5.19,backHeight=6.105;
    B('wall',stone,u,3.77,depth/2-.01,.71,2.84,depth+.02);
    B('metal',lead,u,frontHeight,depth,.82,.082,.135);
    Q('metal',lead,[u-.41,frontHeight+.04,depth+.07],[u+.41,frontHeight+.04,depth+.07],
      [u+.41,backHeight,-.03],[u-.41,backHeight,-.03]);
    for(const s of [-1,1]){
      const x=u+.355*s;
      Q('wall',stone,[x,frontHeight,depth],[x,frontHeight,0],[x,backHeight-.02,0],[x,frontHeight+.088,depth]);
    }
  }
}

// M02 and M03 show different setbacks at the foot of the tower. Build
// both in final parish coordinates. The south wall correction belongs
// only to the long wall beyond them. The hidden pitches are estimates.
export function westReturns([u,v,y,a]){
  const group=new Group(),P=painter({},group,[],'St Margaret west wings');
  P.trace('51103422');
  P.frame(u,v,a,y);
  const {B,Q}=P.turned(0,0,0);
  const plaster=0xe5dfd5,lead=0x555655,wood=0x63361e;
  const wall=(x1,x2,b,t,front,depth=.3)=>{
    B('wall',plaster,(x1+x2)/2,(b+t)/2,front-depth/2,x2-x1,t-b,depth);
  };
  const sheet=(p,q,r,s,thickness=.087)=>{
    const down=([x,y,z])=>[x,y-thickness,z];
    Q('metal',lead,p,q,r,s);
    Q('metal',lead,down(s),down(r),down(q),down(p));
    for(const [a,b] of [[p,q],[q,r],[r,s],[s,p]])
      Q('metal',lead,a,down(a),down(b),b);
  };

  // M02. The low hipped cap projects ahead of the nave eave. Behind
  // the hip the gable meets the main roof at a different, higher rake.
  wall(2.36,3.686,-.32,6.274,-.11);
  wall(4.045,5.36,-.32,6.274,-.11);
  wall(3.686,4.045,-.32,4.907,-.11);
  wall(3.686,4.045,5.314,6.274,-.11);
  B('plain',lead,3.8655,5.11,-.357,.364,.419,.048);
  B('metal',lead,3.8655,4.899,-.193,.409,.048,.311);
  B('wall',plaster,5.21,2.977,-1.69,.3,6.594,3.16);
  const hip=[2.57,8.17,-2.397],end=[5.59,6.348,.12];
  sheet([2.36,6.348,.12],end,hip,[2.36,8.17,-2.397]);
  sheet(end,[5.59,6.348,-3.362],[2.57,8.17,-3.362],hip);
  B('metal',lead,3.97,6.27,.132,3.28,.105,.113);
  B('metal',lead,5.601,6.27,-1.631,.108,.105,3.535);
  const rake=[2.36,10.37,-2.467],corner=[5.19,8.63,-2.467];
  Q('wall',plaster,[2.36,6.02,-2.467],[5.19,6.02,-2.467],corner,rake);
  sheet(rake,corner,[5.19,8.43,-4.74],[2.36,10.17,-4.74]);
  const low=[5.965,7.67,-3.04];
  sheet(corner,low,[5.965,7.67,-4.74],[5.19,8.43,-4.74]);
  Q('wall',plaster,[5.19,6.02,-2.467],[5.965,6.02,-3.04],low,corner);
  Q('wall',plaster,[5.19,6.02,-2.467],[5.19,6.02,-4.74],[5.19,8.43,-4.74],corner);

  // M03. A north door faces west on the set-back wing. The broad
  // roof returns to the nave behind the stepped corner buttress.
  const front=-6.12,door=-8.62,r=.642;
  wall(-9.43,door-r,-.4,6.34,front);
  wall(door+r,-6.27,-.4,6.34,front);
  wall(door-r,door+r,2.398,6.34,front);
  wall(door-r,door+r,-.4,.104,front);
  B('oak',wood,door,1.25,front-.207,2*r,2.304,.065);
  for(const s of [-1,1]){
    B('wall',plaster,door+s*(r+.088),1.198,front,.176,2.45,.2);
    B('oak',wood,door+s*.569,1.26,front-.151,.116,2.312,.062);
  }
  B('wall',plaster,door,2.493,front,1.635,.19,.238);
  B('wall',plaster,door,2.613,front+.063,1.769,.092,.311);
  B('metal',lead,door,2.687,front+.099,1.822,.056,.356);
  B('wall',plaster,door,.018,front+.117,1.784,.173,.594);
  B('wall',plaster,-9.284,2.97,-11.53,.292,6.74,10.82);
  B('wall',plaster,-7.91,2.97,-16.78,3.01,6.74,.26);
  const eave=[-9.62,6.48,-5.974],seam=[-6.544,8.143,-5.974];
  Q('wall',plaster,[-9.43,6.32,front],[-6.27,6.32,front],[-6.27,8.23,front],[-9.43,6.526,front]);
  sheet(eave,seam,[-6.544,8.143,-16.956],[-9.62,6.48,-16.956]);
  B('metal',lead,-9.62,6.389,-11.465,.125,.125,11.02);
  // The short north return meets the existing nave pitch above
  // the door roof. The buttress continues down past the lower drip.
  B('wall',plaster,-6.765,3.822,-4.389,.42,8.252,3.711);
  const base=[-7.084,8.437,-2.464],apex=[-4.523,10.275,-2.464];
  sheet(base,apex,[-4.523,9.717,-4.402],[-7.084,8.037,-4.402]);
  Q('wall',plaster,[-6.975,7.84,-2.53],[-6.975,8.42,-2.53],
    [-6.975,8.04,-4.402],[-6.975,7.84,-4.402]);
  Q('wall',plaster,[-6.975,-.29,-2.53],[-4.513,-.29,-2.53],[-4.513,10.218,-2.53],[-6.975,8.423,-2.53]);
  const {B:post,Q:face}=P.turned(-6.79,-2.88,-Math.PI/4);
  post('wall',plaster,0,3.034,.12,1.029,6.69,1.671);
  for(const [h,rise,d] of [[3.172,.26,1.075],[6.42,.837,1.022]]){
    post('wall',plaster,0,h-.058,d-.172,1.127,.12,.426);
    face('metal',lead,[-.592,h,d+.09],[.592,h,d+.09],[.592,h+rise,-.604],[-.592,h+rise,-.604]);
    for(const s of [-1,1]){
      const x=s*.516;
      face('wall',plaster,[x,h-.045,d],[x,h-.045,-.604],[x,h+rise,-.604],[x,h+.036,d]);
    }
  }
  P.finish();
  return group;
}
