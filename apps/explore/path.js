export function duration(tour){
  return tour.shots.reduce((total,s)=>total+s.seconds,0)
}
export function sample(tour,seconds){
  const shots=tour.shots
  let i=0,time=Math.max(0,seconds)
  while(i<shots.length-1&&time>=shots[i].seconds)time-=shots[i++].seconds
  const s=shots[i],u=Math.min(1,time/s.seconds),k=u*u*(3-2*u)
  const eye=s.fromEye.map((v,j)=>v+(s.toEye[j]-v)*k)
  // Separate shots use intentional cuts. Only interpolate within a shot.
  return {i,shot:{eye,target:s.target,fov:s.fov-5*k,far:6000,haze:s.haze}}
}
