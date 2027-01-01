// Survey-frame metres. A street owns both its render strips and the edges
// used by property access. Survey widths and fitted sections win over class.
import {add,sub,mix,mag,unit,perp,dot,distance,segment,intersects,nearby} from '../architecture/site-plan.js';
import {sealedWalk} from './settlement.js';

const {abs,min,max,ceil}=Math;
export const streetWidths={primary:7.3,secondary:6.7,tertiary:5.9,residential:5.25,
  service:3.4,track:2.8,footway:1.55,cycleway:2,path:1.1,steps:1.7,pedestrian:6};
const surfaces={
  asphalt:'asphalt',paved:'asphalt',sett:'court',cobblestone:'court',paving_stones:'crossing',
  concrete:'paving',concrete_plates:'paving',gravel:'gravel',fine_gravel:'gravel',
  compacted:'gravel',unpaved:'gravel',dirt:'gravel',ground:'gravel'
};
const colours={asphalt:0x676666,paving:0xc4b8a7,court:0xa99e8d,crossing:0xb4a999,gravel:0xa69980};
export function streetNetwork(ways,{widths={},colours:palette={},overrides={},year=2026}={}){
  const lanes=[],walks=[],water=[];
  const streets=ways.map((input,index)=>{
    const way={...input,...overrides[input.id]};
    const {id,kind,points,surface}=way;
    const foot=['footway','path','steps','cycleway'].includes(kind);
    const width=way.width??widths[kind]??streetWidths[kind];
    if(!(width>0&&Number.isFinite(width))||points.length<2||
       points.some(p=>p.length!==2||!p.every(Number.isFinite))||
       (way.widths&&(way.widths.length!==points.length-1||!way.widths.every(v=>v>0&&Number.isFinite(v)))))
      throw Error('Invalid street section '+id);
    const material=way.material??(Object.hasOwn(surfaces,surface)?surfaces[surface]:null)??(kind==='stream'?'basinWater':
      kind==='track'||kind==='path'||year<1960?'gravel':kind==='pedestrian'?'court':foot?'paving':'asphalt');
    const color=way.color??(foot&&!way.crossing&&material==='asphalt'?sealedWalk.color:palette[material]??colours[material]);
    const segments=[];
    if(!way.exclude)for(let i=1;i<points.length;i++){
      const span=segment(points[i-1],points[i],(way.widths?.[i-1]??width)/2,id);
      segments.push(span);
      (kind==='stream'?water:foot?walks:lanes).push(span);
    }
    return {...way,index,width,material,color,foot,segments};
  });
  return {streets,lanes,walks,water,joins:bendJoins(streets)};
}

// A survey can split an otherwise continuous lane at a bend. Cut both
// ends on the same bisector, also for the shoulder and paint. Only match
// real shared nodes with two compatible arms. Keep T junctions, changes
// of width, short stubs, bridges and custom intersection planes intact.
function bendJoins(streets){
  const nodes=new Map(),joins=new Map();
  for(const w of streets){
    if(w.foot||w.kind==='stream')continue;
    for(const [i,p] of w.points.entries()){
      const key=p.join(',');
      if(!nodes.has(key))nodes.set(key,[]);
      const list=nodes.get(key);
      if(i)list.push({w,p,sign:-1,arm:sub(w.points[i-1],p)});
      if(i+1<w.points.length)list.push({w,p,sign:1,arm:sub(w.points[i+1],p)});
    }
  }
  for(const list of nodes.values()){
    if(list.length!==2)continue;
    const [a,b]=list;
    if(a.w===b.w||a.w.width!==b.w.width||a.w.material!==b.w.material||
      list.some(({w,arm})=>w.exclude||w.bridge||w.widths||w.join===false||mag(arm)<w.width))continue;
    if(dot(unit(a.arm),unit(b.arm))>0)continue;
    for(const [self,other] of [[a,b],[b,a]]){
      const direction=unit(sub(unit(self.arm),unit(other.arm)));
      if(!joins.has(self.w.points))joins.set(self.w.points,new Map());
      joins.get(self.w.points).set(self.p,perp(direction).map(x=>x*self.sign));
    }
  }
  return joins;
}

