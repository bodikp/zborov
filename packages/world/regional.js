import {at,grid} from './atlas.js';
import {H} from './land.js';
import source from '../../places/sk/localities/zborov/geo/source.json' with {type:'json'};
import {chooseFamily,resolveHouse,sample} from '../../assets/architecture/resolve.js';
import {elevation} from '../../assets/architecture/front.js';
import {buildHouse} from '../../assets/architecture/house.js';
import {planting} from '../../assets/architecture/catalog.js';
import {shrub} from '../../assets/vegetation/shrubs.js';

const {cos,sin,abs,min,max,hypot}=Math;

// Key by the stable placement ID. A precedent in the catalogue is never
// evidence of a renovation here. Add only changes with local source IDs.
export const renovations=new Map();

// Estimate entrance direction from the closest point of a road segment.
// A registered frontage takes precedence. Never attach to a party wall.
function bearing(p,roads){
  let least=Infinity,t=0;
  for(const road of roads){
    const x=road.x-p.x,z=road.z-p.z;
    if(hypot(x,z)-road.w*.5>=least)continue;
    const u=cos(road.a),v=-sin(road.a);
    const shift=max(-road.w/2,min(road.w/2,-x*u-z*v));
    const dx=x+shift*u,dz=z+shift*v,d=hypot(dx,dz);
    if(d<least){least=d;t=Math.atan2(dx,dz)-p.a}
  }
  return t;
}
function sight(point,width,height){
  const distance=max(8,width*1.22,height*1.44);
  return {eye:point(width*.34,max(3.9,height*.71),distance),target:point(0,height*.49,0),fov:53};
}

// In the village grid, reject approaches through a neighbouring yard's
// building or crown. Only the Lab needs a suggested review camera.
export function reviewCamera(h,{accepted,groves}){
  const {target,eye,fov}=h.camera,[x,y,z]=target;
  const [u,v]=grid(x,z),dx=eye[0]-x,dz=eye[2]-z;
  const nearby=accepted.filter(b=>b.id!==h.id&&abs(b.x-u)+abs(b.z-v)<95);
  const trees=groves.filter(([a,b])=>abs(a-u)+abs(b-v)<80);
  for(const angle of [0,-.53,-.25,.28,-.82]){
    const X=x+cos(angle)*dx+sin(angle)*dz,Z=z-sin(angle)*dx+cos(angle)*dz;
    const [a,b]=grid(X,Z),L=hypot(a-u,b-v),U=(a-u)/L,V=(b-v)/L;
    const high=max(eye[1],H(X,Z)+2.3);
    if(high>eye[1]+4)continue;
    const crosses=(i,j,r)=>{
      const s=(i-u)*U+(j-v)*V;
      return s>0&&s<L+r&&abs((i-u)*V-(j-v)*U)<r+1.6*(1-min(1,s/L));
    };
    if(nearby.some(o=>crosses(o.x,o.z,.5*hypot(o.w,o.d))))continue;
    if(trees.some(([i,j,r])=>crosses(i,j,r*.34)))continue;
    if([.25,.5,.75].some(t=>H(x+(X-x)*t,z+(Z-z)*t)>y+(high-y)*t-.65))continue;
    return {eye:[X,high,Z],target,fov};
  }

}

