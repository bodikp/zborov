import {k} from '../../packages/world/atlas.js';
import {frames,landmarkIds} from '../../packages/world/heritage.js';

// Separate local metre frame. No Zborov painter transform or survey origin.
export const cathedral='ke-elisabeth';
export function siteIndex(site){
  if(site===cathedral)return cathedral;
  const index=landmarkIds.indexOf(site);
  if(index<0)throw Error('Unknown landmark '+site);
  return index;
}

const rad=Math.PI/180;
const {cos,sin,tan,hypot}=Math;
// x, height, z, yaw, pitch, vertical FOV, principal point shift, image roll.
export const limits=[[-250,250],[.1,80],[-250,250],[-720,720],[-89,89],[6,115],[-.7,.7],[-45,45]];
export function bounds(i,site){
  if(site===cathedral){
    if(i===1)return [-6,80];
    // A portrait aimed into the vault may cross a quarter turn at the zenith.
    if(i===7)return [-180,180];
  }
  return limits[i];
}
export function clamp(x,i,site){
  const [min,max]=bounds(i,site);
  return Math.max(min,Math.min(x,max));
}
export const bearing=(index,yaw)=> (yaw-(index===cathedral?0:frames[index][3]/rad)+1080)%360;
export function gridPoint(index,x,z){
  if(index===cathedral)return [x,z];
  const [u,v,,a]=frames[index];
  return [u+x*cos(a)+z*sin(a),v-x*sin(a)+z*cos(a)];
}
export function localPoint(index,u,v){
  if(index===cathedral)return [u,v];
  const [x,z,,a]=frames[index];
  return [(u-x)*cos(a)-(v-z)*sin(a),(u-x)*sin(a)+(v-z)*cos(a)];
}

// Match the WebGL lens without a GPU. Pixel coordinates are measured on the
// registered image width, with the original aspect ratio including captions.
export function project([x,y,z,yaw,pitch,fov,shift,roll],[X,Y,Z],width,aspect,site){
  const scale=site===cathedral?1:Math.sqrt(k);
  const a=yaw*rad,b=pitch*rad,r=roll*rad;
  const dx=(X-x)/scale,dy=Y-y,dz=(Z-z)/scale;
  const u=dx*cos(a)+dz*sin(a),v=dx*sin(a)-dz*cos(a);
  const t=v*sin(b)-dy*cos(b),depth=v*cos(b)+dy*sin(b);
  if(depth<.055)return null;
  const h=width/aspect,f=.5*h/tan(fov*rad/2)/depth;
  return [width*.5+(u*cos(r)-t*sin(r))*f,h*(.5+shift)+(t*cos(r)+u*sin(r))*f];
}

export function residuals({points,width,aspect,pose,site}){
  return points.map(p=>{
    const q=project(pose,p,width,aspect,site);
    return q?[q[0]-p[3],q[1]-p[4]]:null;
  });
}

function solve(matrix){
  // Pivoted elimination of the 8 x 8 damped normal equations.
  const n=matrix.length;
  for(let i=0;i<n;i++){
    for(let j=i+1;j<n;j++)if(Math.abs(matrix[j][i])>Math.abs(matrix[i][i]))
      [matrix[j],matrix[i]]=[matrix[i],matrix[j]];
    const v=matrix[i][i];
    if(Math.abs(v)<1e-12)return null;
    for(let j=i;j<=n;j++)matrix[i][j]/=v;
    for(let j=0;j<n;j++)if(i!==j){
      const f=matrix[j][i];
      for(let t=i;t<=n;t++)matrix[j][t]-=f*matrix[i][t];
    }
  }
  return matrix.map(row=>row[n]);
}

// Local fit, not geolocation. Scales keep shift and angle steps comparable to
// distance steps. Reject candidate steps that put an anchor behind the camera.
export function refine(record){
  const {width,points,interior,prior}=record;
  if(points.length<6)return null;
  const error=pose=>{
    const delta=residuals({...record,pose});
    if(delta.includes(null))return null;
    const errors=delta.flat().map(d=>d/width);
    // Especially on nearly planar crops, bound drift in eye level, lens
    // shift and roll. Prior scales are modelling choices, not EXIF data.
    if(prior)for(let i=0;i<8;i++)errors.push(.012*(pose[i]-record.start[i])/prior[i]);
    return errors;
  };
  const scale=[interior?1:5,.45,interior?1:5,6,6,8,.045,1.4];
  const loss=v=>v.reduce((sum,x)=>sum+hypot(.012,x)-.012,0);
  let pose=record.pose.slice(),r=error(pose),lambda=.03;
  if(!r)return null;
  for(let i=0;i<45;i++){
    const derivatives=scale.map((s,j)=>{
      const p=pose.slice();
      p[j]+=.0001*s;
      return error(p)?.map((f,k)=>(f-r[k])/.0001);
    });
    if(derivatives.some(v=>!v))break;
    const A=derivatives.map((d,j)=>{
      const dot=b=>b.reduce((sum,x,k)=>sum+d[k]*x/hypot(.012,r[k]),0);
      return [...derivatives.map((b,k)=>dot(b)+(k===j?lambda:0)),-dot(r)];
    });
    const step=solve(A);
    if(!step||hypot(...step)<1e-6)break;
    const next=pose.map((x,j)=>clamp(x+scale[j]*step[j],j,record.site));
    const trial=error(next);
    if(trial&&loss(trial)<loss(r)){
      pose=next;r=trial;lambda=Math.max(.0001,lambda*.45);
    }else lambda*=5;
  }
  return pose.map(x=>+x.toFixed(5));
}
