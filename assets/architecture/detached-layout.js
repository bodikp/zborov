// Geometry only. Metres in the frontage frame, +Z towards the road. The
// centre of the street wall is (0,0). Elevations are relative to that datum.
import {add,sub,dot,perp,mag,mix,project,distance,clearance,unit} from './site-plan.js';
import {fitRing} from './sites.js';

const {abs,min,max,atan,tan,PI}=Math;
const eps=1e-6;
const edges=ring=>ring.map((a,i)=>[a,ring[(i+1)%ring.length]]);
const area=ring=>edges(ring).reduce((n,[a,b])=>n+dot(perp(a),b),0)/2;
const rectangle=(x,z,w,d)=>[[x-w/2,z],[x+w/2,z],[x+w/2,z-d],[x-w/2,z-d]];
const range=(ring,k)=>[min(...ring.map(p=>p[k])),max(...ring.map(p=>p[k]))];
const clamp=(x,a,b)=>max(a,min(x,b));
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const span=(a,b,x)=>a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]);
const heightAt=([a,b],x)=>span(a,b,x);
function contains(ring,p){
 let inside=false;
 for(const [a,b] of edges(ring)){
  if(distance(p,a,b)<eps)return true;
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(p[1]-a[1])*(b[0]-a[0])/(b[1]-a[1]))inside=!inside;
 }
 return inside;
}
function separate(ring,a,b,r){
 return !contains(ring,a)&&!contains(ring,b)&&edges(ring).every(([u,v])=>clearance(a,b,u,v)>=r);
}
// Check the intervals cut by actual boundary crossings. A narrow notch can
// otherwise escape a corner or midpoint test on a concave plot.
function enclosed(parcel,a,b){
 if(!contains(parcel,a)||!contains(parcel,b))return false;
 const direction=sub(b,a),cuts=[0,1];
 for(const [u,v] of edges(parcel)){
  const normal=perp(sub(v,u)),denom=dot(direction,normal);
  if(abs(denom)<eps)continue;
  const t=dot(sub(u,a),normal)/denom;
  if(t>0&&t<1&&distance(mix(a,b,t),u,v)<eps)cuts.push(t);
 }
 cuts.sort((x,y)=>x-y);
 return cuts.every((t,i)=>!i||contains(parcel,mix(a,b,(t+cuts[i-1])/2)));
}
function validRing(ring){
 if(!Array.isArray(ring)||ring.length<3||!ring.every(point)||abs(area(ring))<.1)return false;
 const lines=edges(ring);
 return lines.every(([a,b],i)=>mag(sub(a,b))>eps&&lines.every(([u,v],j)=>
   i===j||abs(i-j)===1||abs(i-j)===lines.length-1||clearance(a,b,u,v)>eps));
}

// Project original wall vertices and the near road edge together. Keep a
// reversible frame so the same plan can be placed back in the map.
export function frontageFrame(ring,road,edge){
 if(!validRing(ring)||road!=null&&(!Array.isArray(road)||road.length!==2||!road.every(point)||
    mag(sub(...road))<eps))throw RangeError('Invalid survey geometry');
 const walls=edges(ring).map(([a,b],i)=>{
  if(area(ring)>0)[a,b]=[b,a];
  const origin=mix(a,b,.5),right=unit(sub(b,a)),out=perp(right);
  const toward=road&&sub(project(origin,...road),origin);
  const cost=road?mag(toward)+12*(1-dot(out,unit(toward)))-.45*min(mag(sub(b,a)),12):-mag(sub(b,a));
  return {origin,right,out,cost,edge:i,length:mag(sub(b,a))};
 });
 const wall=edge==null?walls.filter(w=>w.length>=3).sort((a,b)=>a.cost-b.cost)[0]:walls[edge];
 if(!wall)throw RangeError('No eligible street wall');
 const {origin,right,out}=wall;
 const local=p=>[dot(sub(p,origin),right),dot(sub(p,origin),out)];
 const footprint=ring.map(local);
 if(area(footprint)>0)footprint.reverse();
 const start=footprint.findIndex(([x,z])=>abs(z)<eps&&abs(x+wall.length/2)<eps);
 return {origin,yaw:Math.atan2(-right[1],right[0]),edge:wall.edge,local,
   map:([x,z])=>add(add(origin,right,x),out,z),
   footprint:footprint.slice(start).concat(footprint.slice(0,start)),road:road?.map(local).sort((a,b)=>a[0]-b[0])};
}

export function groundLevel(plan,x,z){
 return plan.slope*z+plan.crossfall*x;
}

// The aerial sampler and orthographic camera share this exact metric frame.
export function overheadFrame(footprint){
 const centre=i=>range(footprint,i).reduce((a,b)=>(a+b)/2);
 const cx=centre(0),cz=centre(1)+2;
 const size=Math.ceil(max(36,...footprint.map(([x,z])=>2*max(abs(x-cx),abs(z-cz))+9)));
 return {cx,cz,size};
}

