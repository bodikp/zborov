// Shared by the landmark register, command-line fitting and Lab comparison.
// Y up, yaw zero toward -Z, roll clockwise on the image. Shifts are frame fractions.
const rad=Math.PI/180;
const {cos,sin,tan,hypot}=Math;
function limit(value,i){
  const max=[Infinity,Infinity,Infinity,Infinity,89.99,179,.99,180][i];
  return Math.min(max,Math.max(i===5 ? .1 : -max,value));
}

// Match the WebGL lens without a GPU. Pixel coordinates are measured on the
// registered image width, with the original aspect ratio including captions.
export function projectPoint([x,y,z,yaw,pitch,fov,shift,roll],[X,Y,Z],width,aspect,scale=1,shiftX=0){
  const a=yaw*rad,b=pitch*rad,r=roll*rad;
  const dx=(X-x)/scale,dy=Y-y,dz=(Z-z)/scale;
  const u=dx*cos(a)+dz*sin(a),v=dx*sin(a)-dz*cos(a);
  const t=v*sin(b)-dy*cos(b),depth=v*cos(b)+dy*sin(b);
  if(depth<.055)return null;
  const h=width/aspect,f=.5*h/tan(fov*rad/2)/depth;
  return [width*(.5+shiftX)+(u*cos(r)-t*sin(r))*f,h*(.5+shift)+(t*cos(r)+u*sin(r))*f];
}

export function pointErrors({points,width,height,aspect=width/height,pose,scale,shiftX}){
  return points.map(p=>{
    const q=projectPoint(pose,p,width,aspect,scale,shiftX);
    return q?[p[3]===null?null:q[0]-p[3],p[4]===null?null:q[1]-p[4]]:null;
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
export function fitPose(record,clamp=limit){
  const {width,points,interior,prior,start=record.pose}=record;
  if(points.length<6||points.reduce((n,p)=>n+Number(p[3]!=null)+Number(p[4]!=null),0)<12)return null;
  const error=pose=>{
    const delta=pointErrors({...record,pose});
    if(delta.includes(null))return null;
    const errors=delta.flat().filter(d=>d!==null).map(d=>d/width);
    // Especially on nearly planar crops, bound drift in eye level, lens
    // shift and roll. Prior scales are modelling choices, not EXIF data.
    if(prior)for(let i=0;i<8;i++)errors.push(.012*(pose[i]-start[i])/prior[i]);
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

// Use the same shot convention as the renderer. A cropped image may also
// require a horizontal principal-point shift.
export function cameraShot({pose,scale=1,shiftX}){
  const [x,y,z,yaw,pitch,fov,shift,roll]=pose;
  const a=yaw*rad,b=pitch*rad;
  const eye=[x/scale,y,z/scale];
  return {eye,target:[eye[0]+sin(a)*cos(b),y+sin(b),eye[2]-cos(a)*cos(b)],fov,shift,roll,shiftX};
}

// An outline extremum constrains only one coordinate. Never invent a second
// observation or let a reserved mark enter the fitting objective.
export function measure(view,points=view.points){
  if(!points?.length)return null;
  const errors=pointErrors({...view,points});
  if(errors.includes(null))throw Error('A camera mark is behind the lens');
  const lengths=errors.map(([x,y])=>hypot(x??0,y??0));
  const mean=lengths.reduce((sum,d)=>sum+d,0)/lengths.length;
  return {count:points.length,mean,percent:100*mean/view.width,max:Math.max(...lengths),errors};
}
