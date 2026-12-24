// Two houses studied by M. Volovár. The room functions are evidence.
// The dimensions, arrangement, fittings and exterior finishes are studies.
import * as T from 'three';

const paper = 'https://www.muzeumbardejov.sk/evt_file.php?file=1506#page=';
function page(ref, n, en, sk) {
  return {ref, label:[en+' · '+n, sk+' · '+n], when:['2026 publication','Vydané v roku 2026'], url:paper+n};
}
export const regionalSources = {
  'IN-07':page('IN-07',219,'Dlhá Lúka plan','Pôdorys domu v Dlhej Lúke'),
  dlKitchen:page('IN-07',220,'Kitchen','Kuchyňa'),
  dlPantry:page('IN-07',221,'Pantry','Komora'),
  mkDoors:page('IN-08',224,'Doors','Dvere'),
  mkBeam:page('IN-08',225,'Beam and chimney','Trám a komín'),
  mkUtilities:page('IN-08',226,'Water and electricity','Voda a elektrina')
};
export const regionalEvidence = [
  {id:'H4', en:'Dlhá Lúka · Courtyard entrance', sk:'Dlhá Lúka · Vchod z dvora',
    when:['Timber dated 1921/22','Drevo datované do rokov 1921/22'],
    notes:['The small entrance hall opens from the yard. There is a separate kitchen and a pair of plank-floored rooms with plaster ceilings. The later street entrance is omitted.',
      'Do malého prikľeta sa vchádza z dvora. Dom má samostatnú kuchyňu a dve izby s doskovými podlahami a omietnutými stropmi. Neskorší vstup z ulice sme vynechali.'],
    review:['The kitchen range belongs beside the chimney partition. Room dimensions, pantry position, painted joinery, tile roof and the canopy are proposals.',
      'Sporák patrí ku komínovej priečke v kuchyni. Rozmery izieb, poloha komory, farebnosť stolárskych prvkov, škridla aj strieška sú návrhy.'],
    variants:[['Short canopy','Deep hall and broad entrance','Steep roof and longer rooms'],
      ['Krátka strieška','Hlbší prikľet a široký vstup','Strmá strecha a dlhšie izby']],
    check:['Enter from the yard, turn into either room or continue to the kitchen. Change the hall depth and check all three connections.',
      'Z dvora vojdite do prikľeta, odbočte do jednej z izieb alebo pokračujte do kuchyne. Zmeňte hĺbku prikľeta a overte všetky tri priechody.'],
    sources:['IN-07','dlKitchen','dlPantry']},
  {id:'H5', en:'Mokroluh · Earthen hall', sk:'Mokroluh · Pitvor s hlinenou podlahou',
    when:['1922 by family recollection','Rok 1922 podľa spomienok rodiny'],
    notes:['Earth in the hall, boards in the room. A tiled cooking stove stood behind the door and a separate room had an iron range. Water came from a well. Electricity arrived in 1956.',
      'V pitvore bola hlinená podlaha, v izbe dosky. Za dverami stál kachľový sporák, v samostatnej miestnosti železný sporák. Vodu nosili zo studne. Elektrinu zaviedli v roku 1956.'],
    review:['The two appliance positions are study placements using catalogue proxies. Check room dimensions, log finish, the clipped gable, sheet roofing and wood store against exterior views.',
      'Polohy oboch spotrebičov aj ich katalógové modely sú približné. Na záberoch zvonka treba overiť rozmery izieb, úpravu zrubu, podlomený štít, plechovú krytinu a prístrešok na drevo.'],
    variants:[['Gable and short wood store','Clipped gable with eaves','Deep hips and long wood store'],
      ['Štít a krátky prístrešok','Polvalba s presahom','Hlboké polvalby a dlhý prístrešok']],
    check:['Cross the earthen hall and inspect both cooking positions. Widen the hall without moving the stoves away from their partitions.',
      'Prejdite cez pitvor a prezrite si obe miesta na varenie. Rozšírte pitvor bez posunu sporákov od priečok.'],
    sources:['IN-08','mkDoors','mkBeam','mkUtilities']}
];

