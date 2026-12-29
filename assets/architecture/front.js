import {frame,facade,opening,downpipe,balustrade} from './components.js';
import {sample,doubleGlazed} from './resolve.js';

const {min,max,floor,ceil}=Math;
const iron=0x45403b,stone=0xb7aa97,trim=0xefebd9;
const frames={white:0xf6f3ea,oak:0x66422d,graphite:0x484749,'six-light':0xd9cead};

// Depth between the outer reveal, frame, glazing and projecting sill is real.
// The backing is closed to keep the unmodelled interior out of view.
export function windowUnit({box,pane,quad},p,x,y,z,w,h,seed,detailed){
  const c=frames[p.frame],s=p.frame==='six-light',glass=[0x40535c,0x54636a,0x657273,0x39494f][floor(seed*4)];
  pane('plain',c,x,y,z+.034,w+.145,h+.15,.7);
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
  pane('plain',c,x,y,z+.052,.054,h);
  if(s||detailed)for(const fraction of s?[-1/6,1/6]:[.19])
    pane('plain',c,x,y+h*fraction,z+.054,w,.05);
}

function railing({box,pane},x,y,z,w){
  box('metal',iron,x,y+.91,z,w,.055,.055);
  box('metal',iron,x,y+.14,z,w,.04,.04);
  const count=ceil(w/.185);
  for(let k=0;k<=count;k++)pane('metal',iron,x+w*(k/count-.5),y+.46,z,k%5?.024:.046,.91);
}

