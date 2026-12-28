import {streetVisit,drawMap} from './street-visit.js';
import {compose} from '../../assets/scenes/kosice.js';
import {extendHlavna} from '../../assets/scenes/kosice-hlavna.js';
import {kosiceGround} from '../../assets/scenes/kosice-ground.js';
import {stops,streetPose,streetDetail,streetShadow,walkLength} from '../../assets/scenes/hlavna-walk.js';
import {buildStreetGround,pedestrian} from '../../packages/renderer/street-ground.js';
import {portalFocus} from '../asset-lab/kosice-walk.js';

const destinations=stops.map(({name,metres},i)=>{
  const {eye:[x,y,z],target:[a,b,c]}=streetPose(metres);
  const id=name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll(' ','-');
  return {id:i===stops.length-1?id+'-east':id,en:name,sk:name,at:[x,z],look:[a,b-y+1.62,c]};
});
let ground;
streetVisit({
  routes:[{stops:destinations}],centre:[40,6,0],haze:.0017,shadowSize:2048,
  routeMap(canvas,points){
    const path=[];
    for(let m=0;m<walkLength;m+=2){
      const [x,,z]=streetPose(m).eye;
      path.push([x,z]);
    }
    return drawMap(canvas,points,path);
  },
  compose(){
    const model=compose({extend:extendHlavna});
    ground=kosiceGround(model,buildStreetGround);
    streetDetail(model);
    model.shadowFocus=eye=>portalFocus(eye)||streetShadow(eye);
    // The free walk stays outdoors. As in the Lab, omit interior batches.
    for(const {geometry} of model.parts['St Elisabeth'].children){
      const start=geometry.userData.parts?.find(p=>p.id.includes('.interior.'))?.first;
      if(start!==undefined)geometry.setDrawRange(0,start*3);
    }
    model.reflections=[];
    return model;
  },
  walker:start=>pedestrian(ground,start)
});