// Project a soft contact on turf beside the actual walk. The ground map
// takes the deepest occlusion, so extra vertices do not darken bends.
export function walkContact(walks){
  return {shadeGround(shade){
    for(const {a,b,r} of walks){
      if(r>1.5)continue;
      const offset=perp(unit(sub(b,a)));
      for(const side of [-r,r])shade(add(a,offset,side),add(b,offset,side),.58,.53);
    }
  }};
}

// The same mitre is used at both sides of a bend. Limit extensions at
// hairpins. A fitted bridge can supply a perpendicular end plane.
export function streetStrip(line,width,y,material,color,quad,{offset=0,endNormal,across=()=>1,step=1.6,raised=false,joins}={}){
  let prev;
  for(let i=0;i<line.length;i++){
    const p=line[i];
    let a=i?perp(unit(sub(p,line[i-1]))):[0,0];
    let b=i+1<line.length?perp(unit(sub(line[i+1],p))):[0,0];
    if(endNormal&&i===0)b=endNormal(p)??b;
    if(endNormal&&i===line.length-1)a=endNormal(p)??a;
    const join=!endNormal&&joins?.get(line)?.get(p);
    const normal=join||add(a,b),f=join?1/max(.7,dot(join,add(a,b))):1/max(.55,1+dot(a,b));
    const ends=[offset-width/2,offset+width/2].map(d=>add(p,normal,d*f));
    if(prev){
      const n=ceil(mag(sub(p,line[i-1]))/step),count=across(...p,width);
      function sample(j,k){
        const [x,z]=mix(mix(prev[0],ends[0],k/n),mix(prev[1],ends[1],k/n),j/count);
        return [x,y,z];
      }
      for(let k=0;k<n;k++)for(let j=0;j<count;j++)
        quad(material,color,sample(j,k),sample(j+1,k),sample(j+1,k+1),sample(j,k+1));
      // Close the two exposed risers on the same grade as the top.
      // Keep the underlying surface continuous to avoid coplanar overlays.
      if(raised){
        const bottom=([x,,z])=>[x,-.04,z];
        function side(a,b){
          quad('masonryBase',0x887e70,a,b,bottom(b),bottom(a));
        }
        for(let k=0;k<n;k++){
          side(sample(0,k+1),sample(0,k));
          side(sample(count,k),sample(count,k+1));
        }
      }
    }
    prev=ends;
  }
}

// Emit a complete cross-section using the caller's terrain/material adapter.
// Heights are local offsets above the terrain, never absolute elevations.
export function surfaceBands(way,strip,{shoulder=.26,base=.022,gravel=0x968d7f,markings=[]}={}){
  if(way.exclude||way.kind==='stream')return;
  const {points,width,material,color,foot}=way;
  if(way.crossing){
    // The crossing is its own mapped way. Respect the finish underneath
    // the paint and keep the centre refuge clear on divided roads.
    const a=points[0],b=points.at(-1),axis=unit(sub(b,a)),side=perp(axis);
    const length=mag(sub(b,a)),refuge=way.crossing.refuge;
    strip(points,width,.093,material,color);
    if(refuge){
      const centre=mix(a,b,.5);
      strip([add(centre,axis,-.88),add(centre,axis,.88)],width+.2,.101,'paving',0xc8b9a6);
    }
    for(let i=.8;i<length-.5;i+=.9){
      if(refuge&&abs(i-length/2)<1.1)continue;
      const p=add(a,axis,i),r=width*.45;
      strip([add(p,side,-r),add(p,side,r)],.44,.114,'stripe',0xe6e2d8);
    }
    return;
  }
  const height=way.height??(foot ? .094 : way.kind==='primary' ? .05 : way.kind==='service' ? .029 : .041);
  if(!foot&&shoulder)strip(points,width+2*shoulder,base,'gravel',gravel);
  strip(points,width,height,material,color);
  for(const offset of markings)strip(points,.12,height+.012,'stripe',0xefe9da,offset);
}

