import {projectPoint,pointErrors,fitPose} from './photo-fit.js';
import {k} from '../../packages/world/atlas.js';
import {frames,landmarkIds} from '../../packages/world/heritage.js';

// Separate local metre frame. No Zborov painter transform or survey origin.
export const cathedral='ke-elisabeth';
export function siteIndex(site){
  if(site===cathedral)return cathedral;
  const index=landmarkIds.indexOf(site);
  if(index<0)throw Error('Unknown landmark '+site);
  return index;
}

const rad=Math.PI/180;
const {cos,sin}=Math;
// x, height, z, yaw, pitch, vertical FOV, principal point shift, image roll.
export const limits=[[-250,250],[.1,80],[-250,250],[-720,720],[-89,89],[6,115],[-.7,.7],[-45,45]];
export function bounds(i,site){
  if(site===cathedral){
    if(i===1)return [-6,80];
    // A portrait aimed into the vault may cross a quarter turn at the zenith.
    if(i===7)return [-180,180];
  }
  return limits[i];
}
export function clamp(x,i,site){
  const [min,max]=bounds(i,site);
  return Math.max(min,Math.min(x,max));
}
export const bearing=(index,yaw)=> (yaw-(index===cathedral?0:frames[index][3]/rad)+1080)%360;
export function gridPoint(index,x,z){
  if(index===cathedral)return [x,z];
  const [u,v,,a]=frames[index];
  return [u+x*cos(a)+z*sin(a),v-x*sin(a)+z*cos(a)];
}
export function localPoint(index,u,v){
  if(index===cathedral)return [u,v];
  const [x,z,,a]=frames[index];
  return [(u-x)*cos(a)-(v-z)*sin(a),(u-x)*sin(a)+(v-z)*cos(a)];
}

// Only the village painter compresses the horizontal axes.
const surveyScale=site=>site===cathedral?1:Math.sqrt(k);
export function project(pose,point,width,aspect,site){
  return projectPoint(pose,point,width,aspect,surveyScale(site));
}
export function residuals(record){
  return pointErrors({...record,scale:surveyScale(record.site)});
}
export function refine(record){
  return fitPose({...record,scale:surveyScale(record.site)},(value,i)=>clamp(value,i,record.site));
}
