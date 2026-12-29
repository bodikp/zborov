import {lines} from './plan.js';

// Parameters inferred from the linked views. The 200 m pilot owns these
// choices, while the templates own all joinery, mouldings and roof geometry.
const fronts={
  26:['tenement',9,0xbcd2c3,[48788014],{awning:0x7a422c,depth:5.7}],
  28:['palace',12,0xe4c4b8,[48773863,131443838],{mainLine:[[17.48,47.72],lines[28].line[1]],balcony:true,hoods:null,depth:15,roof:0x915c4a,trim:0xefd7c6,pitch:29}],
  30:['plain',5,0xefe6cf,[48788195],{centres:[.105,.218,.46,.69,.88],sashWidth:1.12,shop:false,groundSashes:true,hoods:null,returnWall:1,depth:26,ground:4.57,storey:5.17,pitch:27}],
  32:['merchant',3,0xe0cfa3,[48787420,11395408],{trades:['info',null,'info'],shopfront:'case',shopSigns:0x26552d,joinery:0x563420,shops:3,hoods:null,returnWall:-1,depth:25,ground:4.46,storey:4.99,pitch:22}],
  34:['tenement',4,0xdac7b6,[44141739,198134030],{trades:['fashion',null,'fashion'],balconyWidth:4.97,shopfront:'case',signColours:[0x343533,0xdbbf8d,0xdbbf8d],shops:3,roof:0x897467,sheet:true}],
  36:['tenement',3,0xe2ae4d,[43630802,198134030],{balcony:false,sashWidth:1.045,ground:4.09,
    centres:[.215,.583,.804],hoods:null,shops:0,accent:0xc18848,archedShops:[[.215,.221],[.583,.191],[.804,.19]]}],
  38:['tenement',3,0xd68963,[43630802],{trades:['fashion',null,'fashion'],shopfront:'inset',shopEdges:[0,.48,.694,1],shopWidths:[3.35,1.18,1.92],joinery:0x282624,centres:[.15,.41,.77],hoods:null,sashWidth:1.21,shops:3,balcony:false,ground:4.18}],
  40:['merchant',8,0xca8b7b,[43630802],{awning:0x783632}],
  42:['tenement',4,0x92c8bf,[44155257],{balcony:false,awning:0x923831}],
  44:['tenement',3,0xd89378,[48732318],{ground:4.83}],
  46:['merchant',4,0xf3d6a2,[43673296],{shop:false,portal:true,depth:10}],
  23:['merchant',5,0xcad7ad,[43626626],{shops:3,shopfront:'plain',archBays:[1],joinery:0x397491}],
  25:['tenement',6,0xddc998,[],{balcony:false}],
  29:['plain',4,0xdcd5b8,[]],
  31:['tenement',6,0xe3baaa,[44139084],{awning:0xb4392b}],
  33:['tenement',1,0xb6d5df,[62880153],{balcony:false,shops:1,ground:3.96}],
  35:['tenement',4,0xe3c893,[]],
  37:['merchant',2,0xd5cdc9,[62880868,131204009],{ground:4.4,storey:4.65}],
  39:['tenement',5,0xecc087,[],{returnWall:-1,depth:34}],
  41:['tenement',4,0xbd935b,[48788481,43828408],{shopfront:'plain',trades:['bank','bank',null,'bank'],joinery:0x423426,sashWidth:2.12,sashColour:0xede3d1,depth:27,balcony:false,hoods:"pediment",shops:4}],
  43:['tenement',3,0xc4bfa8,[43828408],{ground:4.12}],
  45:['tenement',5,0xe1dbc6,[43828408],{balcony:false,awning:0x856032}],
  47:['merchant',4,0xe6ccae,[43627124],{balcony:true,depth:11}],
  M2:['tenement',6,0xd7b088,[]],M3:['merchant',5,0xe9ca9e,[]],
  M4:['plain',5,0xe2dabc,[]],M5:['tenement',4,0xcfa38f,[],{depth:11}]
};
export const houses=Object.entries(fronts).map(([id,[type,bays,paint,refs,options]],seed)=>({
  ...lines[id],id:'ke-'+id,street:id.startsWith('M')?'Mlynská':'Hlavná',number:id.replace('M',''),
  type,bays,paint,refs:refs.map(i=>'KE-WM-'+i),seed:seed+11,...options
}));
// Close the unassigned stretch as one provisional mass. No address attribution.
houses.push({id:'ke-infill',line:[lines[29].line[1],lines[25].line[0]],type:'plain',bays:7,
  paint:0xdccab2,depth:13,seed:42,refs:[]});

// Mapped Alžbetina edges, 2015 address views and 2021 survey strips.
// Eaves, roof depth and shops remain provisional. See alzbetina.md.
export const westShops=[
  // Side, endpoints, address, upper bays, ground height, eave, roof depth, pitch, paint and overrides.
  ['north',2,3,'house-3',4,4.44,14.35,16,19,0xdfd9cf,
    {levels:3,attic:true,shops:3,shopEdges:[0,.421,.674,1],doorFrame:0x516472,joinery:0x38597a,trim:0xf1eadf,shopSigns:0xa6bfcb}],
  ['north',3,4,'house-5',2,4.1,8.83,13.6,34,0xd5bc9d,{shops:2,gable:true}],
  ['north',4,5,'house-7',4,4.1,8.85,15,37,0xe0ded6,{shops:4,joinery:0x924931}],
  ['north',5,6,'house-9',4,4,8.5,13,39,0xc6d2a7,{shops:4,balcony:true,roof:0x775242}],
  ['north',6,7,'house-11',3,4.2,9.24,14,40,0xe2ddd3,
    {shops:0,balcony:true,archedDoor:1,archedShops:[[.191,.24],[.5,.212],[.81,.24]]}],
  ['south',5,6,'hlavna-30',12,4.57,15.53,10,42,0xedd9b6,
    {type:'plain',levels:3,shop:false,trim:0xdbc298}],
  ['south',6,7,'house-4',2,4.06,8.72,16,31,0xd8a357,{shops:2,sheet:true,roof:0x847871,trim:0xe0b16e}],
  ['south',7,9,'house-6',4,4.12,8.85,15,33,0xadb9c3,{shops:4,trim:0xcfced0}],
  ['south',9,11,'house-8',6,4.65,10.12,8.73,36,0xf0dbaf,
    {shops:4,balcony:true,roof:0x735348,passage:{from:15.2,to:15.51,span:4.98,spring:2.48,rise:1.47,shopEnd:12.18,street:'bocna'}}],
  ['south',11,12,'house-10',3,4.68,9.92,16,32,0xe7c895,
    {shops:0,balcony:true,archedDoor:1,archedShops:[[.198,.228],[.5,.16],[.802,.228]]}],
  ['north',7,8,'house-13',5,4.41,9.11,11.92,33,0xc4b25f,
    {type:'plain',levels:2,shops:2,sheet:true,roof:0x847e78,trim:0xd2bd72,
      passage:{from:12.2,to:12.2,span:4.68,spring:2.53,rise:1.36,shopEnd:9.46,street:'masiarska'}}]
].map(([side,start,end,address,bays,ground,eave,depth,pitch,paint,options])=>({
  side,start,end,address,type:'merchant',levels:2,bays,ground,depth,pitch,paint,shop:true,
  storey:(eave-ground-.62)/((options.levels??2)-1),seed:136+start+(side==='north'?18:0),...options
}));