function entrance(tool,p,x,z,w,ground,sill,top,garage,steps,modern){
  const {box,pane,quad}=tool;
  const h=min(top-sill-.21,garage?2.41:2.14);
  if(modern){
    // Keep the threshold, landing and passage clearances of the fitted bay.
    const leaf=tool.at(x,sill+h/2,z+(garage?.16:.115));
    const finish=sample(p.id,'joinery');
    const wood=finish<.24?0x48382d:finish<.54?0x825238:finish<.79?0x775c40:0x5b605b;
    const enamel=finish<.32?0xb2ad9e:finish<.7?0x875c40:0x62666a;
    const timber=p.service&&p.wall==='joinery';
    opening(leaf,{kind:timber?'timber':garage?'garage':'door',w,h,depth:.09,trim:p.surround==='plain'?p.returnTone:trim,surround:p.surround,
      frame:timber?0x6b4730:garage?enamel:wood,boards:garage||timber,folded:garage&&!timber,seed:p.id,x});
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
        brace.box('joinery',0x966743,0,0,-.03,Math.hypot(b-a,2*height-.12),.118,.048);
        for(const side of [-1,1]){
          leaf.box('joinery',0x8d6142,sign*(half-span/2),side*height,-.03,span,.12,.048);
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
    if(!garage&&!timber){
      const narrow=sample(p.id,'door-light')<.38;
      const width=w*(narrow?.27:.61),height=h*(narrow?.57:.34);
      const glazing=leaf.at(narrow?-w*.19:0,narrow?-h*.085:0,0);
      glazing.box('casement',wood,0,h*.205,-.036,width+.082,height+.085,.038);
      // A pressed privacy light has a smooth exterior. The vertical
      // ribs on the inside scatter the view into a dark hallway.
      const light=glazing.at(0,h*.205,0);
      const ribs=ceil(width/.019),pitch=width/ribs;
      const tint=sample(p.id,'privacy')<.36?0x786449:0x425055;
      for(let i=0;i<ribs;i++){
        const l=i*pitch-width/2,r=l+pitch;
        const tone=.64+.19*sample(p.id,'rib/'+i);
        const edge=(a,b,d,e,k)=>light.quad('glass',tint,
          [a,-height/2,d],[b,-height/2,e],[b,height/2,e],[a,height/2,d],
          [.42*k,.42*k,k,k]);
        edge(l,l+pitch*.46,-.016,-.012,tone);
        edge(l+pitch*.46,r,-.012,-.016,tone*.67);
      }
      light.pane('glazing',0x8ea6b1,0,0,-.003,width,height);
      for(const sign of [-1,1]){
        light.box('plain',0x25211f,sign*(width/2-.007),0,0,.012,height,.011);
        light.box('plain',0x25211f,0,sign*(height/2-.007),0,width,.012,.011);
      }
      for(const sign of [-1,1]){
        glazing.box('joinery',wood,sign*(width/2+.012),h*.205,.002,.03,height+.058,.027);
        glazing.box('joinery',wood,0,h*.205+sign*(height/2+.012),.002,width,.03,.027);
        leaf.box('joinery',wood,sign*(w/2-.102),0,-.042,.054,h-.15,.031);
      }
      if(narrow)for(const k of [-1,1])glazing.box('joinery',wood,0,h*.205+k*height/6,.001,width,.037,.026);
      else glazing.box('joinery',wood,0,h*.205,.001,.037,height,.026);
      const latch=w/2-.14;
      leaf.box('enamel',0x927d5a,latch,-.107,-.026,.052,.223,.06);
      leaf.pipe('metal',0x302821,[latch,-.15,.005],[latch,-.15,.013],.012,8);
      leaf.box('enamel',0x8b8274,0,-h/2+.1,-.034,w-.145,.079,.017);
      leaf.box('casement',0x5c5551,-w/2-.084,-.015,.05,.067,.123,.045);
      leaf.pipe('enamel',0xe5d4b3,[-w/2-.084,-.015,.071],[-w/2-.084,-.015,.082],.018,8);
    }
    box('ashlar',stone,x,sill-.029,z+.105,w+.17,.058,.22);
  }else{
    box('plain',p.frame==='white'?trim:iron,x,sill+h/2,z+.05,w+.16,h+.1,.096);
    pane('joinery',garage?0x756354:0x633c28,x,sill+h/2,z+.105,w,h,.58);
    if(garage){
      pane('metal',iron,x,sill+h/2,z+.116,.044,h);
      for(const f of [.18,.82])pane('metal',iron,x,sill+h*f,z+.118,w,.054);
      if(p.wall==='joinery')for(let i of [-1,1])
        quad('joinery',0x996c4a,[x,sill+h*.21,z+.125],[x,sill+h*.26,z+.125],
          [x+i*w*.475,sill+h*.81,z+.125],[x+i*w*.475,sill+h*.76,z+.125]);
    }else{
      pane('glass',0x455662,x,sill+h*.72,z+.115,w*.64,h*.39,.57);
      pane('joinery',0x88563a,x,sill+h*.29,z+.12,w*.68,h*.31);
      box('metal',0xb99e74,x+w*.31,sill+h*.47,z+.14,.13,.033,.07);
    }
  }
  for(let i=0;i<steps;i++){
    const height=(sill-ground)*(1-i/steps);
    const depth=i?.32:.64;
    box('ashlar',stone,x,ground+(height-.24)/2,z+.31+i*.295,w+.34,height+.24,depth);
    if(modern){
      const edge=z+.31+i*.295+depth/2;
      box('masonryBase',0x998d7d,x,ground+height-.022,edge-.032,w+.36,.052,.082);
      box('plain',0x655c51,x,ground+height-.058,edge+.002,w+.34,.012,.009);
    }
  }
  if(steps>2)for(const sign of [-1,1]){
    const a=x+sign*(w/2+.117),end=z+.45+(steps-1)*.295;
    for(const [v,t] of [[z+.45,sill],[end,sill-(sill-ground)*(steps-1)/steps]])
      box('metal',iron,a,t+.425,v,.04,.85,.04);
    const low=sill-(sill-ground)*(steps-1)/steps+.85;
    if(modern)tool.pipe('enamel',iron,[a,sill+.83,z+.45],[a,low-.02,end],.026);
    else quad('metal',iron,[a,sill+.8,z+.45],[a,low-.05,end],[a,low,end],[a,sill+.85,z+.45]);
  }
  if(p.canopy&&!garage&&sill+h+.2<top){
    const span=min(w+1.4,p.spanWidth);
    const y=sill+h+.12;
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

export function elevation(batch,house,{point,length,eave,terrain=[0,0],role,clear=()=>true,onEntrance,fitThreshold,wallBottom}){
  const p=house.parts,front=role==='front',side=role==='entry',detailed=front||side;
  const modern=house.year===2026;
  const tool=frame(batch,point),{box,pane}=tool;
  const recessed=modern&&wallBottom!=null;
  const holes=[],overhangs=[];
  const finish=sample(house.id,'plinth');
  const foot=finish<.33?0x85796e:finish<.65?0x9f9286:0x766d65;
  const metal=finish<.4?0x685046:finish<.78?0x615e59:0x878783;
  const ground=x=>terrain[0]+(terrain[1]-terrain[0])*(.5+x/length);
  const bottom=min(-.32,...terrain)-.32,top=eave-.16,level=top/p.levels;
  const base=min(level-2.18,max(...terrain)+p.base);
  if(!recessed&&base>bottom)pane('ashlar',0x97816c,0,(base+bottom)/2,.016,length,base-bottom,.44);
  function finishWall(){
    if(recessed)facade(tool,length,wallBottom,eave-.122,holes,{
      wall:p.wall,color:house.wallTone,base,skirt:finish<.28?'courses':'ashlar',foot,
      exterior:true,grade:ground,overhangs,
      seed:house.id+'/'+role,detail:detailed,weatherSpacing:.58
    });
  }
  if(length<1.85||top<1.9||p.service&&!front){finishWall();return}
  const isEntry=side||(front&&p.entry!=='side');
  const target=front?p.bays:min(8,max(1,floor(length/3)));
  const bays=min(target,max(1,floor(length/(p.shutters?2.28:1.77))));
  const dx=length/bays;
  let index=p.entry==='left'?0:p.entry==='right'?bays-1:floor(bays/2);
  const garage=front&&p.garage&&(p.service||bays>1);
  if(garage&&!p.service)index=max(1,index);
  const canProject=detailed&&clear(0,length,1.45);
  const projection=p.projection==='lobby'?side:front&&p.projection;
  const projIndex=p.projection==='left'?0:p.projection==='right'?bays-1:index;
  if(detailed){
    if(p.levels===2)box('plain',0xdfd2ba,0,level-.115,.035,length,.116,.1);
    if(!modern)box('metal',0x645951,0,top-.085,.057,length,.11,.13);
    if(modern){
      const x=length*.5-.147,g=ground(x);
      // Folded fascia, gutter lip and straps terminate at the outlet.
      box('enamel',metal,0,top-.017,.066,length,.096,.15);
      box('enamel',metal,0,top-.095,.15,length,.081,.12);
      box('metal',metal,0,top-.049,.211,length,.024,.02);
      const n=ceil(length/.88);
      for(let i=0;i<n;i++)box('enamel',metal,((i+.5)/n-.5)*length,top-.097,.154,.024,.096,.126);
      if(top-g>1.4)downpipe(tool.at(0,g,0),x,top-g,.158,metal);
    }else box('metal',0x74695c,length*.5-.122,(top+bottom)/2,.086,.092,top-bottom,.102);
  }
  if(modern&&front&&p.balcony&&canProject){
    for(const off of p.twin?[-.264,.264]:[0])
      overhangs.push({x:off*length,width:length*p.balcony,y:level-.065});
  }
  if(front&&p.vent&&p.form!=='end'&&dx>2.4)pane('plain',iron,0,top-.32,.04,.4,.15);
  if(front&&p.infill&&bays>=3){
    const centre=(index-bays/2)*dx;
    pane('limewash',0xddac86,centre,(base+top)/2,.025,dx*1.96,top-base);
  }
  let door;
  for(let j=0;j<bays;j++){
    const x=(j+.5-bays/2)*dx,g=ground(x);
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
        const fit=!landing&&fitThreshold?.({x,z,width,drive,base,limit,treadEnd,clear});
        const sill=fit?fit.sill:initial,groundLevel=fit?fit.ground:landing?sill:g;
        const steps=fit?fit.steps:ceil((sill-groundLevel)/.175);
        if(limit-sill<1.55)continue;
        entrance(tool,{...p,id:house.id,returnTone:projected?p.accent??house.wallTone:house.wallTone,spanWidth:min(dx*(p.span??1),length-2*Math.abs(x)-.1),canopy:canProject&&p.canopy},
          x,z,width,groundLevel,sill,limit,drive,steps,modern);
        if(!landing&&onEntrance){
          // Report the outer edge of the emitted tread. An apron at grade
          // starts beneath the door frame rather than inside the building.
          const run=treadEnd(steps);
          onEntrance({drive:!!drive,width,point:point(x,sill,z),
            steps,toe:point(x,groundLevel,z+run),out:point(x,groundLevel,z+run+1)});
        }
        if(entry||drive&&!door)door={x,z,sill,width,point:point(x,sill,z)};
        continue;
      }
      const h= p.high?.81:min(1.45,level*.46);
      const y=min(limit-h/2-.28,max(g+.49,base+.34,level*.36-.2)+h/2+level*k+(p.high?.49:.1));
      if(y-h/2<g+.15)continue;
      const paired=front&&p.paired&&dx>2.35;
      const w=paired?min(.83,dx*.35):min(p.shutters?dx-1.11:dx-.51,p.service?.82:1.37);
      const seed=sample(house.id,role+'.window.'+j+'.'+k);
      for(const off of paired?[-.5,.5]:[0]){
        const u=x+off;
        if(!modern){windowUnit(tool,p,u,y,z,w,h,seed,detailed);continue}
        // Cut through the rendered wall, never the survey collision prism.
        // A solid return bay or a second skin needs a surface-mounted reveal.
        const inset=recessed&&!projected&&!p.infill;
        const profile={bayKey:[k,j,off].join('/'),x:u,y,w,h,frame:p.frame,depth:inset?.135:.086,
          surround:p.surround,trim:p.surround==='plain'?(projected?p.accent??house.wallTone:house.wallTone):
            p.frame==='oak'?0xe0d5bd:trim,detail:detailed,seed:house.id+'/'+role,
          lined:true,doubleGlazed:doubleGlazed(house),pleat:.032,blind:detailed&&seed<.19?.1+seed*2.4:0,
          divisions:p.frame!=='six-light'&&w>1?[sample(house.id,'casement')<.48?.37:.5]:undefined,
          transom:detailed&&h>1.15&&sample(house.id,'transom')>.5,
          glass:seed>.5?0x52636c:0x38484d};
        if(inset)holes.push(profile);
        else opening(frame(batch,(a,b,d)=>point(u+a,y+b,z+.169+(d<-.086?-.086+(d+.086)*.21:d))),profile);
        if(detailed&&p.shutters)for(const sign of [-1,1]){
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
