import {lines} from './plan.js';

// Parameters inferred from the linked views. The 200 m pilot owns these
// choices, while the templates own all joinery, mouldings and roof geometry.
const fronts={
  26:['tenement',9,0xbcd2c3,[48788014],{awning:0x7a422c,depth:5.7}],
  28:['palace',13,0xe4baaa,[48773863,131443838],{balcony:true,depth:15,roof:0x785240}],
  30:['plain',4,0xefe6cf,[48788195],{returnWall:1,depth:26,ground:3.65}],
  32:['merchant',3,0xe0cfa3,[48787420,11395408],{returnWall:-1,depth:25}],
  34:['tenement',4,0xd7c7b0,[44141739,198134030],{roof:0x897467,sheet:true}],
  36:['tenement',3,0xe2ae4d,[43630802,198134030],{balcony:false,ground:4.09,
    shops:0,accent:0xc18848,archedShops:[[.215,.221],[.583,.191],[.804,.19]]}],
  38:['tenement',3,0xd68963,[43630802],{balcony:false,ground:4.18}],
  40:['merchant',8,0xca8b7b,[43630802],{awning:0x783632}],
  42:['tenement',4,0x92c8bf,[44155257],{balcony:false,awning:0x923831}],
  44:['tenement',3,0xd89378,[48732318],{ground:4.83}],
  46:['merchant',4,0xf3d6a2,[43673296],{shop:false,portal:true,depth:10}],
  23:['merchant',5,0xcad7ad,[43626626]],
  25:['tenement',6,0xddc998,[],{balcony:false}],
  29:['plain',4,0xdcd5b8,[]],
  31:['tenement',6,0xe3baaa,[44139084],{awning:0xb4392b}],
  33:['tenement',1,0xb6d5df,[62880153],{balcony:false,shops:1,ground:3.96}],
  35:['tenement',4,0xe3c893,[]],
  37:['merchant',2,0xd5cdc9,[62880868,131204009],{ground:4.4,storey:4.65}],
  39:['tenement',5,0xecc087,[],{returnWall:-1,depth:34}],
  41:['tenement',4,0xbd935b,[48788481,43828408],{returnWall:1,depth:27,balcony:false}],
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
