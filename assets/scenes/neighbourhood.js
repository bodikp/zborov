// Reusable pedestrian span, supported by the two surveyed bank elevations.
// The local frame carries the longitudinal grade through all layers.
import {rail,utility} from './exterior.js';
import {frame} from '../architecture/components.js';
import {accessPlan,buildEdge} from './property-edge.js';
import {gardenShrub} from '../vegetation/garden.js';
import {residentialFinish} from '../materials/residential.js';
import {sample} from '../architecture/resolve.js';

export function footbridge(t,length,width){
  t.box('masonryBase',0x999389,0,-.135,0,length,.245,width);
  t.box('paving',0xbeb9ad,0,-.018,0,length,.036,width-.23);
  for(const s of [-1,1]){
    const edge=t.at(0,0,s*(width/2-.1));
    rail(edge,length,{color:0x476683});
    edge.box('masonryBase',0x918d81,0,.008,0,length,.112,.2);
    edge.box('enamel',0x495663,0,-.31,0,length,.32,.18);
    edge.box('enamel',0x434e5b,0,-.46,0,length,.04,.26);
    t.box('masonryBase',0x898375,s*(length/2-.15),-1.35,0,.5,2.39,width+.21);
  }
  const n=Math.ceil(length/2.6);
  for(let j=1;j<n;j++)t.box('enamel',0x556372,length*(j/n-.5),-.31,0,.11,.21,width-.25);
}

export function utilityLine(batch,poles,ground,height){
  for(let i=1;i<poles.length;i++){
    const [x,z]=poles[i-1],[u,v]=poles[i],len=Math.hypot(u-x,v-z);
    const a=(u-x)/len,b=(v-z)/len;
    const lo=ground(x,0,z)[1],hi=ground(u,0,v)[1];
    const t=frame(batch,(p,h,q)=>{
      const d=p+len/2;
      return [x+d*a-q*b,lo+(hi-lo)*d/len+h,z+d*b+q*a];
    });
    utility(t,len,height,i===1);
    if(i>1){
      const end=t.at(len/2,0,0);
      end.pipe('masonryBase',0xaaa395,[0,-.21,0],[0,height,0],.16,10,.096);
      end.box('enamel',0x454d48,0,height-.28,0,.075,.085,1.66);
      for(const k of [-.62,0,.62])end.pipe('enamel',0xeee3c3,[0,height-.29,k],[0,height-.1,k],.055,6);
    }
  }
}

export function streetPlot(row,ground,inside){
  const [id,x,z,u,v,side,pattern,form,walk]=row;
  const width=Math.hypot(u-x,v-z),a=(u-x)/width,b=(v-z)/width;
  const point=(p,y,q)=>ground((x+u)/2+side*(a*p-b*q),y,(z+v)/2+side*(b*p+a*q));
  const drive=(width/2-2.4)*(.45+.5*sample(id,'drive'));
  const start=walk??-Math.min(width/2-1.55,1.94+sample(id,'walk')*3);
  const plan=accessPlan({width,gateZ:0,roadZ:2,start:[start,0,-3.8],drive:[drive,0,-4.6],
    drainage:pattern==='wire'?'grass':'channel',tracks:pattern==='timber'});
  const palette={metal:residentialFinish('metal','enamel',{color:pattern==='wire'?0x7b8851:0x394944}),
    paving:residentialFinish('paving',pattern==='wire'?'concrete':'pavers')};
  const planted=[];
  for(const [j,[l,r]] of plan.spans.entries()){
    const w=Math.min(r-l-.66,form==='hedge'?5.6:form==='bank'?2.6:1.8);
    if(w<.8)continue;
    const p=(l+r)/2;
    const [X,,Z]=point(p,0,-.96);
    if(inside(X,Z,w/2))continue;
    const h=form==='bank'?.49:form==='screen'?1.93:.87+sample(id,j)*.54;
    const key=id+'.garden.'+j;
    planted.push({id:key,form,x:X,z:Z,p,width:w,height:h,depth:1.03});
  }
  function build(batch){
    batch.part(id+'.edge');
    buildEdge(frame(batch,(p,y,q)=>point(p,y+.046+.092*Math.max(0,q)/2,q)),plan,{id,pattern,palette});
    for(const plant of planted){
      batch.part(plant.id);
      gardenShrub(frame(batch,(i,y,k)=>point(plant.p+i,y-.08,k-.96)),plant.id,plant.form,plant);
    }
  }
  return {id,plan,point,pattern,planted,build,cover(X,Z){
    const i=(X-x)*a+(Z-z)*b,q=side*((Z-z)*a-(X-x)*b);
    return i>.2&&i<width-.2&&q>.22&&q<2.12&&plan.clear(side*(i-width/2),q,.27);
  }};
}

