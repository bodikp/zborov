// Sources describe the precedent. No address, measured dimension or date of
// construction transfers from the precedent to an instance.
export const coverings=['standing','clay','shake','ribbed'];
export const frames=['white','oak','graphite','six-light'];
export const families=[];
function family(year,id,name,width,depth,form,material,sources,basis,parts={}){
  const old=year===1955;
  families.push({id,name,year,width,depth,sources:sources.split(' '),basis,
    kind:parts.service?'service':'house',
    parts:{form,material,levels:1,bays:3,entry:'right',frame:old?'six-light':'white',
      wall:old?'limewash':'skim',base:old?.28:.42,canopy:false,balcony:0,...parts}});
}
const modern=(...args)=>family(2026,...args);
modern('veranda','Raised veranda',11,9,'hip','clay','SV-025 SV-026 SV-027',
  'The stone base and covered entrance follow Duklianska 27. The hipped silhouette is a guide. Skylights and the exact staircase belong to the individual house.',
  {base:.85,canopy:true,entry:'centre',frame:'oak',bays:4});
modern('return','Projecting entrance bay',10,11,'hip','standing','SV-028',
  'The coloured projection, metal roof and railed stair follow No. 28. The special dormer stays with the surveyed house.',
  {projection:'left',accent:0xd58770,base:.76,frame:'oak',bays:3});
modern('long-wing','Five-window wing',16,8,'gable','standing','SV-029',
  'Five windows along the long elevation and a small covered entry. The separate garage is outside this study.',
  {bays:6,canopy:true,entry:'left'});
modern('corner','Sheltered corner',10,10,'hip','standing','SV-030',
  'A covered corner entry below a sheet roof. The two dark dormers cannot be assumed elsewhere.',
  {entry:'left',canopy:true,span:2,frame:'graphite',bays:4});
modern('triple','Three-window front',9,12,'hip','standing','SV-023',
  'Cream hipped house with three white windows and a side entrance.',{entry:'side',bays:3});
modern('loft','Narrow gable loft',7,13,'end','standing','SV-063 SV-072',
  'White gable and small loft light from Šarišská 7. Side access follows No. 17. The rear is inferred.',
  {bays:2,entry:'side',vent:true,frame:'oak'});
modern('garden','Garden cottage',7,10,'hip','standing','SV-071',
  'Low hip, two street windows and a vent under the eaves. The side door position is a guess.',
  {bays:2,entry:'side',vent:true,base:.24,wall:'limewash'});
modern('shutters','Shuttered end room',11,9,'gable','standing','SV-010',
  'End projection and shutters from the joined pair at Duklianska 7–8. A single wing is shown.',
  {projection:'right',entry:'left',shutters:true,bays:4});
modern('lobby','Glazed entrance lobby',11,9,'hip','standing','SV-021',
  'A hipped roof, two front windows and a projecting side lobby. Lobby glazing and dimensions are estimates.',
  {entry:'side',projection:'lobby',bays:2});
modern('paired','Paired sash cottage',9,12,'gable','standing','SV-022 SV-008',
  'Paired six-light joinery, with the raised masonry base seen on a second house.',
  {frame:'six-light',entry:'centre',base:.55,bays:3,paired:true});
modern('planters','Rendered garden front',10,10,'hip','standing','SV-061',
  'Ochre roughcast, flower boxes and weathered sheet. Plant colour and spacing are illustrative.',
  {planters:true,wall:'roughcast',bays:4,canopy:true});
modern('tall-end','Four-light gable',10,14,'end','standing','SV-019 SV-020',
  'Tall gable with four white windows over a clipped hedge. Roof lights are specific to the reference.',
  {entry:'side',bays:4,base:.68});
modern('workshop','Integrated garage',12,10,'gable','clay','SV-062 SV-074',
  'Garage beside a sheltered entrance. Dark tile comes from Šarišská 6, the terrace and steps from No. 22.',
  {garage:true,bays:4,entry:'centre',canopy:true,base:.55});
