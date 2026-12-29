import {streetVisit,drawMap} from './street-visit.js';
import {extendHlavna} from '../../assets/scenes/kosice-hlavna.js';
import {kosiceGround} from '../../assets/scenes/kosice-ground.js';
import {stops,streetViews,arrivalPose,streetPose,streetDetail,streetShadow,walkLength} from '../../assets/scenes/hlavna-walk.js';
import {buildStreetGround,pedestrian} from '../../packages/renderer/street-ground.js';
import {kosiceStudy} from '../../packages/world/kosice-view.js';

const destinations=stops.map(({name,metres},i)=>{
  const {eye:[x,y,z],target:[a,b,c]}=arrivalPose({name,metres});
  const id=name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll(' ','-');
  return {id:i===stops.length-1?id+'-east':id,en:name,sk:name,at:[x,z],look:[a,b-y+1.62,c]};
});
for(const {id,en,sk,eye:[x,,z],target} of streetViews)
  destinations.push({id,en,sk,at:[x,z],look:target});
const study=kosiceStudy({extend:extendHlavna,detail:streetDetail,shadow:streetShadow});
let ground;
streetVisit({
  routes:[{stops:destinations}],...study,fov:65,
  routeMap(canvas,points){
    const path=[];
    for(let m=0;m<walkLength;m+=2){
      const [x,,z]=streetPose(m).eye;
      path.push([x,z]);
    }
    return drawMap(canvas,points,path);
  },
  compose(){
    const model=study.compose();
    ground=kosiceGround(model,buildStreetGround);
    return model;
  },
  walker:start=>pedestrian(ground,start)
});
