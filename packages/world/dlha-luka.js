import survey from '../../places/sk/localities/dlha-luka/survey.json' with {type:'json'};
import scene from '../../places/sk/localities/dlha-luka/worlds/2026/parts/kostolna/part.json' with {type:'json'};

export const route=scene.views[0].path;
export const bridge=survey.ways.find(w=>w.id==='1447721673').points;
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;

// Blend the 2 m resampled laser grid into regional relief beyond the walk.
export function grade(x,z){
  const u=100+x/40,v=100+z/40,i=Math.floor(u),j=Math.floor(v);
  const row=k=>mix(survey.relief[k][i],survey.relief[k][i+1],u-i);
  const hill=mix(row(j),row(j+1),v-j)-286;
  const t=clamp(Math.max((Math.abs(x-40)-177)/60,(Math.abs(z+10)-125)/42));
  if(t===1)return hill;
  const a=(x+199.5)/2,b=(z+179.5)/2,m=Math.floor(a),n=Math.floor(b);
  const r=l=>mix(survey.grade[l][m],survey.grade[l][m+1],a-m);
  return mix(mix(r(n),r(n+1),b-n)*.01,hill,t*t*(3-2*t));
}
export function distance(x,z,[a,b],[c,d]){
  const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1));
  return Math.hypot(x-a-dx*t,z-b-dz*t);
}
export function clearance(x,z){
  let min=Infinity;
  for(let i=1;i<route.length;i++)min=Math.min(min,distance(x,z,route[i-1],route[i]));
  return min;
}
export function deckHeight(x){
  const [[u,v],[a,b]]=bridge;
  return mix(grade(a,b),grade(u,v),clamp((x-a)/(u-a)))+.15;
}
// Bring the last two metres of each path flush to the span.
export function approachHeight(x,z,surface=grade){
  const [[east],[west]]=bridge;
  const t=clamp(Math.max(west-x,x-east)/2);
  return mix(deckHeight(x),surface(x,z)+.094,t);
}
export function support(x,z){
  const onDeck=x>=bridge[1][0]&&x<=bridge[0][0];
  const radius=onDeck?.79:x>132||x<0?.76:1.85;
  if(clearance(x,z)>radius)return;
  if(x>132)return approachHeight(x,z);
  return grade(x,z)+(x<0&&!(x<-4&&x>-13&&z<-4)?.095:.05);
}
export function walker(walkingHeight){
  let eye;
  function place(x,z){
    const nominal=support(x,z);
    if(nominal===undefined)return false;
    const y=walkingHeight?walkingHeight(x,z):nominal;
    eye=[x,y+1.62,z];
    return true;
  }
  function move(dx,dz){
    const n=Math.ceil(Math.hypot(dx,dz)/.1);
    for(let i=0;i<n;i++){
      const [x,,z]=eye;
      if(place(x+dx/n,z+dz/n))continue;
      // Slide along the nearest segment at the edge of the public path.
      let best=Infinity,along;
      for(let j=1;j<route.length;j++){
        const a=route[j-1],b=route[j],d=distance(x,z,a,b);
        if(d>=best)continue;
        best=d;
        const u=b[0]-a[0],v=b[1]-a[1],t=((x-a[0]+dx/n)*u+(z-a[1]+dz/n)*v)/(u*u+v*v);
        along=[a[0]+u*clamp(t),a[1]+v*clamp(t)];
      }
      place(x+(along[0]-x)*.1,z+(along[1]-z)*.1);
    }
  }
  return {place,move,support,get eye(){return eye}};
}
