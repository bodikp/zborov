// Metres east and south in the same street frame as the gallery.
// Each station records a foot position and a point of interest to look at.
// Heights follow the park path, square, crossing and museum pavement.
const guides=[
  [31.1,49.2,-7,21,-1,'Južný park',.035],
  [26.6,46,-7,21,-1],[21,45,-7,17,0],[11,40,-9,13,1],[4,35,-5,10,9],
  [-1,28,-3.55,8,15,'Sv. Mikuláš · Juh'],
  [-3,21,-3.55,4,15],[-9,20,-11,7,10],[-17,18,-21,11,5],
  [-25,14,-30,5,6],[-31,8,-27,7,-2],
  [-33,-.7,-25.8,4.3,-.6,'Sv. Mikuláš · Západ'],
  [-34,-12,-38,7,-21],[-32,-19,-28,6,-27],
  [-23,-22,-9,8,-17],[-15,-24,-2,9,-36],[-12,-31,-8,10,-45],
  [-12.4,-39,-9,8,-48],[-15.34,-46.4,-10,2.94,-47.8,'Svätá Trojica'],
  [-12,-40,-4,9,-32],[-10,-32,4,6,-23],[-6,-25,8,8,-22],
  [4,-24,10,7,-36],[15,-25,5,9,-37],
  [18.5,-23,-6,10,-26,'Medzi kostolmi'],[23,-18,21,7,-40],
  [28,-12,47,9,-11],[30.4,-5,48,8,-12,'Hlavná · 86'],
  [32,4,42,7,10],[35,12,48,6,22],[38,20.1,60,5.1,13,'Priechod'],
  [46.1,18.24,60,6,13,null,.05],[53.3,15.54,60,6,11,null,.05],
  [55.5,12,57,5,6,null,.05],[52.6,6.2,51,6,-5,'Hlavná · 82',.05],
  [48.2,-2,46,6,-14,null,.05],[45.6,-8.2,47.8,4,-13,null,.05],
  [44.48,-11.35,47.7,2.75,-12.86,null,.05],[42.1,-10.55,47.7,2.72,-12.86,'Rákociho palác',.055]
];
const points=guides.map(([x,z,tx,ty,tz,name,h=0])=>{
  const y=1.64+h;
  return {x,z,y,name,yaw:Math.atan2(tx-x,z-tz),pitch:Math.atan2(ty-y,Math.hypot(tx-x,tz-z))};
});
for(const [i,p] of points.entries()){
  const prev=points[i-1];
  p.at=i?prev.at+Math.hypot(p.x-prev.x,p.z-prev.z):0;
  if(i)p.yaw+=2*Math.PI*Math.round((prev.yaw-p.yaw)/(2*Math.PI));
}
export const stops=points.filter(p=>p.name);
export const distance=points.at(-1).at;

// Cubic interpolation with derivatives in metres. Cap the turn at each
// waypoint so a short leg cannot pull a longer one back across a kerb.
export function walkAt(m,pan=0,tilt=0){
  const i=Math.max(1,points.findIndex(p=>p.at>=Math.min(distance,m)));
  const a=points[i-1],b=points[i],len=b.at-a.at,t=Math.max(0,Math.min(1,(m-a.at)/len));
  function sample(k){
    const before=points[i-2]??a,after=points[i+1]??b;
    const tangent=(l,r)=>(r[k]-l[k])*len/(r.at-l.at);
    return a[k]+(b[k]-a[k])*t*t*(3-2*t)+
      t*(1-t)*((1-t)*tangent(before,b)-t*tangent(a,after));
  }
  const eye=['x','y','z'].map(sample),yaw=sample('yaw')+pan;
  const pitch=Math.max(-1.32,Math.min(1.46,sample('pitch')+tilt)),r=8*Math.cos(pitch);
  return {eye,target:[eye[0]+r*Math.sin(yaw),eye[1]+8*Math.sin(pitch),eye[2]-r*Math.cos(yaw)],fov:68};
}