// Preserve the full surveyed alignment when it exists. A numeric suggestion
// is only a corridor. Refit each station to the actual edge and reject pieces
// that drift from it or cross another road, water, walls or protected works.
export function pavementRuns(streets,proposals,fitted=[],protectedWay=()=>false){
  const fixed=new Set(fitted.map(r=>r.way));
  const result=fitted.map(r=>{
    const street=streets.find(w=>w.id===r.way&&mag(sub(w.points[0],r.origin))<.01);
    if(!street)throw Error('Missing fitted pavement alignment '+r.way);
    return {...r,street};
  });
  for(const street of streets){
    const {id:way}=street;
    if(street.exclude||street.foot||street.kind==='stream'||street.inferSidewalk===false||fixed.has(way)||protectedWay(street)||!proposals[way])continue;
    const sections=proposals[way];
    const {width,verge=0}=sections[0];
    const spans=sections.flatMap(({points})=>points.slice(1).map((p,i)=>segment(points[i],p)));
    for(const side of [-1,1])result.push({street,way,side,width,verge,
      start:0,end:Infinity,accept:p=>nearby(p,spans,.85).some(q=>distance(p,q.a,q.b)<.85)});
  }
  return result;
}

 // Follow the same variable-width lane as the road surface. Use a
 // shared cross-section at every bend and drop both ends to road level.
export function buildPavements(runs,{roads,walls,walks,paths=[],access=[],atHeight,
    top,recordPaving,quad,part,kerb='stone',base=.03,blocked}){
   // A dropped kerb has only a few centimetres of clearance. At a
   // terrain break a chord between two supported vertices can cut through
   // the ground. Split inferred runs there rather than floating a slab.
   function supported(a,b){
     const v=atHeight(a,0)[1],w=atHeight(b,0)[1]
     if(abs(v-w)>.24*mag(sub(a,b)))return false
     return [.25,.5,.75].every(t=>abs(atHeight(mix(a,b,t),0)[1]-v-(w-v)*t)<base*.65)
   }
   const footways=[]
   const drives=paths.filter(p=>p.r>1)
   const landings=access.filter(e=>!e.drive&&e.line&&e.toe)
   for(const {way,street,side,start,end,width,verge=0,accept} of runs){
     const {width:w,points:pts,widths,index}=street
     const dirs=pts.slice(1).map((p,i)=>unit(sub(p,pts[i])))
     const stations=pts.map((p,i)=>{
       const a=dirs[i-1]??dirs[i],b=dirs[i]??a
       const normal=perp(unit(add(a,b)))
       const radius=((widths?.[i-1]??widths?.[i]??w)+(widths?.[i]??widths?.[i-1]??w))/4
       const offset=r=>add(p,normal,side*(radius+verge+r)/max(.85,dot(normal,perp(a))))
       return [offset(.03),offset(.18),offset(width)]
     })
     let s=0,chain=[]
     function finish(){
       const length=chain.length?chain.at(-1).s-chain[0].s:0
       // An isolated bit of inferred paving shorter than one frontage is
       // more likely a clipping artefact. Keep short surveyed links.
       if(length<(accept?20:6)){chain=[];return}
       const run=[]
       part?.(way)
       for(const [i,row] of chain.entries()){
         const {centre,cut}=row
         let ramp=min(1,(row.s-chain[0].s)/1.6,(chain.at(-1).s-row.s)/1.6)
         for(const d of drives)ramp=min(ramp,max(0,distance(centre,d.a,d.b)-d.r-.12))
         // Blend the public paving down to the doorstep when the
         // stair ends on it. Restore kerb height beyond the landing.
         for(const e of landings){
           if(abs(e.toe[0]-centre[0])>width+2||abs(e.toe[1]-centre[1])>width+2)continue
           const gap=distance(e.toe,cut[0],cut[2])-e.width/2
           if(gap<1)ramp=min(ramp,.22+.78*max(0,gap))
         }
         const h=base+.087*ramp
         row.points=[atHeight(cut[0],-.06),atHeight(cut[0],h),atHeight(cut[1],h),
           atHeight(cut[2],h-.017*ramp),atHeight(cut[2],-.06)]
         if(!i)continue
         const prev=chain[i-1],span=segment(prev.centre,centre,width/2,index)
         walks.push(span);run.push(span)
         for(let j=0;j<4;j++){
           const a=prev.points,b=row.points
           const face=[a[j],b[j],b[j+1],a[j+1]]
           if(side>0)face.reverse()
           if(j===1||j===2){top?.(...face);recordPaving?.('walk/'+way,...face)}
           quad(['plain',kerb,'paving','plain'][j],[0x978e7f,0xbfb5a4,0xb1a795,0x736757][j],...face)
         }
       }
       footways.push({way,length,run,inferred:!!accept})
       chain=[]
     }
     for(let i=1;i<pts.length;i++){
       const len=mag(sub(pts[i],pts[i-1])),count=Math.ceil(len/.55)
       const lanes=nearby(pts[i],roads,len+8).filter(q=>q.id!==index)
       const obstacles=nearby(pts[i],walls,len+8).concat(lanes)
       for(let j=i===1?0:1;j<=count;j++){
         const t=j/count,station=s+len*t
         if(station<start||station>end)continue
         const cut=stations[i].map((p,k)=>mix(stations[i-1][k],p,t))
         const centre=mix(cut[0],cut[2],.5)
         const span=segment(chain.at(-1)?.centre??centre,centre,width/2)
         if((accept&&(!accept(centre)||blocked?.(span)||!supported(cut[1],cut[2])||
            (chain.length&&!supported(chain.at(-1).cut[1],cut[2]))))||obstacles.some(q=>intersects(q,span))){finish();continue}
         if(chain.length){
           const prev=chain.at(-1).cut
           if(cut.some((p,k)=>dot(dirs[i-1],sub(p,prev[k]))<.001)){finish();continue}
         }
         chain.push({centre,cut,s:station})
       }
       s+=len
     }
     finish()
   }
   return footways
}