const span=['House width','Šírka domu','m',5.2,6.4,.1,5.3,5.9,6.3];
const room=['Front room','Predná izba','m',4.4,6,.1,4.6,5.1,5.9];
const rear=['Rear room','Zadná izba','m',4.1,5.7,.1,4.2,4.8,5.6];
const pitch=['Roof pitch','Sklon strechy','°',33,47,1,35,41,46];
export const specs={
  H4:{span,room,rear,pitch,
    kitchen:['Kitchen length','Dĺžka kuchyne','m',3,4.4,.1,3.2,4.2,3.6],
    hall:['Hall depth','Hĺbka prikľeta','m',1.8,2.6,.1,1.8,2.5,2.1],
    pantry:['Pantry depth','Hĺbka komory','m',1.4,2.1,.1,1.4,1.8,2.1],
    canopy:['Canopy width','Šírka striešky','m',1.8,3.6,.1,1.9,3.5,2.7]},
  H5:{span,room,rear,pitch,
    hall:['Hall length','Dĺžka pitvora','m',2.7,4.2,.1,2.8,3.4,4.1],
    hip:['Hip run','Dĺžka polvalby','m',0,2.1,.1,0,1.3,2.1],
    store:['Wood store length','Dĺžka prístreška','m',1.7,3.5,.1,1.8,2.6,3.5],
    eave:['Eaves','Presah strechy','m',.4,.9,.05,.45,.8,.6]}
};
const {PI,cos,tan,ceil}=Math;
const sides=[-1,1], y=.34, thick=.22;
const mid=(a,b)=>(a+b)/2;
const local=(k,g)=>(n,m,x,h,z,w,t,d,angle=0)=>k.box(n,m,[x,h,z],[w,t,d],[0,0,angle],g);

// Each opening replaces a real part of the wall. Local +z points outdoors.
function windowFrame(k,g,w,sill,h,trim,shutters,rows) {
  const put=local(k,g), c=sill+h/2;
  put('old glass','glass',0,c,0,w-.08,h-.08,.006);
  for(const s of sides){
    put('window jamb',trim,s*(w/2-.034),c,0,.069,h,.23);
    put('window rail',trim,0,c+s*(h/2-.034),0,w,.069,.23);
    put('weatherboard',trim,s*(w/2+.019),c,.132,.119,h+.15,.047);
    put('inner jamb','whitewood',s*(w/2+.006),c,-.129,.092,h+.09,.041);
    if(shutters) {
      const half=w*.48, x=s*(w/2+.11+half/2);
      for(let i=0;i<4;i++)put('shutter plank',trim,x+(i-1.5)*half/4,c,.145,half/4-.004,h,.04);
      for(const t of sides){
        put('shutter batten',trim,x,c+t*h*.35,.177,half+.01,.078,.033);
        put('shutter hinge','iron',x-s*half*.31,c+t*h*.35,.202,half*.59,.036,.018);
      }
      k.beam('shutter brace',trim,[x-s*half*.42,c-h*.32,.181],[x+s*half*.42,c+h*.32,.181],.061,.038,g);
    }
  }
  put('central mullion','whitewood',0,c,.021,.046,h-.09,.071);
  for(let i=1;i<rows;i++)put('glazing bar','whitewood',0,sill+h*i/rows,.022,w-.09,.031,.044);
  put('sloping sill','whitewood',0,sill-.02,.023,w+.32,.066,.364);
  put('window head',trim,0,sill+h+.031,.136,w+.25,.104,.067);
  put('drip cap','whitewood',0,sill+h+.093,.158,w+.31,.033,.146);
  for(const s of sides)put('pyramid nail','brass',s*(w/2+.023),sill+h+.028,.172,.031,.031,.014,PI/4);
}

function doorFrame(k,g,w,trim,exterior) {
  const put=local(k,g), h=2.04;
  for(const s of sides){
    put('door jamb','oak',s*(w/2-.035),y+h/2,0,.075,h,.236);
    for(const face of sides)put('door casing',trim,s*(w/2+.016),y+h/2,face*.133,.121,h+.034,.054);
    put('door lintel',trim,0,y+h+.032,s*.135,w+.24,.111,.057);
  }
  put('oak threshold','oak',0,y+.021,0,w,.044,.254);
  if(!exterior)return;
  // Open against the exterior timber, with inset panels and iron latch.
  const W=w-.11, x=-w/2+.048-W/2;
  put('door leaf',trim,x,y+1.02,.216,W,1.99,.061);
  for(const level of [.56,1.49]){
    put('recessed panel','oak',x,y+level,.252,W-.22,.71,.021);
    for(const s of sides){
      put('raised panel moulding',trim,x+s*(W/2-.111),y+level,.262,.037,.73,.034);
      put('raised panel edge',trim,x,y+level+s*.345,.265,W-.23,.043,.03);
    }
  }
  for(const t of [.28,1.75])k.rod('hinge knuckle','iron',[-w/2,y+t,.183],[-w/2,y+t+.16,.183],.027,g);
  put('latch plate','iron',x-W/2+.071,y+.99,.254,.071,.26,.027);
  put('latch lever','brass',x-W/2+.124,y+1.053,.279,.188,.029,.041);
}