// Offset each wall by a constant distance. Reject collapsed pockets,
// acute mitres and projections onto a neighbouring building or parcel.
export function detachedEaves(p){
 const ring=p.footprint;
 const normals=edges(ring).map(([a,b])=>unit(perp(sub(b,a))));
 for(const width of p.roof==='flat'?[.09]:[.38,.24,.12]){
  const rim=ring.map((q,i)=>{
   const a=normals[(i+ring.length-1)%ring.length],b=normals[i];
   return add(q,add(a,b),width/max(.05,1+dot(a,b)));
  });
  if(validRing(rim)&&edges(rim).every(([a,b],i)=>mag(sub(a,ring[i]))<2.4*width&&
    dot(sub(b,a),sub(ring[(i+1)%ring.length],ring[i]))>0&&enclosed(p.parcel,a,b)&&
    p.obstacles.every(o=>separate(o,a,b,.06))&&(!p.garage||separate(p.garage.ring,a,b,.06))))
   return {rim,width};
 }
 return {rim:ring,width:0};
}
const failure=(problem,...fields)=>({ok:false,problem,fields});
const numbers=['width','depth','plotWidth','plotDepth','plotCenter','setback','roadWidth','levels',
 'height','eave','pitch','doorX','entryInset','threshold','gate','driveGate','fenceHeight','slope','crossfall','bays'];
const fields=new Set([...numbers,'id','footprint','parcel','road','fence','garage','roof','axis','tree','trees','obstacles','windows','sources','entrySide','ridge','cover','outbuildings']);
const line=l=>Array.isArray(l)&&l.length===2&&l.every(point)&&l[1][0]-l[0][0]>.1;

// Same percentages as the shared surveyed-roof builder. A band narrows
// the main volume, with transverse roofs above the remaining wings.
function validRidge(r){
 if(!Array.isArray(r)||r.length<4||r.length>5||!['x','z'].includes(r[0]))return false;
 const [,a,b,offset,extra]=r;
 if(![a,b,offset].every(Number.isFinite)||a<0||b<0||a+b>100||offset<=0||offset>=100)return false;
 if(r.length===4)return true;
 if(!extra||typeof extra!=='object'||Object.keys(extra).some(k=>!['band','wings'].includes(k)))return false;
 const {band=[0,100],wings}=extra;
 return point(band)&&0<=band[0]&&band[0]<band[1]&&band[1]<=100&&Array.isArray(wings)&&
   wings.length>0&&wings.length<=8&&wings.every(w=>{
    if(!Array.isArray(w)||w.length!==7||!w.every(Number.isFinite))return false;
    const [l,r,u,v,near,far,height]=w;
    return l>=0&&r<=100&&r>l&&u>=0&&v<=100&&v>u&&near>=0&&far>=0&&near+far<=v-u&&height>0&&height<=100;
   });
}

// Optional metre cells classify visible cover, not ownership or access.
export function coverAt(cover,x,z){
 if(!cover)return '?';
 return cover.rows[Math.floor(z-cover.origin[1])]?.[Math.floor(x-cover.origin[0])]??'?';
}

// Compare a candidate walk with a strip from the wall to the street.
// The road itself and the first metre of roof shadow are poor evidence.
// A gate alone is insufficient: prefer a continuous approach over grass.
function approach(cover,toe,gate,street){
 const start=max(.8,toe[1]),end=min(street-.85,gate[1]+4);
 if(end<=start)return 0;
 const n=min(24,Math.ceil((end-start)*2));
 let sum=0;
 for(let i=0;i<n;i++){
  const z=start+(i+.5)*(end-start)/n;
  const x=z>=gate[1]?gate[0]:toe[0]+(gate[0]-toe[0])*(z-toe[1])/(gate[1]-toe[1]);
  for(const dx of [-.32,0,.32]){
   const c=coverAt(cover,x+dx,z);
   sum+=c==='p'?1:c==='b'?-1.7:c==='g'?-.55:0;
  }
 }
 return sum/(3*max(4,n));
}

// Dense green cells can represent a canopy, a hedge or deep shadow.
// Prefer the middle of a connected patch. Keep small, narrow patches
// low and leave unmarked lawn open. All clearances are in plan space.
function planting(plan,free,known,request){
 const {front,rear,left,right,setback,cover}=plan;
 const beds=[],trees=[],vegetation=[];
 const clear=(p,r)=>trees.every(q=>mag(sub(p,q))>=2.05+r)&&free(p,r);
 const addTree=p=>{
  if(!clear(p,2.05))return false;
  trees.push(p);return true;
 };
 if(known&&!known.every(addTree))return null;
 if(cover){
  const [x0,z0]=cover.origin;
  for(let i=0;i<cover.rows.length;i++){
   const z=z0+i+.5;
   if(z<rear)continue;
   for(let j=0;j<cover.rows[i].length;j++){
    const x=x0+j+.5;
    if(cover.rows[i][j]!=='b'||x<=left||x>=right||z>=heightAt(front,x))continue;
    let density=0;
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++)
     if(cover.rows[u]?.[v]==='b')density++;
    vegetation.push({p:[x,z],density});
   }
  }
  vegetation.sort((a,b)=>b.density-a.density);
  if(!known&&request!==false)for(const {p,density} of vegetation){
   if(density<4||trees.length>=(request?1:3))break;
   addTree(p);
  }
 }
 // A required tree gets first choice of space, ahead of optional shrubs.
 if(!known&&(!cover&&request!==false||request&&!trees.length)){
  const candidates=[[left+2.45,rear+2.6],[right-2.45,rear+2.6],[(left+right)/2,rear+2.5],
   [left+2.5,setback-2.5],[right-2.5,setback-2.5]];
  if(!candidates.some(addTree)&&request)return null;
 }
 for(const {p,density} of vegetation){
  if(density<2||beds.length>=24)break;
  if(beds.every(q=>mag(sub(p,q))>=1.48)&&clear(p,.91))beds.push(p);
 }
 if(!cover)for(let x=left+1.05;x<=right-.95;x+=1.7){
  const p=[x,heightAt(front,x)-1.28];
  if(clear(p,.91))beds.push(p);
 }
 return {tree:trees[0]??null,trees,beds};
}

