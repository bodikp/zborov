// Nonuniform monotone Hermite interpolation. No overshooting a roof or
// reversing at a waypoint when the neighbouring velocities have the same sign.
export const duration=t=>t.keys.at(-1).time
const cache=new WeakMap()
function prepare(t){
  let yaw
  const points=t.keys.map(k=>{
    const [x,y,z]=k.target.map((v,i)=>v-k.eye[i])
    const a=Math.atan2(x,-z)
    yaw=yaw==null||k.fade?a:yaw+Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))
    return {...k,values:[...k.eye,yaw,Math.atan2(y,Math.hypot(x,z)),Math.hypot(x,y,z)]}
  })
  for(const [i,p] of points.entries()){
    const prev=points[i-1],next=points[i+1]
    p.velocity=p.values.map((v,j)=>{
      if(!prev||!next||p.fade||next.fade)return 0
      const a=(v-prev.values[j])/(p.time-prev.time),b=(next.values[j]-v)/(next.time-p.time)
      return a*b<=0?0:2*a*b/(a+b)
    })
  }
  cache.set(t,points)
  return points
}
export function sample(t,seconds){
  const keys=cache.get(t)??prepare(t)
  let i=0
  const time=Math.max(0,Math.min(duration(t),seconds))
  while(keys[i+1]?.time<=time)i++
  let a=keys[i],b=keys[i+1]??a,fade=0
  if(b.fade&&a!==b){
    const progress=(time-a.time)/(b.time-a.time)
    fade=Math.sin(Math.PI*progress)**2
    if(progress>=.5)a=b
    else b=a
  }
  const d=b.time-a.time,u=d?(time-a.time)/d:0
  const [x,y,z,yaw,pitch,r]=a.values.map((v,j)=>v+(b.values[j]-v)*u*u*(3-2*u)+
    d*u*(1-u)*((1-u)*a.velocity[j]-u*b.velocity[j]))
  const h=r*Math.cos(pitch)
  const eye=[x,y,z],target=[x+h*Math.sin(yaw),y+r*Math.sin(pitch),z-h*Math.cos(yaw)]
  while(i&&!keys[i].en)i--
  return {i,fade,shot:{eye,target,fov:t.fov,near:a.inside?.09:.8,far:a.inside?190:t.far??2800,haze:t.haze}}
}
