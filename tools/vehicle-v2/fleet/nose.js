import * as T from 'three';
import {types} from '../../../assets/vehicles/types.js';
import {deformSurface} from '../../../assets/vehicles/body-fit.js';
import {panelKit} from './panel-kit.js';

const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const round=t=>1-Math.sqrt(1-Math.min(1,t*t));
const profiles={
  // Lower lip, shoulder, transverse end of front face, outer wing, axle clearance.
  fabia:[.246,.557,.65,.806,.382],
  kodiaq:[.289,.715,.828,.942,.465],
  t5:[.339,.81,.832,.961,.451]
};

export function nose(car){
  const key=car.name,fabia=key==='fabia',scout=key==='kodiaq',van=key==='t5';
  const half=types[key].L/2,axle=half-types[key].O;
  const [lo,hi,width,outer,radius]=profiles[key];
  const {patch,tube,finish}=panelKit(car);
  const paint=car.children.find(m=>m.material.name==='enamel').material;
  const mat=(name,color,roughness=.41,metalness=.1)=>new T.MeshStandardMaterial({
    name,color,roughness,metalness,side:T.DoubleSide
  });
  const inset=mat('lower intake',0x0b0f10,.64),rim=mat('intake rim',0x202327);
  const vane=mat('intake vane',0x272a2d,.34,.3),silver=mat('skid trim',0xd6d8da,.23,.71);
  const poly=mat('front cladding',0x191b20,.45),lens=mat('fog lens',0xdce1e2,.19,.55);
  // Tuck the donor pressing behind the moulded part. Protect the swept
  // tyre envelope and leave the upper grille and bonnet untouched.
  const tuck=deformSurface((x,y,z,out)=>{
    out.fill(0);
    const w=smooth((x-axle-radius)/.22)*smooth((hi+.048-y)/.089);
    out[0]=-.105*w;
    out[1]=w*(lo+.064-y)*smooth((lo+.085-y)/.089);
    out[2]=-.063*w*z;
  });
  for(const m of [...car.children]){
    const name=m.material.name,g=m.geometry;
    if(['intake vane','intake rim','lower intake','fog lens','skid trim'].includes(name)){
      car.remove(m);
      continue;
    }
    if(m.userData.joint||g.boundingBox.max.x<axle+radius)continue;
    if(['enamel','steel','seals'].includes(name))tuck(g);
    if(name==='plate'||name==='frame'){
      g.translate(half-(name==='plate'?0:.005)-g.boundingBox.max.x,fabia?-.027:scout?.008:-.036,0);
    }
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
  const section=(a,y)=>{
    const t=(y-lo)/(hi-lo);
    const roll=(van?.035:.061)*(1-smooth(t/.24))+.018*smooth((t-.81)/.19);
    const bend=fabia?.133*a*a+.158*(a/width)**5:scout?.04*a*a+.122*(a/width)**5:
      .084*a*a+.142*(a/width)**6;
    const step=van?.013*smooth((y-.576)/.014)-.022*smooth((y-.756)/.02):
      scout?.017*smooth((.449-y)/.026):.008*smooth((.391-y)/.018);
    return half-(van?.021:.013)-roll-bend-step;
  };
  // Signed distance to the edge of a rounded rectangular intake.
  const openings=fabia?[[0,.352,.446,.106,.024,0,3],[.458,.414,.315,.119,.035,.051,2]]:
    scout?[[0,.534,1.552,.147,.025,0,2]]:[[0,.647,1.116,.136,.018,0,2]];
  const point=(z,y,h=0)=>{
    const a=Math.abs(z);
    let well=0;
    for(const [c,b,w,d,r,s] of openings){
      const x=Math.abs(a-c)-w/2+r,v=Math.abs(y-b-s*(a-c))-d/2+r;
      const dist=Math.hypot(Math.max(0,x),Math.max(0,v))+Math.min(0,Math.max(x,v))-r;
      well=Math.max(well,.034*(1-smooth((dist+.008)/.023)));
    }
    return [Math.min(half,section(a,y)-well+h),y,z];
  };
  const surface=scout?poly:paint;
  patch(surface,216,48,(u,v)=>point((2*u-1)*width,mix(lo,hi,v)));
  if(scout)patch(paint,152,16,(u,v)=>point((2*u-1)*width,mix(.624,hi,v),.002));
  for(const side of [-1,1]){
    const wing=(u,v)=>{
      const y=mix(lo,hi,v);
      const end=axle+Math.sqrt(Math.max(.064,radius**2-(y-types[key].r)**2));
      const [x]=point(width,y);
      const a=width+(outer-width-.018*(1-smooth(v/.2)))*(1-(1-u)**2.6);
      return [mix(x,end,.46*u+.54*u*u),y,side*a];
    };
    patch(surface,52,32,wing);
    if(scout)patch(paint,48,12,(u,v)=>{
      const p=wing(u,mix(.705,1,v));
      p[2]+=side*.003;
      return p;
    });
    for(const edge of [0,1])patch(edge?paint:surface,52,6,(u,v)=>{
      const [x,y,z]=wing(u,edge);
      return [x-.067*(1-u)*v,y+(edge?.012:.026)*v,z-side*.081*v];
    });
  }
  for(const k of [0,1])patch(k?paint:surface,108,6,(u,v)=>{
    const [x,y,z]=point(width*(2*u-1),k?hi:lo);
    return [x-.067*v,y+(k?.012:.026)*v,z];
  });
  for(const [c,b,w,d,r,s,count] of openings)for(const side of c?[-1,1]:[1]){
    const at=(u,v,h)=>{
      const a=c+(u-.5)*(w-2*r*round(Math.max(0,1-d*Math.min(v,1-v)/r)));
      return point(side*a,b+(v-.5)*d+s*(a-c),h);
    };
    patch(inset,84,24,(u,v)=>at(u,v,.002));
    for(const edge of [0,1]){
      patch(rim,84,3,(u,v)=>at(u,edge+(1-2*edge)*.055*v,.004+.006*(1-v)));
      patch(rim,4,24,(u,v)=>at(edge+(1-2*edge)*.009*u/w,v,.004+.006*(1-u)));
    }
    for(let i=1;i<=count;i++)patch(vane,84,4,(u,v)=>at(.018+.964*u,i/(count+1)+.074*(v-.5),.01+.006*Math.sin(v*Math.PI)));
  }
  if(scout){
    patch(silver,100,8,(u,v)=>point((u-.5)*1.584,.341+.068*v+.032*(2*u-1)**6,.006));
    for(const s of [-1,1]){
      patch(poly,44,6,(u,v)=>point(s*(.252+.459*u),.361+.028*v+.005*u,.009));
      const lamp=(u,v,h)=>point(s*(.554+.196*u),.641+.041*u+.054*v,h);
      patch(rim,28,8,(u,v)=>lamp(u,v,.009));
      patch(lens,28,8,(u,v)=>lamp(.062+.868*u,.12+.76*v,.012+.0018*Math.sin(24*Math.PI*u)));
    }
  }else if(van){
    for(const s of [-1,1]){
      for(const [m,r,h] of [[rim,.065,.004],[silver,.044,.008],[lens,.033,.011]]){
        patch(m,48,8,(u,v)=>point(s*(.747+r*v*Math.cos(2*Math.PI*u)),.469+r*v*Math.sin(2*Math.PI*u),h+.003*(1-v*v)));
      }
      for(const y of [.541,.738])tube(paint,.005,u=>point(s*(.565+.254*u),y,.001));
    }
  }
  finish();
  // Exported intake validation walks consecutive triangle vertices.
  for(const m of car.children)if([inset,rim,vane].includes(m.material)){
    const g=m.geometry;
    m.geometry=g.toNonIndexed();
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
    g.dispose();
  }
}
