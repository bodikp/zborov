import scene from '../../places/sk/localities/bardejov/worlds/2026/parts/radnicne/part.json' with {type:'json'};
import ditch from '../../places/sk/localities/bardejov/ditch.json' with {type:'json'};
import north from '../../places/sk/localities/bardejov/north.json' with {type:'json'};
import relief from '../../places/sk/localities/bardejov/relief.json' with {type:'json'};
import {buildStreetGround} from '../renderer/street-ground.js';

export const route=scene.views[0].path;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
// Smoothed MP-182 route profile, metres above 287.75 m Bpv.
// Keep the terrace and bridge landings level. The enclosed stair and
// bridge are structures, so bare-ground samples cannot set their floors.
export function level(z){
  if(z<=108.5)return -1.48+.037*(Math.max(z,-155)-108.5);
  if(z<180)return -1.48+1.355*(z-108.5)/71.5;
  if(z<213)return -.125;
  if(z<241)return -.125+(z-213)/28;
  return .875+.04*Math.max(0,Math.min(z,560)-318);
}
// The return climbs west across the contours from Nálepku to Puškinova.
// Blend it out at the western landing and near the square.
function streetLevel(x,z){
  const west=Math.max(0,Math.min(-x-6,160));
  const slope=.059*ease((z-260)/220)-.016*ease((240-z)/85);
  // MP-182 sections through the two Nálepku rows. The western
  // gardens rise behind the pavement and the eastern lots fall away.
  // Fade before the next road. Keep the carriageway datum unchanged.
  const bank=1.85*ease((2-x)/15)*ease((x+68)/38)*ease((z-352)/42)*ease((490-z)/49);
  const fall=.68*ease((x-20)/16)*ease((80-x)/25)*ease((z-330)/36)*ease((448-z)/55);
  // MP-182 along the Jiráskova service lane. Its last descent is
  // steeper than the park approach, ending at the unmarked crossing.
  const lane=ease((z-243)/20)*ease((351-z)/89)*ease((x+170)/30)*ease((-70-x)/30);
  return level(z)+lane+west*slope-1.14*ease(west/56)*ease((190-z)/55)+bank-fall;
}
// MP-100 GLO-30 is a surface model. Use only low-frequency relief
// beyond the surveyed town, blending out the street profile at its edge.
function sample(grid,x,z){
  const {heights:h,step}=grid;
  const u=Math.max(0,Math.min(h[0].length-1,(x-grid.x)/step));
  const v=Math.max(0,Math.min(h.length-1,(z-grid.z)/step));
  const i=Math.min(h[0].length-2,Math.floor(u)),j=Math.min(h.length-2,Math.floor(v));
  const row=r=>h[r][i]+(u-i)*(h[r][i+1]-h[r][i]);
  return row(j)+(v-j)*(row(j+1)-row(j))-287.75;
}
// The mapped tunnel axis runs underneath the upper terrace. MP-182
// samples the bank over its entrance, so interpolate the last metres of
// footway 1191363872 separately from the turf above the lintel.
export const lowerWalk=x=>-6.42-.049*(x-43.26);
export function grade(x,z){
  // The former amphitheatre opens out south of the bridge, inside
  // the curved wall. Preserve high ground at the eastern landing.
  const floorEdge=7+10*ease((z-248)/12);
  // MP-182 sections at 245, 260, 270 and 280 m. The bank bends
  // around the former seating, supporting the path beyond the bridge.
  const westBank=-30.5+.039*Math.min(32,Math.max(0,z-250))**2;
  const pit=ease((x-westBank)/3.5)*ease((floorEdge-x)/6)*ease((z-210)/18)*ease((285-z)/4);
  const depth=5.2+.25*ease((z-245)/20);
  const east=ease((x-22)/7)*ease((75-x)/23)*ease((z-204)/15)*ease((274-z)/14);
  const edge=ease((Math.hypot(x+35,z-180)-390)/260);
  let local=streetLevel(x,z)-depth*pit-5.9*east;
  if(x>22&&x<90&&z>188&&z<270){
    const weight=ease((x-22)/7)*ease((90-x)/14)*ease((z-188)/9)*ease((270-z)/8);
    // Keep the paved platform clear of high returns near the wall.
    const surface=Math.min(sample(ditch,x,z),level(z));
    local+=weight*(surface-local);
    // MP-183 sees the raised path behind the retaining wall where
    // the 2 m bare-earth grid interpolates across the drop.
    if(z>232.86&&z<252.2){
      const rim=z<237.33?56.62-(z-232.86)*3.87/4.47:
        z<240.87?52.75-(z-237.33)*1.56/3.54:51.19-(z-240.87)*1.54/11.33;
      const bank=ease((x-rim+.3)/.65)*ease((rim+3.5-x)/1.5)*ease((z-232.86)/3)*ease((252.2-z)/4);
      local+=bank*Math.max(0,-2.02-local);
    }
    const lateral=Math.abs(z-210.44-(x-43.26)*2.84/8.29);
    const cut=ease((x-39.6)/1.7)*ease((54-x)/2)*ease((2.4-lateral)/.94);
    local+=cut*(lowerWalk(x)-local);
  }
  // MP-182 captures the descent behind the church. Blend beyond the walk.
  if(z < -100){
    const weight=ease((-100-z)/24)*ease((z+285)/65)*ease((x+100)/40)*ease((180-x)/40);
    local+=weight*(sample(north,x,z)-local);
  }
  return edge?local+edge*(sample(relief,x,z)-local):local;
}

const segments=route.slice(1).map((b,i)=>({a:route[i],b,r:i===11?1.94:i>=8&&i<=12?1.28:i>=21&&i<29?1.1:1.7}));
export function nearest(x,z){
  let best=Infinity,r;
  for(const {a,b,r:radius} of segments){
    const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1];
    const t=clamp((dx*u+dz*v)/(dx*dx+dz*dz));
    const d=(u-t*dx)**2+(v-t*dz)**2;
    if(d<best){best=d;r=radius}
  }
  return {r,d:Math.sqrt(best)};
}

export function streetGround(model){
  const datum=streetLevel;
  const meshGround=buildStreetGround({parts:{street:model.group}},{
    width:3200,length:6400,u:x=>(x+215)*10,v:(x,z)=>(z+115)*10,
    trees:model.trees.map(t=>[t.x,t.z]),base:datum,grade:datum
  });
  return (x,z)=>{
    if(!Number.isFinite(x+z))return null;
    const square=z>=-96&&z<=96&&x>11.5+.087*(z+90)&&x<Math.min(84,82-.09*z);
    const {r,d}=nearest(x,z);
    return square||d<=r?meshGround(x,z):null;
  };
}
export const avenue=[];
for(let i=0;i<12;i++){
  const z=-78+14*i;
  if(Math.abs(z+51)>6)avenue.push([16+.092*(z+80),z]);
  if(Math.abs(z+58)>6)avenue.push([80-Math.max(0,z)*.1,z]);
}
