// Socketed iron posts and an open chain. Coordinates in the ground
// plane, in metres. Leave a gap between runs at each entrance.
import {turn} from './stonework.js';

const metal='metal',iron=0x44423f,edge=0x656059;
const {sin,cos,PI,hypot}=Math;
function post(batch,x,z){
  const rows=[[0,.118],[.073,.119],[.102,.106],[.158,.107],[.18,.096],
    [.201,.083],[.753,.064],[.774,.088],[.821,.087],[.838,.066],
    [.924,.068],[.95,.104],[.989,.106],[1.036,.045],[1.058,.024],
    [1.086,.043],[1.118,.028],[1.138,0]];
  turn(batch,x,z,rows.map(([y,r],i)=>[y,r,i%3?iron:edge,metal]),10);
}

// Each link lies in a plane perpendicular to its neighbours. The long
// axis follows the tangent of the sagging chain instead of the chord.
function span(batch,[x,z],[X,Z]){
  const length=hypot(X-x,Z-z),u=(X-x)/length,v=(Z-z)/length;
  const sag=Math.min(.608,.123*length),clear=length-.136;
  const count=Math.round(clear/.081);
  for(let j=0;j<count;j++){
    const t=(j+.5)/count,s=.068+t*clear,y=.864-4*sag*t*(1-t);
    const slope=4*sag*(2*t-1)/clear,sec=hypot(1,slope);
    const a=clear*sec/count*.644;
    function section(i){
      const angle=i*PI/5,c=cos(angle),b=sin(angle);
      return (r,h)=>{
        const along=(a+r)*c,across=(.024+r)*b;
        const vert=j%2?h:across,side=j%2?across:h;
        const d=s+(along-slope*vert)/sec;
        return [x+d*u-side*v,y+(along*slope+vert)/sec,z+d*v+side*u];
      };
    }
    let last;
    for(let i=0;i<=10;i++){
      const p=section(i),row=[p(.006,0),p(0,.006),p(-.006,0),p(0,-.006)];
      if(last)for(let k=0;k<4;k++){
        const n=(k+1)%4;
        batch.quad(metal,k===0?edge:iron,last[k],last[n],row[n],row[k]);
      }
      last=row;
    }
  }
}

export function chainFence(batch,points){
  for(let i=0;i<points.length;i++){
    post(batch,...points[i]);
    if(i)span(batch,points[i-1],points[i]);
  }
}
