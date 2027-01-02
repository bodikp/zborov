import {fieldCover} from './strips.js';
import {spatial} from '../architecture/sites.js';
import {lawnSampler,marginWear} from './lawn.js';
import {clamp,patchNoise} from './catalog.js';

const {abs,hypot,max,min}=Math;
// A continuous, weathered footway can be lighter than the carriageway.
// Use the common road finish where the evidence shows no regular joints.
export const sealedWalk={material:'asphalt',color:0x938f85};

// Use both sides of the built strip, including bends and changes of
// width. A centreline buffer would cover the gap between wheel tracks.
export function pavingEdges(sections){
  return sections.slice(1).flatMap((row,i)=>row.map((b,j)=>({a:sections[i][j],b,r:0})));
}

// Three's PlaneGeometry splits each cell from (0,1) to (1,0). Follow
// those triangles even where a refined survey grid changes its spacing.
export function terrainSampler(xs,zs,points){
  function cell(axis,x){
    let lo=0,hi=axis.length-1;
    while(hi-lo>1){
      const i=(lo+hi)>>1;
      if(axis[i]<=x)lo=i;
      else hi=i;
    }
    return lo;
  }
  const w=xs.length,h=i=>points.getY(i);
  return (x,z)=>{
    const i=cell(xs,x),j=cell(zs,z),k=j*w+i;
    const a=(x-xs[i])/(xs[i+1]-xs[i]),b=(z-zs[j])/(zs[j+1]-zs[j]);
    return a+b<=1?h(k)*(1-a-b)+a*h(k+1)+b*h(k+w)
      :h(k+1+w)*(a+b-1)+(1-a)*h(k+w)+(1-b)*h(k+1);
  };
}

function strips(lines,pad){
  return spatial(lines.map(({a,b,r=0})=>({a,b,r,
    x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,
    w:abs(a[0]-b[0])+2*(r+pad),d:abs(a[1]-b[1])+2*(r+pad)})));
}
function clearance(index,box){
  let nearest=Infinity;
  index.hit(box,({x,z},{a,b,r})=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1];
    const t=max(0,min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
    nearest=min(nearest,hypot(u-t*dx,v-t*dz)-r);
    return false;
  });
  return nearest;
}

// Offsets from the water mesh in metres. The strip disappears below
// sloping ground before the outer edge of its reserved envelope.
export function waterProfile(points,radius,datum=0,pad=6){
  const index=strips(points.slice(1).map((b,i)=>({a:points[i],b,r:radius})),pad);
  return (x,z,y)=>{
    let edge=pad,rise=pad;
    index.hit({x,z,w:0,d:0},(_,{a,b,r})=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1];
      const t=max(0,min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
      const d=hypot(u-t*dx,v-t*dz)-r;
      if(d<edge){
        edge=d;
        rise=y-(a[2]+t*(b[2]-a[2])-datum);
      }
      return false;
    });
    return {edge,rise};
  };
}

// The first two points are the threshold and its outward approach.
// Allow extra turning room where a loaded cart leaves the narrow run.
// The same metre-scale falloff drives exposed soil and worn grass.
export function entranceAprons(access){
  const aprons=[];
  for(const {points,width,drive,unresolved} of access){
    if(unresolved||points.length<2)continue;
    const [x,z]=points[1];
    const r=width*(drive?1.53:1.76);
    aprons.push({x,z,r,w:2*r,d:2*r,pressure:drive?1:.83});
    if(drive)for(let i=2;i<points.length-1;i++){
      const [x,z]=points[i];
      aprons.push({x,z,r:r*.82,w:2*r,d:2*r,pressure:.73});
    }
  }
  return aprons;
}

export function apronWear({x,z,r,pressure},u,v){
  const distance=hypot(u-x,v-z);
  if(distance>=r)return 0;
  const scatter=.36*(patchNoise(u,v,1.12,71)-.5);
  const t=clamp((1-distance/r)*(1.21+scatter));
  return pressure*t*t*(3-2*t);
}

