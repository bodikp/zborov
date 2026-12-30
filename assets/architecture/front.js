import {entryCanopy,porchGable} from './entry-canopy.js';
import {frame,facade,opening,downpipe,balustrade} from './components.js';
import {sample,doubleGlazed,entryStyle} from './resolve.js';

const {min,max,floor,ceil}=Math;
const iron=0x45403b,stone=0xb7aa97,trim=0xefebd9;
const frames={white:0xf6f3ea,oak:0x66422d,graphite:0x484749,'six-light':0xd9cead};

// Depth between the outer reveal, frame, glazing and projecting sill is real.
// The backing is closed to keep the unmodelled interior out of view.
export function windowUnit({box,pane,quad},p,x,y,z,w,h,seed,detailed){
  const m=p.sash?.key??'plain',c=p.sash?.color??frames[p.frame],s=p.frame==='six-light',glass=[0x40535c,0x54636a,0x657273,0x39494f][floor(seed*4)];
  pane(m,c,x,y,z+.034,w+.145,h+.15,.7);
  pane('glass',glass,x,y,z+.04,w,h,.47);
  if(detailed){
    for(const sign of [-1,1]){
      const a=x+sign*(w/2+.075);
      quad('plain',stone,[a,y-h/2-.07,z+.032],[a,y-h/2-.07,z+.103],
        [a,y+h/2+.07,z+.103],[a,y+h/2+.07,z+.032],.62);
      pane('plain',trim,a,y,z+.104,.07,h+.23);
      if(p.shutters)pane('joinery',trim,a+sign*.21,y,z+.06,.34,h+.08,.62);
      if(seed>.43)pane('plain',0x999d96,x+sign*w*.413,y,z+.043,w*.174,h-.04,.48);
    }
    box('plain',trim,x,y+h/2+.105,z+.062,w+.235,.075,.124);
    box('plain',stone,x,y-h/2-.105,z+.095,w+.29,.08,.21);
    if(p.planters){
      box('plain',0xa55e3b,x,y-h/2-.04,z+.207,w*.86,.21,.22);
      for(let i=0;i<7;i++)box('leaf',i%3?0x446329:0xe24f39,x+(i-3)*w*.106,y-h/2+.086,z+.2,.14,.12+.045*(i%3),.16);
    }
  }
  pane(m,c,x,y,z+.052,.054,h);
  if(s||detailed)for(const fraction of s?[-1/6,1/6]:[.19])
    pane(m,c,x,y+h*fraction,z+.054,w,.05);
}

function railing({box,pane},x,y,z,w){
  box('metal',iron,x,y+.91,z,w,.055,.055);
  box('metal',iron,x,y+.14,z,w,.04,.04);
  const count=ceil(w/.185);
  for(let k=0;k<=count;k++)pane('metal',iron,x+w*(k/count-.5),y+.46,z,k%5?.024:.046,.91);
}

// A closed plank gate may be scribed to a crossfall. Keep a straight
// stone threshold across both leaves, above the high spots in its bed.
function gateBed(grade,x,z,width){
  const r=width/2+.085;
  const slope=(grade(x+r,z+.105)-grade(x-r,z+.105))/(2*r);
  let crest=-Infinity,low=Infinity;
  const count=2*ceil(r/.1);
  for(let i=0;i<=count;i++){
    const u=r*(2*i/count-1);
    for(const d of [-.005,.105,.215]){
      const y=grade(x+u,z+d)-slope*u;
      crest=max(crest,y);
      low=min(low,y);
    }
  }
  return {slope,sill:crest+.018,depth:max(.085,crest-low+.05),steps:0,ground:crest+.018};
}

// Wall corner elevations miss local crossfall and the slope along
// the flight. Solve for the bottom tread at each feasible run, keeping
// the landing near the floor and all upper risers equal.
export function terrainSteps(grade,{x,z,width,base,limit,clear}){
  let best;
  for(const extra of [.34,.18,.04])for(let steps=1;steps<=14;steps++){
    const end=z+treadEnd(steps);
    if(!clear(x,width+extra+.11,end))continue;
    let low=Infinity,high=-Infinity;
    for(let j=-10;j<=10;j++){
      const y=grade(x+j*(width+extra)/20,end);
      low=min(low,y);
      high=max(high,y);
    }
    const target=(high+low)/2;
    const rise=max(.09,min(.175,(base-target)/steps));
    const first=max(high+.012,min(low+.19,target+rise));
    const sill=steps===1?first:max(first+.09*(steps-1),min(base,first+.175*(steps-1)));
    if(first-low>.20||sill>limit-1.55)continue;
    const ground=steps===1?target:first-(sill-first)/(steps-1);
    const cost=Math.abs(sill-base)+steps*.008+(.34-extra)*.09+max(0,first-low-.196)*8;
    if(!best||cost<best.cost)best={steps,ground,sill,cost,extra};
    if(cost<.008*(steps+1))return best;
  }
  return best;
}