modern('raised-bay','High bay windows',10,12,'hip','standing','SV-070',
  'A broad projecting room with high sills under a pale metal roof. The opposite side is inferred.',
  {projection:'right',high:true,bays:4,entry:'left',base:.7});
modern('gallery','Long gallery',13,10,'hip','standing','SV-068',
  'Long balcony above open steps and a pale stone base. Rail spacing and the room arrangement are estimates.',
  {levels:2,bays:5,entry:'centre',balcony:.86,base:.65});
modern('motor-house','Balcony over garage',12,10,'gable','standing','SV-069 SV-034',
  'Left garage and full dark-railed balcony. A shallow gable is taken from a second two-storey example.',
  {levels:2,bays:4,garage:true,balcony:.91,frame:'graphite'});
modern('basement','Raised two-storey',12,11,'hip','standing','SV-065 SV-066 SV-067',
  'Four windows across two levels, raised masonry basement and exterior side stair. The stepped rear is omitted.',
  {levels:2,bays:4,entry:'side',base:1.02});
modern('ironwork','Gable balcony',9,12,'end','clay','SV-073 SV-035',
  'Narrow projecting balcony below a gable. The wrought railing is simplified to vertical ironwork.',
  {levels:2,balcony:.45,bays:3,entry:'centre',frame:'oak'});
modern('terraces','Twin terraces',14,11,'flat','standing','SV-078',
  'Two balconies above a garage and a parapet. The covering behind the parapet is unknown.',
  {garage:true,levels:2,bays:5,entry:'centre',balcony:.36,twin:true,frame:'graphite'});

const historic=(...args)=>family(1955,...args);
historic('fricka','Timber gable house',6,14,'end','shake','IN-13 BK-006 BK-016',
  'Frička survivor. Paired street windows and a narrow side entrance in a timber shell. Later photographs do not establish a 1955 finish.',
  {entry:'side',bays:2,wall:'joinery',vent:true});
historic('richvald','Carriage passage',15,7,'gable','shake','HH-01 BG-10',
  'Richvald farm layout and a wagon opening beside the living rooms. The original roof covering is uncertain.',
  {garage:true,entry:'centre',bays:5,wall:'joinery'});
historic('podhradie','Stone-footed porch',13,7,'gable','clay','YR-08 YR-10 IN-01',
  'Masonry on a stone base with porch and service end from the Podhradie reconstruction study. Survival to 1955 is conjectural.',
  {canopy:true,span:2,entry:'centre',bays:5,base:.54});
historic('dlha','Courtyard entrance',14,6,'hip','shake','IN-07',
  'Dlhá Lúka plan. Entry from the long courtyard side. Hip and joinery are illustrative.',
  {entry:'centre',bays:5,base:.22});
historic('mokroluh','Hall and end room',10,6,'gable','shake','IN-08',
  'Mokroluh plan with hall and heated room. Grouped openings reflect the room divisions. Exterior materials are inferred.',
  {entry:'left',paired:true,bays:3,base:.21});
historic('stebnik','Infilled passage',11,6,'gable','clay','IN-09 YR-16',
  'Stebník. A former wagon opening acquired a smaller door and a window after the war. Timing at other farms is unknown.',
  {entry:'centre',infill:true,bays:4,frame:'oak',wall:'joinery'});

const service={service:true,bays:1,entry:'centre',wall:'joinery',base:.1};
historic('cart-barn','Cart barn',8,6,'gable','shake','HH-01 IN-09',
  'Wide, boarded wagon entrance derived from farm plans. The free-standing volume is inferred.',
  {...service,garage:true});
historic('byre','Stable wing',11,5,'gable','shake','YR-10 IN-01 HH-01',
  'Service end of a farmstead, with a narrow stable door. Vent openings and timber cladding are estimates.',
  {...service,bays:3,entry:'left',high:true});
