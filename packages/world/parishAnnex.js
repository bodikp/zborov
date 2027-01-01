import {Group} from 'three';
import {painter} from './villageCraft.js';

// Standalone study batch in final church coordinates. The west-tower warp
// otherwise bends the long side wall across a change of scale.
export function sideAnnex([u,v,y,a],{annex:[left,right,outer,front,corner,back,h,door],lights,hips,axis}){
  const group=new Group(),P=painter({},group,[],'St Margaret side entrance');
  P.trace('51103422');
  P.frame(u,v,a,y);
  const ivory=0xeee8d9,lead=0x494747,wood=0x63361e;
  const nave=axis.nave;
  const plan=[[left,front],[right,front],[outer,corner],[outer,back],[left,back]];
  const peak=[left+.49,h+1.86,front-1.08];
  const secondary=[left+.45,h+1.54,back+.4];
  for(let i=0;i<plan.length;i++){
    const [x,z]=plan[i],[X,Z]=plan[(i+1)%plan.length];
    const w=Math.hypot(X-x,Z-z),{B,Q,f}=P.turned((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x));
    const ridge=t=>{
      if(i===4)return secondary.map((v,j)=>v+(peak[j]-v)*(t+.5));
      if(i===2)return peak.map((v,j)=>v+(secondary[j]-v)*(t+.5));
      const tip=i===3?secondary:peak;
      return [tip[0]+(X-x)*t*.001,tip[1],tip[2]+(Z-z)*t*.001];
    };
    P.face('metal',lead,f(-w/2,h,0),f(w/2,h,0),ridge(.5),ridge(-.5));
    const n=Math.ceil(w/.6);
    for(let k=1;k<n;k++){
      const t=k/n-.5;
      P.face('metal',lead,f(t*w-.01,h+.01,0),f(t*w+.01,h+.01,0),ridge(t+.01),ridge(t-.01));
    }
    if(i>=4)continue;
    B('metal',lead,0,h-.047,-.038,w+.024,.094,.09);
    const wall=(l,r,b,t)=>{
      if(r-l<.001||t-b<.001)return;
      B('wall',ivory,(l+r)/2,(t+b)/2,-.26,r-l,t-b,.28);
      if(b<.49&&t>.49)B('wall',ivory,(l+r)/2,(b+.49)/2,-.18,r-l,.49-b,.22);
    };
    let start=-w/2-.04;
    if(i===0){
      // Paved landing along the west wall, meeting both stair courses.
      B('wall',ivory,0,-.104,.43,w-.06,.186,1.39);
      B('metal',lead,0,h-.126,-.065,w,.05,.157);
    }
    const openings=i===0?[door-(x+X)/2]:i===2?[0,1,2].map(j=>(z+Z)/2-lights[0]+lights[1]*j):[];
    for(const c of openings){
      const r=i?.157:.543,b=i?.76:.08,t=i?lights[2]-r:axis.head-r;
      wall(start,c-r,-.26,h-.08);
      wall(c-r,c+r,-.26,b);
      wall(c-r,c+r,t+r,h-.08);
      start=c+r;
      const arc=(j,R,d)=>[c+R*Math.sin(j*Math.PI/20),t+R*Math.cos(j*Math.PI/20),d];
      for(let j=-10;j<10;j++){
        const p=arc(j,r,-.12),q=arc(j+1,r,-.12);
        Q('wall',ivory,p,q,[q[0],t+r,-.12],[p[0],t+r,-.12]);
        Q('wall',ivory,p,q,arc(j+1,r,-.37),arc(j,r,-.37));
        Q('oak',wood,arc(j,r,-.36),arc(j+1,r,-.36),arc(j+1,r*.84,-.36),arc(j,r*.84,-.36));
        Q('plain',lead,arc(j,r*.84,-.38),arc(j+1,r*.84,-.38),arc(j+1,.001,-.38),arc(j,.001,-.38));
      }
      B('plain',lead,c,(t+b)/2,-.39,2*r,t-b,.025);
      B('metal',lead,c,b,-.235,2*r+.04,.045,.33);
      if(i){
        B('wall',ivory,c,b-.056,-.12,.391,.082,.36);
        B('metal',lead,c,b-.008,-.027,.397,.023,.19);
        B('metal',wood,c,(b+t)/2,-.25,.017,t-b,.038);
        for(const side of [-1,1])B('metal',lead,c+side*.087,(b+t)/2,-.128,.015,t-b,.025);
        for(const y of [b+.12,t-.11])B('metal',lead,c,y,-.115,.32,.018,.023);
      }
      else{
        for(const s of [-1,0,1])B('oak',wood,c+s*(r-.036),(b+t+r*(1-Math.abs(s)))/2,-.345,.072,t-b+r*(1-Math.abs(s)),.09);
        for(const y of [t,b+.52])B('oak',wood,c,y,-.34,r*2,.078,.098);
        for(const s of [-1,1])B('oak',wood,c+s*r/2,b+.245,-.355,r-.04,.49,.065);
        B('metal',lead,c-.085,.96,-.287,.03,.185,.058);
        // Only the two visible courses, with a thin lip at the door.
        B('wall',ivory,c,.054,-.144,2*r+.13,.049,.43);
        B('wall',ivory,c,.014,-.122,2*r+.17,.031,.51);
        for(const side of [-1,1])for(let j=0;j<4;j++)
          B('oak',wood,c+side*(.078+.106*j),.342,-.309,.097,.408,.055);
      }
    }
    wall(start,w/2+.04,-.26,h-.08);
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
  southLights(P,hips,nave);
  P.finish();
  return group;
}

// Recesses in the outer masonry. Inner embrasures still need a reverse view.
function southLights(P,hips,nave){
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
    // Tower return. Upper pitch and the low projecting cap are distinct in M02.
    const wing=P.turned(0,-3.06,0);
    wing.Q('metal',lead,[4,9.57,-.08],[6.43,8.52,-.08],[6.43,7.64,-1.32],[4,8.94,-1.32]);
    wing.Q('wall',stone,[4,7.38,-.11],[6.3,7.38,-.11],[6.3,8.52,-.11],[4,9.57,-.11]);
    wing.Q('wall',stone,[6.3,7.38,-.11],[6.3,7.38,-1.32],[6.3,7.64,-1.32],[6.3,8.52,-.11]);
    wing.Q('metal',lead,[4,8.03,.28],[6.5,7.12,.28],[6.5,7.12,-1.29],[4,8.03,-1.29]);
    wing.B('metal',lead,5.17,7.05,.21,2.62,.105,.155);
    // Small square opening on the west wall. Four masonry strips around the reveal.
    for(const [l,r,b,t] of [[3.74,4.44,-.28,7.04],[4.88,6.18,-.28,7.04],
        [4.44,4.88,-.28,5.32],[4.44,4.88,5.87,7.04]])
      wing.B('wall',stone,(l+r)/2,(t+b)/2,-.04,r-l,t-b,.24);
    wing.B('plain',lead,4.66,5.595,-.123,.44,.55,.04);
    wing.B('metal',lead,4.66,5.32,.064,.53,.054,.216);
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
    const r=.46,b=2.81,t=nave[0]-r*Math.sqrt(1.72);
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
      Q('plain',lead,arc(i,-.205,.4),arc(i+1,-.205,.4),arc(i+1,-.205,.001),arc(i,-.205,.001));
    }
    for(const s of [-1,1]){
      Q('wall',stone,[c+s*r,b,0],[c+s*.4,b,-.205],[c+s*.4,t,-.205],[c+s*r,t,0]);
    }
    B('plain',lead,c,(b+t)/2,-.225,.8,t-b,.04);
    for(const h of [3.78,4.55])B('oak',stone,c,h,-.183,.805,.055,.052);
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
