import {walkAt,stops} from '../asset-lab/presov-walk.js';

// Shared with the forward and reverse clearance test. No camera animation.
export function itinerary(destinations){
  // The mapped alignment hits the end of a rail and a bench. Walk
  // through the opening instead, leaving the furniture where it stands.
  const path=[destinations[0].at];
  const angle=Math.atan2(89.55-86.61,43.9-49.7);
  for(let i=0;i<=120;i++){
    const t=angle+2*Math.PI*i/120;
    path.push([49.7+5.9*Math.cos(t),86.61+5.9*Math.sin(t)]);
  }
  path.push(destinations[0].at,[41.4,89.15],[38.8,89.4],[25.19,68.81],[35.98,60.87],
    [30.8,55.7],[29.66,50.32],destinations[1].at);
  function guide(a,b){
    for(let m=stops[a].at;m<stops[b].at;m+=.5){
      const [x,,z]=walkAt(m).eye;path.push([x,z]);
    }
    path.push([stops[b].x,stops[b].z]);
  }
  guide(0,3);
  path.push([-20.74,-68.53],destinations[5].at,[-20.74,-68.53]);
  guide(3,5);
  path.push([32,4],[35,12],[38,20.1],destinations[8].at,[61.5,33],[63.5,32.2],[61.2,26],[58,19],[55.5,12]);
  guide(7,8);
  return path;
}

// Fixed north, metric scale. Clip the route to a neighbourhood around
// the visitor so small turns by the rail and the school remain visible.
export function routeMap(canvas,destinations){
  const ctx=canvas.getContext('2d'),path=itinerary(destinations);
  return ([x,,z],yaw)=>{
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,320,320);
    ctx.translate(160,160);
    ctx.scale(4,4);
    ctx.save();ctx.translate(-x,-z);
    ctx.beginPath();
    for(const [a,b] of path)ctx.lineTo(a,b);
    ctx.lineWidth=1.1;ctx.lineJoin='round';ctx.strokeStyle='#f3d29a';ctx.stroke();
    ctx.font='bold 4px system-ui';ctx.textAlign='center';
    for(const [i,{at:[a,b]}] of destinations.entries()){
      ctx.beginPath();ctx.arc(a,b,3,0,Math.PI*2);ctx.fillStyle='#ffefcc';ctx.fill();
      ctx.fillStyle='#163d36';ctx.fillText(i+1,a,b+1.4);
    }
    ctx.restore();
    ctx.fillStyle='white';ctx.font='bold 4px system-ui';ctx.fillText('N',-1.4,-33);
    ctx.rotate(-yaw);
    ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(3,3);ctx.lineTo(0,2);ctx.lineTo(-3,3);
    ctx.closePath();ctx.fillStyle='#60ffe4';ctx.fill();ctx.lineWidth=.65;ctx.strokeStyle='#123d39';ctx.stroke();
  };
}