modern('single','Single garage',4,6,'gable','ribbed','SV-062 SV-074',
  'A single garage opening adapted from a house. The detached roof and ribbed sheet are inferred.',
  {...service,garage:true,wall:'skim'});
modern('double','Double garage',7,6,'flat','standing','SV-069 SV-078',
  'An extrapolation from low garages under balconies. Two doors and the roof finish are design choices.',
  {...service,garage:true,wall:'roughcast',bays:2});
modern('store','Boarded store',6,4,'gable','ribbed','HH-01 SV-029',
  'An enclosed service wing derived from farm outbuildings and a separate village garage. Modern re-cladding is inferred.',
  {...service,bays:2,high:true});

modern('tool-shed','Narrow tool shed',3.5,5,'end','ribbed','HH-01 SV-029',
  'A narrow door in the gable of a detached service building. Boarded construction and a modern metal covering are estimates.',
  {...service,vent:true});
modern('equipment','Equipment bay',9,6,'gable','ribbed','HH-01 IN-09 SV-029',
  'A large farm opening adapted to a modern utility wing, with two high lights. Current use and door hardware are inferred.',
  {...service,bays:3,passage:true,high:true});

// G24 has its own evidence. Keep the photographed forms available for
// explicit placements until their fit across independent streets is tested.
const study=(id,name,width,depth,form,cover,refs,note,parts)=>modern('g24-'+id,name,
  width,depth,form,cover,refs,note,{...parts,study:id,wall:'render'});
study('end','Street gable',8,13,'end','standing','PX-13 PX-14951de1 PX-df813eef PX-409a6944 MUN-6600 ZS-14 BJ-FM-191734 BJ-WM-69392685 BJ-WM-170563186 BJ-WM-170563189 BJ-WM-41340949 BJ-WM-41340950 BJ-WM-41320710 BJ-WM-172386325 BJ-WM-16868215 BJ-FM-738038',
  'Kružlov and Lukov show repeated gables with different roof tips and loft windows. Try the boarded end, raised base and close window pair separately. The side entrance and dimensions are estimates.',
  {entry:'side',bays:2,clip:.24,loft:'window',pitch:.93,loftFinish:'wall',spacing:'regular',transom:false});
study('eaves','Low eaves row',14,7.5,'gable','standing','G7-03 G7-03-2 PX-05 PX-e2df5910 MUN-6349 ZS-09',
  'A narrow band of dark courses follows the footway. Glazing and changes of finish are independent of the continuous ridge.',{bays:4,base:.28,pitch:.57,join:true});
study('hip','Garden hip',9,11,'hip','clay','G7-04 PX-747f2d9c PX-cb80e3ad MUN-6355',
  'Two recessed windows, a low hip and contrasting surrounds. The opening count and garden edge can change separately.',{bays:2,entry:'side',pitch:.52,blinds:true});
study('projection','Cross wing',14,9,'gable','clay','PX-a7284b47 PX-b9c4285c PX-de52b8c9',
  'A projecting room carries an upper window. Its own short hip can be replaced with a gable.',{bays:4,pitch:.77,wing:1.36,cap:'hip',offset:.04,dormers:2});
study('upper','Upper floor',12,9,'hip','standing','MUN-1656 PX-4dd8bcad MUN-6349 PX-e2df5910',
  'Trial of a full upper wall with a shallow railed balcony. The ground floor, garage and rear remain estimates.',{levels:2,bays:4,balcony:.85,garage:true,pitch:.53});
export const planting=[
  {id:'hedge',name:'Clipped hedge',sources:['SV-016','SV-019'],basis:'Narrow trimmed street boundary. Species unknown.'},
  {id:'bank',name:'Flowering bank',sources:['SV-035'],basis:'Low flowering growth on the verge. Species and bloom colour are estimates.'},
  {id:'screen',name:'Conifer screen',sources:['SV-022','SV-033'],basis:'Upright evergreens obscure parts of several fronts. Exact cultivar unknown.'}
];
export const familyById=new Map(families.map(t=>[t.id,t]));
