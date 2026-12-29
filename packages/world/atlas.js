// Inverse of the registered castle similarity transform, referenced to the Sophia survey area.
export const a=1.02802445,b=.01115528,k=a*a+b*b,angle=Math.atan2(b,a)
export function grid(x,z){return [a*x-b*z-717.96649,b*x+a*z+1635.44136]}
export function at(u,v){u+=717.96649;v-=1635.44136;return [(a*u+b*v)/k,(a*v-b*u)/k]}
export const x0=144,z0=-2368,dx=4,nx=269,nz=403,x1=1776,surveyEnd=x0+dx*(nx-1),z1=z0+dx*(nz-1)
let samples
export function loadSurvey(){samples=new Int16Array(Uint8Array.from(atob(assets['valley.bin'].split(',')[1]),s=>s.charCodeAt(0)).buffer)}
// The original lidar cutout stops at surveyEnd. Grade the extension against
// the road rise in the 2026 panoramas. Feather into the regional relief.
export function valley(x,z,h){
 let orig=measured(x,z,h)
 if(x<1040)return orig
 let [u,v]=grid(x,z)
 if(u<=396||u>=970)return orig
 let t=(u-511.65)*.8878-(v+89.87)*.4603,d=(u-511.65)*.4603+(v+89.87)*.8878
 const smooth=v=>{let a=Math.min(1,Math.max(0,v));return a*a*(3-2*a)}
 let blend=smooth((u-396)/53)*smooth((970-u)/132)*smooth((171-Math.abs(d))/108)
 let arc=423+t
 for(let j of [368.35,519.86,553.42,587.21,620.35,654.32]){
  const limit=j===368.35?13:10
  if(Math.abs(arc-j)<limit+5&&d>7)t+=(j-arc)*smooth((d-7)/6)*smooth((limit+5-Math.abs(arc-j))/5)
 }
 const grade=331.02+.0312*t+Math.max(0,-t-45)*.008
 let shelf=Math.min(1,Math.abs(d)/14)
 let y=grade-475+.28*shelf+.011*Math.max(0,Math.abs(d)-24)
 return orig+(y-orig)*blend
}
function measured(x,z,h){
 const f=Math.min(x-x0,surveyEnd-x,z-z0,z1-z)
 if(!(f>0)||!samples)return h
 let u=(x-x0)/dx,v=(z-z0)/dx,i=u|0,j=v|0,p=j*nx+i
 u-=i;v-=j
 const m=samples[p],n=samples[p+1],o=samples[p+nx],r=samples[p+nx+1]
 let y=((u>v?m+u*(n-m)+v*(r-n):m+v*(o-m)+u*(r-o))*.01)
 let w=Math.min(1,f/120);w=w*w*(3-2*w)
 return y*w+h*(1-w)
}

// MP-182. Coordinates are in the same castle frame as at(). Use the
// terrain mesh diagonal and return no value beyond the survey boundary.
export const dmrGrid={x:-288,z:-2464,step:4,width:473,height:537}
export function dmrHeight(data,x,z){
 const {x:left,z:top,step,width,height}=dmrGrid
 const u=(x-left)/step,v=(z-top)/step
 if(u<0||v<0||u>width-1||v>height-1)return
 const i=Math.min(Math.floor(u),width-2),j=Math.min(Math.floor(v),height-2)
 const a=u-i,b=v-j,k=j*width+i
 return .01*(data[k]*(1-Math.max(a,b))+data[k+width+1]*Math.min(a,b)+
             data[k+(a>b?1:width)]*Math.abs(a-b))
}
