// Reusable pedestrian span, supported by the two surveyed bank elevations.
// The local frame carries the longitudinal grade through all layers.
import {rail,utility} from './exterior.js';
import {frame} from '../architecture/components.js';
import {vergeBed} from './verge-bed.js';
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

export function streetPlot(row,ground,inside,{streetEdge,entrance,proposal,shell,obstacles}={}){
  const [id,x,z,u,v,side,pattern,form,walk]=row;
  const width=Math.hypot(u-x,v-z),a=(u-x)/width,b=(v-z)/width;
  // Keep the measured fence, interior and opening widths fixed. Fit the
  // shared verge, drain, dropped kerb and both crossings in one frame.
  const edge=streetEdge?.([(x+u)/2,(z+v)/2],[side*a,side*b],width);
  const depth=p=>edge?edge.mid+edge.slope*p:2;
  const roadZ=Math.max(2,depth(0));
  const point=(p,y,q)=>{
    const d=q>0?q*depth(p)/roadZ:q;
    return ground((x+u)/2+side*(a*p-b*d),y,(z+v)/2+side*(b*p+a*d));
  };
  const drive=(width/2-2.4)*(.45+.5*sample(id,'drive'));
  const start=walk??-Math.min(width/2-1.55,1.94+sample(id,'walk')*3);
  const defaults={width,gateZ:0,roadZ,drainage:pattern==='wire'?'grass':'channel',tracks:pattern==='timber'};
  // Where both openings face the street, put the wide gate opposite the
  // garage. Never move a measured walk or force a second gate onto a corner.
  function projected({toe:[X,,Z],out:[U,,V]}){
    const dx=X-(x+u)/2,dz=Z-(z+v)/2;
    const setback=side*(b*dx-a*dz);
    if(setback<2.2||setback>19||side*((V-Z)*a-(U-X)*b)<.96*Math.hypot(U-X,V-Z))return;
    return [side*(a*dx+b*dz),0,-1.65];
  }
  let paired;
  if(walk==null&&entrance?.garage&&!entrance.drive){
    const foot=projected(entrance),car=projected(entrance.garage);
    if(foot&&car){
      try{paired=accessPlan({...defaults,start:foot,drive:car})}
      catch(error){if(!(error instanceof RangeError))throw error} // Insufficient fence returns.
    }
  }
  // Reproject the inferred car lane onto the actual boundary. A template
  // may have moved the entrance or added a garage since the survey plan.
  // Surveyed walk offsets, door access and paired garages take priority.
  function fitLane(){
    if(!proposal||entrance?.garage||entrance?.drive)return;
    const [[X,Z],[U,V]]=proposal.drive;
    const along=(X,Z)=>side*((X-(x+u)/2)*a+(Z-(z+v)/2)*b);
    const normal=(X,Z)=>side*((Z-(z+v)/2)*a-(X-(x+u)/2)*b);
    const near=normal(X,Z),far=normal(U,V);
    if(near<-.3||near>8||far>-.6||near-far<.85*Math.hypot(U-X,V-Z))return;
    const offset=along(X,Z)+(along(U,V)-along(X,Z))*near/(near-far);
    const foot=entrance&&projected(entrance);
    const shared=walk==null&&foot&&proposal.shared&&Math.abs(foot[0]-offset)<7&&
      normal(entrance.toe[0],entrance.toe[2])<-6;
    for(const w of new Set([Math.max(2.86,proposal.width),2.86])){
      const limit=width/2-w/2-.72;
      const pos=Math.max(-limit,Math.min(limit,offset));
      if(limit<0||Math.abs(pos-offset)>3)continue;
      const targets=walk!=null?[walk]:[foot?.[0],start,-start];
      for(const px of targets){
        if(px==null)continue;
        try{
          const candidate=accessPlan({...defaults,start:[px,0,-1.65],drive:[pos,0,-4.6],
            driveWidth:w,tracks:proposal.tracks&&defaults.drainage!=='grass'&&!shared,shared:!!shared});
          candidate.inferred=true;
          return candidate;
        }catch(error){if(!(error instanceof RangeError))throw error}
      }
    }
  }
  const plan=paired??fitLane()??accessPlan({...defaults,start:[start,0,-1.65],drive:[drive,0,-4.6]});
  // Clip a speculative inner apron at the wall, preserving the measured
  // opening and the outer kerb. Account for oblique walls across its width.
  if(shell&&!paired&&!plan.shared){
    const lane=plan.roads.find(r=>r.role==='drive');
    const wall=shell.map(([X,Z])=>[side*(a*(X-(x+u)/2)+b*(Z-(z+v)/2))-lane.x,
      side*(a*(Z-(z+v)/2)-b*(X-(x+u)/2))]);
    const half=lane.width/2+.08;
    let end=lane.path[0][2];
    for(const [i,[l,h]] of wall.entries()){
      const [r,k]=wall[(i+1)%wall.length];
      if(Math.abs(l)<half&&h<0)end=Math.max(end,h+.12);
      for(const edge of [-half,half]){
        const t=(edge-l)/(r-l),q=h+t*(k-h);
        if(t>=0&&t<=1&&q<0)end=Math.max(end,q+.12);
      }
    }
    lane.path[0][2]=Math.min(-.45,end);
  }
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
  // Screen the full bed against the street, pavement and survey lines.
  // Its roots follow the fitted verge rather than the underlying ground.
  const low=[];
  if(obstacles){
    const fence=p=>[(x+u)/2+side*a*p,(z+v)/2+side*b*p];
    for(const [j,[l,r]] of plan.spans.entries()){
      const bed=vergeBed(id+'.verge.'+j,fence(l),fence(r),[-side*b,side*a],obstacles);
      if(!bed)continue;
      const {run:{x:X,z:Z},width:w,depth:d}=bed;
      const p=side*((X-(x+u)/2)*a+(Z-(z+v)/2)*b);
      if(Math.min(depth(p-w/2),depth(p+w/2))<d+1.02||inside(X,Z,d/2))continue;
      low.push({...bed,p});
    }
  }
  // Expose the exact inside edge of the built walk for a path from the
  // house. Its position, width and grade also drive the gate mesh.
  const edgePoint=(p,y,q)=>point(p,y+.046+.092*Math.max(0,q)/roadZ,q);
  function corners(role){
    const [px,py,pz,pw]=plan.roads.find(r=>r.role===role).path[0];
    return [-1,1].map(s=>edgePoint(px+s*pw/2,py,pz));
  }
  // A shared opening has one vehicle slab. The door path meets a
  // pedestrian-width section at its inner edge, never a second gate.
  const landing=plan.shared?[-.56,.56].map(s=>edgePoint(plan.roads[0].x+s,.012,-4.6)):corners('walk');
  const driveLanding=paired&&corners('drive');
  function build(batch){
    batch.part(id+'.edge');
    buildEdge(frame(batch,edgePoint),plan,{id,pattern,palette,low});
    for(const bed of low){
      batch.part(bed.id);
      const ground=(i,y,k)=>{
        const q=(.25+bed.depth/2+k)*roadZ/depth(bed.p+i);
        return edgePoint(bed.p+i,y+plan.grade(q)-.045,q);
      };
      gardenShrub(frame(batch,ground),bed.id,bed.form,bed);
    }
    for(const plant of planted){
      batch.part(plant.id);
      gardenShrub(frame(batch,(i,y,k)=>point(plant.p+i,y-.08,k-.96)),plant.id,plant.form,plant);
    }
  }
  // Invert the same skew that lays the gate crossing against the street.
  // The paved section extends inside the fence too. Returning no decision
  // there would let the surrounding lawn seed grass through the driveway.
  const verge={x:(x+u)/2,z:(z+v)/2,w:width,d:2*Math.max(depth(-width/2),depth(width/2),4.6),sample(X,Z){
    const i=(X-x)*a+(Z-z)*b,q=side*((Z-z)*a-(X-x)*b);
    if(i<0||i>width)return;
    const p=side*(i-width/2);
    if(!plan.clear(p,q>0?q*roadZ/depth(p):q,.27))return 'paving';
    if(q>0&&low.some(b=>Math.abs(p-b.p)<b.width/2&&q<b.depth+.25))return 'bed';
    if(i>.2&&i<width-.2&&q>.22&&q<depth(p)+.12)return 'verge';
  }};
  return {id,plan,point,landing,driveLanding,edge,pattern,planted,low,build,verge};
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
