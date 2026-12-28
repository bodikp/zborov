import {sample} from '../architecture/resolve.js';
import {planting} from '../architecture/catalog.js';

// Dense interior and irregular outer shoots. A form is a habit, not a claim
// about a cultivar. Geometry and seed stay fixed as the camera moves.
export function shrub(batch,point,id,form,{shoots=55,count=form==='bank'?4:3}={}){
  if(!planting.some(t=>t.id===form))throw RangeError('Unknown shrub '+form);
  const conifer=form==='screen',flower=form==='bank';
  const rand=i=>sample(id,form+'/'+i);
  const light=conifer?0x4d683a:flower?0x718434:0x678338;
  const deep=conifer?0x263d24:flower?0x3a5822:0x334e24;
  for(let k=0;k<count;k++){
    const x=(k-(count-1)/2)*(flower?.53:.72),z=.1*(rand(k)-.5);
    const h=conifer?1.68+.55*rand(k):flower?.46+.32*rand(k):.96+.08*rand(k);
    const ring=(a,t,r)=>point(x+r*Math.cos(a),t*h,z+r*Math.sin(a));
    const bands=conifer?[[0,.18],[.17,.41],[.66,.25],[1,.02]]:
      flower?[[-.06,.31],[.52,.44],[.89,.28],[1,.037]]:[[-.06,.38],[.81,.46],[1,.41],[1.015,.01]];
    let last;
    for(const [j,[t,r]] of bands.entries()){
      const row=Array.from({length:9},(_,i)=>ring(i*2*Math.PI/9,t,r*(shoots>55?.82:1)*(.87+.24*rand(k*100+j*10+i))));
      if(last)for(let i=0;i<9;i++){
        const n=(i+1)%9;
        batch.quad('leaf',j===1?deep:light,last[n],last[i],row[i],row[n],.56);
      }
      last=row;
    }
    for(let i=0;i<shoots;i++){
      const a=i*2.39996+k,t=rand('t'+k+'/'+i)*.93+.06;
      const r=conifer?.44*(1-t*t):flower?.42*(1-.65*t*t):.425;
      const c=flower&&t>.62&&i%3===0?0xd78a8e:rand('c'+i+k)>.33?light:deep;
      if(shoots>55){
        const d=r*(.83+.31*rand('r'+i+k)),v=rand('v'+k+i);
        const y=t+.069*(v-.26);
        batch.quad('leaf',c,ring(a,t-.065,d-.068),ring(a+.116,y,d),
          ring(a+.025,t+.092*v,d+.064),ring(a-.105,y+.019,d+.018),.66);
        continue;
      }
      const tip=ring(a,t+.085,r+.08);
      batch.quad('leaf',c,ring(a-.18,t-.044,r-.045),ring(a+.18,t-.033,r),tip,tip,.6);
    }
  }
}