export function regionalBuilder(batch,records,roads,P,free){
  function fitted(p,options){
    const {id,x,z,a,w,d}=p;
    const {axes,shared,terrain,F,hip,eave,mat,sampledTone}=options;
    const [,street,,tag]=source.lots[id]??[];
    if(F?.s?.length)return; // Retain address-specific observations.
    const direction=F?.t??bearing(p,roads);
    const eligible=axes.map((q,i)=>({...q,i,score:cos(q.t-direction)+min(q.l,10)*.049}))
      .filter(q=>!shared.includes(q.i)&&q.l>=2.5).sort((a,b)=>b.score-a.score);
    const front=eligible[0];
    if(!front||front.score<.15)return;
    const end=abs(sin(front.t))>.707;
    const width=end?d:w,depth=end?w:d;
    const template=chooseFamily({id,year:2026,width,depth,eave,tag,hip:hip<.95,end});
    if(!template)return;
    const h=resolveHouse({template,width,depth},{id,year:2026,sampledTone,changes:renovations.get(id)});
    const side=h.parts.entry==='side'&&eligible.find(q=>abs(cos(q.t-front.t))<.52);
    if(!side&&h.parts.entry==='side')return;
    // Reject the fit before emitting any part when the available service
    // opening cannot clear the uphill end of the threshold.
    const doorFace=side||front;
    if(eave-Math.max(terrain[doorFace.i],terrain[(doorFace.i+1)%terrain.length])<2.04)return;
    if(h.parts.passage&&front.l<7.5)return;
    if(h.parts.garage&&front.l<(h.parts.service?h.parts.bays*2.65:7.2))return;
    // The fitted roof always wins over the rectangular study's roof.
    const form=options.rise<.25?'flat':hip<.95?'hip':end?'end':'gable';
    h.parts.form=form;
    h.origin.form='fitted/geo/buildings';
    const record={...h,street,tag,fit:'inferred',outline:'geo/buildings',profile:'fitted',entrance:null};
    const local=(q,u,v)=>[q.mx+cos(q.t)*u+sin(q.t)*v,q.mz-sin(q.t)*u+cos(q.t)*v];
    const grid=(q,u,v)=>{
      const [X,Z]=local(q,u,v);
      return [x+X*cos(a)+Z*sin(a),z-X*sin(a)+Z*cos(a)];
    };
    for(const [i,q] of axes.entries()){
      if(shared.includes(i)||q.l<.48)continue;
      const role=i===front.i?'front':i===side?.i?'entry':'wall-'+i;
      const point=(u,y,v)=>{const [X,Z]=local(q,u,v);return P.xyz(X,y,Z)};
      const space=(u,v,w,d)=>{
        const [X,Z]=grid(q,u,v);
        return free({x:X,z:Z,w,d,a:q.t+a},id);
      };
      const door=elevation(batch,h,{point,role,length:q.l,eave,
        terrain:[terrain[i],terrain[(i+1)%terrain.length]],clear:(u,w,d)=>space(u,d/2,w,d)});
      if(door)record.entrance=door.point;
      if(role!=='front')continue;
      record.camera=sight(point,q.l,eave+options.rise);
      // Allow a full metre beside the entrance or driveway. Layout remains
      // hypothetical even when the underlying house position is measured.
      if(!h.parts.service&&!h.parts.garage&&!F&&q.l>7&&sample(id,'garden')<.46){
        const u=(door?.x>0?-1:1)*(q.l/2-1.56),v=2.15;
        if(door&&abs(door.x-u)<2.4||!space(u,v,2.85,1.45))continue;
        const grade=(dx,dz)=>H(...at(...grid(q,u+dx,v+dz)));
        const ground=grade(0,0);
        if([-1.1,1.1].some(dx=>abs(grade(dx,0)-ground)>.21))continue;
        const form=planting[Math.floor(sample(id,'shrub')*planting.length)].id;
        const rooted=(x,y,z)=>{
          const [X,,Z]=point(u+x,0,v+z);
          return [X,y+grade(x,z)-.025,Z];
        };
        shrub(batch,rooted,id+'/shrub',form);
        record.planting=form;
      }
    }
    records.push(record);
    // Use the exact triangles of the surveyed shell. Project the new finish
    // across all its faces without disturbing the archived daylight indices.
    const surface=(name,c,A,B,C,D,shade)=>{
      const roof=name===mat;
      if(!roof&&name!=='wall'&&!(name==='oak'&&c===options.wall))return false;
      batch.quad(roof?h.parts.material:h.parts.wall,roof?h.tone:h.wallTone,A,B,C,D,shade);
      return true;
    };
    return {surface,chimney:h.parts.chimney};
  }

  function historical(p,id,eave,base){
    const t=bearing(p,roads);
    let turn=Math.round(t/(Math.PI/2))*Math.PI/2;
    // Both end-on entrances and access from a long courtyard occur in the
    // regional plans. No historical register identifies the yard side here.
    if(eave>=3&&sample(id,'court')<.48){
      const shortFront=abs(sin(turn))>.5?p.d<p.w*.72:p.w<p.d*.72;
      if(shortFront)turn+=(sin(t-turn)<0?-1:1)*Math.PI/2;
    }
    const c=cos(turn),s=sin(turn);
    const end=abs(s)>.5,width=end?p.d:p.w,depth=end?p.w:p.d;
    const template=chooseFamily({id,year:1955,width,depth,eave});
    if(!template)return false;
    const h=resolveHouse({template,width,depth},{id,year:1955,changes:renovations.get(id)});
    const point=(x,y,z)=>P.xyz(c*x+s*z,y,c*z-s*x);
    const grade=(x,y,z)=>{const [X,Y,Z]=point(x,y,z);return H(X,Z)-Y};
    const clear=(transform,x,w,d)=>{
      const [u,,v]=transform(x,0,d/2),[U,,V]=transform(x,0,d/2+1);
      const a=p.a+turn;
      return free({x:p.x+cos(a)*u+sin(a)*v,z:p.z-sin(a)*u+cos(a)*v,
        w,d,a:a+Math.atan2(U-u,V-v)},id);
    };
    const result=buildHouse(batch,h,{point,grade,height:eave,floor:base,clear});
    P.rect(0,(eave+base)/2,0,p.w,eave-base,p.d);
    records.push({...h,fit:'inferred',outline:'historic layout',profile:'template',
      entrance:result.entrance?.point,camera:sight((x,y,z)=>point(x,y,z+depth/2),width,eave+result.rise)});
    return true;
  }
  return {fitted,historical};
}