// Keep the survey axis and pitch. A mapped lane may be narrower or
 // offset from the photographed road. Trim to the named carriageway
 // across the full stripe length so paint cannot run onto a verge.
export function stripeCrossings(crossings,{roads,streets,atHeight,quad,recordPaving}){
   for(const [street,first,last,width,observed,condition] of crossings){
     const along=unit(sub(last,first)),across=perp(along),n=Math.ceil(width/.32)
     const lanes=nearby(mix(first,last,.5),roads,14).filter(q=>streets[q.id].name===street)
     const length=mag(sub(last,first))
     const inside=t=>{
       for(let j=0;j<=n;j++){
         const p=add(add(first,along,t),across,width*(j/n-.5))
         if(!lanes.some(q=>distance(p,q.a,q.b)<=q.r-.18))return false
       }
       return true
     }
     let lo=0,hi=length
     while(lo<hi&&!inside(lo))lo+=.05
     while(hi>lo&&!inside(hi))hi-=.05
     if(hi-lo<2)continue
     const a=add(first,along,lo),b=add(first,along,hi)
     const count=min(observed,Math.round(observed*(hi-lo)/length))
     const vertex=(t,j)=>{
       return atHeight(add(mix(a,b,t),across,width*(j/n-.5)),.034)
     }
     const color=condition==='faded'?0xaaa99f:0xe0ded2
     for(let i=0;i<count;i++)for(let j=0;j<n;j++){
       const start=2*i/(2*count-1),end=(2*i+1)/(2*count-1)
       const face=[vertex(start,j),vertex(start,j+1),vertex(end,j+1),vertex(end,j)]
       quad('plain',color,...face,.94)
       recordPaving?.('crossing/'+street+'/'+first,...face)
     }
   }
 }

// Batch-based towns can supply their actual property edges, trees and grade.
// Resolve drops after the entries have been fitted, before ground cover.
export function finishSidewalks(plan,corridors,{batch,height,sites,trees,paths,access,obstacles=[]}){
  const runs=pavementRuns(plan.streets,corridors);
  const walks=[];
  if(!runs.length)return {walks,footways:[]};
  const walls=[...obstacles];
  for(const {ring} of sites.values())for(let i=0;i<ring.length;i++)
    walls.push(segment(ring[i],ring[(i+1)%ring.length],.1));
  for(const {x,z} of trees)walls.push(segment([x,z],[x,z],.38));
  const roads=plan.streets.flatMap(w=>w.segments.map(q=>({...q,id:w.index})));
  const footways=buildPavements(runs,{roads,walls,walks,paths,access,kerb:'fieldstone',base:.065,
    atHeight:([x,z],h)=>[x,height(x,z)+h,z],part:id=>batch.part(id),
    quad:(...args)=>batch.quad(...args)});
  return {walks,footways};
}
