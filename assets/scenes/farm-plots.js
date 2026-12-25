// Three fictional Lab studies. Coordinates in metres. No map registrations.
export const farmViews = {
  Gate: [1.7,1.65,14,-1.4,1.6,2],
  Yard: [-.5,1.65,3,3,1.47,-5],
  House: [-.25,1.65,6,-3.15,1.15,1.3],
  Above: [0,33,.01,0,0,0],
};
export const farmStudies = [
  {id:'bays',sk:'Stavebné detaily',en:'Eight construction bays',start:[-6,4.2,8,0,1.2,0]},
  ...[1910,1950].map(year=>({id:'farm-'+year,sk:'Gazdovstvo · '+year,en:'Farmstead study',
    year,start:[12,9.6,18,-.8,1.4,-1.6]})),
].map(s=>({...s,study:true,width:36,length:40,cover:'yard',count:12}));

// Wall, footing, joinery, roof, apron. One full-size bay for each roof system.
export const bays = [
  ['limewash','fieldstone','hewn','shake','ruts'],
  ['render','rubble','sawn','beaver','yard'],
  ['smooth','sandstone','planed','pantile','macadam'],
  ['cracks','cobble','split','thatch','litter'],
  ['spall','handbrick','silver','seam','trampled'],
  ['stucco','firedbrick','painted','corrugated','twin'],
  ['mortar','rubble','endgrain','felt','macadam'],
  ['limewash','fieldstone','peeling','diamond','yard'],
];
export const bayX = index => (index-3.5)*3.6;
export function bayView(index){
  const x=bayX(index);
  return [x+1.1,2.26,4.6,x,1.52,0];
}

export function farmPlot(definition,plant){
  const bench=!definition.year;
  const positions=bench?Array.from({length:12},(_,i)=>[i*3-16.5,-7-i%2*3]):
    [[10,6],[11,1],[10,-5],[-11,4],[-12,-3],[-9,-12],[0,-14],[6,-13],
      [14,10],[15,-11],[-15,12],[-15,-10]];
  positions.forEach(([x,z],i)=>plant(i,x,z,['apple','pear','cherry','oak'][i%4],i%4===3?2:1));
  function sample(x,z){
    const bare=bench ? Math.abs(x)<15&&z>-2&&z<3.6 :
      (Math.abs(x)<8&&z>-11&&z<9)||Math.abs(x)<1.25&&z>8;
    const strip=!bench&&Math.abs(x)<.34&&z>9.2&&definition.year===1910;
    return {height:0,cover:bare&&!strip?null:'yard',density:strip?.6:bare?0:1,cut:.68,moisture:.45};
  }
  return {definition,route:()=>0,halfRoad:1.2,elevation:()=>0,sample};
}
