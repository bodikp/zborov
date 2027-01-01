export {portalFocus} from './kosice-view.js';
import {CatmullRomCurve3,Vector3} from 'three';

// Eye and point of interest in the MP-180 square frame. Follow the high
// side of the south flight, keeping the rail and park on the left.
const keys=[
  [-77,23.72,23,24,-10,'Alžbetina'],
  [-46,12.6,22,22,-10],[-21,3.4,21,19,-10],[-4,-3,19,14,-11],
  [7,-7.5,16,4.7,-9.5,'West front'],[12.5,-9.52,16,3.2,-9.5],
  [10,-12.7,16,5.8,-10],[6,-19.5,17,16,-19],
  [7,-31,18.5,20,-24,'Žigmund Tower'],[14,-35,20,15,-26],
  [22,-35,21,8,-27],[28,-33.1,34,10,-25],[31,-31.24,38.7,8,-26],
  [35.25,-31.23,38.7,3.37,-26,'North portal'],[38.65,-29.3,38.7,3,-26],
  [42,-32.65,38.7,6,-26],[48,-34.65,39,16,-25],
  [57,-37,48,19,-19,'North choir'],[65,-33,57,17,-18],
  [71,-28,65,16,-15],[76,-21,68,14,-13],
  [79,-14,72,11,-10,'Apse'],[79,-7,72,9,-8],[76,-3.4,71,6,-6],
  [71,-1.52,67,7,-5],[65,1.38,60,9,-3,'Choir terrace'],
  [59,6.81,54,10,2],[53,13.86,49,9,8],[46,15.19,40,9,11],
  [39,15.56,38.6,2.19,10,'South porch'],[35.4,15.11,38.6,7,11],
  [29,15.42,32,10,11],[23,17,22,12,7,'Matthias Tower'],
  [16,17,20,14,5],[10,12,19,15,2],[6,4,18,13,-6],
  [5,-4,18,13,-10],[7,-7.5,16,4.7,-9.5,'West front']
];
const path=new CatmullRomCurve3(keys.map(([x,z])=>new Vector3(x,1.66,z)));
const gaze=new CatmullRomCurve3(keys.map(([,,x,y,z])=>new Vector3(x,y,z)));
path.arcLengthDivisions=32*(keys.length-1);
const distances=path.getLengths();
export const walkLength=path.getLength();
export const stops=keys.flatMap((k,i)=>k[5]?[{name:k[5],metres:distances[i*32]}]:[]);
export function streetPose(metres){
  const t=path.getUtoTmapping(Math.max(0,Math.min(1,metres/walkLength)));
  return {eye:path.getPoint(t).toArray(),target:gaze.getPoint(t).toArray(),fov:67};
}
