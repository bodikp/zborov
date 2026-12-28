// Metres in the XZ plane. A sample tracks the rear axle, not the body centre.
// A complete pass ends parked in the same pose, with no teleport at reset.
const pi=Math.PI, clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>t*t*t*(10+t*(-15+6*t));
export const tests=[
  ['Pull away',0,6],['Change lanes',6,12],['Right U-turn',12,23],
  ['Coast',23,26],['Firm brake',26,28],['Hold',28,30],['Reverse into bay',30,40],
  ['Park',40,43],['Pull out',43,57],['Left U-turn',57,68],
  ['Finish',68,72]
];
export const duration=72;
// Each vehicle runs the same manoeuvres in a separate, scaled proving lane.
// The two rounded ends are on opposite sides of the crossing diagonals.
export function course(scale=1){
  const samples=[];
  let distance=0;
  function add(x,z){
    const p=samples.at(-1);
    x*=scale;z*=scale;
    if(p)distance+=Math.hypot(x-p.x,z-p.z);
    samples.push({x,z,d:distance});
  }
  // Smooth entry and exit curvature on the hairpins.
  function bend(sign){
    const {x,z}=samples.at(-1);
    let X=x/scale,Z=z/scale;
    for(let j=0;j<640;j++){
      const u=(j+.5)/640;
      const a=(sign===1?0:pi)+sign*(pi*u-.5*Math.sin(2*pi*u));
      X+=.09*Math.cos(a);Z+=.09*Math.sin(a);
      add(X,Z);
    }
  }
  // A shallow S shift leaves the start and end tangents exactly horizontal.
  for(let i=0;i<=800;i++)add(-36+.09*i,3.3*smooth(clamp((i-215)/260)));
  const right=distance;
  bend(1);
  const back=distance, high=samples.at(-1).z/scale;
  for(let i=1;i<=800;i++)add(36-.09*i,high-(2*high-3.3)*smooth(i/800));
  const left=distance;
  bend(-1);
  // Bring the exit of the second bend back to the launch line.
  const exit=samples.at(-1).z;
  for(let i=samples.length-641;i<samples.length;i++)samples[i].z-=exit*smooth((i-samples.length+641)/640);
  for(let i=0;i<samples.length;i++){
    const p=samples[i],q=samples[i+1]??p,r=samples[i-1]??p;
    p.a=Math.atan2(q.z-r.z,q.x-r.x);
    if(i){const prev=samples[i-1];p.a+=2*pi*Math.round((prev.a-p.a)/(2*pi));p.d=prev.d+Math.hypot(p.x-prev.x,p.z-prev.z)}
  }
  for(let i=0;i<samples.length;i++){
    const q=samples[Math.min(samples.length-1,i+2)],r=samples[Math.max(0,i-2)];
    samples[i].k=(q.a-r.a)/(q.d-r.d);
  }
  return {scale,samples,right,back,left,end:samples.at(-1).d};
}

// Cubic Hermite distance interpolation, with continuous speed through
// each junction and zero speed before changing gear.
export function pose(track,seconds){
  const {scale,samples,right,back,left,end}=track;
  const route=[
    [0,0,0],[6,24*scale,6*scale],[12,right,5.6*scale],[23,back,5*scale],
    [26,back+14*scale,4*scale],[28,back+18*scale,0],[30,back+18*scale,0],[40,back-5*scale,0],
    [43,back-5*scale,0],[57,left,5*scale],[68,end,0],[72,end,0]
  ];
  const time=Math.max(0,Math.min(seconds,72));
  const phase=tests.findIndex(([,a,b])=>a<=time&&time<b);
  const i=phase<0?tests.length-1:phase;
  const [t0,d0,v0]=route[i],[t1,d1,v1]=route[i+1],dt=t1-t0,u=(time-t0)/dt;
  const d=d0+(d1-d0)*u*u*(3-2*u)+dt*(v0*u*(u-1)**2+v1*u*u*(u-1));
  const speed=6*u*(1-u)*(d1-d0)/dt+v0*(3*u*u-4*u+1)+v1*(3*u*u-2*u);
  const acceleration=(6-12*u)*(d1-d0)/(dt*dt)+(v0*(6*u-4)+v1*(6*u-2))/dt;
  let lo=0,hi=samples.length-1;
  while(hi>lo+1){const m=(lo+hi)>>1;if(samples[m].d<d)lo=m;else hi=m}
  const p=samples[lo],q=samples[hi],mix=k=>p[k]+(q[k]-p[k])*clamp((d-p.d)/(q.d-p.d));
  return {x:mix('x'),z:mix('z'),a:mix('a'),k:mix('k'),d,speed,acceleration,phase:i,lo,fraction:clamp((d-p.d)/(q.d-p.d))};
}
