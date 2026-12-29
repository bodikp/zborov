import {spatial} from '../architecture/sites.js';
import {lawnSampler,marginWear} from './lawn.js';
import {patchNoise} from './catalog.js';

const {abs,hypot,max,min}=Math;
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

// Survey inputs in local metres. Absence of an observation does not imply
// a lawn. Only observed planting, trees, yards and wet banks seed vegetation.
// The terrain is sampled in render coordinates, including for rotated grids.
export function settlementCover({height,grid=(x,z)=>[x,z],noise=(x,z)=>patchNoise(x,z,1),
  beds=[],lawns=[],fields=[],trees=[],roads=[],water=[],shoreline,lots=[],verges=[],blocked}){
  const margins=spatial(verges);
  const park=lawns.length?lawnSampler(lawns,{height:0}):null;
  // Sample the same strip boundaries as the painted surface. Small
  // uncultivated margins and cut grass keep adjacent plots distinct.
  const crops=fields.length?spatial(fields.map(({ring,tone})=>{
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    return {inside:lawnSampler([ring],{height:0}),tone,
      x:(min(...xs)+max(...xs))/2,z:(min(...zs)+max(...zs))/2,
      w:max(...xs)-min(...xs),d:max(...zs)-min(...zs)};
  })):null;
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
    if(margins.hit(box,(_,m)=>m.cover(u,v)))return {...base,cover:'verge',cut:.67};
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
      let crop;
      crops.hit(box,(_,c)=>{
        if(!c.inside(u,v).cover)return false;
        crop=c;
        return true;
      });
      const density=(.28+.63*patch)*min(1,(road-.22)*1.8);
      if(crop)return {...base,cover:crop.tone<.48?'meadow':'rough',
        cut:.38+.6*crop.tone,density:density*(1-.68*crop.tone)};
      return {...base,cover:'verge',cut:.58,density:density*.6};
    }
    return {height:y};
  };
}
