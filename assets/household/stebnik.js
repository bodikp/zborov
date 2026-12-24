// Stebník. The documented changes are separate switches, not a timeline.
// Source notes provide the room hierarchy, two hearth finishes and alterations.
// Plan dimensions, roof construction, finish and siting of the stoves are studies.
import { roofer } from './homes.js';
const proceedings = 'https://www.muzeumbardejov.sk/evt_file.php?file=1506#page=';
export const stebnikSources = {
  'IN-09': {ref:'IN-09',label:['Stebník plan, fig. 8','Pôdorys domu v Stebníku, obr. 8'],
    when:['1921/22 timber house','Drevenica z rokov 1921/22'],url:proceedings+228},
  'YR-16': {ref:'YR-16',label:['Hall gates and stable','Brána do siene a maštaľ'],
    when:['1930 and after 1945','1930 a po roku 1945'],url:proceedings+227}
};
export const stebnikEvidence = [{
  id:'H6',en:'Stebník · Two heated rooms',sk:'Stebník · Chyža a výmenok',
  when:['1921/22 timber house, later alterations','Drevenica z rokov 1921/22, neskoršie úpravy'],
  notes:[
    'A plastered stove heated the large chyža and a tiled one heated the smaller výmenok. After 1945 brickwork with a door and window replaced broad plank gates. A stone stable followed the timber one.',
    'Vo veľkej chyži kúrili v omietnutej peci, v menšom výmenku v kachľovej. Po roku 1945 nahradila širokú doskovú bránu tehlová stena s dverami a oknom. Za drevenou maštaľou pribudla kamenná.'
  ],
  review:[
    'Compare the plan and photographs in figures 8–11. The room order, dimensions, roof, chimney positions, colours and furniture are proposals. The two alterations can be tested independently. Their exact dates are uncertain.',
    'Porovnajte pôdorys a fotografie na obrázkoch 8 až 11. Poradie miestností, rozmery, strecha, polohy komínov, farby a nábytok sú návrhy. Obe úpravy možno skúšať samostatne. Ich presné dátumy nepoznáme.'
  ],
  variants:[
    ['Broad gate, timber stable','Brick entrance and window','Extended stone stable'],
    ['Široká brána a drevená maštaľ','Murovaný vstup s oknom','Prístavba kamennej maštale']
  ],
  check:[
    'Walk through the hall to both stoves. Change the entrance and extend the stable without resizing the windows or either stove.',
    'Prejdite cez sieň k obom peciam. Zmeňte vstup a predĺžte maštaľ bez zmeny rozmerov okien a pecí.'
  ],
  sources:['IN-09','YR-16']
}];
export const specs = { H6:{
  span:['House width','Šírka domu','m',5.2,6.4,.1,5.4,5.9,6.1],
  room:['Main room length','Dĺžka chyže','m',5.1,6.4,.1,5.2,5.8,6.2],
  hall:['Hall length','Dĺžka siene','m',3.2,4.4,.1,3.3,4.1,3.7],
  small:['Second room length','Dĺžka výmenku','m',3.2,4.7,.1,3.4,4.2,3.8],
  stable:['Timber stable length','Dĺžka drevenej maštale','m',2.8,4.4,.1,3,3.7,3.5],
  infill:['Brick entrance','Murovaný vstup','',0,1,1,0,1,1],
  extension:['Stone stable','Kamenná maštaľ','',0,1,1,0,0,1],
  pitch:['Roof pitch','Sklon strechy','°',35,47,1,43,39,41],
  steel:['Seamed metal roof','Drážkovaná plechová krytina','',0,1,1,0,1,1]
}};
const floor=.32, height=2.5, pi=Math.PI, sides=[-1,1];

