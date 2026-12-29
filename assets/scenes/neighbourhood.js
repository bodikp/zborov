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
  const [id,x,z,u,v,side,pattern,form]=row;
  const width=Math.hypot(u-x,v-z),a=(u-x)/width,b=(v-z)/width;
  const point=(p,y,q)=>ground((x+u)/2+side*(a*p-b*q),y,(z+v)/2+side*(b*p+a*q));
  const drive=(width/2-2.4)*(.45+.5*sample(id,'drive'));
  const start=-Math.min(width/2-1.55,1.94+sample(id,'walk')*3);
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
