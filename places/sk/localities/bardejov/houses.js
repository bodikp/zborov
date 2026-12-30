// BJ-OSM-01 wall index runs left to right from the street. MP-167 sheet
// 3-8 constrains the ridge axis, returns and broad colour groups. The
// percentages below are visual estimates in the footprint frame. Entry
// positions, bay divisions, eaves and plaster remain regional inferences.
const transverse=(end,offset=50)=>['z',0,end,offset];
const joined=(depth,lo,hi,ratio)=>['x',0,0,50,{
  band:[100-depth,100],wings:[[lo,hi,0,100-depth/2,0,depth/2,ratio]]
}];
export const houses={
  // West. At 13 and 15 the long ranges run into the rear gardens.
  '13':{edge:1,template:'loft',eave:3.62,paint:0xf0e8d7,bays:2,entry:'left',
    rise:2.15,ridge:transverse(0,49),tone:0xbeb6a4},
  '15':{edge:5,template:'triple',eave:3.82,paint:0xe0b28a,bays:3,entry:'right',
    rise:3.1,ridge:joined(40,19,100,84),tone:0x9f5542},
  '17':{edge:5,template:'garden',eave:3.31,paint:0xf1d7ad,bays:4,entry:'left',
    rise:2.65,ridge:joined(67,0,32,51),tone:0xcac8bf},
  '19':{edge:2,template:'planters',eave:3.76,paint:0xe9d8c6,bays:4,entry:'right',
    rise:3.05,ridge:['z',21,35,49],tone:0xa05a44,stack:[-12.4,416.5]},
  '21':{edge:2,template:'corner',eave:3.64,paint:0xd4d9c2,bays:3,entry:'left',
    rise:2.7,ridge:['x',17,29,52],tone:0x565460},
  '23':{edge:1,template:'paired',eave:3.52,paint:0xf7e1b9,bays:3,entry:'centre',
    rise:2.55,ridge:joined(83,14,49,41),tone:0xb8b7ad},
  // East. Eaves follow the individual street segments. Rear returns
  // change side with the footprint. 16A and 16 are separate sites.
  '14':{edge:0,template:'tall-end',eave:4.06,paint:0xe2b5a2,bays:4,entry:'right',
    rise:3.42,ridge:transverse(0,48),tone:0xb7593e,stack:[39.4,366.5]},
  '16A':{edge:4,template:'loft',eave:3.46,paint:0xf1e4c5,bays:3,entry:'centre',
    rise:2.8,ridge:joined(59,0,70,78),tone:0xbfc5ca,stack:[36.2,374.8]},
  '16':{edge:1,template:'tall-end',eave:3.82,paint:0xd8d5c2,bays:4,entry:'left',
    rise:3.03,ridge:['x',0,0,48],tone:0x434956},
  '18':{edge:4,template:'loft',eave:3.6,paint:0xe8c899,bays:3,entry:'right',
    rise:3.12,ridge:joined(51,1,71,83),tone:0xb96a43,stack:[36.5,395.3]},
  '20':{edge:6,template:'triple',eave:3.93,paint:0xf0d2ba,bays:3,entry:'left',
    rise:3.18,ridge:joined(62,30,100,63),tone:0xb8b6ab},
  '22':{edge:3,template:'loft',eave:3.32,paint:0xcbd4be,bays:3,entry:'centre',
    rise:2.46,ridge:joined(42,37,100,86),tone:0xbcbcb3},
  '24':{edge:2,template:'garden',eave:3.49,paint:0xf1dfca,bays:3,entry:'right',
    rise:2.58,ridge:joined(65,0,68,80),tone:0x525b6a,stack:[31.4,422.4]}
};