// Roof coordinates are in world metres. Hips retreat along the ridge at
// the same pitch as the eaves. Adjacent faces share identical boundary points.
function cover(k,g,p,L,D,T0,tile,trim) {
  const hip=p.hip||0, edge=D+(p.eave||.54), end=L+.41;
  const angle=p.pitch*PI/180, slope=tan(angle), ridge=T0+.21+D*slope;
  const high=z=>ridge-Math.abs(z)*slope, width=z=>end-Math.max(0,hip-Math.abs(z));
  const sheet=tile?'terracotta':'#625e57', points=[],uv=[];
  function quad(a,b,c,d){
    for(const pt of [a,b,c,a,c,d]){
      points.push(...pt);
      uv.push((pt[0]+pt[1]*.5)/1.35,(pt[2]+pt[1]*.4)/1.35);
    }
  }
  const roofPoint=(x,z,dh=0)=>[x,high(z)+dh,z];
  for(const s of sides){
    const limits=hip?[0,hip,edge]:[0,edge];
    for(let i=1;i<limits.length;i++){
      const a=limits[i-1]*s,b=limits[i]*s;
      const ll=roofPoint(-width(a),a),lr=roofPoint(width(a),a);
      const rl=roofPoint(-width(b),b),rr=roofPoint(width(b),b);
      if(s>0)quad(ll,rl,rr,lr); else quad(ll,lr,rr,rl);
    }
    if(hip){
      const a=roofPoint(s*(end-hip),0),b=roofPoint(s*end,-hip),c=roofPoint(s*end,hip);
      for(const pt of (s<0?[a,b,c]:[a,c,b])){points.push(...pt);uv.push(pt[0],pt[2])}
      for(const f of sides){
        k.rod('hip flashing','steel',a,roofPoint(s*end,f*hip),.045,g,8);
        for(let i=.34;i<hip-.04;i+=.43){
          k.rod('hip fold','steel',roofPoint(s*(end-hip+i),f*i),[s*end,high(hip),f*i],.017,g,6);
        }
      }
      k.box('hip plate','beam',[s*(end-.045),high(hip)-.054,0],[.095,.115,2*hip],null,g);
    }
    k.box('eaves closure',tile?'lime':'beam',[0,T0+.095,s*D],[2*L+.198,.201,.219],null,g);
    k.box('eaves fascia','beam',[0,high(edge)-.065,s*edge],[2*end+.04,.134,.067],null,g);
    const len=2*end, n=ceil(len/.76);
    for(let i=0;i<=n;i++){
      const x=(i/n-.5)*(len-.18), start=Math.max(0,Math.abs(x)-end+hip);
      k.beam('exposed rafter','oak',roofPoint(x,s*start,-.088),roofPoint(x,s*edge,-.088),.086,.121,g);
    }
    if(!tile){
      const sheets=ceil(len/.52);
      for(let i=1;i<sheets;i++){
        const x=(i/sheets-.5)*len, start=Math.max(0,Math.abs(x)-end+hip);
        k.rod('standing seam','steel',roofPoint(x,s*start),roofPoint(x,s*edge),.023,g,6);
      }
    }else{
      const n=ceil(edge/(.336*cos(angle))), m=ceil(len/.218), d=edge/n, w=len/m;
      for(let j=0;j<n;j++)for(let i=0;i<m;i++){
        const x=-end+i*w, z=j*d, dh=.038+k.rand()*.017;
        const pt=(u,v)=>roofPoint(x+u*w,s*(z+v*(d+.019)),(v?dh:.001)+(u===.77?.017:0));
        for(const [a,b] of [[.01,.77],[.77,.99]]){
          if(s>0)quad(pt(a,0),pt(a,1),pt(b,1),pt(b,0));
          else quad(pt(a,0),pt(b,0),pt(b,1),pt(a,1));
        }
        const a=pt(.01,1), b=pt(.99,1);
        quad(a,b,[b[0],b[1]-.041,b[2]],[a[0],a[1]-.041,a[2]]);
      }
    }
    // Board-and-batten gables terminate at the sloping roof, below the half hip.
    const nBoards=ceil(D*2/.175)|1, board=D*2/nBoards;
    const side=k.group('gable',[s*L,T0,0],[0,s*PI/2,0],g), put=local(k,side);
    for(let i=0;i<nBoards;i++){
      const x=(i+.5-nBoards/2)*board, h=high(Math.max(hip,Math.abs(x)))-T0;
      put('gable boarding',tile?'whitewood':'wood',x,h/2+.045,.082,board-.002,h+.123,.069);
      put('gable batten',tile?trim:'beam',x+board*.48,h/2-.048,.125,.031,h-.04,.03);
    }
    put('gable ledge','beam',0,.036,.105,D*2+.31,.131,.27);
    if(tile){
      for(const t of sides){
        put('vent shade','soot',t*.39,.75,.156,.34,.51,.044);
        for(let j=0;j<5;j++)put('vent louvre',trim,t*.39,.556+j*.098,.191,.375,.045,.082);
        put('head moulding',trim,t*.39,1.018,.184,.43,.064,.107);
      }
      put('gable diamond',trim,0,1.43,.155,.24,.24,.05,PI/4);
      put('diamond inset','whitewood',0,1.43,.184,.123,.123,.021,PI/4);
    }
    for(const t of sides)k.beam('bargeboard',tile?trim:'beam',roofPoint(s*end,t*hip,-.03),
      roofPoint(s*end,t*edge,-.03),.087,.164,g);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  k.mesh('roof covering',sheet,geo,null,null,g);
  const xl=end-hip;
  if(tile){
    const n=ceil(2*xl/.37), len=2*xl/n;
    for(let i=0;i<n;i++)
      k.cyl('ridge tile','terracotta',[-xl+(i+.5)*len,ridge+.013,0],.112,.093,len+.015,[0,0,PI/2],g,12);
  }else k.rod('ridge capping','steel',[-xl,ridge,0],[xl,ridge,0],.067,g);
  return ridge;
}

function yardRoof(k,g,x,D,w,store,trim){
  const h=store?2.02:2.50, d=store?1.03:1.16;
  for(const s of sides){
    const at=x+s*(w/2-.19);
    if(store){
      k.box('wood store post','beam',[at,h/2,D+d-.14],[.105,h,.105]);
      k.box('stone woodpile runner','stone',[at,.041,D+.51],[.16,.082,.88]);
    }
    k.beam('canopy brace',trim,[at,h-.61,D+.08],[at,h+.01,D+d-.12],.093,.097,g);
    k.beam('canopy cheek',trim,[at,h+.31,D+.08],[at,h,D+d],.119,.112,g);
  }
  k.box('canopy rail',trim,[x,h-.041,D+d-.129],[w-.07,.125,.116],null,g);
  const count=ceil(w/.146), board=w/count;
  for(let i=0;i<count;i++)k.box('canopy board',store?'shingle':'oak',
    [x+board*(i+.5-count/2),h+.224,D+d/2+.048],[board-.001,.056,Math.hypot(d,.32)+.14],[Math.atan(.32/d),0,0],g);
  if(!store){
    k.box('canopy fascia',trim,[x,h+.006,D+d+.088],[w+.043,.126,.048],null,g);
    for(let i=0;i<count;i++)k.box('canopy fringe','whitewood',
      [x+board*(i+.5-count/2),h-.018,D+d+.121],[board*.55,board*.55,.027],[0,0,PI/4],g);
    return;
  }
  for(const s of sides)k.box('wood bearer','beam',[x,.1,D+.51+s*.208],[w-.29,.16,.082]);
  const n=Math.floor((w-.55)/.143), delta=(w-.55)/n;
  for(let i=0;i<n;i++)for(let j=0;j<5+2*cos(i*2.7);j++){
    const xx=x+(i+.5-n/2)*delta, yy=.245+j*.13, dz=D+.747+.052*k.rand();
    k.rod('stacked log','beam',[xx,yy,D+.17],[xx,yy,dz],.072,null,8);
    k.rod('sawn end',k.rand()>.38?'endgrain':'oak',[xx,yy,dz-.002],[xx,yy,dz+.009],.064,null,8);
  }
}


export function build(id,p,k){
  if(id!=='H4'&&id!=='H5')throw new RangeError('Unknown regional house '+id);
  const light=id==='H4', top=light?3.13:3.01;
  const D=p.span/2, L=(p.room+(p.kitchen||p.hall)+p.rear)/2;
  const A=-L+p.room, B=L-p.rear, C=mid(A,B), Z=D-(light?p.hall/2:1.11);
  const entry=D+.82, roof=k.group('roof'), put=local(k,k.root);
  const trim=(light?['sage','blue','redwood']:['blue','sage','painted'])[p.variant];
  const house=k.root.userData.house={floor:y,walk:[],entry:[C,entry],inside:[C,D-.62],
    room:[mid(-L,A),Z],rooms:{living:[p.room-thick,p.span-thick],rear:[p.rear-thick,p.span-thick-(p.pantry||0)]}};
  const path=(a,b,c,d)=>house.walk.push([a,b,c,d]);
  function rect(a,b,c,d){
    k.assert(c-a>1.1&&d-b>1.1,'Room too small');
    path(a+.37,b+.37,c-.37,d-.37);
  }
  function wall(dir,at,a,b,openings=[],outside=true){
    const horizontal=dir%2===0, pivot=mid(a,b);
    const wall=k.group('timber wall',horizontal?[pivot,0,at]:[at,0,pivot],[0,dir*PI/2,0]);
    const add=local(k,wall), sign=dir===1||dir===2?-1:1;
    const run=(x0,x1,lo,hi)=>{
      if(hi<=lo||x1<=x0)return;
      const centre=sign*(mid(x0,x1)-pivot);
      add(light?'lime finish':'clay daub',light?'lime':'plaster',centre,mid(lo,hi),0,x1-x0,hi-lo,light?thick:.192);
      if(!light&&outside){
        const step=(top-y)/13;
        for(let i=0;i<13;i++){
          const bot=Math.max(lo,y+i*step+.009), cap=Math.min(hi,y+(i+1)*step-.008);
          if(cap-bot<.006)continue;
          add('hewn timber',i%5===1?'wood':'oak',centre,mid(bot,cap),.079,x1-x0,cap-bot,.065+k.rand()*.011);
        }
      }
    };
    let start=a;
    for(const [x,w,type] of openings){
      const door=type==='door', loft=type==='vent', h=door?2.04:loft?.46:light?1.21:1.04;
      const bottom=y+(door?0:loft?1.48:light?.9:.97);
      const x0=x-w/2,x1=x+w/2;
      k.assert(x0>start+.1&&x1<b-.1,'Opening outside its bay');
      run(start,x0,y,top);
      run(x0,x1,y,bottom);
      run(x0,x1,bottom+h,top);
      const g=k.group('opening',[sign*(x-pivot),0,0],null,wall);
      if(door){
        doorFrame(k,g,w,trim,outside);
        const r=w/2-.312;
        if(horizontal)path(x-r,at-.52,x+r,at+.52);
        else path(at-.52,x-r,at+.52,x+r);
      }else windowFrame(k,g,w,bottom,h,trim,type==='shutter',loft?1:light?3:2);
      start=x1;
    }
    run(start,b,y,top);
    if(!outside)return;
    add('wall plate','beam',0,top-.071,0,b-a+.12,.143,.265);
    const door=openings.find(o=>o[2]==='door');
    const sills=door?[[a,door[0]-door[1]/2],[door[0]+door[1]/2,b]]:[[a,b]];
    for(const [lo,hi] of sills)
      add('sill timber',light?'stone':'beam',sign*(mid(lo,hi)-pivot),y+.058,0,hi-lo,.12,.248);
    const n=ceil((b-a)/.53);
    for(let j=0;j<2;j++){
      let left=a;
      for(let i=0;i<n;i++){
        const end=i===n-1?b:a+(b-a)*(i+.68+k.rand()*.58)/n;
        add('fieldstone','stone',mid(left,end)-pivot,.081+j*.155,.085,end-left-.007,.153,.116+k.rand()*.04);
        left=end;
      }
    }
  }

  put('stone footing','stone',0,.129,0,2*L+.23,.258,2*D+.23);
  function floor(a,b,m){
    const n=m==='dirt'?1:ceil((b-a)/.213);
    for(let i=0;i<n;i++)
      put(m==='dirt'?'earthen floor':'floorboard',m,a+(i+.5)*(b-a)/n,y-.041,0,(b-a)/n-.002,.082,p.span+.22);
  }
  floor(-L-.11,A,'pine'); floor(A,B,light?'oak':'dirt'); floor(B,L+.11,'pine');
  const win=light?.96:.84;
  wall(-1,-L,-D+.11,D-.11,[[-1.12,win,light?'shutter':'pane'],[1.12,win,light?'shutter':'pane']]);
  wall(1,L,-D+.11,D-.11,light?[[-D+p.pantry/2,.5,'vent'],[.18,.84,'pane']]:[[.2,win,'shutter']]);
  wall(0,D,-L-.11,L+.11,[[mid(-L,A),win,'shutter'],[C,1.06,'door'],...(light?[[mid(B,L),win,'pane']]:[])]);
  wall(2,-D,-L-.11,L+.11,[[mid(-L,A),win,'pane'],[C,.82,'pane'],[mid(B,L),light?.57:win,light?'vent':'pane']]);
  for(const x of [A,B])wall(-1,x,-D+.11,D-.11,[[Z,.98,'door']],false);
  rect(-L,-D,A,D);
  if(light){
    const back=D-p.hall, pantry=-D+p.pantry;
    wall(0,back,A+.11,B-.11,[[C,.97,'door']],false);
    wall(0,pantry,B+.11,L-.11,[[B+.98,.94,'door']],false);
    rect(A,-D,B,back);rect(A,back,B,D);rect(B,-D,L,pantry);rect(B,pantry,L,D);
    house.rooms.kitchen=[p.kitchen-thick,p.span-p.hall-thick];
    house.rooms.pantry=[p.rear-thick,p.pantry-thick];
    house.placements={'01':[-L+1.36,-D+1.06,0],'03':[-L+1.39,-D+2.17,PI],
      '05':[L-1.16,D-1.45,PI],'10':[A+.66,-D+1.04,PI/2]};
    yardRoof(k,roof,C,D,p.canopy,false,trim);
  }else{
    rect(A,-D,B,D);rect(B,-D,L,D);
    house.placements={'01':[-L+1.39,-D+1.12,0],'03':[-L+1.39,-D+2.24,PI],'05':[L-1.16,D-1.45,PI],
      '09':[A-.83,Z-1.5,-PI/2],'10':[B+.66,-D+1.04,PI/2]};
    yardRoof(k,roof,mid(B,L),D,p.store,true,'beam');
  }
  path(C-.2,D+.28,C+.2,D+1.1);
  for(let i=0;i<2;i++)put('stone step','stone',C,.076+i*.144,D+.347+(1-i)*.349,1.55-i*.12,.152,.49);
  for(const s of sides)for(const f of sides){
    if(light){
      put('lime corner','plaster',s*L,mid(y,top),f*D,.285,top-y,.283);
      put('corner base','stone',s*L,y+.13,f*D,.304,.26,.304);
    }else for(let i=0;i<13;i++){
      const dh=(top-y)/13;
      put('notched log end','beam',s*(L+(i%2?.083:0)),y+(i+.5)*dh,f*(D+(i%2?0:.081)),i%2?.396:.209,dh-.011,i%2?.202:.392);
    }
  }
  const ridge=cover(k,roof,p,L,D,top,light,trim);
  k.box('ceiling',light?'plaster':'wood',[0,top+.038,0],[2*L+.22,.076,p.span+.22],null,roof);
  const n=ceil(2*L/.98);
  if(!light)for(let i=0;i<n;i++)k.box('floor joist','beam',[(i+.5-n/2)*2*L/n,top-.063,0],[.145,.146,p.span+.41],null,roof);
  for(const x of (light?[A]:[A,B])){
    const z=x===A&&!light?Z-1.5:-D+1.04;
    const h=ridge+(x===A?.48:.22);
    k.box('chimney shaft','lime',[x,mid(top,h),z],[.426,h-top,.431],null,roof);
    for(let i=0;i<4;i++)
      k.box('chimney course',i===3?'stone':'brick',[x,h+i*.085,z],[i===3?.56:.466,.083,i===3?.56:.471],null,roof);
    k.box('flue','soot',[x,h+.298,z],[.273,.015,.273],null,roof);
    put('chimney breast','plaster',x,mid(y,top),z,.366,top-y,.53);
  }
  k.assert(house.walk.every(([a,b,c,d])=>a<c&&b<d),'Invalid walk rectangle');
}
