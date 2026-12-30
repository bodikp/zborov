// Verify the exported wheel geometry and quantify the sensitivity of projected
// cap centres to published track variants, without moving the photo cameras.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parked} from './parked.mjs';
import {fitments} from './running-gear.js';
import {projectPoint} from '../../../apps/asset-lab/photo-fit.js';
import {types} from '../../../assets/vehicles/types.js';
const root=process.argv[2];
const poses=JSON.parse(readFileSync(root+'/poses.json'));
const observations=JSON.parse(readFileSync(new URL('observations.json',import.meta.url)));
const results={};
for(const [key,spec] of Object.entries(fitments)){
  const car=parked(root+'/final',key),t=types[key];
  const wheels=car.children.filter(m=>m.material.name==='tyres');
  assert.equal(wheels.length,4);
  const half=(t.W-.25)/2;
  const original=[half*2000,half*2000].map(Math.round);
  const track=spec.track??original;
  for(const m of wheels){
    const [,x,r,z]=m.userData.joint.split(':').map(Number);
    m.geometry.computeBoundingBox();
    const {min,max}=m.geometry.boundingBox;
    assert.ok(Math.abs(Math.abs(z)*2000-track[x>0?0:1])<.01);
    assert.ok(Math.abs((max.z-min.z)*1000-spec.section)<.01);
    assert.ok(Math.abs(min.y)<1e-5&&Math.abs(max.y-r*2)<1e-5);
    assert.ok(Math.abs(x-(t.L/2-t.O-(x>0?0:t.B)))<1e-5);
    assert.ok(Math.max(Math.abs(min.z),Math.abs(max.z))<=t.W/2);
  }
  const compare=(tracks,cap)=>{
    const residuals=[];
    for(const [i,[w,h,s,front,rear]] of observations[key].slice(0,2).entries()){
      const pose=poses[key+(i+1)].pose;
      for(const [j,mark] of [front,rear].entries()){
        const z=s*(tracks[j]/2000+cap);
        const [u,v]=projectPoint(pose,[t.L/2-t.O-t.B*j,t.r,z],w,w/h);
        residuals.push(Math.hypot(u-mark[0],v-mark[1]));
      }
    }
    return +(residuals.reduce((a,b)=>a+b)/residuals.length).toFixed(3);
  };
  const nominal=spec.inches*12.7+spec.section*spec.aspect/100;
  results[key]={track,original,section:spec.section,rimInches:spec.inches,
    nominalUnloadedRadiusMm:+nominal.toFixed(2),sceneRadiusMm:t.r*1000,
    meanHubErrorPx:{previous:compare(original,.126),capOnly:compare(original,spec.cap),
      revised:compare(track,spec.cap),
      ...(key==='kodiaq'?{alternative190hp:compare([1575,1565],spec.cap)}:{})}};
}
console.log(JSON.stringify(results,null,1));
