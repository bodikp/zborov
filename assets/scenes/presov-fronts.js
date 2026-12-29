// 2026 visit only. See places/sk/localities/presov/survey.md for the
// cross sections. The earlier camera study keeps its original templates.
import {types} from '../architecture/townhouse.js';

// Approximate cornice, roof high point (metres above local ground), storeys,
// local overrides. The raster measures roof surfaces, not storey counts.
const profiles={
  81:[13.7,14.1,3,{shops:5,shopfront:'timber',sashColour:0xe3dac9,hoods:'flat',sheet:true,roof:0x795148}],
  83:[9.95,13.9,2,{groundSashes:true,sashWidth:1.28,sashColour:0x705344}],
  85:[10.25,13.85,2,{shops:3,shopfront:'case',joinery:0x602f25,hoods:'pediment',accent:0xe2c7af}],
  87:[9.1,13.4,2,{depth:19,shops:3,shopfront:'plain',balcony:false,sashColour:0x675246}],
  90:[11.7,12.3,3,{shops:4,shopfront:'office',sheet:true,roof:0x857065,hoods:null}],
  // Preserve the hand-fitted openings on 80 and 80A. Nos. 82, 84 and
  // 88 keep their existing shells behind the separate attic geometry.
  80:[12.58,16.8,3,{recessed:false}],
  '80A':[9.4,16.2,2,{recessed:false}],
  139:[14.3,17.1,3,{returnWall:1,recessed:false,sheet:true,roof:0x646f77}],

  // Infill identifiers are placement keys. Do not put inferred numbers on walls.
  gap:[9.35,11.9,2,{shopfront:'case',shops:3}],
  91:[8.95,13.2,2,{depth:18,groundSashes:true}],
  93:[9.85,13.35,2,{depth:11,shopfront:'case'}],
  92:[10,14.9,2,{depth:19,shopfront:'timber',joinery:0x704b34}],
  94:[10.1,13.25,2,{depth:14,balcony:false,shopfront:'plain'}],
  96:[13.45,15.65,3,{depth:12,groundSashes:true}],
  98:[9.35,14.85,2,{depth:21,shopfront:'plain'}],
  79:[9.85,15.9,2,{depth:21,shopfront:'case'}],
  77:[9.7,15.45,2,{depth:19,groundSashes:true}],
  75:[9.8,14.35,2,{depth:24,shops:6,shopfront:'timber',joinery:0x643b32,balcony:false}],
  '75-south':[17.7,18.5,4,{shopfront:'inset',sheet:true,hoods:null}],
  73:[16.7,18.65,4,{shopfront:'case',sheet:true,hoods:null,roof:0x786f64}],
  71:[14.1,15.3,3,{shopfront:'office',sheet:true}],
  69:[12.85,18.05,3,{depth:18,groundSashes:true}],
  78:[10.45,15.25,2,{depth:17,shopfront:'case',balcony:false}],
  76:[10.5,12.6,2,{depth:18,shopfront:'inset'}],
  74:[12.25,15.9,3,{depth:17,shopfront:'case'}],
  72:[11.65,12.5,3,{shopfront:'office'}],
  70:[11.35,14.1,3,{depth:14,shopfront:'plain'}]
};

export function visitFronts(fronts){
  const end=id=>fronts.find(h=>h.id===id).line;
  // West chords run south to north. The old distant shell ran backwards
  // here, placing its eight-metre-deep rear wall across the pavement.
  const gap={id:'po-gap',line:[end('po-87')[1],end('po-91')[0]],
    type:'merchant',bays:3,paint:0xe1c69d,depth:10,seed:29};
  // The short southern end of the long western chord shares the high
  // roof by the park. Split the chord, keeping both outside joints fixed.
  const [south,north]=end('po-75');
  const length=Math.hypot(north[0]-south[0],north[1]-south[1]);
  const split=south.map((v,i)=>v+(north[i]-v)*8/length);
  const corner={id:'po-75-south',line:[south,split],type:'merchant',bays:3,
    paint:0xd9d5c7,depth:9,seed:30};
  return [...fronts,corner,gap].map(h=>{
    const key=h.id.slice(3),profile=profiles[key];
    if(!profile)return h;
    const [eave,crest,levels,details]=profile;
    if(key==='75')h={...h,line:[split,north],bays:8};
    const ground=h.ground??types[h.type].ground,depth=details.depth??h.depth;
    const pitch=Math.atan2(crest-eave,Math.min(7,depth/2))*180/Math.PI;
    return {...h,recessed:true,...details,levels,pitch,storey:(eave-ground-.62)/(levels-1),
      number:['81','83','85','87','90'].includes(key)?key:undefined};
  });
}