// Survey inputs in local metres. Absence of an observation does not imply
// a lawn. Only observed planting, trees, yards and wet banks seed vegetation.
// The terrain is sampled in render coordinates, including for rotated grids.
export function settlementCover({height,grid=(x,z)=>[x,z],noise=(x,z)=>patchNoise(x,z,1),
  beds=[],aprons=[],lawns=[],fields=[],crops=fields.length?fieldCover(fields):null,trees=[],roads=[],water=[],shoreline,lots=[],verges=[],blocked,openLawn}){
  const margins=spatial(verges);
  const park=lawns.length?lawnSampler(lawns,{height:0}):null;
  const work=spatial(aprons);
  const bands=spatial(beds.map(([x,z])=>({x,z,w:14,d:14})));
  const canopy=spatial(trees.map(({x,z,h})=>({x,z,w:h,d:h,r:max(1,h*.46)})));
  const yards=spatial(lots.map(({at:[x,z],width,depth,yaw=0})=>({
    x,z,w:width+14,d:depth+14,halfX:width/2,halfZ:depth/2,c:Math.cos(yaw),s:Math.sin(yaw)
  })));
  const banks=strips(water,4),lanes=strips(roads,2);
  return (x,z)=>{
    const [u,v]=grid(x,z),box={x:u,z:v,w:.48,d:.48,a:0};
    const y=height(x,z);
    if(!Number.isFinite(y))return;
    const shore=shoreline?.(u,v,y);
    // A transformed point on the last wet centimetres can round to either
    // side of the strip. Keep the root clear of that seam.
    if(shore&&shore.edge<=.05&&shore.rise<=.045)return {height:y};
    const bank=shore?max(shore.edge,shore.rise-.045):clearance(banks,box);
    if(bank<0||blocked?.(box))return {height:y};
    const road=clearance(lanes,box);
    if(road<.22)return {height:y};
    let nearest=Infinity,shade=0,trunk=Infinity;
    if(yards.hit(box,(_,lot)=>{
      const dx=u-lot.x,dz=v-lot.z;
      const a=abs(dx*lot.c-dz*lot.s)-lot.halfX,b=abs(dx*lot.s+dz*lot.c)-lot.halfZ;
      nearest=min(nearest,hypot(max(a,0),max(b,0)));
      return a<.25&&b<.25;
    }))return {height:y};
    bands.hit(box,(_,b)=>{nearest=min(nearest,hypot(u-b.x,v-b.z));return false});
    if(canopy.hit(box,(_,t)=>{
      const d=hypot(u-t.x,v-t.z);
      trunk=min(trunk,d);
      shade=max(shade,1-d/t.r);
      return d<.28;
    }))return {height:y};
    const patch=noise(x*.79,z*.79),wet=noise(x*.18,z*.18);
    const base={height:y-.005,moisture:wet,shade};
    if(bank<4){
      if(!shore)return {...base,cover:'bank',moisture:.94,density:min(1,4-bank)};
      // Bank toes support reeds. On a steep bank a few metres inland
      // can already be a dry roadside verge.
      const damp=.58*wet+.42*patch;
      const vigour=max(0,min(1,3*(damp-.25)-.19*bank));
      const density=min(1,4-bank,bank*8)*(.24+.76*vigour);
      if(shore.rise>.58+1.94*damp||vigour<.27)
        return {...base,cover:'verge',cut:.47+.75*wet,density};
      return {...base,cover:'bank',moisture:.55+.43*vigour,cut:.28+.81*vigour,density};
    }
    base.wear=marginWear(x,z,min(road-.22,trunk-.28));
    work.hit(box,(_,site)=>{base.wear=max(base.wear,apronWear(site,u,v));return false});
    let verge=false;
    if(margins.hit(box,(_,m)=>{
      const kind=m.sample(u,v);
      if(kind==='verge')verge=true;
      return kind==='paving'||kind==='bed';
    }))return {height:y};
    if(verge)return {...base,cover:'verge',cut:.67};
    const lawn=park?.(u,v);
    if(lawn?.cover)
      return {...base,cover:'lawn',wear:max(base.wear,lawn.wear),density:.25+.66*patch,cut:.54+.19*wet};
    if(nearest<6.8){
      const edge=nearest<1.55;
      const wild=nearest>3.8&&road>1.75&&wet>.62&&shade<.35;
      return {...base,cover:wild?'meadow':edge||patch>.71?'yard':'lawn',
        density:min(1,(6.8-nearest)/2)*(.55+.45*patch),cut:(edge?1:.88)*(.81+.32*patch)};
    }
    if(road<1.75&&(shade>.1||nearest<9))
      return {...base,cover:'verge',density:min(.9,1.75-road),cut:.64};
    if(shade>.1)return {...base,cover:'forest',density:min(.85,shade*2)};
    if(crops){
      const crop=crops(u,v);
      const density=(.28+.63*patch)*min(1,(road-.22)*1.8);
      if(crop?.coverage>.5){
        const {phase,vigour,tone,swath}=crop;
        const row=.5+.5*Math.cos(2*Math.PI*phase);
        const stand=crop.coverage*min(1,.32+.86*vigour)*row;
        return {...base,stand,cover:tone<.48?'meadow':'rough',
          cut:(.46+.62*tone)*(.52+.87*swath),
          density:min(1,(.42+.78*swath)*(.72+.48*patch))*min(1,(road-.22)*1.8)};
      }
      return {...base,cover:'verge',cut:.58,density:density*.6};
    }
    // Fill otherwise unclassified turf only after testing paths, paving,
    // buildings, water and planted areas. Keep open grass short and sparse.
    if(road>.72&&openLawn?.(x,z))
      return {...base,cover:'lawn',density:.24+.5*patch,cut:.55+.22*wet};
    return {height:y};
  };
}
