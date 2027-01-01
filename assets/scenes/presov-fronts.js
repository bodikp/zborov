// 2026 walking assembly. The earlier photo study keeps its own templates.
import infill from '../../places/sk/localities/presov/worlds/2026/placements.json' with {type:'json'};
import {types} from '../architecture/townhouse.js';

// Cornice, crest and inhabited levels. The rectory's raised screen is
// masonry above the second floor, not a third occupied storey.
const profiles={
  81:[9.8,14.1,2,{bays:4,paint:0xd88c62,trim:0xffebcd,sheet:true,roof:0x795148}],
  83:[9.95,13.9,2,{paint:0xe1c499,trim:0xceb18b,roofLights:3}],
  85:[10.25,13.85,2,{paint:0xe1bda7,trim:0xf5e9dc}],
  87:[9.1,13.4,2,{paint:0xe1ba8e,trim:0xf4e0bb,depth:19,balcony:false}],
  90:[10.7,12.3,2,{paint:0xefeadc,trim:0xe0d9c7,sheet:true,roof:0x857065}],
  80:[12.58,16.8,3,{recessed:false}],
  '80A':[9.4,16.2,2,{recessed:false}],
  139:[14.3,17.1,3,{returnWall:1,recessed:false,sheet:true,roof:0x646f77}]
};
export function visitFronts(fronts){
  const row=fronts.filter(h=>!infill.some(p=>p.id===h.id)).map(h=>{
    const key=h.id.slice(3),profile=profiles[key];
    if(!profile)return {...h,treatment:'L2'};
    const [eave,crest,levels,details]=profile;
    const ground=h.ground??types[h.type].ground,depth=details.depth??h.depth;
    const pitch=Math.atan2(crest-eave,Math.min(7,depth/2))*180/Math.PI;
    return {...h,...details,levels,pitch,storey:(eave-ground-.62)/(levels-1),treatment:'L2'};
  });
  return [...row,...infill.map(p=>({...p,treatment:'L1'}))];
}
