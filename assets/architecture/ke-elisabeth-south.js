// The southern porch has its own gable in front of the higher transept.
// See KE-WM-25282218, KE-WM-73485574 and the close view KE-WM-11119443.
import {identify} from './ke-elisabeth-parts.js';
import {turn} from './stonework.js';
import {moulding,floralBoss,cuspedArch,drapedFigure} from './gothic.js';

const stone='carvedStone',pale=0xded4bf,base=0xa99883,trim=0xeee4cd,pi=Math.PI;
const part=(b,s)=>identify(b,'exterior.transept.south.'+s);

function pinnacle(batch,f,u,y,d,h){
  const [x,,z]=f.point(u,y,d);
  const r=Math.min(.219,.117*h);
  turn(batch,x,z,[[0,1.1],[.088,1.13,base],[.15,1.32,trim],[.22,.89,pale],
    [.746,.296,pale],[.79,.53,base],[.855,.481,trim],[.92,.181,pale],[1,.013,base]]
    .map(([v,w,c])=>[y+v*h,r*w,c,stone]),4);
  for(let i=0;i<5;i++){
    const v=y+h*(.253+i*.109),w=r*(1.082-i*.114);
    for(const sign of [-1,1]){
      f.strip(stone,pale,[u+sign*w*.47,v],[u+sign*w*1.14,v+h*.044],d+.032,r*.327);
      f.box(stone,trim,u+sign*w,v+.045*h,d+.024,r*.386,.041*h,r*.622);
    }
  }
  floralBoss(f,stone,trim,u,y+.832*h,d+r*.42,.79*r,5);
}

// The three horizontal registers have separate stone backs. Build the
// lower intersecting circles, two cusped arches and the pair of leaves
// behind the central figure instead of extending the west lancets.
export function southGable(batch,f){
  const spring=22.72,peak=29.218,w=3.108;
  part(batch,'gable');
  f.quad('bandStone',base,[-4.14,23,.032],[4.14,23,.032],[0,29.832,.032],[0,29.832,.032]);
  f.quad('bandStone',0x786f61,[-w,spring,.171],[w,spring,.171],[0,peak,.171],[0,peak,.171]);
  for(const [y,b,depth] of [[22.639,6.479,.388],[23.845,5.02,.291],[25.86,3.33,.273]]){
    f.box(stone,base,0,y-.068,.171,b,.138,depth);
    f.box(stone,pale,0,y,.335,b+.044,.084,depth);
  }
  for(const side of [-1,1]){
    const a=[side*w,spring],b=[0,peak];
    const slope=t=>[a[0]*(1-t),a[1]+(b[1]-a[1])*t];
    f.strip(stone,base,a,b,.218,.398);
    moulding(f,stone,trim,slope,.372,.098,2);
    moulding(f,stone,pale,t=>[side*(w-.224)*(1-t),spring+(peak-spring-.416)*t],.33,.062,2);
    for(let j=0;j<13;j++){
      const [u,v]=slope(.05+j*.072);
      f.strip(stone,base,[u,v],[u+.236*side,v+.264],.311,.11);
      floralBoss(f,stone,j%3?pale:base,u+.209*side,v+.212,.329,.127,5);
    }
  }
  part(batch,'gable.tracery');
  for(let i=-2;i<=2;i++){
    const x=i*1.047;
    moulding(f,stone,pale,t=>[x+.613*Math.cos(2*pi*t),23.247+.512*Math.sin(2*pi*t)],.423,.051,24);
    for(const sign of [-1,1]){
      const curve=t=>[x+sign*(.265+.185*Math.cos(t*pi*1.199)),23.224+.211*Math.sin(t*pi*1.199)];
      moulding(f,stone,trim,curve,.423,.044,10);
    }
    if(i)f.box(stone,pale,x,23.26,.396,.064,.83,.131);
  }
  for(const sign of [-1,1]){
    const u=sign*.779;
    cuspedArch(f,u,24.01,.43,1.415,1.196,.067,5,trim);
    for(const side of [-1,1]){
      const stem=t=>[u+side*.626*t*t,25.816-.845*Math.sqrt(t)];
      moulding(f,stone,pale,stem,.438,.063,12);
      const lobe=t=>[u+side*(.287+.189*Math.cos(t*pi)),25.623-.196*Math.sin(t*pi)];
      moulding(f,stone,pale,lobe,.402,.047,10);
    }
    cuspedArch(f,sign*1.939,23.876,.416,.752,.543,.049);
    for(const side of [-1,1]){
      const leaf=t=>[sign*.631+side*.462*Math.sin(pi*t),25.932+.907*t];
      moulding(f,stone,pale,leaf,.446,.064,14);
    }
    const top=t=>[sign*(.055+.891*t*t),28.725-2.267*t];
    moulding(f,stone,trim,top,.412,.061,12);
  }
  part(batch,'gable.pinnacles');
  for(const sign of [-1,1]){
    const u=sign*1.541;
    f.box(stone,pale,u,24.291,.357,.185,3.372,.308);
    f.box(stone,base,u,26.406,.367,.344,1.13,.382);
    for(const s of [-1,1])f.box(stone,trim,u+s*.111,26.412,.567,.083,1.048,.113);
    for(const v of [22.68,24.92,25.907,26.955]){
      f.box(stone,pale,u,v,.44,.389,.122,.31);
      floralBoss(f,stone,trim,u,v-.062,.606,.113,6);
    }
    pinnacle(batch,f,u,26.99,.46,2.116);
    // Keep the outer shafts clear of the upper register.
    for(const [d,x,y,h] of [[.641,3.392,24.78,2.986],[.475,3.966,23.691,2.372]]){
      f.box('bandStone',pale,sign*x,(y+22.652)*.5,d*.5,.442,y-22.652,d);
      for(const dx of [-.154,0,.154]){
        f.box(stone,trim,sign*x+dx,(y+22.313)*.5,d+.039,.104,y-22.313,.146);
      }
      pinnacle(batch,f,sign*x,y,d-.103,h);
    }
  }
  pinnacle(batch,f,0,29.061,.301,1.259);
  part(batch,'gable.statue');
  f.box(stone,pale,0,23.823,.457,.129,2.39,.293);
  f.box(stone,trim,0,27.924,.392,.174,1.787,.267);
  f.box(stone,pale,0,25.056,.55,.424,.14,.656);
  drapedFigure(batch,f,0,25.131,.609,1.248,6,false,true);
  const [x,,z]=f.point(0,0,.527);
  turn(batch,x,z,[[26.384,.138],[26.492,.325,base,stone],[26.632,.308,trim,stone],
    [26.882,.201,pale,stone],[27.293,.078,base,stone]],6);
  floralBoss(f,stone,trim,0,26.668,.779,.182);
}