function envelope(s,footprint,terrain){
 const [l,r]=range(footprint,0),[back,front]=range(footprint,1);
 if(s.ridge!=null&&(!validRidge(s.ridge)||s.axis&&s.axis!==s.ridge[0]))return failure('profile','axis','ridge');
 const axis=s.axis??s.ridge?.[0]??(r-l>front-back?'x':'z');
 const band=s.ridge?.[4]?.band??[0,100];
 const half=(axis==='x'?front-back:r-l)*(band[1]-band[0])/200;
 const high=max(...footprint.map(p=>terrain(...p)));
 const riseGuess=s.pitch!=null?half*tan(s.pitch*PI/180):s.roof==='flat'?0:min(3.8,half*.66);
 const levels=s.levels??((s.eave??(s.height??0)-riseGuess)>=5.65?2:1);
 const base=max(.42,high+.16,s.threshold??0);
 const preferred=base+levels*3.03;
 const ends=s.ridge&&(s.ridge[1]||s.ridge[2]?'hip':'gable');
 const roof=s.roof??ends??(s.pitch===0||s.height!=null&&s.eave!=null&&s.height===s.eave?'flat':'gable');
 if(ends&&ends!==roof)return failure('profile','ridge','roof');
 if(!['gable','hip','flat'].includes(roof)||!['x','z'].includes(axis)||![1,2].includes(levels))return failure('form','roof','axis','levels');
 if(s.pitch!=null&&(s.pitch<0||s.pitch>70))return failure('profile','pitch');
 // Solve the two independent dimensions. A third observation is a check.
 const fixed=s.pitch!=null?half*tan(s.pitch*PI/180):roof==='flat'?0:undefined;
 const eave=s.eave??(s.height==null?preferred:fixed!=null?s.height-fixed:min(preferred,s.height-.5));
 const height=s.height??(eave+(fixed??min(3.8,half*.66)));
 const pitch=s.pitch??atan((height-eave)/half)*180/PI;
 if(eave<high+1.7||eave<levels*2.42+max(0,s.threshold??0)||height>30||
    pitch<0||pitch>70||roof==='flat'&&abs(height-eave)>eps||roof!=='flat'&&height-eave<.25||
    fixed!=null&&abs(height-eave-fixed)>eps)return failure('profile','eave','height','pitch','levels','threshold');
 return {ok:true,axis,roof,levels,eave,height,pitch,base,...(s.ridge?{ridge:s.ridge}:{})};
}

function windowGrid(plan,entry,bays,windows){
 const {sill}=entry;
 const storey=(plan.eave-sill-.16)/plan.levels,h=min(1.42,storey-.89);
 return edges(plan.footprint).map(([a,b],i)=>{
  const len=mag(sub(a,b)),wall=[];
  for(let k=0;k<plan.levels;k++){
   const count=i===0?bays:Math.floor(len/3.35);
   const xs=i===0&&!k?windows:Array.from({length:count},(_,j)=>len*((j+.5)/count-.5));
   const y=sill+k*storey+min(1.48,storey-.28-h/2);
   for(const [j,x] of xs.entries()){
    if(!k&&i===entry.wall&&abs(x-entry.wallX)<1.5)continue;
    if(y-h/2<groundLevel(plan,...mix(a,b,.5+x/len))+.17)continue;
    wall.push({x,y,w:i?1.13:1.28,h,bayKey:k+'/'+j});
   }
  }
  return wall;
 });
}

// A side door opens onto the side of the top landing. The flight then
// follows that wall towards the road. Keep all stations in the site frame.
function sideDoors(ring,side,inset,windows){
 const wall=side>0?1:ring.length-1;
 const corner=ring[side>0?1:0],back=ring[side>0?2:ring.length-1];
 const axis=unit(sub(corner,back)),out=[side*axis[1],-side*axis[0]];
 const len=mag(sub(corner,back)),options=[];
 if(axis[1]<.85)return options;
 for(const d of inset!=null?[inset]:[1.25,len*.36,len*.62]){
  if(d<.86||d>len-.86)continue;
  const door=add(corner,axis,-d);
  const landing=1.32;
  const [x,z]=add(add(door,out,.74),axis,-landing/2);
  options.push({wall,side,door,axis,x,z,landing,wallX:side*(d-len/2),windows});
 }
 return options;
}

export function stepPoint({x,z,axis:[u,v]},across,along){
 return [x+across*v+along*u,z-across*u+along*v];
}

