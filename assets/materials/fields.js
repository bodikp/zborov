const {min,max,floor,imul}=Math;
const saturate=t=>max(0,min(1,t));
const mix=(a,b,t)=>a+(b-a)*t;
const mod=(a,k)=>((a%k)+k)%k;
const ease=x=>x*x*(3-2*x);
const step=(a,b,x)=>ease(saturate((x-a)/(b-a)));
function hash(x,y,s){
  let k=imul(x,1597334677)^imul(y,3812015801)^imul(s,71432981);
  k=imul(k^(k>>>15),2246822519);
  return ((k^(k>>>13))>>>0)/4294967296;
}
// All fields wrap at the same millimetre boundary, including particles and normals.
function noise(n,m,rng){
  const f=new Float32Array(n*n),p=new Float32Array((m+1)*(m+1));
  for(let y=0;y<=m;y++)for(let x=0;x<=m;x++)
    p[y*(m+1)+x]=y===m?p[x]:x===m?p[y*(m+1)]:rng()-.5;
  for(let j=0;j<n;j++){
    const y=j*m/n,t=ease(y-floor(y)),k=floor(y)*(m+1);
    for(let i=0;i<n;i++){
      const x=i*m/n,u=ease(x-floor(x)),z=k+floor(x);
      f[j*n+i]=mix(mix(p[z],p[z+1],u),mix(p[z+m+1],p[z+m+2],u),t);
    }
  }
  return f;
}
export {mix,mod,step,hash,noise};
