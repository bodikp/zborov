import {urbanSky as load} from '../../packages/renderer/sky.js';
export function urbanSky(){
  return load(typeof LANDMARK_MEDIA==='undefined'?undefined:LANDMARK_MEDIA['scenes/kloofendal-sky.webp']);
}