// The top stone extends under the jamb. End it one full going
// before the next nosing, leaving the rail post on its outer edge.
export function stoneTread(index,steps){
  if(index)return {centre:.31+index*.295,depth:.32};
  return steps>1?{centre:.23,depth:.48}:{centre:.31,depth:.64};
}

function entrance(tool,p,x,z,w,ground,sill,top,garage,steps,modern,bed,extra=.34){
  const h=min(top-sill-.21,garage?2.41:2.14);
  if(bed){
    const {batch,point}=tool;
    // Keep the header horizontal and carry the lower hardware with the rail.
    tool=frame(batch,(u,y,v)=>point(u,y+bed.slope*(u-x)*min(1,max(0,(sill+h-.32-y)/(h-.64))),v));
  }
  const {box,pane,quad}=tool;
  {
    // Keep the threshold, landing and passage clearances of the fitted bay.
    const leaf=tool.at(x,sill+h/2,z+(garage?.16:.115));
    const finish=sample(p.id,'joinery');
    const wood=finish<.24?0x48382d:finish<.54?0x825238:finish<.79?0x775c40:0x5b605b;
    const enamel=finish<.32?0xb2ad9e:finish<.7?0x875c40:0x62666a;
    const timber=p.service&&p.wall==='joinery'||!modern&&garage;
    opening(leaf,{kind:timber?'timber':garage?'garage':'door',w,h,depth:.09,trim:p.surround==='plain'?p.returnTone:trim,surround:p.surround,
      entryStyle:!modern&&!timber?'split':!garage&&!timber?entryStyle(p.id,p):undefined,frame:timber?0x6b4730:garage?enamel:wood,boards:garage||timber,folded:garage&&!timber,seed:p.id,x});
    if(timber){
      // The rising compression brace bears against the lower hinge rail.
      const height=h/2-.23,half=w/2-.07;
      // A shed has one full-width leaf, an equipment bay has two.
      const span=garage?half:2*half;
      for(const sign of garage?[-1,1]:[-1]){
        const a=sign*(half-.105),b=sign*(half-span+.105);
        const angle=Math.atan2(2*height-.12,b-a);
        const brace=frame(leaf.batch,(u,v,d)=>leaf.point((a+b)/2+u*Math.cos(angle)-v*Math.sin(angle),
          u*Math.sin(angle)+v*Math.cos(angle),d));
        brace.member('joinery',0x966743,0,0,-.03,Math.hypot(b-a,2*height-.12),.118,.048);
        for(const side of [-1,1]){
          leaf.member('joinery',0x8d6142,sign*(half-span/2),side*height,-.03,span,.12,.048);
          leaf.box('metal',iron,sign*(half-.15),side*height,.005,.33,.058,.024);
          for(const off of [.06,.25]){
            const u=sign*(half-off);
            leaf.pipe('metal',0x8c867b,[u,side*height,.014],[u,side*height,.031],.016,6);
          }
        }
        leaf.box('metal',iron,sign*(half-span+.083),-.16,-.027,.03,.17,.046);
      }
    }else if(garage){
      // The centre stile and cover strip overlap the joint between leaves.
      leaf.box('enamel',enamel,0,0,-.04,.055,h-.09,.037);
      for(const sign of [-1,1]){
        for(const y of [-.33,.33])leaf.box('metal',iron,sign*(w/2-.135),y*h,-.04,.16,.041,.027);
        leaf.box('enamel',iron,sign*.084,-.16,-.004,.025,.178,.038);
      }
    }
    const depth=bed?.depth??.058;
    box('ashlar',stone,x,sill-depth/2,z+.105,w+.17,depth,.22);
  }
  for(let i=0;i<steps;i++){
    const height=(sill-ground)*(1-i/steps);
    const {centre,depth}=modern?{centre:.31+i*.295,depth:i?.32:.64}:stoneTread(i,steps);
    box('ashlar',stone,x,ground+(height-.24)/2,z+centre,w+extra,height+.24,depth);
    if(modern){
      const edge=z+.31+i*.295+depth/2;
      box('masonryBase',0x998d7d,x,ground+height-.022,edge-.032,w+.36,.052,.082);
      box('plain',0x655c51,x,ground+height-.058,edge+.002,w+.34,.012,.009);
    }
  }
  if(steps>2)for(const sign of [-1,1]){
    const a=x+sign*((w+extra)/2-min(.053,extra/2)),end=z+.45+(steps-1)*.295;
    for(const [v,t] of [[z+.45,sill],[end,sill-(sill-ground)*(steps-1)/steps]])
      box('metal',iron,a,t+.425,v,.04,.85,.04);
    const low=sill-(sill-ground)*(steps-1)/steps+.85;
    if(modern)tool.pipe('enamel',iron,[a,sill+.83,z+.45],[a,low-.02,end],.026);
    else quad('metal',iron,[a,sill+.8,z+.45],[a,low-.05,end],[a,low,end],[a,sill+.85,z+.45]);
  }
  if(p.canopy&&!garage&&sill+h+.2<top){
    const span=min(w+1.4,p.spanWidth);
    if(modern)return entryCanopy(tool.at(x,sill+h,z),{span,depth:1.32,clearance:top-sill-h,tone:0x655652});
    const y=sill+h+.12;
    if(p.canopy==='gable'&&span>1.68)
      return porchGable(tool.at(x,y,z),{span,height:y-ground,cover:p.material,wall:p.wall,paint:p.returnTone});
    box('joinery',0x73513b,x,y,z+.62,span,.103,1.29);
    quad(p.material,0x655652,[x-span/2,y+.06,z+1.32],[x+span/2,y+.06,z+1.32],
      [x+span/2,y+.24,z],[x-span/2,y+.24,z]);
    for(const sign of [-1,1])box('joinery',0x72543d,x+sign*(span/2-.07),(ground+y-.24)/2,z+.88,.1,y-ground+.24,.1);
  }
}

