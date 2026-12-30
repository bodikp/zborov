import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {rigBody} from '../../assets/vehicles/rig.js';
import {course} from '../../assets/vehicles/course.js';

// Geometry is authored at rest in vehicle space; splitting a material
// into multiple primitives must never lose a door or steering pivot.
export async function fabia(bytes,track=course()){
  const {scene}=await new GLTFLoader().parseAsync(bytes,'');
  scene.name='fabia';
  return rigBody('fabia',track,scene);
}
