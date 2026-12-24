// Decode the observations sampled from the original TIFFs. Never infer
// measurements from the compressed WebP inspection layer.
export function stations(f,callback){
 const mask=atob(f.signal),p=f.p
 const street=!!f.W
 let k=0
 const emit=(x,y)=>{const v=(mask.charCodeAt(k>>2)>>((k%4)*2))&3;callback(x,y,v);k++}
 for(let j=0;j<(street?p.length-1:p.length);j++){
  const [x,y]=p[j],[u,t]=p[(j+1)%p.length],a=u-x,b=t-y,L=Math.sqrt(a*a+b*b)
  if(!street&&L<=.08)continue
  const n=Math.ceil(L/(street?1.5:.48))
  for(let i=0;i<n;i++){
   const r=(i+(street ? .315 : .27))/n,X=x+a*r,Y=y+b*r
   if(street){
    const w=f.W[j]/(2*L)
    emit(X-w*b,Y+w*a);emit(X+w*b,Y-w*a)
   }else emit(X,Y)
  }
 }
 if(k!==f.v[1])throw Error('Profile mismatch '+f.k+' '+k+' / '+f.v[1])
 return k
}