// Plan bays once in the face frame. Secondary elevations are simpler by
// function. No camera or street determines which building gets a sill.
const treadEnd=n=>n>1?.47+(n-1)*.295:n?.63:.12;

// Slab top coincides with the landing sill. Keep all soffit work
// below it and terminate both guard returns against the wall.
function balconyDeck(t,w,metal){
  t.box('masonryBase',stone,0,0,.53,w,.13,1.11);
  const n=ceil(w/.38),pitch=w/n;
  for(let i=0;i<n;i++){
    // Narrow recessed joints between the underside lining panels.
    const l=i*pitch-w/2+.004,r=l+pitch-.008;
    t.quad('render',0xd5cebe,[l,-.078,.02],[r,-.078,.02],
      [r,-.078,1.064],[l,-.078,1.064],[.46,.46,.94,.94]);
    for(const u of [l,r])t.quad('render',stone,[u,-.078,.02],[u,-.065,.02],
      [u,-.065,1.064],[u,-.078,1.064],.54);
  }
  t.box('enamel',metal,0,-.068,1.078,w,.038,.03);
  t.box('enamel',metal,0,.051,1.089,w,.031,.024);
  balustrade(t,0,.065,1.055,w,.92,metal);
  for(const sign of [-1,1]){
    const side=t.at(sign*w/2,.065,.536,sign*Math.PI/2);
    for(const y of [.12,.92])side.box('enamel',metal,0,y,0,1.038,.045,.045);
    for(let i=1;i<9;i++)side.box('enamel',metal,(i/9-.5)*1.038,.46,0,.023,.92,.023);
    side.box('enamel',metal,sign*.519,.92,0,.044,.102,.094);
    t.box('enamel',metal,sign*(w/2-.012),-.07,.542,.031,.029,1.058);
  }
}

function bayLayout(p,length,front,side,clear){
  const target=front?p.bays:min(8,max(1,floor(length/3)));
  const bays=min(target,max(1,floor(length/(p.shutters?2.28:1.77))));
  const dx=length/bays;
  let index=p.entry==='left'?0:p.entry==='right'?bays-1:floor(bays/2);
  const garage=front&&p.garage&&(p.service||bays>1);
  if(garage&&!p.service)index=max(1,index);
  const canProject=(front||side)&&clear(0,length,1.45);
  const projection=p.projection==='lobby'?side:front&&p.projection;
  const projIndex=p.projection==='left'?0:p.projection==='right'?bays-1:index;
  return {bays,dx,index,garage,canProject,projection,projIndex};
}

