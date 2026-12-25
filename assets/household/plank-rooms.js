// See regional.js for the wall axes, windows, flue centres and joist spacing.
// H4 has an enclosed kitchen behind the hall. H5 cooks in two separate rooms.
const right=Math.PI/2, turn=Math.PI;
export function layout(id,p,h,style,put){
  const dl=id==='H4', second=style===1;
  const D=p.span/2, L=(p.room+(dl?p.kitchen:p.hall)+p.rear)/2;
  const A=-L+p.room, B=L-p.rear, C=(A+B)/2, F=(A-L)/2, R=(L+B)/2;
  const Z=dl?D-p.hall/2:D-1.11, face=dl?.11:.096;
  const destinations={hall:[C,Z],living:[F,.04]};
  // Each range has a 45 cm rear offset to its sleeve, flush to the
  // chimney breast. The two vessels sit on the centres of the iron rings.
  function cook(key,v,x,z,yaw,two){
    const stove=put(key,'10',v,{door:second?12:0},x,z,yaw).userData.config;
    const dx=stove.width*.00236, dz=stove.depth*.005-.36;
    const support={on:key,level:stove.height/100};
    put(key+'-pot','11',second?2:1,{},-dx,dz,.15,support);
    if(two)put(key+'-pan','11',second?0:2,{},dx,dz,-.27,support);
  }

  // Two windows in the gable leave a narrow solid strip for a picture.
  const tx=-L+1.63, tz=-D+1.26;
  put('bench','02',1,{length:second?1.85:1.66},tx,-D+.45);
  if(second)put('side-bench','02',0,{},-L+.42,-D+1.49,right);
  put('table','01',second?2:1,{drawer:0,length:second?1.55:1.35},tx,tz);
  const dressed=dl||second;
  if(dressed)put('cloth','04',second?2:1,{},0,0,0,{on:'table'});
  const service={on:dressed?'cloth':'table'};
  put('plate','15',second?1:0,{},-.39,.16,-.22,service);
  put('jug','16',dl?1:0,{},-.33,-.18,.36,service);
  put('lamp','17',second?2:0,{lit:second&&!dl?0:1},.29,-.13,.1,service);
  put('dish','15',second?0:2,{},.23,.23,.17,service);
  put('chair','03',second?2:0,{},tx+.3,-D+2.13,turn-.14);
  if(!second)put('side-chair','03',1,{},-L+.52,tz,right+.1);
  put('picture','20',dl?1:2,{},-L+face,0,right,{wall:1.54});
  put('plates','13',1,{width:1.19},-L+.88,-D+face,0,{wall:1.41});
  put('dresser','14',second?1:0,{},A-.93,-D+.48);
  put('bed','05',second?2:1,{},-L+(second?.96:.77),D-1.31,turn);
  put('quilt','06',second?2:1,{},0,0,0,{on:'bed'});
  if(second)put('cradle','07',2,{},A-1.2,D-.69,.03);
  else put('wheel','19',1,{},A-1.34,D-.51,turn-.17);

  if(dl){
    const back=D-p.hall, pantry=-D+p.pantry;
    cook('range',second?0:1,A+.633,-D+1.04,right,true);
    // Crockery and a tall jug on the work board opposite the stove.
    put('work','01',0,{length:1.3},B-.57,-D+1.21,-right);
    put('rack','13',2,{width:1.46},B-face,-D+1.21,-right,{wall:1.18});
    put('pitcher','16',second?0:1,{},-.39,-.14,.37,{on:'work'});
    put('stack','15',2,{},.33,.09,0,{on:'work'});
    put('bowl','15',0,{},-.1,.17,0,{on:'work'});
    put('window-chair','03',second?0:1,{},C+.05,-D+.46,-.23);
    put('left-plate','15',1,{},C-.91,-D+face,0,{wall:1.56});
    put('right-plate','15',1,{petals:8},C+.91,-D+face,0,{wall:1.56});
    put('water','12',second?1:0,{},A+.52,-D+1.97,.1);
    put('wash','12',1,{},C+.93,D-.39,turn);
    // Keep the pantry's west end open from the adjoining bedroom.
    put('grain','08',0,{lid:second?0:46},L-1.03,-D+.53);
    put('pail','12',2,{},L-2.07,-D+.51);
    put('rear-bed','05',second?1:0,{},L-1.3,D-.81,-right);
    put('cover','06',second?1:0,{},0,0,0,{on:'rear-bed'});
    put('linen','08',second?2:1,{},L-1.04,pantry+.54);
    put('portrait','20',0,{},L-1.04,pantry+face,0,{wall:1.38});
    destinations.kitchen=[C,(-D+back)/2];
    destinations.rear=[B+1.09,(pantry+D)/2];
    destinations.pantry=[B+.98,-D+p.pantry/2];
    return second?{
      title:['The front room set for visitors','Predná izba pripravená pre hostí'],
      note:['A cloth covers the long table. A cradle stands beside the wide bed. The pantry opens from the second bedroom. The furnishings are proposed.',
        'Na dlhom stole je obrus. Pri širokej posteli stojí kolíska. Do komory sa vchádza z druhej izby. Zariadenie je návrh.'],
      eye:[A-.76,h.floor+1.49,D-1.83],target:[-L+1.47,h.floor+.97,-D+1.38],fov:57,destinations
    }:{
      title:['Cooking across the hall','Varenie za prikľetom'],
      note:['The hall leads to a separate kitchen. A work table faces the range across a short aisle. The arrangement and tile finish are proposals.',
        'Z prikľeta sa vchádza do samostatnej kuchyne. Oproti sporáku stojí pracovný stôl. Rozmiestnenie aj kachľový obklad sú návrhy.'],
      eye:[C,h.floor+1.43,back-.07],target:[C,h.floor+1,-D+1.12],fov:68,destinations
    };
  }

  cook('range',1,A-.633,Z-1.5,-right,second);
  cook('iron',2,B+.633,-D+1.04,right,!second);
  put('well','12',0,{},A+.47,-D+.54);
  put('supplies','08',0,{lid:second?35:0},B-.53,-D+1.42,-right);
  put('work','01',second?1:0,{length:1.15,drawer:0},R+.04,-D+.64);
  put('pitcher','16',second?2:1,{},-.34,-.13,.2,{on:'work'});
  put('stack','15',2,{},.31,.12,.05,{on:'work'});
  put('bowl','15',0,{},-.1,.15,0,{on:'work'});
  put('rack','13',second?1:2,{width:1.0},L-.86,-D+face,0,{wall:1.21});
  put('potatoes','08',0,{length:.86,lid:24},L-.84,-D+.51);
  put('back-chair','03',second?1:0,{},R+.4,-D+1.46,turn+.24);
  put('painted','15',1,{},B+.89,-D+face,0,{wall:1.52});
  put('water','12',second?1:2,{},B+.54,-D+2.02,.15);
  put('seat','02',second?1:0,{},L-.45,.2,-right);
  put('chest','08',second?2:1,{},L-1.2,D-.53,turn);
  put('portrait','20',1,{},L-1.2,D-face,turn,{wall:1.53});
  if(second){
    // Electricity is recalled only from 1956. Snap the rose to a real joist.
    const pitch=2*L/Math.ceil(2*L/.98);
    const beam=-L+(Math.floor((tx+L)/pitch)+.5)*pitch;
    put('bulb','18',0,{drop:34},beam,tz,0,{ceiling:3.01-.136-h.floor});
  }
  destinations.rear=[R,.13];
  return second?{
    title:['A bulb above the table','Žiarovka nad stolom'],
    note:['The family recalled electricity from 1956. A pendant on a joist and the old lamp together suggest a later household. The stove forms are approximate.',
      'Rodina spomínala zavedenie elektriny v roku 1956. Žiarovka na tráme aj stará lampa naznačujú neskoršie zariadenie. Tvary sporákov sú približné.'],
    eye:[-L+2.06,h.floor+1.48,D-.94],target:[F+.45,h.floor+1.05,-D+1.2],fov:65,destinations
  }:{
    title:['A second hearth','Druhé ohnisko'],
    note:['Across the earthen hall, an iron range supplements the tiled stove behind the front room door. Both positions and the work table are proposed.',
      'Za pitvorom s hlinenou podlahou je železný sporák. V prednej izbe za dverami stojí kachľový sporák. Polohy oboch sporákov aj pracovného stola sú návrhy.'],
    eye:[L-1.23,h.floor+1.42,D-1.85],target:[B+1.84,h.floor+1.01,-D+1.1],fov:56,destinations
  };
}