// Two-sided roadside marker. Face the pedestrian approach, with the
// timetable under the flag. No assumed operator, schedule or route number.
export function stopMarker(t){
  t.pipe('zinc',0x696e72,[0,-.2,0],[0,3.17,0],.052,10);
  t.box('masonryBase',0xa7a29b,0,.09,0,.24,.29,.24);
  t.box('enamel',0x195da1,0,2.74,0,.68,.76,.08);
  for(const side of [1,-1]){
    const a=t.at(0,2.74,side*.046,side<0?Math.PI:0);
    a.pane('plain',0xf7f5e8,0,0,0,.56,.63);
    a.box('enamel',0x243339,0,.015,.012,.32,.36,.018);
    a.pane('plain',0xcee0dd,0,.055,.024,.27,.16);
    for(const x of [-.102,.102]){
      a.box('plain',0x273337,x,-.18,.01,.069,.09,.02);
      a.pane('plain',0xf3e3b1,x,-.094,.026,.051,.042);
    }
    a.box('enamel',0x23588b,0,-1.19,.017,.39,.55,.032);
    a.pane('plain',0xe5e3d2,0,-1.2,.038,.34,.48);
    for(let i=0;i<14;i++)a.pane('plain',i%5?0x8a8883:0x354859,0,-1.01-i*.029,.041,.31,i%5?.005:.014);
  }
}

// Loft a channel between estimated cross-sections. The wet edge passes
// underneath the sloping bank, so the two surfaces meet without a crack.
export function channel(batch,sections,height){
  const rows=[];
  let previous;
  function row([x,z,y,r]){
    const edge=side=>{
      const w=r+.25*Math.sin(z*1.38+side)+.16*Math.sin(z*3.4);
      const at=d=>x+side*d;
      const bank=(d,h)=>[at(d),Math.max(y+h,height(at(d),z)+.035),z];
      return [[at(w-.35),y-.16,z],bank(w+.13,.09),bank(w+1.2,.18),
        bank(w+2.4,.28),[at(w+3),height(at(w+3),z)-.09,z]];
    };
    const left=edge(-1),right=edge(1);
    const water=[[left[1][0],y,z],[right[1][0],y,z]];
    if(previous){
      const slope=(previous.water[0][1]-y)/(z-previous.water[0][2]);
      const tone=slope>.06?0xb2c1ad:slope>.022?0x71867a:0x536854;
      const points=[previous.water[0],water[0],water[1],previous.water[1]];
      batch.quad('basinWater',tone,...points,1,null,points.map(([u,,v])=>[u+.45*Math.sin(.65*v),v+.31*Math.sin(.9*u+.4*v)]));
      for(const [a,b] of [[previous.left,left],[right,previous.right]]){
        for(let i=0;i<4;i++){
          const bed=i===0||i===1&&r<4;
          batch.quad(bed?'gravel':'bank',bed?0x988971:0x687643,
            a[i],a[i+1],b[i+1],b[i],
            [a[i],a[i+1],b[i+1],b[i]].map(([u,,v])=>.86+.12*Math.sin(v*.8+u*.55)));
        }
      }
    }
    previous={water,left,right};
    rows.push({x,z,left,right});
  }
  row(sections[0]);
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i],n=Math.ceil((b[1]-a[1])/.53);
    for(let j=1;j<=n;j++)row(a.map((v,k)=>v+(b[k]-v)*j/n));
  }
  // Root reeds and bushes on the same bank profile, including where
  // the exposed gravel sits above the smoothed terrain.
  return (x,z)=>{
    const base=height(x,z);
    if(z<rows[0].z||z>rows.at(-1).z)return base;
    let lo=0,hi=rows.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(rows[mid].z<z)lo=mid;
      else hi=mid;
    }
    const a=rows[lo],b=rows[hi],t=(z-a.z)/(b.z-a.z);
    const side=x<a.x?'left':'right';
    const mix=(i,k)=>a[side][i][k]*(1-t)+b[side][i][k]*t;
    for(let i=1;i<a[side].length;i++){
      const u=mix(i-1,0),r=(x-u)/(mix(i,0)-u);
      if(r>=0&&r<=1)return Math.max(base,mix(i-1,1)*(1-r)+mix(i,1)*r);
    }
    return base;
  };
}