// Plan the sill against the original terrain before fitting a single-storey
// roof. Use the same bay, projection, steps and width as the emitted door.
export function fitEntry(p,{length,eave,terrain,clear,fitThreshold}){
  if(length<1.85||p.levels!==1||p.service||p.entry==='side'||p.garage||p.passage)return;
  const {dx,index,canProject,projection,projIndex}=bayLayout(p,length,true,false,clear);
  const x=(index+.5)*dx-length/2;
  const z=(canProject&&projection&&index===projIndex)?.47:0;
  const top=eave-.16,base=min(top-2.18,max(...terrain)+p.base);
  const fit=fitThreshold({x,z,width:min(dx-.44,1.02),drive:false,base,limit:top-.09,treadEnd,clear});
  if(!fit)return;
  // Leave 160 mm under the eave, 90 mm at the beam and 210 mm
  // for the casing and head, using the same allowances as entrance().
  const required=fit.sill+2.02+.16+.09+.21;
  if(required>eave+1e-6)return {fit,required};
}

export function elevation(batch,house,{point,length,eave,terrain=[0,0],role,clear=()=>true,onEntrance,fitThreshold,thresholdGrade,wallBottom,courseBase,gutter=true}){
  const p=house.parts,front=role==='front',side=role==='entry',detailed=front||side;
  const modern=house.year===2026;
  const tool=frame(batch,point),{box,pane}=tool;
  const recessed=wallBottom!=null;
  const holes=[],overhangs=[];
  const finish=sample(house.id,'plinth');
  const foot=p.canopy==='gable'?0x564941:finish<.33?0x85796e:finish<.65?0x9f9286:0x766d65;
  const metal=finish<.4?0x685046:finish<.78?0x615e59:0x878783;
  const ground=x=>terrain[0]+(terrain[1]-terrain[0])*(.5+x/length);
  const bottom=min(-.32,...terrain)-.32,top=eave-.16,level=top/p.levels;
  const base=min(level-2.18,max(...terrain)+p.base);
  if(!recessed&&base>bottom)pane('ashlar',0x97816c,0,(base+bottom)/2,.016,length,base-bottom,.44);
  function finishWall(){
    if(recessed)facade(tool,length,wallBottom,modern?eave-.122:eave,holes,{
      wall:p.wall,color:house.wallTone,courses:p.courses,base:courseBase??base,skirt:finish<.28?'courses':'ashlar',foot,
      exterior:true,grade:ground,overhangs,rake:!gutter,
      seed:house.id+'/'+role,detail:detailed,weatherSpacing:.58
    });
  }
  if(length<1.85||top<1.9||p.service&&!front){finishWall();return}
  const isEntry=side||(front&&p.entry!=='side');
  const {bays,dx,index,garage,canProject,projection,projIndex}=bayLayout(p,length,front,side,clear);
  if(detailed){
    if(p.levels===2)box('plain',0xdfd2ba,0,level-.115,.035,length,.116,.1);
    if(!modern&&!p.courses)box('metal',0x645951,0,top-.085,.057,length,.11,.13);
    if(modern&&gutter){
      const x=length*.5-.147,g=ground(x);
      // Folded fascia, gutter lip and straps terminate at the outlet.
      box('enamel',metal,0,top-.017,.066,length,.096,.15);
      box('enamel',metal,0,top-.095,.15,length,.081,.12);
      box('metal',metal,0,top-.049,.211,length,.024,.02);
      const n=ceil(length/.88);
      for(let i=0;i<n;i++)box('enamel',metal,((i+.5)/n-.5)*length,top-.097,.154,.024,.096,.126);
      if(top-g>1.4)downpipe(tool.at(0,g,0),x,top-g,.158,metal);
    }else if(!modern&&!p.courses)box('metal',0x74695c,length*.5-.122,(top+bottom)/2,.086,.092,top-bottom,.102);
  }
  if(modern&&front&&p.balcony&&canProject){
    for(const off of p.twin?[-.264,.264]:[0])
      overhangs.push({x:off*length,width:length*p.balcony,y:level-.065});
  }
  if(front&&p.vent&&p.form!=='end'&&p.form!=='hip'&&dx>2.4)pane('plain',iron,0,top-.32,.04,.4,.15);
  if(front&&p.infill&&bays>=3){
    const centre=(index-bays/2)*dx;
    pane('limewash',0xddac86,centre,(base+top)/2,.025,dx*1.96,top-base);
  }
  // A timber dwelling can have one light or a close pair in the end
  // room. Never redistribute the entry wall or its wagon opening.
  const endRoom=p.endWindows&&!isEntry&&!p.shutters&&
    (p.entry==='side'?front||role==='rear':role==='left'||role==='right');
  // The stored end is relative to the front. Reverse the rear elevation
  // so that the small high lights describe one room around the corner.
  const pantry=p.pantryEnd;
  const shortEnd=pantry&&(role==='left'||role==='right');
  let count=bays;
  if(endRoom)count=p.endWindows==='pair'&&length>=3.3?2:1;
  if(shortEnd)count=role===pantry?1:min(2,bays);
  // Admit light from the end and one long face. Do not glaze the
  // pantry on all three sides or repeat a high sash on every frontage.
  const pantryFace=pantry&&sample(house.id,'pantry-light')<.5?'rear':'front';
  const pantryIndex=(pantry==='left')===front?0:count-1;
  const highLight=pantry&&{
    width:.49+.25*sample(house.id,'pantry-width'),
    height:.51+.23*sample(house.id,'pantry-height')
  };
  const sash=.76+.14*sample(house.id,'sash-width');
  const centres=sash+.48+.44*sample(house.id,'window-gap');
  // The near and far meshes must cut the same openings. Move each pair
  // symmetrically around its original midpoint, preserving the gate grid.
  let groups=front&&bays===p.bays?p.windowPairs:null;
  // Rear +X points toward the left end. On a side-entry plan the
  // opposite long wall runs from the back toward the street.
  if(p.livingEnd&&bays>=4){
    if(role==='rear'&&p.livingEnd!=='front')groups=[p.livingEnd==='left'?bays-2:0];
    if(role==='left'&&p.livingEnd==='front')groups=[bays-2];
  }
  const pairShift=max(0,(dx-centres)/2);
  let door;
  for(let j=0;j<count;j++){
    const shift=groups?.includes(j)?pairShift:groups?.includes(j-1)?-pairShift:0;
    const x=(j+.5-count/2)*(endRoom||shortEnd?centres:dx)+shift,g=ground(x);
    const store=pantry&&(shortEnd?role===pantry:j===pantryIndex);
    if(store&&!shortEnd&&role!==pantryFace&&!(isEntry&&index===j))continue;
    const projected=canProject&&projection&&j===projIndex;
    const z=projected?.47:0;
    if(projected){
      box(p.wall,p.accent??house.wallTone,x,(top+bottom)/2,z/2,dx-.08,top-bottom,z);
      box('ashlar',stone,x,(base+bottom)/2,z/2,dx-.05,max(.03,base-bottom),z+.03);
      box('metal',iron,x,top,z/2,dx+.02,.1,z+.12);
    }
    for(let k=0;k<p.levels;k++){
      const drive=!k&&front&&(garage&&(j===0||p.service)||p.passage&&index===j);
      const entry=!k&&isEntry&&index===j;
      const balcony=front&&k===1&&p.balcony&&canProject;
      const landing=balcony&&(p.twin?(j===1||j===bays-2):j===floor(bays/2));
      const limit=level*(k+1)-.09;
      if(entry||drive||landing){
        const width=min(dx-.44,drive?2.76:1.02);
        const stair=entry&&!drive&&g<base&&clear(x,width+.45,z+.62+max(0,ceil((base-g)/.175)-1)*.295);
        const initial=landing?level+.065:stair?base:g;
        const surveyed=!landing&&!modern&&thresholdGrade&&!fitThreshold;
        const flight=surveyed&&!drive&&terrainSteps(thresholdGrade,{x,z,width,base,limit,clear});
        const bed=surveyed&&!flight?gateBed(thresholdGrade,x,z,width):undefined;
        const fit=flight||bed||(!landing&&fitThreshold?.({x,z,width,drive,base,limit,treadEnd,clear}));
        const sill=fit?fit.sill:initial,groundLevel=fit?fit.ground:landing?sill:g;
        const steps=fit?fit.steps:ceil((sill-groundLevel)/.175);
        if(limit-sill<1.55)continue;
        entrance(tool,{...p,id:house.id,returnTone:projected?p.accent??house.wallTone:house.wallTone,spanWidth:min(dx*(p.span??1),length-2*Math.abs(x)-.1),canopy:canProject&&p.canopy},
          x,z,width,groundLevel,sill,limit,drive,steps,modern,bed,flight?.extra);
        if(!landing){
          // Report the outer edge of the emitted tread. An apron at grade
          // starts beneath the door frame rather than inside the building.
          const run=treadEnd(steps);
          const opening={drive:!!drive,width,bed,point:point(x,sill,z),
            steps,stairWidth:width+(flight?.extra??.34),toe:point(x,groundLevel,z+run),out:point(x,groundLevel,z+run+1)};
          onEntrance?.(opening);
          if(entry||drive&&!door)door={x,z,sill,...opening};
        }
        continue;
      }
      const h=store?highLight.height:endRoom?min(level*.46,sash*1.22):p.high?.81:min(modern?1.45:1.16+.2*sample(house.id,"sash-height"),level*.46);
      const y=min(limit-h/2-.28,max(g+.49,base+(store?1.37:.34),level*.36-.2)+h/2+level*k+(p.high?.49:.1));
      if(y-h/2<g+.15)continue;
      const paired=front&&p.paired&&dx>2.35;
      const w=store?highLight.width:(endRoom||shortEnd||shift)?sash:paired?min(.83,dx*.35):min(p.shutters?dx-1.11:dx-.51,p.service?.82:modern?1.37:.9+.28*sample(house.id,"sash-width"));
      const seed=sample(house.id,role+'.window.'+j+'.'+k);
      for(const off of paired?[-.5,.5]:[0]){
        const u=x+off;
        if(!modern&&!recessed){windowUnit(tool,p,u,y,z,w,h,seed,detailed);continue}
        // Cut through the rendered wall, never the survey collision prism.
        // A solid return bay or a second skin needs a surface-mounted reveal.
        const inset=recessed&&!projected&&!p.infill;
        const profile={bayKey:[k,j,off].join('/'),x:u,y,w,h,frame:p.frame,sash:p.sash,depth:inset?.135:.086,
          surround:p.surround,trim:p.surround==='plain'?(projected?p.accent??house.wallTone:house.wallTone):
            p.frame==='oak'?0xe0d5bd:trim,detail:detailed,seed:house.id+'/'+role,
          lined:true,doubleGlazed:doubleGlazed(house),pleat:.032,blind:modern&&detailed&&seed<.19?.1+seed*2.4:0,
          divisions:p.frame!=='six-light'&&w>1?[sample(house.id,'casement')<.48?.37:.5]:undefined,
          transom:detailed&&h>1.15&&sample(house.id,'transom')>.5,
          glass:seed>.5?0x52636c:0x38484d};
        if(inset)holes.push(profile);
        else opening(frame(batch,(a,b,d)=>point(u+a,y+b,z+.169+(d<-.086?-.086+(d+.086)*.21:d))),profile);
        if(detailed&&p.shutters&&!store)for(const sign of [-1,1]){
          const cx=u+sign*(w/2+.279),paint=finish<.45?0x647267:0x927254;
          box('joinery',paint,cx,y,z+.06,.34,h+.08,.065);
          for(const k of [-1,1]){
            box('joinery',paint,cx+.146*k,y,z+.1,.047,h+.08,.034);
            box('joinery',paint,cx,y+k*h/2,z+.1,.29,.077,.036);
            box('metal',iron,cx-sign*.164,y+k*h*.38,z+.12,.072,.032,.036);
          }
          const count=ceil((h-.08)/.071);
          for(let i=0;i<count;i++){
            const v=y-h/2+.04+i*(h-.08)/count;
            tool.quad('joinery',paint,[cx-.124,v,z+.118],[cx+.124,v,z+.118],
              [cx+.124,v+.064,z+.093],[cx-.124,v+.064,z+.093],.62);
          }
        }
        if(detailed&&p.planters){
          box('plain',0xa55e3b,u,y-h/2-.04,z+.207,w*.86,.21,.22);
          for(let i=0;i<7;i++)box('leaf',i%3?0x446329:0xe24f39,u+(i-3)*w*.106,y-h/2+.086,z+.2,.14,.12+.045*(i%3),.16);
        }
      }
    }
  }
  finishWall();
  if(front&&p.balcony&&canProject){
    const w=length*p.balcony;
    for(const off of p.twin?[-.264,.264]:[0]){
      const x=length*off;
      if(modern){balconyDeck(tool.at(x,level,0),w,metal);continue}
      box('plain',stone,x,level,.53,w,.13,1.11);
      railing(tool,x,level+.065,1.055,w);
      for(let sign of [-1,1])for(let h of [.2,.98])box('metal',iron,x+sign*w/2,level+h,.54,.044,.045,1.06);
    }
  }
  return door;
}