export function build(id,p,k) {
  if(id!=='H6')throw new RangeError('Unknown house '+id);
  const {group,box,beam,rod,cyl,rand}=k;
  const roof=group('roof',[0,floor,0]);
  const body=group('Stebník',[0,floor,0]);
  const front=p.span/2, back=-front, extra=p.extension*3.12;
  const left=-(p.room+p.hall+p.small+p.stable+extra)/2;
  const hall=left+p.room, second=hall+p.hall, barn=second+p.small, end=barn+p.stable;
  const door=(hall+second)/2-(p.infill ? .61 : 0), turn=.86;
  const paint=['painted','sage','blue'][p.variant];
  const timber=()=>rand()>.72?'walnut':'beam';
  const plank=()=>rand()>.69?'wood':'oak';
  const direct=(g,n,m,x,y,z,w,h,d,bevel=0)=>box(n,m,[x,y,z],[w,h,d],null,g,bevel);

  // Galvanised seams and wood courses are laid at full size as the bays grow.
  const slope=p.pitch*pi/180;
  function covering(a,b,r,h,angle,metal) {
    const eave=.345, ridge=h+r*Math.tan(angle), length=(r+eave)/Math.cos(angle);
    const x=(a+b)/2, w=b-a, runs=Math.ceil(w/.62);
    if(!metal){
      const craft=roofer(k,roof,'shingle'), top=ridge+craft.thickness+.055;
      const y=top-(r+eave)*Math.tan(angle);
      for(const t of sides){
        const z=t*(r+eave);
        craft.plane([a,y,z],[b,y,z],[b,top,0],[a,top,0]);
        for(const u of [a,b])box('verge board',plank(),[u,(top+y)/2-.065,z/2],
          [.056,.16,length+.05],[t*angle,0,0],roof);
      }
      craft.ridge([a-.055,top,0],[b+.055,top,0]);
      craft.finish('roof covering');
      return top;
    }
    for(const s of sides) {
      const plane=group('roof pitch',[x,ridge,0],[s*angle,0,0],roof);
      direct(plane,'roof decking','walnut',0,0,s*length/2,w,.075,length);
      for(let j=0;j<runs;j++) {
        const u=-w/2+j*w/runs;
        const tone=['#626566','#555e61','#5c6264','#5b6061'][Math.floor(4*rand())];
        direct(plane,'zinc sheet',tone,u+w/runs/2,.042,s*length/2,w/runs,.014,length);
        direct(plane,'folded seam','steel',u,.059,s*length/2,.023,.042,length);
      }
      direct(plane,'apron flashing','steel',0,.052,s*(length-.016),w,.049,.045);
      for(let j=0,n=Math.ceil((w-.36)/.88);j<=n;j++)
        direct(plane,'rafter tail',timber(),-w/2+.18+(w-.36)*j/n,-.087,s*(length-.38),.097,.13,.695);
      for(const t of sides)direct(plane,'verge board',plank(),t*w/2,.016,s*length/2,.056,.168,length);
      direct(plane,'fascia',timber(),0,-.057,s*(length-.019),w,.158,.052);
    }
    direct(roof,'ridge capping','steel',x,ridge+.062,0,w+.115,.143,.202,.018);
    return ridge;
  }
  const crest=covering(left-.46,end+.42,front,height,slope,p.steel);
  // Boarded gables with paired diamond vents, sawtooth ends and a small drip roof.
  function gable(x,s,r,base,angle,ornament){
    const g=group('boarded gable',[x,base,0],[0,s*pi/2,0],roof);
    const count=2*Math.ceil(r/.188)+1, w=2*r/count, rise=r*Math.tan(angle);
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*w, h=(r-Math.abs(u))*Math.tan(angle);
      direct(g,'gable board',timber(),u,h/2-.042,.028,w-.002,h+.098,.065);
      direct(g,'cover batten',plank(),u+w/2,h/2-.092,.067,.032,h+.05,.027);
    }
    if(!ornament)return;
    for(const t of sides) {
      const vent=group('attic vent',[t*.46,rise*.47,.09],[0,0,pi/4],g);
      direct(vent,'vent recess','coal',0,0,0,.315,.315,.025);
      for(const a of sides){
        direct(vent,'vent edge',paint,a*.166,0,.022,.035,.368,.04);
        direct(vent,'vent rail',paint,0,a*.166,.022,.3,.035,.04);
      }
      direct(vent,'vent cross','wood',0,0,.025,.022,.315,.018);
    }
    direct(g,'gable sill','walnut',0,-.01,.104,r*2+.18,.15,.21);
    box('rain skirt','shingle',[0,-.088,.32],[r*2+.27,.058,.62],[.38,0,0],g);
    direct(g,'drip edge',paint,0,-.213,.595,r*2+.29,.089,.065);
    for(const t of sides)
      beam('gable rake','wood',[t*(r-.16),.04,.094],[0,rise-.1,.094],.071,.052,g);
    direct(g,'gable pendant',paint,0,rise-.27,.11,.109,.61,.077);
  }
  gable(left,-1,front,height,slope,true);
  gable(end,1,front,height,slope,!extra);
  direct(roof,'loft floor','pine',(left+end)/2,height,0,end-left,.078,p.span);
  for(let x=left+.45;x<end;x+=.94)
    direct(roof,'ceiling joist','beam',x,height-.097,0,.137,.153,p.span+.31);
  if(extra){
    const a=slope*.86;
    covering(end,end+extra+.31,front-.38,height-.19,a,true);
    gable(end+extra,1,front-.38,height-.19,a,false);
  }

  // Local walls run along X. Windows, jambs, thresholds and room openings
  // use the same offsets as their holes in the wall.
  function sash(g,w) {
    for(const t of sides) {
      direct(g,'painted casing',paint,t*(w/2+.036),1.4,.117,.103,1.093,.054);
      direct(g,'sash stile','whitewood',t*(w/2-.028),1.4,0,.06,1,.2);
      direct(g,'sash rail','whitewood',0,1.4+t*.471,0,w,.058,.2);
      direct(g,'meeting rail','whitewood',0,1.4+t*.137,.01,w,.028,.057);
      const shutter=group('open shutter',[t*(w/2+.075),.9,.177],[0,-t*.18,0],g);
      for(let j=0;j<3;j++)
        direct(shutter,'shutter board',paint,t*w*(j+.5)/6,.5,0,w/6-.004,.981,.035);
      for(const y of [.14,.86]){
        direct(shutter,'shutter strap','iron',t*w*.19,y,.024,w*.38,.031,.013);
        direct(shutter,'hinge knuckle','black',0,y,-.012,.04,.066,.076);
        cyl('hinge pin','black',[0,y,.017],.009,.009,.106,null,shutter,8);
      }
    }
    direct(g,'mullion','whitewood',0,1.4,.012,.049,1,.078);
    direct(g,'window pane','glass',0,1.4,0,w,.998,.007);
    direct(g,'interior sill','pine',0,.874,-.024,w+.26,.054,.359,.009);
    direct(g,'rain cap',paint,0,1.95,.128,w+.32,.068,.16,.009);
    direct(g,'upper trim','cream',0,1.993,.13,w+.37,.02,.174);
  }
  function leaf(g,w,kind) {
    const h=2;
    for(const t of sides)
      direct(g,'door jamb','walnut',t*(w/2+.036),h/2,0,.119,h,.263);
    direct(g,'door head','beam',0,h+.054,0,w+.27,.12,.255);
    direct(g,'threshold','oak',0,.023,0,w,.046,.274,.007);
    if(kind==='pass')return;
    for(const t of kind==='gate'?sides:[-1]){
      const a=kind==='gate'?w/2:w;
      const wing=group('door wing',[t*(w/2-.018),0,.134],[0,t*(kind==='stable'?.09:1.7),0],g);
      for(let i=0,n=Math.ceil(a/.16);i<n;i++){
        direct(wing,'door board',kind==='entry'?paint:plank(),-t*a*(i+.5)/n,h/2,0,a/n-.003,h-.054,.055);
      }
      for(const y of [.26,h-.26]){
        direct(wing,'door rail','beam',-t*a/2,y,-.045,a-.04,.097,.044);
        direct(wing,'hinge band','iron',-t*a*.32,y,.033,a*.64,.056,.017);
        cyl('pintle','steel',[0,y,.026],.018,.018,.141,null,wing,8);
        for(const u of [.12,.34,.55])
          cyl('square nail','steel',[-t*a*u,y,.046],.013,.013,.015,[pi/2,0,0],wing,5);
      }
      beam('door brace','beam',[-t*.097,.31,-.048],[-t*(a-.096),h-.31,-.048],.097,.042,wing);
      direct(wing,'latch','iron',-t*(a-.1),1.04,.045,.137,.059,.048);
      k.torus('iron ring','iron',[-t*(a-.1),.995,.071],.056,.01,null,wing);
    }
  }
  function wall(x,z,angle,w,finish,holes=[],h=height){
    const g=group('wall',[x,0,z],[0,angle,0],body);
    const stone=finish==='stone', log=finish==='log';
    function solid(lo,hi,y,t){
      if(hi-lo<.005)return;
      const n=Math.max(1,Math.round((t-y)/.217)), step=(t-y)/n;
      direct(g,'wall core',log?'walnut':stone?'stone':finish,(lo+hi)/2,(t+y)/2,0,hi-lo,t-y,.183);
      if(finish==='plaster')return;
      for(let i=0;i<n;i++){
        const count=stone?Math.ceil((hi-lo)/.69):1;
        for(let j=0;j<count;j++){
          const width=(hi-lo)/count;
          const mat=stone?['stone','#948a7f','#7f776a'][Math.floor(3*rand())]:
            log?timber():finish==='brick'?'brick':rand()<.14?'#e0d7c4':'lime';
          direct(g,'outer course',mat,lo+(j+.5)*width,y+(i+.5)*step,.091,width-.002,step-.009,.039+rand()*.013);
        }
      }
    }
    let prev=-w/2;
    for(const [u,width,type] of holes){
      const a=u-width/2,b=u+width/2, window=type==='window';
      solid(prev,a,0,h);solid(a,b,window?1.9:2,h);
      const opening=group(type,[u,0,0],null,g);
      if(window){solid(a,b,0,.9);sash(opening,width)}
      else leaf(opening,width,type);
      prev=b;
    }
    solid(prev,w/2,0,h);
    if(!stone)direct(g,'wall plate','beam',0,h-.065,.099,w+.096,.13,.112);
  }
  const hallWidth=p.hall-.21;
  wall((left+hall)/2,front,0,p.room,'lime',[[0,.82,'window']]);
  wall((hall+second)/2,front,0,p.hall,p.infill?'brick':'log',
    p.infill?[[-.61,1,'entry'],[.685,.604,'window']]:[[0,2.47,'gate']]);
  wall((second+barn)/2,front,0,p.small,'lime',[[0,.82,'window']]);
  wall((barn+end)/2,front,0,p.stable,'log',[[0,1.235,'stable']]);
  wall((left+end)/2,back,pi,end-left,'log');
  wall(left,0,-pi/2,p.span+.18,'lime',[[-1.14,.79,'window'],[1.14,.79,'window']]);
  for(const x of [hall,second])wall(x,0,-pi/2,p.span-.18,'plaster',[[turn,1,'pass']]);
  wall(barn,0,pi/2,p.span-.18,'plaster');
  wall(end,0,pi/2,p.span+.18,'log');
  if(extra){
    const r=front-.38;
    wall(end+extra/2,r,0,extra,'stone',[[0,1.12,'stable']],height-.19);
    wall(end+extra/2,-r,pi,extra,'stone',[],height-.19);
    wall(end+extra,0,pi/2,2*r+.17,'stone',[],height-.19);
  }
  for(const x of [left,hall,second,barn,end])for(const s of sides) {
    direct(body,'corner post','walnut',x,height/2,s*front,.217,height,.298);
    for(let j=0;j<6;j++)
      direct(body,'dovetail end',plank(),x,j*.416+.125,s*(front+.153),.196,.178,.067);
  }
  for(const [a,b,room,r] of [[left,hall,true,front],[hall,second,false,front],[second,barn,true,front],
    [barn,end,false,front],[end,end+extra,false,front-.38]]) {
    if(a===b)continue;
    const w=b-a;
    direct(body,'stone plinth','stone',(a+b)/2,-.177,0,w+.071,.286,2*r+.242);
    if(room){
      for(let i=0,n=Math.ceil(w/.212);i<n;i++)
        direct(body,'floorboard',plank(),a+(i+.5)*w/n,-.025,0,w/n-.003,.05,2*r+.2);
    }else direct(body,'earth floor','dirt',(a+b)/2,-.025,0,w,.05,2*r+.2);
    for(const s of sides)for(let i=0,n=Math.ceil(w/.57);i<n;i++)
      direct(body,'fieldstone',rand()<.28?'#797166':'stone',a+(i+.5)*w/n,-.165,s*(r+.114),
        w/n-.008,.221+.068*rand(),.115+.04*rand(),.019);
  }
  for(let i=0;i<2;i++){
    const w=p.infill?1.56:2.8;
    direct(body,'step','stone',door,-.16-.081*i,front+.32+i*.397,w+.1*i,.32-.162*i,.47,.02);
  }
  // Firewood rests on two sleepers beside the stable. Leave the door clear
  // even at minimum bay length. End grain is exposed toward the yard.
  const rack=group('drying firewood',[barn+.355,-floor,front+.43],null,body);
  for(const t of sides){
    direct(rack,'sleeper','beam',t*.218,.06,0,.104,.12,.72);
    direct(rack,'hazel stake','oak',t*.284,.503,.016,.054,1.007,.068);
  }
  for(let row=0;row<7;row++)for(let j=0;j<4-row%2;j++){
    const x=(j-1.5+(row%2)*.5)*.124, y=.18+.107*row, r=.058+rand()*.004;
    const d=.423+.132*rand(), z=.012*rand();
    cyl('split log',timber(),[x,y,z],r,r+.004,d,[pi/2,0,0],rack,8);
    cyl('log end','endgrain',[x,y,z+d/2],r-.008,r-.008,.008,[pi/2,0,0],rack,8);
  }
  if(p.steel){
    // A cast gutter, separate clips and an offset shoe along the stable end.
    const y=height-.345*Math.tan(slope)-.058, z=front+.372;
    rod('eaves gutter','steel',[left-.46,y,z],[end+.42,y,z],.066,roof,12);
    for(let x=left;x<=end;x+=.86)
      rod('gutter strap','iron',[x,y-.007,z-.045],[x+.038,y-.007,z-.045],.089,roof,10);
    const x=end-.21;
    k.pipe('downpipe','steel',[[x,y,z],[x,y-.107,z],[x,y-.293,z-.168],
      [x,1.42,z-.188],[x,.022,z-.188],[x,-.126,z-.104],[x,-.139,z+.03]],.048,body,30);
    for(const v of [.418,1.391])
      direct(body,'pipe clip','iron',x,v,front+.161,.119,.038,.155);
  }

  // The two different fixed stoves stay visible even before furnishing.
  // An independent pair of flues is a visual hypothesis, not a heating model.
  const stoveZ=-1.22;
  for(const t of sides){
    const x=t<0?hall-1.04:second+.83, tile=t>0;
    const g=group(tile?'výmenok · kachľová pec':'chyža · omietnutá pec',[x,0,stoveZ],null,body);
    const w=tile?.84:1.28,d=tile?.795:1.072,m=tile?'tile':'lime';
    direct(g,'hearth stone','stone',0,.068,.113,w+.152,.136,d+.34,.032);
    direct(g,'plastered plinth','plaster',0,.206,0,w+.075,.176,d+.061,.032);
    direct(g,'heater body',tile?'plaster':'lime',0,.947,0,w,1.346,d,.054);
    if(tile){
      for(let i=0;i<7;i++)for(let j=0;j<4;j++){
        const y=.29+(i+.5)*.188;
        direct(g,'glazed tile',m,(j-1.5)*w/4,y,d/2,w/4-.006,.182,.034,.008);
        for(const s of sides)
          direct(g,'glazed return',m,s*w/2,y,(j-1.5)*d/4,.034,.182,d/4-.006,.008);
      }
    }
    direct(g,'stove crown',m,0,1.649,0,w+.12,.103,d+.12,.027);
    direct(g,'stove cap',m,0,1.738,0,w+.052,.109,d+.052,.022);
    direct(g,'firebox surround','iron',0,.667,d/2+.034,.41,.45,.065,.026);
    direct(g,'oven door','soot',0,.667,d/2+.073,.34,.39,.04,.02);
    direct(g,'firebox handle','steel',.127,.661,d/2+.113,.036,.163,.058);
    for(const y of [.544,.802])direct(g,'hinge strap','iron',-.116,y,d/2+.1,.143,.035,.024);
    const top=crest+.39;
    cyl('stovepipe','iron',[x,2.09,stoveZ],.09,.09,.621,null,roof,16);
    direct(roof,'roughcast chimney','plaster',x,(2.312+top)/2,stoveZ,.388,top-2.312,.43);
    for(let i=0;i<3;i++)
      direct(roof,'brick corbel','brick',x,top+i*.079,stoveZ,.43+i*.042,.078,.47+i*.042);
    direct(roof,'chimney throat','soot',x,top+.199,stoveZ,.256,.015,.264);
  }
  // Walk rectangles overlap across the three thresholds and exclude fixed hearths.
  const f=front-.43,b=back+.43;
  const walk=[
    [door-.34,front-.86,door+.34,front+.88],
    [hall+.42,b,second-.42,f],
    [hall-.71,turn-.192,hall+.71,turn+.192],
    [second-.71,turn-.192,second+.71,turn+.192],
    [left+.43,-.034,hall-.42,f],[left+.43,b,hall-2.1,f],
    [second+.42,-.135,barn-.42,f],[second+1.65,b,barn-.42,f]
  ];
  const table=left+1.65;
  k.root.userData.house={floor,walk,entry:[door,front+.58],inside:[door,front-.8],room:[hall-1.22,turn],
    rooms:{living:[p.room-.21,p.span-.21],hall:[hallWidth,p.span-.21],small:[p.small-.21,p.span-.21]},
    placements:{'01':[table,front-2.12,0],'02':[table,front-.46,pi],'03':[table,front-3.27,0]}
  };
}
