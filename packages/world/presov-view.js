import {createGroundCover} from '../../assets/ground/field.js';
import {parkLawn} from '../../assets/scenes/presov-lawn.js';
import {entranceShadows} from '../renderer/entrance-shadows.js';

// The district study and guided visit share one daylight and glazing setup.
// The visitor can additionally drape the whole scene on surveyed elevations.
const entrances=entranceShadows([
  [-5.27,2.4,17.9],[-25.8,3,-.6],[-10,3,-47.8],[-7.81,2.8,-68.23],
  [47.7,2.4,-12.87],[49.7,2,86.61]
].map(centre=>({centre,radius:48})));

export const presovView={centre:[0,8,0],haze:.0028};
export function presovScene(model,grade){
  model.groundCover={create:createGroundCover,sample:parkLawn(grade),parent:model.parts['Hlavná']};
  model.shadowFocus=entrances;
  for(const probe of model.reflections)
    probe.radius=probe.mesh.parent.userData.assetId==='landmark.sk.presov.palac'?24:38;
  const shop=model.parts['Street fronts'].children.find(o=>o.name.endsWith(' · glass'));
  if(shop)model.reflections.push({mesh:shop,eye:[54,3.1,12],size:128,intensity:1.02,radius:32});
  return model;
}