// Try only arrangements that can fit. Test walking and vehicle corridors
// before committing to the entrance, a secondary building or a planting bed.
export function layoutDetached(s={},limits=[]){
 if(!s||typeof s!=='object'||Array.isArray(s))return failure('geometry','input');
 for(const k of Object.keys(s))if(!fields.has(k))return failure('unknown',k);
 if(s.sources!=null&&(typeof s.sources!=='object'||Array.isArray(s.sources)||Object.entries(s.sources).some(
    ([k,v])=>!Object.hasOwn(s,k)||typeof v!=='string'||!v.trim())))return failure('source','sources');
 for(const k of numbers)if(k in s&&!Number.isFinite(s[k]))return failure('number',k);
 const {id='detached',slope=0,crossfall=0,roadWidth=5.6,outbuildings=[]}=s;
 if(!Array.isArray(outbuildings)||outbuildings.some(b=>!b||typeof b.id!=='string'||!b.id.trim()||
   !['garage','shed','farm_auxiliary'].includes(b.kind)||!validRing(b.ring)||
   !edges(b.ring).some(([a,c])=>mag(sub(a,c))>=.5)))return failure('geometry','outbuildings');
 if(s.obstacles!==undefined&&!Array.isArray(s.obstacles))return failure('geometry','obstacles');
 const obstacles=[...(s.obstacles??[]),...outbuildings.map(b=>b.ring)];
 const {cover}=s;
 if(cover!=null&&(!point(cover.origin)||!Array.isArray(cover.rows)||!cover.rows.length||
    cover.rows.some(r=>typeof r!=='string'||r.length!==cover.rows[0].length||!/^[?gpb]+$/.test(r))))
   return failure('geometry','cover');
 if(s.ridge!=null&&!validRidge(s.ridge))return failure('profile','ridge');
 if(typeof id!=='string'||!id.trim()||!Array.isArray(obstacles)||!obstacles.every(validRing)||
    s.parcel!=null&&!validRing(s.parcel)||s.footprint!=null&&!validRing(s.footprint))return failure('geometry','id','parcel','footprint','obstacles');
 if(s.road!=null&&!line(s.road)||s.fence!=null&&typeof s.fence!=='boolean'&&!line(s.fence)||
    s.tree!=null&&typeof s.tree!=='boolean'&&!point(s.tree))return failure('geometry','road','fence','tree');
 if(s.trees!==undefined&&(s.tree!==undefined||!Array.isArray(s.trees)||!s.trees.every(point)))
   return failure('geometry','tree','trees');
 const knownTrees=s.trees??(point(s.tree)?[s.tree]:null);
 const pinned=knownTrees??[];
 if(abs(slope)>.45||abs(crossfall)>.35||roadWidth<1||roadWidth>35)return failure('grade','slope','crossfall','roadWidth');
 const terrain=(x,z)=>groundLevel({slope,crossfall},x,z);
 const garageSpec=typeof s.garage==='object'?s.garage:{};
 if(!garageSpec||Array.isArray(garageSpec)||s.garage!=null&&!['boolean','object'].includes(typeof s.garage)||
    Object.entries(garageSpec).some(([k,v])=>!['width','depth','x','z'].includes(k)||!Number.isFinite(v)))
   return failure('garage','garage');
 const gw=garageSpec.width??3.9,gd=garageSpec.depth??5.7;
 const required=!!s.garage||s.driveGate!=null;
 if(gw<3.4||gd<4||gw>12||gd>15)return failure('garage','garage','driveGate');
 const knownFence=Array.isArray(s.fence)?s.fence:null;
 const parcelFront=s.parcel&&edges(s.parcel).map(([a,b])=>a[0]<b[0]?[a,b]:[b,a])
   .filter(([a,b])=>a[0]<=0&&b[0]>0).sort((a,b)=>heightAt(b,0)-heightAt(a,0))[0];
 const fixedLine=knownFence??parcelFront;
 // Recessed entrances may sit behind a forward wing. With no front edge
 // evidence leave space beyond the furthest projection of the building.
 const projection=s.footprint?range(s.footprint,1)[1]:0;
 const skew=s.road?(s.road[1][1]-s.road[0][1])/(s.road[1][0]-s.road[0][0]):0;
 // Leave a narrower verge if the usual parallel boundary would run
 // through a projecting wing. Never move the measured street edge.
 const kerb=s.road&&heightAt(s.road,0);
 const reach=s.footprint?max(...s.footprint.map(([x,z])=>z-skew*x)):0;
 const setback=s.setback??(fixedLine?heightAt(fixedLine,0):s.road?max(.5,min(7,kerb-2.4),min(kerb-.2,reach+.55)):
   max(projection+1,clamp((s.plotDepth??26)-6,.8,5.5)));
 const bounds=s.parcel&&range(s.parcel,0);
 const available=s.plotWidth??(bounds?bounds[1]-bounds[0]:knownFence?knownFence[1][0]-knownFence[0][0]:undefined);
 const extent=s.parcel?range(s.parcel,1)[0]:s.plotDepth!=null?setback-s.plotDepth:undefined;
 const centre=s.plotCenter??(bounds?(bounds[0]+bounds[1])/2:knownFence?mix(...knownFence,.5)[0]:null);
 const space=centre==null?(available??21)-(required?gw+3:2):(available??20)-2*abs(centre)-1.2;
 const room=fixedLine?2*min(-fixedLine[0][0],fixedLine[1][0])-1.2:Infinity;
 // Incomplete vertical surveys can constrain the missing horizontal span.
 const gradient=s.pitch>0?tan(s.pitch*PI/180):0;
 const band=s.ridge?.[4]?.band??[0,100];
 const spanLimit=gradient&&s.height!=null?
   200*(s.height-(s.eave??((s.levels??1)*2.6+max(.35,s.threshold??0))))/(gradient*(band[1]-band[0])):Infinity;
 const spanKnown=gradient&&s.height!=null&&s.eave!=null;
 const depthGuess=min(12,-(extent??-13)-1);
 // A known parking position constrains an inferred house on either side.
 // Never shrink a surveyed footprint or a supplied wall to make it fit.
 const driveWidth=min(gw-.44,2.9);
 const parkingLimit=garageSpec.x!=null&&(garageSpec.z??0)<gd?
   2*abs(garageSpec.x)-gw-.4:s.driveGate!=null?
   2*abs(s.driveGate)-(s.garage?gw:driveWidth)-.4:Infinity;
 const widthGuess=clamp(min(space,room,parkingLimit),3.6,10);
 const ridge=s.axis??s.ridge?.[0]??(spanKnown&&s.width!=null&&s.depth==null&&abs(s.width-spanLimit)>eps?'x':
   spanKnown&&s.depth!=null&&s.width==null&&abs(s.depth-spanLimit)>eps?'z':
   (s.width??widthGuess)>(s.depth??depthGuess)?'x':'z');
 const infer=(preferred,axis)=>ridge!==axis?preferred:spanKnown?spanLimit:min(preferred,spanLimit);
 const centres=Array.isArray(s.windows)&&s.windows.every(Number.isFinite)?s.windows:[];
 const width=s.width??(s.footprint?s.footprint[1][0]-s.footprint[0][0]:
   max(infer(widthGuess,'z'),2*abs(s.doorX??0)+1.8,(s.bays??1)*1.8,...centres.map(x=>2*abs(x)+1.8)));
 const depth=s.depth??(s.footprint?-range(s.footprint,1)[0]:infer(depthGuess,'x'));
 const footprint=s.footprint??rectangle(0,0,width,depth);
 const [a,b]=footprint;
 if(width<3||width>60||depth<3||depth>60||abs(a[1])+abs(b[1])+abs(a[0]+width/2)+abs(b[0]-width/2)>eps||
    abs(depth+range(footprint,1)[0])>eps||area(footprint)>=0)return failure('footprint','width','depth','footprint');
 const [lo,hi]=range(footprint,0);
 const profile=envelope(spanKnown&&!s.footprint?{...s,axis:ridge}:s,footprint,terrain);
 if(!profile.ok)return profile;
 const plotWidth=available??max(hi-lo+10,2*abs(s.gate??0)+3,2*abs(s.driveGate??0)+5,
   2*abs(garageSpec.x??0)+gw+2,...pinned.map(([x])=>2*abs(x)+5),20);
 const plotCenter=centre??(required&&plotWidth<width+2*gw+1.6?
   Math.sign(garageSpec.x??s.driveGate??1)*(plotWidth-width-2)/2:(lo+hi)/2);
 let left=plotCenter-plotWidth/2,right=left+plotWidth;
 let rear=extent??min(-depth-6,(garageSpec.z??0)-gd-1,...pinned.map(([,z])=>z-2.5));
 // When there is no cadastral outline, stop the garden in the gap to a
 // neighbouring building. This is a display estimate, never a surveyed lot.
 for(const ring of obstacles){
  const [l,r]=range(ring,0),[b,f]=range(ring,1);
  if(available==null&&centre==null&&b<setback&&f>rear){
   if(r<lo)left=max(left,(r+lo)/2);
   if(l>hi)right=min(right,(l+hi)/2);
  }
  if(extent==null&&f< -depth&&l<hi&&r>lo)rear=max(rear,(f-depth)/2);
 }
 // Follow a skew kerb where an assumed square garden would cross it.
 // An observed fence, parcel or setback remains binding.
 // Two rotated houses can each take the same sliver when the side yards
 // are estimated in their own frames. Split the clear gap on their common
 // street axis, allowing for the full depth of both inferred side lines.
 // Preserve explicit lots, parking, planting and entrance observations.
 if(s.road&&available==null&&centre==null&&s.gate==null&&!required&&!pinned.length&&
    s.entrySide==null&&s.entryInset==null&&abs(skew)<.65){
  const station=([x,z])=>x+skew*z;
  const along=footprint.map(station),start=min(...along),end=max(...along);
  const cut=u=>[(u-skew*setback)/(1+skew*skew),u-skew*rear];
  for(const ring of obstacles){
   const [b,f]=range(ring,1);
   if(f< -depth||b>0)continue;
   const stations=ring.map(station),a=min(...stations),z=max(...stations);
   if(z<start)left=max(left,min(lo-.36,max(...cut((start+z)/2))));
   if(a>end)right=min(right,max(hi+.36,min(...cut((end+a)/2))));
  }
 }
 let front=fixedLine??[left,right].map(x=>[x,setback+skew*x]);
 const road=s.road??front.map(([x,z])=>[x,z+2.5]);
 let parcel=s.parcel??[...front,[right,rear],[left,rear]];
 // Each neighbour contributes a half-plane in this house's local frame.
 // Clip inferred space only. Retain the actual front segment for gates.
 for(const {normal,offset} of limits){
  const side=p=>dot(p,normal)-offset;
  if(parcel.every(q=>side(q)<=eps))continue;
  if(fixedLine||s.plotWidth!=null||s.plotCenter!=null||s.plotDepth!=null)
   return failure('boundary','parcel');
  const clip=(a,b)=>mix(a,b,side(a)/(side(a)-side(b)));
  const [a,b]=front;
  if(side(a)>eps&&side(b)>eps)return failure('boundary','parcel');
  if(side(a)>eps)front=[clip(a,b),b];
  if(side(b)>eps)front=[a,clip(a,b)];
  parcel=edges(parcel).flatMap(([p,q])=>{
   const result=side(p)<=eps?[p]:[];
   if(side(p)<-eps&&side(q)>eps||side(q)<-eps&&side(p)>eps)result.push(clip(p,q));
   return result;
  });
  if(!validRing(parcel)||front[0][0]>=-.01||front[1][0]<=.01)return failure('boundary','parcel');
  [left,right]=range(parcel,0);
  rear=range(parcel,1)[0];
 }
 const clearFence=obstacles.every(ring=>separate(ring,...front,.15));
 const fixedFence=!!s.fence||s.gate!=null||s.driveGate!=null||s.fenceHeight!=null;
 const fence=s.fence!==false&&(fixedFence||clearFence&&setback>=2);
 const fenceHeight=s.fenceHeight??1.26;
 if(!(plotWidth>0&&plotWidth<150&&setback>0&&setback-rear<180&&rear<0)||
    fixedFence&&(!clearFence||s.fence===false)||
    fenceHeight<.45||fenceHeight>3||abs(heightAt(front,0)-setback)>eps||
    !validRing(parcel)||bounds&&(abs(bounds[0]-left)+abs(bounds[1]-right)+abs(range(parcel,1)[0]-rear)>eps)||
    s.plotDepth!=null&&abs(setback-rear-s.plotDepth)>eps||
    knownFence&&!bounds&&(abs(left-front[0][0])+abs(right-front[1][0])>eps)||
    front.some(([x,z])=>!contains(parcel,[x,z])||heightAt(road,x)<z-eps))
    return failure('boundary','parcel','fence','road','setback','plotWidth','plotDepth');
 const inPlot=ring=>edges(ring).every(([a,b])=>enclosed(parcel,a,b));
 const blocked=(ring,others)=>others.some(other=>other.some(p=>contains(ring,p))||
   edges(ring).some(([a,b])=>!separate(other,a,b,.06)));
 if(!inPlot(footprint)||blocked(footprint,obstacles))return failure('site','footprint','parcel','obstacles');
 const plan={id,footprint,width,depth,parcel,obstacles,road,roadWidth,left,right,rear,front,setback,
   outbuildings:outbuildings.map(b=>{
    const {x,z,w,d,a}=fitRing(b.ring);
    const yaw=w>d?a+PI/2:a;
    return {...b,x,z,width:min(w,d),depth:max(w,d),yaw:Math.cos(yaw)<0?yaw+PI:yaw};
   }),
   fence,fenceHeight,slope,crossfall,...profile,observed:Object.keys(s).filter(k=>!['id','sources'].includes(k)).sort(),
   sources:{...s.sources},...(cover?{cover}:{})};
 const gardenOnly=[footprint,...obstacles];
 const treeSpace=(a,b,r)=>pinned.every(q=>distance(q,a,b)>=r+2.05);
 const reserved=limits.flatMap(line=>line.reserved??[]);
 const inside=(x,z,r)=>contains(parcel,[x,z])&&edges(parcel).every(([u,v])=>distance([x,z],u,v)>=r);
 // Use the occupied width at the gate as well as the centreline. Paths
 // continue across the verge to the near road edge, never its centreline.
 function route(x,z,to,width,avoid,kerbX=to){
  const r=width/2,gate=[to,heightAt(front,to)],end=[kerbX,heightAt(road,kerbX)];
  if(to-r-.18<front[0][0]||to+r+.18>front[1][0]||gate[1]<z+.15||
     end[1]<gate[1]-eps||end[0]<road[0][0]+r||end[0]>road[1][0]-r)return;
  const start=[x,z];
  const path=[start,gate,end];
  const sides=[-r,r].map(dx=>[[x+dx,z],[to+dx,heightAt(front,to+dx)],[kerbX+dx,heightAt(road,kerbX+dx)]]);
  if(!sides.every(([a,b,c])=>enclosed(parcel,a,b)&&b[1]>a[1]&&c[1]>=b[1]-eps)||
     !reserved.every(ring=>separate(ring,gate,end,r+.06))||
     !treeSpace(start,gate,r+.1)||!avoid.every(ring=>separate(ring,start,gate,r+.06)&&separate(ring,gate,end,r+.06)))return;
  return {width,path,gate,sides};
 }
 // A rear lot can require a turn outside the fence to pass the front
 // property. Search the measured kerb, keeping explicit gates and drives.
 function walkRoute(toe,gx,avoid,canTurn){
  const straight=route(...toe,gx,1.12,avoid);
  if(straight||!canTurn)return straight;
  const span=heightAt(road,gx)-heightAt(front,gx);
  for(let d=.5;d<=min(12,span*.55);d+=.5)for(const sign of [-1,1]){
   const turn=route(...toe,gx,1.12,avoid,gx+sign*d);
   if(turn)return turn;
  }
 }
 const parking=[];
 // A vehicle gate may serve an open yard. Reserve the approach separately.
 if(s.driveGate!=null&&!s.garage){
  const x=s.driveGate;
  const z=max(rear+.3,min(-1,heightAt(front,x)-5));
  const drive=route(x,z,x,driveWidth,gardenOnly);
  if(drive)parking.push({garage:null,drive});
  else if(s.setback!=null||fixedLine||s.road){
   // A car may stop in a deep forecourt rather than passing the house.
   // Use the shorter edge on an angled frontage. Test the entire rectangle
   // against projecting wings, without a round end cap inside the wall.
   const near=min(...[-1,1].map(d=>heightAt(front,x+d*driveWidth/2)));
   const pad=route(x,near-4.8,x,driveWidth,obstacles);
   if(pad){
    const [a,b]=pad.sides;
    if(!blocked([...a,...b.slice().reverse()],[footprint]))parking.push({garage:null,drive:pad});
   }
  }
 }
 // Unknown parcel extents are not evidence of space for a second building.
 if((s.garage||!required&&available!=null&&s.garage!==false)&&abs(slope)<=.19&&abs(crossfall)<=.1){
  const options=garageSpec.x!=null?[garageSpec.x]:
    [s.driveGate,left+.36+gw/2,right-.36-gw/2].filter(Number.isFinite);
  for(const x of options){
   for(const z of garageSpec.z!=null?[garageSpec.z]:[max(-depth+2,rear+gd+.75),-.65]){
    const ring=rectangle(x,z,gw,gd);
    if(!inPlot(ring)||blocked(ring,gardenOnly)||pinned.some(q=>!separate(ring,q,q,2.05)))continue;
    const drive=route(x,z,s.driveGate??x,driveWidth,gardenOnly);
    if(!drive||abs(drive.gate[0]-x)>.45*(drive.gate[1]-z))continue;
    parking.push({garage:{ring,x,z,width:gw,depth:gd},drive});
   }
  }
 }
 if(required&&!parking.length)return failure('garage','garage','driveGate','parcel','road');
 // A broad hard strip running from the yard to the road is a candidate
 // for open parking. A small isolated patio never triggers this rule.
 if(cover&&!required&&s.fence!==false&&abs(slope)<.15){
  const pads=[];
  for(let x=left+1.8;x<right-1.8;x+=.5){
   const end=heightAt(front,x),z=end-4.9;
   let support=0;
   for(const dx of [-1,0,1])for(let dz=0;dz<=6;dz++)
    if(coverAt(cover,x+dx,z+dz)==='p')support++;
   if(support<16)continue;
   const drive=route(x,z,x,driveWidth,obstacles);
   if(!drive)continue;
   const [a,b]=drive.sides;
   if(!blocked([...a,...b.slice().reverse()],[footprint]))pads.push({garage:null,drive,support});
  }
  // A broad apron may fit several candidate lanes. Keep alternatives for
  // the stairs before choosing a lane, including on the other side.
  pads.sort((a,b)=>b.support-a.support||abs(a.drive.gate[0])-abs(b.drive.gate[0]));
  const lanes=[];
  for(const pad of pads){
   if(lanes.every(x=>abs(x-pad.drive.gate[0])>=1)){
    parking.push(pad);lanes.push(pad.drive.gate[0]);
    if(lanes.length===5)break;
   }
  }
 }
 if(!required)parking.push({garage:null,drive:null});

 const entrySide=s.entrySide??(s.entryInset!=null?'side':'front'),isFront=entrySide==='front';
 if(!['side','left','right','front'].includes(entrySide)||isFront&&s.entryInset!=null||!isFront&&s.doorX!=null)
   return failure('entrance','entrySide','entryInset','doorX');
 const doorCount=isFront?1:0;
 if(s.windows!=null&&(!Array.isArray(s.windows)||!s.windows.every(Number.isFinite)||
    s.windows.some((x,i)=>abs(x)>width/2-.85||s.windows.some((u,j)=>i!==j&&abs(x-u)<1.62))||
    s.bays!=null&&s.windows.length+doorCount!==s.bays))return failure('bays','windows');
 const bays=s.bays??(s.windows?s.windows.length+doorCount:clamp(Math.round(width/2.9),width<3.5?1:2,6));
 if(!Number.isInteger(bays)||bays<1||width/bays<1.75)return failure('bays','bays','width');
 const positions=Array.from({length:bays},(_,i)=>width*((i+.5)/bays-.5));
 const doors=!isFront?[]:s.doorX!=null?[s.doorX]:s.windows?[...positions,0,-width/2+.96,width/2-.96,
   ...s.windows.flatMap(x=>[x-1.62,x+1.62])]:positions;
 const preferred=min(profile.base,profile.eave-2.48-(profile.levels-1)*2.56);
 // On a long, narrow plan try a side entrance so the street gable can
 // carry windows. Keep front alternatives when a side yard is obstructed.
 const narrow=profile.axis==='z'&&depth>=1.45*width&&width<=10;
 const trySide=s.entrySide==null&&s.entryInset==null&&s.doorX==null&&s.windows==null&&
   s.bays==null&&(narrow||!!cover);
 const sides=trySide||entrySide==='side'?[-1,1]:isFront?[]:[entrySide==='left'?-1:1];
 const candidates=sides.flatMap(side=>sideDoors(footprint,side,s.entryInset,s.windows??positions));
 for(const x of doors){
  if(abs(x)>width/2-.84||s.windows?.some(u=>abs(x-u)<1.5))continue;
  const available=[width/2+x-.78,width/2-x-.78];
  const counts=available.map(v=>Math.floor(v/1.6));
  if(!s.windows&&counts[0]+counts[1]<bays-1)continue;
  const leftCount=clamp(Math.round((bays-1)*available[0]/(width-1.56)),bays-1-counts[1],counts[0]);
  const windows=s.windows??available.flatMap((space,i)=>{
   const count=i?bays-1-leftCount:leftCount;
   return Array.from({length:count},(_,k)=>(i?x+.78:-width/2)+space*(k+.5)/count);
  });
  candidates.push({wall:0,side:0,door:[x,0],axis:[0,1],x,z:0,landing:.88,wallX:x,windows});
 }
 const flights=[];
 for(const candidate of candidates){
  const {wall,side,door,x,z,landing}=candidate;
  for(let steps=0;steps<=18;steps++){
   const run=steps?landing+.295*(steps-1):side?landing:.14;
   const toe=stepPoint(candidate,0,run),level=terrain(...toe);
   const ground=!steps&&s.threshold!=null&&abs(s.threshold-level)<.05?s.threshold:level+.045;
   const sill=s.threshold??clamp(preferred,ground+.095*steps,ground+.175*steps);
   const rise=steps?(sill-ground)/steps:0;
   if(!steps&&abs(ground-sill)>eps||steps&&(rise<.085||rise>.18)||
      sill<terrain(...door)-.01||sill+2.32+(profile.levels-1)*2.56>profile.eave)continue;
   const stairs=rectangle(0,run,1.48,run).map(([u,v])=>stepPoint(candidate,u,v));
   if(!inPlot(stairs)||blocked(stairs,obstacles)||pinned.some(q=>!separate(stairs,q,q,2.05))||edges(footprint).some(([a,b],i)=>
      i!==wall&&clearance(a,b,[x,z],toe)<(side?.74-eps:.76)))continue;
   const cost=abs(preferred-sill)*12+abs(rise-.158)*steps+steps*.008;
   flights.push({...candidate,run,steps,sill,rise,ground,toe,stairs,cost});
  }
 }
 if(!flights.length)return failure('entrance','doorX','threshold','slope','height');
 const minGate=max(front[0][0]+.8,road[0][0]+.56),maxGate=min(front[1][0]-.8,road[1][0]-.56);
 // Search beyond the door normal only when there is supporting evidence.
 // Include narrow paths and the middle of broad aprons. A supplied gate
 // is always binding, even under dense tree cover.
 const alternatives=[];
 if((cover||reserved.length)&&s.gate==null){
  for(let x=Math.ceil(minGate*2)/2;x<=maxGate;x+=.5){
   if(reserved.length){alternatives.push(x);continue}
   const at=heightAt(front,x);
   for(let z=max(.5,at-3);z<min(at+3,heightAt(road,x)-.85);z+=.5){
    if(coverAt(cover,x,z)==='p'){alternatives.push(x);break}
   }
  }
 }
 let best;
 flights.sort((a,b)=>a.cost-b.cost);
 for(const {garage,drive,support} of parking){
  const avoid=garage?[...obstacles,garage.ring]:obstacles;
  for(const flight of flights){
   const {x,z,toe,side}=flight;
   if(best&&flight.cost-(cover?1.5:0)>=best.cost)break;
   if(drive&&(garage&&blocked(flight.stairs,[garage.ring])||
     clearance(...drive.path.slice(0,2),[x,z],toe)<driveWidth/2+.83))continue;
   const costBase=flight.cost+abs(x)/width*.15+(garage?0:drive ? .1 : .6)+
     (support?(21-support)*.055:0)+(trySide&&narrow!==!!side ? .25 : 0);
   const normal=s.gate??clamp(toe[0],minGate,maxGate);
   // Many narrow sites have one opening. A pedestrian can join an open
   // paved apron, never cut through a garage or move a specified gate.
   const canJoin=drive&&!garage&&!required&&cover&&s.gate==null;
   for(const gx of canJoin?[normal,drive.gate[0],...alternatives]:[normal,...alternatives]){
    const gate=[gx,heightAt(front,gx)];
    const shared=canJoin&&gx===drive.gate[0];
    if(gx!==normal&&abs(gx-toe[0])>1.05*(gate[1]-toe[1]))continue;
    const cost=costBase+abs(x-gx)*.15+(shared ? .18 : 0)-(cover?1.5*approach(cover,toe,gate,heightAt(road,gx)):0);
    if(best&&cost>=best.cost)continue;
    if(drive&&!shared&&(abs(drive.gate[0]-gx)<driveWidth/2+1.2||
       clearance(...drive.path.slice(0,2),toe,gate)<driveWidth/2+.77))continue;
    const walk=walkRoute(toe,gx,avoid,reserved.length&&!drive&&s.gate==null);
    if(!walk)continue;
    const adjustedCost=cost+.08*abs(walk.path[2][0]-gx);
    if(best&&adjustedCost>=best.cost)continue;
    if(shared)walk.shared=true;
    if(edges(footprint).slice(side?0:1).some(([a,b])=>clearance(a,b,...walk.path.slice(0,2))<.6))continue;
    best={cost:adjustedCost,flight,walk,garage,drive};
   }
  }
 }
 if(!best)return failure('access','gate','doorX','threshold','garage','fence');
 const {walk,garage,drive,flight}=best;
 const {cost,windows:frontWindows,stairs,...flightData}=flight;
 const entrance={...flightData,width:1.48};
 const paths=drive?[walk,drive]:[walk];
 const fixed=[...gardenOnly,stairs,...(garage?[garage.ring]:[])];
 const free=(p,r)=>inside(...p,r)&&fixed.every(ring=>separate(ring,p,p,r))&&
   paths.every(({path:[a,b],width})=>distance(p,a,b)>r+width/2+.1);
 const garden=planting(plan,free,knownTrees,s.tree);
 if(!garden)return failure('tree',s.trees?'trees':'tree','parcel','garage');
 const openings=windowGrid(plan,entrance,bays,frontWindows);
 const windows=openings[0].filter(h=>h.bayKey.startsWith('0/')).map(h=>h.x);
 if((s.windows||s.bays!=null)&&windows.length!==bays-doorCount)return failure('bays','windows','bays','crossfall','threshold');
 return {...plan,entrance,bays,windows,openings,walk,drive,garage,...garden};
}
