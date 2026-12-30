// BJ-OSM-01 wall index runs left to right from the street. MP-167 sheet
// 3-8 constrains the ridge axis, returns and broad colour groups. The
// percentages below are visual estimates in the footprint frame. Entry
// positions, bay divisions and plaster remain regional inferences.
// MP-183 over MP-182 constrains the 13 L2 profiles. Taller west fronts
// and 22/24 use inferred upper floors. Retain the one-storey records
// at 14–18. See the surface survey for the limits of these fits.
const joined=(depth,lo,hi,ratio)=>['x',0,0,50,{
  band:[100-depth,100],wings:[[lo,hi,0,100-depth/2,0,depth/2,ratio]]
}];
export const houses={
  // West. At 13 and 15 lower wings continue into the rear gardens.
  '13':{edge:1,template:'loft',eave:3.85,paint:0xf0e8d7,bays:2,entry:'left',
    rise:2.65,ridge:joined(43,0,100,51),tone:0xbeb6a4},
  // Two distinct falls on the long return. The virtual planes
  // extend beyond the north wall to place their crests at 95–96%.
  // surveyedRoof clips both against the actual footprint.
  '15':{edge:5,template:'ironwork',eave:5.78,paint:0xe0b28a,bays:3,entry:'right',
    rise:5.42,ridge:['x',0,0,50,{band:[69,100],wings:[
      [43,148,0,46,0,7,40],[-4,196,34,88,6,12,98]
    ]}],tone:0x9f5542},
  '17':{edge:5,template:'basement',eave:7.15,paint:0xf1d7ad,bays:4,entry:'left',
    rise:2.24,ridge:['x',0,0,63],tone:0xcac8bf},
  '19':{edge:2,template:'basement',eave:7.43,paint:0xe9d8c6,bays:4,entry:'right',
    rise:1.35,ridge:['x',6,12,75],tone:0xa05a44,stack:[-12.4,416.5]},
  '21':{edge:2,template:'ironwork',eave:5.86,paint:0xd4d9c2,bays:3,entry:'left',
    rise:2.32,ridge:['x',17,29,52],tone:0x565460},
  '23':{edge:1,template:'basement',eave:7.52,paint:0xf7e1b9,bays:3,entry:'centre',
    rise:2.14,ridge:joined(90,14,49,41),tone:0xb8b7ad},
  // East. Eaves follow the individual street segments. Rear returns
  // change side with the footprint. 16A and 16 are separate sites.
  '14':{edge:0,template:'triple',eave:4.45,paint:0xe2b5a2,bays:4,entry:'right',
    rise:5.38,ridge:['x',0,0,49],tone:0xb7593e,stack:[39.4,366.5]},
  '16A':{edge:4,template:'loft',eave:4.16,paint:0xf1e4c5,bays:3,entry:'centre',
    rise:5.33,ridge:['x',0,0,55],tone:0xbfc5ca,stack:[36.2,374.8]},
  '16':{edge:1,template:'triple',eave:4.12,paint:0xd8d5c2,bays:4,entry:'left',
    rise:4.92,ridge:['x',0,0,48],tone:0x434956},
  '18':{edge:4,template:'loft',eave:5.23,paint:0xe8c899,bays:3,entry:'right',
    rise:4.32,ridge:['x',0,0,55],tone:0xb96a43,stack:[36.5,395.3]},
  '20':{edge:6,template:'triple',eave:4.98,paint:0xf0d2ba,bays:3,entry:'left',
    rise:3.04,ridge:joined(62,30,100,63),tone:0xb8b6ab},
  '22':{edge:3,template:'basement',eave:6.1,paint:0xcbd4be,bays:3,entry:'centre',
    rise:1.1,ridge:joined(52,37,100,18),tone:0xbcbcb3},
  '24':{edge:2,template:'ironwork',eave:6.38,paint:0xf1dfca,bays:3,entry:'right',
    rise:1.98,ridge:joined(65,0,68,15),tone:0x525b6a,stack:[31.4,422.4]}
};

// L1 beside the splitter island. The BJ-OSM-01 house tags give storeys
// on the east. MP-167 3-8 shows a narrow street range and long lower
// returns. Estimate the front depth as a fraction of the entire plot.
// For west fronts the local horizontal axis points north.
export const junctionRow={
  // edge, roof tone, ridge, rise
  '4': [7,0xb76b4d,joined(38,0,78,68),2.4],
  '6': [3,0x954f37,['x',0,0,57],2.5],
  '8': [1,0x696667,joined(54,0,69,73),2.35],
  '10':[3,0xc6c3b7,joined(27,0,60,50),1.95],
  '12':[0,0xb57760,joined(19,15,87,48),1.72],
  '3': [2,0xb87554,joined(56,14,40,46),2.95],
  '5': [0,0x8d969e,joined(74,0,55,58),1.55],
  '7': [2,0x475568,joined(61,0,56,46),2.3],
  '9': [3,0xb0b7b7,joined(26,38,100,67),1.85],
  '11':[4,0xb39980,['x',0,0,50],1.95]
};

// L1 on the return. MP-167 3-8 supplies broad roof tones and orientation.
// The short walks at 31/32 end inside the yard, not on the visitor route.
// Edge, finish, ridge, rise, assumed entry side.
export const puskinova={
  '5':[5,0xa7afb5,['x',0,0,50],2.15,'left'],
  '6A':[5,0xd5d5cc,['x',0,0,50],.22,'left'],
  '6':[0,0xd5d5cc,['x',0,0,50],.22,'right'],
  '7':[2,0xb8c0bf,joined(78,0,54,64),2.35,'left'],
  '8':[3,0xb27860,['x',0,0,50],2.7,'left'],
  '9':[3,0x867869,['x',39,36,50],2.9,'left'],
  '10':[0,0xacb7ba,['x',0,0,50],2.05,'left'],
  '11':[5,0x515862,['x',0,0,50],1.35,'right'],
  '12':[0,0xafb5b6,['x',0,0,50],2.6,'centre'],
  '13':[6,0xab9a83,['x',0,0,50],.32,'left'],
  '14':[1,0x974c38,['z',25,23,50],2.75,'right'],
  '31':[4,0xd5d5ce,['x',0,0,50],.24,'centre'],
  '32':[4,0xd5d5ce,['x',0,0,50],.24,'centre']
};
