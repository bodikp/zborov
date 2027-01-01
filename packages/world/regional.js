import {entranceBearing} from '../../assets/architecture/sites.js';
import {fronts,buildFront} from './geo/fronts.js';
import {sarisById,sarisFinish} from './sariska.js';
import {at,grid} from './atlas.js';
import {H,surveySurface} from './land.js';
import source from '../../places/sk/localities/zborov/geo/source.json' with {type:'json'};
import {sample,resolveHouse,inferredWallTone,inferredSurround} from '../../assets/architecture/resolve.js';
import {toolsFor} from '../../assets/architecture/batch.js';
import {surveyHeights} from './rooftops.js';
import {elevation,fitEntry} from '../../assets/architecture/front.js';
import {resolveProperty,placeHouse,applySashPalette} from '../../assets/architecture/property.js';
import {planting} from '../../assets/architecture/catalog.js';
import {gardenShrub} from '../../assets/vegetation/garden.js'
import {roofPatch,stackFlashing,frame as plantFrame} from '../../assets/architecture/components.js';

const {cos,sin,abs,min,max,hypot}=Math;

// Key by the stable placement ID. A precedent in the catalogue is never
// evidence of a renovation here. Add only changes with local source IDs.
export const renovations=new Map();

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

export function regionalBuilder(batch,records,roads,P,free,network){
  function fitted(p,options){
    const {id,x,z,a,w,d}=p;
    const {axes,shared,terrain,F,hip,mat,sampledTone}=options;
    let {eave}=options;
    // A surveyed continuation borrows the principal elevation's finishes
    // and storeys. It has no independent entrance or separate house recipe.
    // Wait until all recipes have been resolved, then restore its frame.
    if(options.group&&!fronts[id]){
      const walls=[];
      options.group.wings.push(main=>{
        P.frame(x,z,a,H(...at(x,z)));
        const h={...main,id,parts:{...main.parts,levels:min(main.parts.levels,max(1,Math.floor(eave/2.5)))}};
        for(const args of walls)batch.quad(h.parts.wall,h.wallTone,...args);
        for(const [i,q] of axes.entries()){
          if(shared.includes(i)||q.l<.48)continue;
          const point=(u,y,v)=>P.xyz(q.mx+cos(q.t)*u+sin(q.t)*v,y,q.mz-sin(q.t)*u+cos(q.t)*v);
          elevation(batch,h,{point,role:'wall-'+i,length:q.l,eave,
            terrain:[terrain[i],terrain[(i+1)%terrain.length]]});
        }
      });
      return {garden:true,surface(name,c,...args){
        if(name!=='wall'&&!(name==='oak'&&c===options.wall))return false;
        walls.push(args);
        return true;
      }};
    }
    const [,street,,originalTag]=source.lots[id]??[];
    const site=network?.sites?.get(id);
    const model=site?.level==='L1'?site.model:null;
    const tag=model?.tag??originalTag;
    const selected=network?.includes(id);
    if(!selected&&F?.s?.length)return;
    // Keep fitted doors. On unsurveyed wings use the numeric frontage
    // instead of orienting toward the nearest road behind the property.
    const target=!selected&&model?.front;
    const direction=F?.t??(target?Math.atan2(target[0]-x,target[1]-z)-a:entranceBearing(p,roads));
    const eligible=axes.map((q,i)=>({...q,i,score:cos(q.t-direction)+min(q.l,10)*.049}))
      .filter(q=>!shared.includes(q.i)&&q.l>=2.5).sort((a,b)=>b.score-a.score);
    // Check clearance at the lower end of the candidate wall. On
    // hillside terraces the road-facing eaves can sit below head height.
    const usable=eligible.filter(({i})=>eave-min(terrain[i],terrain[(i+1)%terrain.length])>=2.28);
    const design=selected&&fronts[id];
    const front=selected?network.front(p,design?eligible.filter(q=>q.i===design.edge):usable.length?usable:eligible):eligible[0];
    if(design&&!front)throw Error('Missing exposed frontage '+id);
    // A connected curved wing can have no exposed wall long enough
    // for a standard bay. Follow its facets without inventing a street door.
    if(selected&&!front&&shared.length&&axes.length>8){
      for(const [i,q] of axes.entries()){
        if(shared.includes(i)||q.l<.5)continue;
        const {box,pane}=toolsFor(batch,(u,h,v)=>P.xyz(q.mx+cos(q.t)*u+sin(q.t)*v,h,q.mz-sin(q.t)*u+cos(q.t)*v));
        const low=min(terrain[i],terrain[(i+1)%terrain.length])-.16;
        box('ashlar',0x8a8074,0,(.44+low)/2,0,q.l,.44-low,.09);
        box('enamel',0x756c61,0,eave-.19,0,q.l,.13,.11);
        if(q.l>1.4&&eave>2.3){
          box('joinery',0x54483a,0,eave-.79,.035,q.l-.19,.74,.09);
          pane('glass',0x5c7781,0,eave-.79,.086,q.l-.30,.61);
          box('plain',0xcac1af,0,eave-1.19,.07,q.l-.12,.08,.18);
        }
      }
      return {garden:true,surface(name,c,A,B,C,D,shade){
        if(name!==mat&&name!=='oak'&&name!=='wall')return false;
        const roof=name===mat;
        batch.quad(roof?'standing':'render',roof?sampledTone??0xb4b5ad:0xd9c8aa,A,B,C,D,shade);
        return true;
      }};
    }
    if(!front||!selected&&front.score<.15)return;
    const end=abs(sin(front.t))>.707;
    const width=end?d:w,depth=end?w:d;
    const house=resolveProperty({id,year:2026,width,depth,eave,tag,hip:hip<.95,end,sampledTone},{changes:renovations.get(id)});
    // A shop, office or oversized wing needs an elevation on the
    // surveyed shell, without a residential assignment in the catalogue.
    const publicFront=selected&&(!house||['commercial','office'].includes(tag));
    if(!house&&!publicFront)return;
    const h=publicFront||design?{id,year:2026,wallTone:options.wall,tone:sampledTone??0x89776c,
      origin:{},parts:{frame:'graphite',wall:'render',base:.18,material:'standing'}}:
      house;
    if(selected){
      // Reconcile the entrance with the available frontage. Keep observed
      // pigment, opening count and roof finish independent of building type.
      if(sarisById.has(id)){
        const finish=sarisFinish(sarisById.get(id));
        Object.assign(h.parts,finish.parts);
        h.wallTone=finish.wallTone;
        if(!sampledTone){h.tone=finish.tone;h.origin.tone='saris/'+id}
      }
      const spec=F?.s??[];
      if(spec[0]){h.wallTone=spec[0];h.origin.wallTone='frontage/'+id}
      if(spec[4])h.parts.frame=spec[4]===0xffffff?'white':'oak';
      if(spec[5])h.parts.bays=spec[5];
      if(spec[2])h.parts.levels=spec[2];
      if(h.parts.entry==='side'||h.parts.passage)h.parts.entry=sample(id,'hand')<.5?'left':'right';
      // An attached wing may have far less exposed wall than its box.
      if(h.parts.passage&&front.l<7.5){h.parts.passage=false;h.parts.entry='middle'}
      if(h.parts.garage&&front.l<(h.parts.service?h.parts.bays*2.65:7.2))h.parts.garage=false;
      // Allow 2.40 m clear between the jambs plus the elevation's
      // 44 cm of framing. Fit fewer bays before narrowing a vehicle door.
      if(h.parts.garage||h.parts.passage){
        const capacity=Math.floor(front.l/2.84);
        if(capacity>=(h.parts.service?1:2))h.parts.bays=min(h.parts.bays,capacity);
        else {h.parts.garage=false;h.parts.passage=false}
      }
      if(publicFront){
        // Apartment blocks use a fitted elevation without a house plan.
        if(tag==='apartments'&&!design){
          // A low surveyed box can carry the legacy barn tint even
          // when its resolved facade is residential plaster.
          if(p.party&&!sarisById.has(id)){
            h.wallTone=inferredWallTone(id,h.year,h.parts.wall);
            h.origin.wallTone='inferred/palette';
          }
          h.parts.surround=inferredSurround(id);
          h.origin.surround='inferred/finish';
        }
        // Centre the doorway on compact low-rise blocks. Two bays place
        // it under one edge of the eaves on a sloping site.
        const compact=tag==='apartments'&&eave<3.2&&front.l>=5.4&&front.l<8;
        Object.assign(h.parts,{bays:compact?3:max(2,Math.round(front.l/3.1)),levels:max(1,Math.floor(eave/2.8)),
          entry:'middle',balcony:0,canopy:tag!=='farm_auxiliary',paired:tag!=='farm_auxiliary',projection:null});
      }
      // On steep ground choose the lower bay when a centred opening
      // would lose headroom underneath the surveyed roof overhang.
      const left=terrain[front.i],right=terrain[(front.i+1)%terrain.length];
      if(!h.parts.garage&&eave-max(left,right)<2.25&&abs(left-right)>.25)
        h.parts.entry=left<right?'left':'right';
      if(h.parts.service||publicFront)h.parts.planters=false;
      // Leave headroom under the canopy on low roofs and uphill approaches.
      if(eave/h.parts.levels-max(0,...terrain)<2.85)h.parts.canopy=false;
      if(h.parts.levels>1&&eave<5.1)h.parts.levels=1;
      // Only a usable upper floor can open onto a full-width balcony.
      if(h.parts.levels===1)h.parts.balcony=0;
    }
    if(design){
      h.wallTone=parseInt(design.render,16);
      h.parts.levels=design.windows.some(([,sill])=>sill>3)?2:1;
      h.parts.frame='white';
    }
    const side=h.parts.entry==='side'&&eligible.find(q=>abs(cos(q.t-front.t))<.52);
    if(!side&&h.parts.entry==='side')return;
    // Reject the fit before emitting any part when the available service
    // opening cannot clear the uphill end of the threshold.
    const doorFace=side||front;
    if(!selected&&eave-Math.max(terrain[doorFace.i],terrain[(doorFace.i+1)%terrain.length])<2.04)return;
    if(h.parts.passage&&front.l<7.5)return;
    if(h.parts.garage&&front.l<(h.parts.service?h.parts.bays*2.65:7.2))return;
    // The fitted roof always wins over the rectangular study's roof.
    const ridge=options.ridge;
    const hipped=ridge?ridge[1]||ridge[2]:hip<.95;
    // The actual roof generator uses the transverse axis for both
    // pitches. A wall along that axis carries a verge, not a gutter.
    const pitchedSoffit=!!network&&options.wallBottom!=null&&!ridge&&!options.group&&options.rise>=.25;
    const gableEnd=ridge&&ridge[0]==='z'?!end:end;
    const form=options.rise<.25?'flat':hipped?'hip':gableEnd?'end':'gable';
    h.parts.form=form;
    h.origin.form=ridge?'fitted/geo/ridges25':'fitted/geo/buildings';
    const walls=new Set();
    const record={...h,street,tag,fit:'inferred',outline:'geo/buildings',profile:'fitted',entrance:null};
    const local=(q,u,v)=>[q.mx+cos(q.t)*u+sin(q.t)*v,q.mz-sin(q.t)*u+cos(q.t)*v];
    const grid=(q,u,v)=>{
      const [X,Z]=local(q,u,v);
      return [x+X*cos(a)+Z*sin(a),z-X*sin(a)+Z*cos(a)];
    };
    const wall=q=>{
      const point=(u,y,v)=>{const [X,Z]=local(q,u,v);return P.xyz(X,y,Z)};
      const space=(u,v,w,d)=>{
        const [X,Z]=grid(q,u,v);
        return free({x:X,z:Z,w,d,a:q.t+a},id);
      };
      return {point,space,clear:(u,w,d)=>space(u,d/2,w,d)};
    };
    let entry;
    if(selected&&options.freeEave&&!surveyHeights.has(id)&&!F?.s?.[0]&&!design&&!ridge&&!sarisById.has(id)){
      const {point,clear}=wall(front);
      entry=fitEntry(h.parts,{length:front.l,eave,clear,
        terrain:[terrain[front.i],terrain[(front.i+1)%terrain.length]],
        fitThreshold:args=>network.threshold(id,publicFront,point,args)});
      if(entry)eave=entry.required;
    }
    for(const [i,q] of axes.entries()){
      if(shared.includes(i)||q.l<.48)continue;
      const role=i===front.i?'front':i===side?.i?'entry':'wall-'+i;
      const {point,clear,space}=wall(q);
      const onEntrance=selected?opening=>network.opening(record,opening,publicFront):undefined;
      if(options.wallBottom!=null&&!(design&&role==='front'))walls.add(i);
      const door=design&&role==='front'?buildFront(batch,network,id,point,q.l,publicFront):
        elevation(batch,h,{point,role,length:q.l,eave,onEntrance,
        gutter:!pitchedSoffit||hipped||abs(options.cross?cos(q.t):sin(q.t))<.94,wallBottom:options.wallBottom,
        fitThreshold:selected?args=>entry&&role==='front'?entry.fit:network.threshold(id,publicFront,point,args):undefined,
        terrain:[terrain[i],terrain[(i+1)%terrain.length]],clear});
      if(door)record.entrance=door.point;
      if(role!=='front')continue;
      record.camera=sight(point,q.l,eave+options.rise);
      // Allow a full metre beside the entrance or driveway. Layout remains
      // hypothetical even when the underlying house position is measured.
      if(!selected&&!h.parts.service&&!h.parts.garage&&!F&&q.l>7&&sample(id,'garden')<.46){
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
        const plantingSize={width:2.55,depth:1.05,height:form==='screen'?2.17:form==='hedge'?1.21:.55,compact:true};
        if(network)network.plant(rooted,id+'/shrub',form,plantingSize);
        else gardenShrub(plantFrame(batch,rooted),id+'/shrub',form,plantingSize);
        record.planting=form;
      }
    }
    if(!publicFront&&!design)records.push(record);
    // Use the exact triangles of the surveyed shell. Project the new finish
    // across all its faces without disturbing the archived daylight indices.
    const surface=(name,c,A,B,C,D,shade)=>{
      const roof=name===mat||selected&&name==='ceramic';
      if(!roof&&name!=='wall'&&!(name==='oak'&&c===options.wall))return false;
      if(roof)roofPatch(batch,h.parts.material,h.tone,A,B,C,D,shade);
      else batch.quad(h.parts.wall,h.wallTone,A,B,C,D,shade);
      return true;
    };
    function loftDoor(level,depth){
      const {box,pane}=toolsFor(batch,P.xyz);
      box('joinery',0x644632,0,level+1,depth+.044,1.12,2.04,.12);
      pane('glass',0x506677,0,level+1.25,depth+.11,.92,1.32);
      box('plain',0xcfc1a9,0,level+.04,depth+.12,1.24,.09,.26);
    }
    const flash=(x,z,level)=>stackFlashing(plantFrame(batch,P.xyz),x,z,level);
    return {surface,pitchedSoffit,walls,flash,loftDoor,entry,house:h,chimney:h.parts.chimney,garden:selected};
  }

  function historical(p,id,eave,base,fit,doors,layout,orient){
    const t=entranceBearing(p,roads);
    let turn=Math.round(t/(Math.PI/2))*Math.PI/2;
    // Both end-on entrances and access from a long courtyard occur in the
    // regional plans. No historical register identifies the yard side here.
    if(eave>=3&&sample(id,'court')<.48){
      const shortFront=abs(sin(turn))>.5?p.d<p.w*.72:p.w<p.d*.72;
      if(shortFront)turn+=(sin(t-turn)<0?-1:1)*Math.PI/2;
    }
    const end=abs(sin(turn))>.5;
    let h=resolveProperty({id,year:1955,width:end?p.d:p.w,depth:end?p.w:p.d,eave},{changes:renovations.get(id),...fit});
    if(!h)return false;
    let front=orient(p,id,turn,h);
    if(front==null&&!fit?.template&&!h.parts.service&&layout.endEntry){
      // Two tight side yards leave no approach. Try the short end with a
      // courtyard recipe that carries its door on the primary elevation.
      const yaw=p.w>p.d?(sin(t)>0?1:-1)*Math.PI/2:cos(t)>0?0:Math.PI;
      const alternate=resolveProperty({id,year:1955,width:min(p.w,p.d),depth:max(p.w,p.d),eave},{template:layout.endEntry});
      const face=orient(p,id,yaw,alternate);
      if(face!=null&&h.template!==alternate.template){front=face;h=alternate}
    }
    turn=front??turn;
    const {width,depth}=h;
    // Finish only after the entrance and footprint are fixed. Named
    // placements and dated changes take precedence over regional analogues.
    const options=layout.finishes?.[h.template];
    if(options&&!fit&&!renovations.has(id)){
      // Keep older single palettes stable. Separate choices let a porch
      // change without also picking a different roof or room arrangement.
      const groups=Array.isArray(options)?{'':options}:options;
      const changes=Object.entries(groups).map(([key,items])=>
        items[Math.floor(sample(id,key?'exterior/'+key:'exterior')*items.length)]).filter(Boolean);
      if(changes.length)h=resolveHouse({template:h.template,width,depth},{id,year:1955,changes});
    }
    const c=cos(turn),s=sin(turn);
    // Sample finish condition independently of shape and use. The palette
    // belongs to this dated settlement, never the canonical library model.
    const pick=(colors,key)=>colors[Math.floor(sample(id,key)*colors.length)];
    if(h.parts.wall==='joinery'&&fit?.paint==null&&layout.timber){
      h.wallTone=pick(layout.timber,'wall-age');h.origin.wallTone='inferred/timber';
    }
    applySashPalette(h,layout.sashes);
    if(h.parts.material==='shake'&&layout.shake){
      h.tone=pick(layout.shake,'roof-age');h.origin.tone='inferred/shake';
    }
    const point=(x,y,z)=>P.xyz(c*x+s*z,y,c*z-s*x);
    const clear=(transform,x,w,d)=>{
      const [u,,v]=transform(x,0,d/2),[U,,V]=transform(x,0,d/2+1);
      const a=p.a+turn;
      return free({x:p.x+cos(a)*u+sin(a)*v,z:p.z-sin(a)*u+cos(a)*v,
        w,d,a:a+Math.atan2(U-u,V-v)},id);
    };
    const onEntrance=({toe,out,drive,bed,point,width,steps,stairWidth})=>doors?.push({id,drive,bed,point,width,steps,stairWidth,ground:toe[1],
      toe:grid(toe[0],toe[2]),out:grid(out[0],out[2])});
    const result=placeHouse(batch,h,{point,terrain:H,height:eave,floor:base,clear,onEntrance,thresholdTerrain:surveySurface});
    P.rect(0,(eave+base)/2,0,p.w,eave-base,p.d);
    records.push({...h,fit:'inferred',outline:'historic layout',profile:'template',
      entrance:result.entrance?.point,camera:sight((x,y,z)=>point(x,y,z+depth/2),width,eave+result.rise)});
    return true;
  }
  return {fitted,historical};
}
