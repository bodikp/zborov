import {compactCabin} from './cabin.js';
import {DataTexture,LinearFilter,LinearMipmapLinearFilter,SRGBColorSpace} from 'three';
import {bowl,ruby,flutes} from './golf-optics.js';
// A local reflectance map for each optical material. Store one channel
// per sample on disk. No camera projection is needed at runtime.
const maps=new Map();
function facets(pattern){
  if(!maps.has(pattern)){
    const bytes=new Uint8Array(pattern.length*4);
    for(let i=0;i<pattern.length;i++){
      const a=pattern.charCodeAt(i);
      const v=Math.min(255,Math.max(0,pattern===bowl?a:pattern===ruby?(a-23)*1.46:(a-3)*1.34));
      bytes.set([v,v,v,255],4*i);
    }
    const map=new DataTexture(bytes,256,96);
    map.magFilter=LinearFilter;
    map.minFilter=LinearMipmapLinearFilter;
    map.generateMipmaps=true;
    map.colorSpace=SRGBColorSpace;
    map.needsUpdate=true;
    maps.set(pattern,map);
  }
  return maps.get(pattern);
}
// Five-door Type 5K. Body stations in metres, +X forward. LS-GOLF-ROME
// constrains the doors and glazing. Both ends follow LS-GOLF-5K-01/02.
export function golfBody({privacyGlass,rightHandDrive,estatePlate,material,surface,box,oval,rod,action,release,steering,
  paint,glass,black,bright,steel,lamp,red,orange,seat,f,b,r}){
  const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;
  const clip=t=>Math.max(0,Math.min(1,t));
  const rise=t=>clip(t)**2*(3-2*clip(t));
  function line(point,width,material=black,n=16){
    for(let i=0;i<n;i++)rod(point(i/n),point((i+1)/n),width,material,7);
  }
  // The hatch glass is tinted more deeply than the front door windows.
  const mirror=material('mirror silvering',0x42505a,.135,.79);
  const rearGlass=glass.clone();
  rearGlass.opacity=.86;
  rearGlass.color.setHex(0x203334);
  rearGlass.ior=1.25;
  rearGlass.clearcoat=.07;
  const doorGlass=glass.clone();
  doorGlass.opacity=.67;
  doorGlass.color.setHex(0x343e39);
  doorGlass.ior=1.32;
  const surround=privacyGlass?material('black window surround',0x08090c,.32,.98):black;
  let quarter;
  if(privacyGlass){
    doorGlass.color.setHex(0x0a1711);
    doorGlass.ior=1.45;
    doorGlass.opacity=.69;
    quarter=doorGlass.clone();
    quarter.name='smoked quarter glass';
    quarter.color.setHex(0x060909);
    quarter.metalness=.92;
    quarter.opacity=.94;
  }
  const sill=.195;
  const belt=x=>.997-.019*x;
  const front=.814,rear=-1.722;
  const top=x=>belt(x)-.173*clip((x-front)/1.286)**2-.022*Math.sin(Math.PI*clip((x-front)/1.286))+.012*rise((-x-1.81)/.25);
  const base=x=>sill+(x>0?.036*rise((x-1.49)/.2):.107*rise((-x-1.45)/.30));
  const crown=(x,y)=>.049*rise((x-1.23)/.4)*rise((y-.673)/.196);
  const breadth=(x,y)=>.842-crown(x,y)+.043*Math.sin(Math.PI*clip((y-sill)/(top(x)-sill)))
    -.036*(1-rise((y-sill)/.145))+.007*Math.exp(-(((top(x)-y-.145)/.039)**2));
  // The shoulder runs around each bumper. Both end caps use the same
  // section as the ends of the longitudinal pressings and lid.
  const endAt=(s,y,q)=>{
    const nose=s===1;
    const depth=nose?.425-.006*rise((y-.52)/.36)-.06*rise((Math.abs(q)-.901)/.099)*rise((y-.48)/.31):.302-.022*rise((y-.49)/.35);
    const tuck=(nose?.04:.084)*(1-rise((y-.24)/.155))+(nose?.115:.119)*rise((y-.5)/(nose?.38:.54));
    // Support the badge, slats and plate with the same curved fascia.
    const mount=nose?.041*rise((y-.54)/.1)*Math.max(0,1-(q/.46)**2):0;
    return s*(2.0995-tuck-depth*(.6*q*q+.4*q**8)+mount);
  };
  // The front opening leans rearward above the hub. Apply the same
  // displacement to the cut, arch liner, lip and lower return.
  const lean=(x,y)=>rise((x-.82)/.28)*(1-rise((x-1.68)/.34))*
    (.016*rise((x-1.37)/.23)*(1-rise((y-.34)/.21))-.032*rise((y-.51)/.18)*(1-rise((y-.71)/.14)));
  function flank(s,x,y){
    const sign=Math.sign(x),start=x<0?1.7:1.628;
    const t=clip((Math.abs(x)-start)/(2.0995-start));
    return [x+lean(x,y)+(endAt(sign,y,1)-sign*2.0995)*t,y,s*breadth(x,y)];
  }
  // Sweep the outboard lens back into the wing. The inboard end
  // stands slightly proud of the slats. Blend out before the side seam.
  const sweep=(q,y)=>{
    const u=Math.abs(q);
    return (-.020*rise((u-.24)/.19)*(1-rise((u-.58)/.24))*rise((y-.59)/.061)
      +.018*rise((u-.27)/.19)-.032*rise((u-.48)/.32)
      -.03*rise((y-.783)/.067)*rise((u-.61)/.18)
      +.005*rise((y-.659)/.084)*rise((u-.24)/.21)*(1-rise((u-.54)/.165))
      -.02*rise((u-.295)/.16)*(1-rise((u-.70)/.135))*(1-rise((y-.649)/.082))
      +.023*rise((u-.18)/.25)*(1-rise((u-.56)/.22))*rise((y-.445)/.12)*(1-rise((y-.58)/.055)))*
      (1-rise((u-.922)/.078))*rise((y-.54)/.118);
  };
  const cap=(s,q,y,offset=0)=>{
    const fold=rise((Math.abs(q)-.39)/.32)*(1-rise((Math.abs(q)-.81)/.19));
    const recess=.019*rise((y-.298)/.084)*(1-rise((y-.39)/.116))-.008*(1-rise((y-.29)/.061));
    // A stamped recess behind the rear plate returns to the painted bumper.
    const pocket=.064*(1-rise((Math.abs(q)-.274)/.12))*rise((y-.394)/.045)*(1-rise((y-.579)/.041));
    const dx=s>0?sweep(q,y)-fold*recess:0;
    const z=q*(1+.095*(1-q**6))*(breadth(s*2.0995,y)+crown(s*2.0995,y)*(1-q**12));
    return [endAt(s,y,q)+s*offset+dx+(s<0?pocket:0),y+.26*dx,z+Math.sign(q)*.78*dx];
  };
  // Carry the outer headlight corner into the wing and bonnet pressing.
  const brow=q=>.092*rise((Math.abs(q)-.395)/.47)*(1-rise((Math.abs(q)-.873)/.127));
  const edge=(s,q)=>top(s*2.0995)+(s===1?-.05:.026)*(1-q*q)+(s>0?brow(q):0);
  const rail=x=>1.432-.077*((x+.604)/.997)**4-.059*rise((x+.42)/.41)-.021*rise((-x-1.23)/.27);
  const railZ=x=>.688-.059*((x+.65)/.99)**4;
  const head=v=>mix(front,.083,v)+.71*v*(1-v)+.018*v**6;
  const tail=v=>mix(rear,-1.526,v)+.002*Math.sin(v*Math.PI);
  const pillar=v=>-.307+.008*v;
  const jamb=v=>-1.23+.122*v-.083*Math.sin(Math.PI*v)+.091*v**9;
  const side=(s,x,v,off=0)=>[x,mix(belt(x),rail(x),v),s*(mix(.842,railZ(x),v)+(.025+.039*rise((x-.04)/.59))*Math.sin(Math.PI*v)+off)];
  // The rear return meets the bumper above the sill. Its opening is
  // smaller than the front steering clearance. Share the cut and lip radii.
  const arches=[[b,.351],[f+.024,.391]];
  const floor=x=>Math.max(base(x),...arches.map(([ax,radius])=>{
    const delta=Math.abs(x-ax);
    return delta<radius+.009?r+Math.sqrt((radius+.009)**2-delta**2):sill;
  }));
  for(const s of sides){
    // The folded rocker stays with the shell when either door opens.
    const rockerBase=x=>.221+.005*(1-rise(Math.abs(x+.25)/.58))-.010*rise((x-.45)/.41);
    const hem=4/30;
    const innerArch=x=>x>b&&x<f;
    const archBase=x=>innerArch(x)?rockerBase(x):base(x);
    const door=(rearDoor)=>action(rearDoor?'Rear doors':'Front doors','y',s*1.1,rearDoor?pillar(0):front,0,s*.842);
    // The hind door turns forward at the wheel house and meets the sill.
    const cut=(i,v)=>[-2.0995,-1.23+.324*(1-rise((v-.12)/.83)),pillar(0),front,2.0995][i];
    for(let i=0;i<4;i++){
      const moving=i===1||i===2;
      if(moving)door(i===1);
      // Preserve matching vertices on the rear jamb above the door bottom.
      const rows=moving?26:30;
      const panel=(u,v)=>{
        const t=moving?mix(hem,1,v):v;
        const x=mix(cut(i,t),cut(i+1,t),u);
        let y=mix(base(x),top(x),t);
        if(!moving&&innerArch(x))y+=(rockerBase(x)-sill)*clip(1-t/hem);
        const p=flank(s,x,Math.max(floor(x),y));
        if(!moving&&innerArch(x)&&t<hem){
          const fade=i===0?rise((x-b-.351)/.09):rise((f+.024-.391-x)/.048);
          p[2]+=s*.041*fade*(1-t/hem);
        }
        return p;
      };
      surface(paint,62,rows,panel,null,moving?(u,v)=>{
        // The face just above the fold is shaded by the door pressing.
        const tone=.61+.39*rise(v/.11);
        return [tone,tone,tone];
      }:null);
      if(i>0)line(v=>panel(0,v),.0017,steel,rows);
      if(moving)surface(paint,62,2,(u,v)=>{
        const p=panel(u,0);
        p[2]-=s*.045*v;
        return p;
      });
      release();
    }
    // Roll the painted lip under the car and recess the door shut line.
    const rocker=(u,v)=>{
      const x=mix(cut(1,hem*v),front,u);
      const y=mix(rockerBase(x),mix(base(x),top(x),hem)-.003,v);
      const p=flank(s,x,y);
      const lip=.845+.007*rise((x-.24)/.54);
      p[2]=s*(mix(lip,breadth(x,y)-.005,v)+.014*Math.sin(Math.PI*v));
      return p;
    };
    // Road film darkens the lower return and fades toward the polished edge.
    const roadFilm=(u,v)=>{
      const reflectance=.13+.62*rise(v)+.22*rise((v-.71)/.24);
      return [reflectance,reflectance,reflectance];
    };
    surface(paint,64,16,rocker,null,roadFilm);
    // Inner return and end caps keep the sill closed at oblique angles.
    for(const end of [0,1]){
      surface(paint,3,16,(u,v)=>{
        const p=rocker(end,v);
        p[2]=mix(p[2],s*.76,u);
        return p;
      },null,roadFilm);
      surface(black,64,3,(u,v)=>{
        const p=rocker(u,end);
        p[2]=mix(p[2],s*.76,v);
        return p;
      });
    }
    surface(black,64,2,(u,v)=>{
      const p=rocker(u,1);
      p[1]+=.004*v;
      p[2]+=s*.004*v;
      return p;
    });
    line(u=>rocker(u,.90),.0014,steel,48);
    for(const [ax,radius] of arches){
      // Fade the rear lip into the lower bumper instead of leaving a
      // projecting shelf behind the tyre.
      const recess=(x,y)=>.032*rise((-x-1.55)/.135)*(1-rise((y-.31)/.084));
      const arch=(u,a)=>{
        const x=ax+a*Math.cos(u*Math.PI),y=r+a*Math.sin(u*Math.PI);
        return [x+lean(x,y),y];
      };
      surface(black,64,3,(u,v)=>{
        const [x,y]=arch(u,radius);
        return [x,y,s*(.884-.235*v-recess(x,y))];
      });
      surface(paint,64,8,(u,v)=>{
        const [x,y]=arch(u,radius+.045*v);
        return [x,y,s*mix(.881-recess(x,y),breadth(x,y),v*v)];
      });
      for(const t of sides){
        surface(paint,7,9,(u,v)=>{
          const x=ax+t*(radius+.045*u);
          const y=mix(archBase(x),r,v);
          return [x+lean(x,y),y,s*mix(breadth(x,y),.881-recess(x,y),(1-u*u)*rise(v))];
        });
        surface(black,6,3,(u,v)=>{
          const x=ax+t*radius,y=mix(archBase(x),r,u);
          return [x+lean(x,y),y,s*(.811+(.074-recess(x,y))*rise(u)-.12*v)];
        });
      }
    }
    box(-.06,.251,s*.762,1.84,.042,.066,black,.014);
    line(v=>side(s,head(v),v),.014,paint,28);
    // Rear quarter and curved C pillar, continuous from belt to cant rail.
    surface(paint,20,18,(u,v)=>side(s,mix(tail(v),jamb(v),u),v));
    line(v=>side(s,tail(v),v),.012,paint);
    for(const aft of [false,true]){
      door(aft);
      const pane=(u,v,off=0)=>side(s,mix(aft?jamb(v):pillar(v),aft?pillar(v):head(v),u),v,off);
      const header=u=>aft?.092*(1-u)**2+.035:.035*(1-u)**3;
      surface(paint,26,4,(u,v)=>pane(u,1-v*header(u),.004));
      // Keep the fixed quarter divider nearly vertical as the jamb curves.
      const divider=v=>Math.max(.055,(-1.002-jamb(v))/(pillar(v)-jamb(v)));
      const windowPoint=(u,v)=>pane(u,v*(1-header(u)));
      if(quarter&&aft){
        surface(quarter,6,18,(u,v)=>windowPoint(u*divider(v),v));
        surface(doorGlass,20,18,(u,v)=>windowPoint(mix(divider(v),1,u),v));
      }else surface(doorGlass,26,18,windowPoint);
      for(const t of [0,1]){
        const atPillar=aft===Boolean(t);
        const thickness=atPillar ? (privacyGlass && aft ? .14 : .039) : .019;
        surface(surround,3,18,(u,v)=>pane(t+(t?-1:1)*thickness*u,v,.003));
        line(u=>pane(u,t*(1-header(u))),.009);
      }
      if(aft)line(v=>{
        const u=quarter?divider(v):.223;
        return pane(u,v*(1-header(u)),.004);
      },.011,surround);
      const x=aft?-1.008:-.106,y=belt(x)-.114,z=breadth(x,y);
      oval(x,y,s*z,.111,.037,.009,steel);
      box(x,y+.009,s*(z+.017),.195,.031,.041,paint,.015);
      if(!aft){
        surface(black,10,10,(u,v)=>pane(1-.19*u,.24*v*(1-u),.009));
        box(.61,.957,s*.849,.288,.066,.096,black,.031);
        // The outer indicator follows the break between the painted cap and base.
        oval(.405,.986,s*.911,.101,.052,.154,black);
        surface(paint,36,12,(u,v)=>{
          const theta=u*2*Math.PI,t=v*Math.PI/2;
          return [.405+.097*Math.cos(theta)*Math.cos(t),1.012+.083*Math.sin(t),
            s*(.911+.154*Math.sin(theta)*Math.cos(t))];
        });
        line(u=>[.405+.097*Math.cos(u*2.2-.45),1.004,s*(.911+.158*Math.sin(u*2.2-.45))],.004,steel);
        oval(.324,1.009,s*.915,.022,.074,.14,black);
        oval(.306,1.009,s*.915,.009,.066,.132,mirror);
      }
      release();
    }
    line(u=>side(s,mix(tail(1),head(1),u),1),.011,paint,32);
    if(s>0)line(t=>{
      const x=-1.604+.093*Math.cos(t*2*Math.PI)+.012*Math.sin(t*2*Math.PI),y=.916+.077*Math.sin(t*2*Math.PI);
      return flank(s,x,y);
    },.002,steel,32);
    // Stationary B-pillar and sill are visible between open doors.
    box(-.307,.602,s*.781,.073,.764,.087,black,.025);
    box(-.06,.265,s*.719,1.84,.075,.163,black,.029);
    line(v=>side(s,pillar(v),v,-.043),.036,black);
    for(const aft of [false,true]){
      door(aft);
      const x=aft?-.645:.264,w=aft?.663:1.012;
      box(x,.598,s*.809,w,.543,.069,black,.03);
      box(x,.638,s*.763,w*.88,.243,.053,seat,.023);
      box(x,.61,s*.719,w*.7,.044,.096,black,.021);
      box(x+.104,.763,s*.728,.139,.024,.018,bright,.009);
      release();
    }
  }
  box(-.06,.273,0,1.81,.096,1.44,black,.04);
  box(0,.267,0,3.51,.072,.945,black,.028);
  box(1.264,.687,0,.622,.161,.975,black,.067);
  box(1.264,.783,0,.47,.057,.51,steel,.026);
  compactCabin({box,rod,oval,seat,black,steel,bright,steering,material},
    {rightHandDrive,width:1.49,front:.139,rear:-.736,dash:.592,hip:.47,headrestLift:.074});
  box(.193,1.348,0,.042,.077,.243,black,.02);
  rod([.193,1.35,0],[.175,1.375,0],.014,black);
  box(-1.411,.678,0,.76,.068,1.443,seat,.03);

  // Curved ends of the roof meet the header and hatch, including at centre.
  function screen(s,q,v,off=0){
    const x=s===1?head(v):tail(v);
    const [X,Y,Z]=side(1,x,v);
    const bow=s===1?mix(.221,.128,v)+.076*Math.sin(Math.PI*v):mix(.19,.118,v);
    return [X+s*(bow*(1-q*q)+off),Y+mix(s>0?.048:.035,.051,v)*(1-q*q),q*Z];
  }
  surface(paint,38,32,(u,v)=>{
    const q=2*v-1,a=screen(-1,q,1),b=screen(1,q,1);
    const x=mix(tail(1),head(1),u);
    return [mix(a[0],b[0],u),rail(x)+(.051+.022*Math.sin(Math.PI*u))*(1-q*q),q*railZ(x)];
  });
  const frit=material('windscreen frit',0x050705,.84,.74);
  for(const s of sides){
    if(s<0)action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    // Painted roof header and scuttle surround the inset bonded screen.
    const lo=s>0?.1:0,hi=s>0?.999:1;
    const boundary=v=>s>0?.931-.115*(1-v)**10+.005*v**12:.887+.008*v+.004*Math.sin(Math.PI*v);
    const pane=(q,v,d=0)=>screen(s,q*boundary(v),mix(lo,hi,v),d);
    surface(s<0?rearGlass:glass,44,32,(u,v)=>pane(2*u-1,v));
    for(const t of [0,1]){
      if(s>0){
        surface(paint,44,6,(u,v)=>screen(s,2*u-1,t?mix(hi,1,v):v*lo));
        surface(paint,6,32,(u,v)=>screen(s,(2*t-1)*mix(1,boundary(v),u),mix(lo,hi,v)));
        line(v=>screen(s,(2*t-1)*.995,mix(lo,hi,v),.003),.009,frit,36);
      }else{
        surface(paint,8,32,(u,v)=>screen(-1,(2*t-1)*mix(1,boundary(v),u),v));
      }
      surface(frit,44,3,(u,v)=>pane(2*u-1,t+(t?-1:1)*v*.047,.003));
      surface(frit,3,32,(u,v)=>pane((2*t-1)*(1-u*.033),v,.003));
    }
    if(s<0){
      surface(paint,36,10,(u,v)=>{
        const [x,y,z]=screen(s,(u*2-1)*.93,1);
        return [x-.053*v,y+.007-.06*v**4,z];
      });
      line(u=>screen(-1,.57*u,.094,.024),.009);
      box(-1.726,1.371,0,.034,.024,.361,red,.011);
    }
    release();
  }
  for(const s of sides){
    action('Wipers','x',s*.42,.92,.964,s*.273);
    line(u=>screen(1,s*.449-.38+.76*u,.077,.018),.009);
    release();
  }
  for(const s of sides){
    const upper=(q,u)=>{
      const a=screen(s,q,0),b=cap(s,q,edge(s,q));
      // Follow the same curved wing cut as the flank, including its
      // longitudinal compression around the leading corner.
      const x=mix(s>0?front:rear,s*2.0995,u);
      const [X,Y]=flank(1,x,top(x));
      const center=mix(screen(s,0,0)[1],edge(s,0),u)+Math.sin(Math.PI*u)*(s>0?.02:.008);
      const rim=cap(s,1,edge(s,1));
      const correction=X-mix(s>0?front:rear,rim[0],u);
      return [mix(a[0],b[0],u)+q**4*correction,mix(center,Y,q*q)+(s>0?(brow(q)+.26*sweep(q,edge(s,q)))*u**4:0)+
        .018*Math.sin(Math.PI*u)*q**4*(1-q**12),mix(a[2],b[2],u)+q**9*(flank(1,x,top(x))[2]-mix(.842,rim[2],u))];
    };
    if(s>0)action('Bonnet','z',.94,front,.942,0);
    else action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    if(s>0){
      const seam=v=>.921-.166*v;
      surface(paint,48,28,(u,v)=>upper((u*2-1)*seam(v),v));
      for(const t of sides)line(v=>upper(t*seam(v),v),.0016,steel,36);
      release();
      for(const t of sides)surface(paint,18,28,(u,v)=>upper(t*mix(seam(v),1,u),v));
    }else surface(paint,64,26,(u,v)=>upper(u*2-1,v));
    if(s<0){
      const panel=(q,v)=>cap(-1,q,mix(.671,edge(-1,q),v));
      surface(paint,36,16,(u,v)=>panel((.647-.085*(1-v)**14)*(2*u-1),v));
      release();
      for(const t of sides)surface(paint,16,16,(u,v)=>panel(t*mix(.647-.085*(1-v)**14,1,u),v));
    }
    release();
    // The bumper folds under the body into a shallow lower apron.
    surface(black,36,4,(u,v)=>{
      const [x,y,z]=cap(s,2*u-1,base(s*2.0995));
      const depth=clip((Math.abs(x)-(s>0?1.62:1.74))/.397)*.397;
      return [x-s*depth*v,y-.046*v*rise(depth/.12),z*(1-.22*v)];
    });
    surface(paint,72,52,(u,v)=>cap(s,2*u-1,mix(base(s*2.0995),s>0?edge(s,2*u-1):.671,v)));
    if(s>0){
      surface(paint,56,8,(u,v)=>{
        const [x,y,z]=cap(1,2*u-1,base(2.0995));
        const t=v*Math.PI/2;
        return [x-.061*(1-Math.cos(t)),y-.026*Math.sin(t),z*(1-.056*v*v)];
      });
    }
    const plateY=s>0?.531:.514;
    const plateX=s>0?2.13:2.047;
    if(s>0){
      const plug=u=>cap(1,.309+.022*Math.cos(2*Math.PI*u),.471+.021*Math.sin(2*Math.PI*u),.002);
      line(plug,.001,steel,24);
    }
    if(s>0)box(2.108,plateY,0,.05,.12,.395,paint,.009);
    box(s*plateX,plateY,0,.022,.124,(s>0||rightHandDrive)?.39:.524,black,.009);
    if(rightHandDrive){
      // Australian six-character plate with an illustrative number.
      const ink=material('registration ink',0x071634,.41,.14);
      const plate=material('reflective plate',0xf4f1e1,.4,.11);
      const offset=d=>s*(plateX+d);
      box(offset(.015),plateY,0,.014,.127,.392,black,.005);
      box(offset(.023),plateY+.006,0,.004,.094,.365,plate,.003);
      const glyphs=[
        [[0,6],[2,3],[2,0],[2,3],[4,6]],
        [[4,5],[3,6],[1,6],[0,5],[0,1],[1,0],[3,0],[4,1]],
        [[0,6],[4,6],[4,4],[2,3],[4,2],[4,1],[3,0],[0,0],[0,6]],
        [[0,5],[1,6],[3,6],[4,5],[4,4],[0,0],[4,0]],
        [[0,3],[1,4],[3,4],[4,3],[4,1],[3,0],[1,0],[0,1],[0,5],[1,6],[3,6]],
        [[0,6],[4,6],[1,0]]
      ];
      for(const [i,path] of glyphs.entries()){
        const mark=([a,b])=>[offset(.026),plateY+.01+(b-3)*.0105,s*(.166-.052*i-(i>=3?.04:0)-a*.008)];
        for(let j=1;j<path.length;j++)rod(mark(path[j-1]),mark(path[j]),.005,ink,7);
      }
      oval(offset(.026),plateY+.01,0,.003,.006,.006,ink);
    }else estatePlate(s,s*(plateX+.014),plateY,.109,s>0?.72:1);
    if(s<0){
      line(u=>cap(-1,u*1.124-.562,.671,.004),.00135);
      for(const t of sides)line(u=>cap(-1,t*(.647-.085*(1-u)**14),.671+(edge(-1,.647)-.671)*u,.004),.0017,black,48);
    }
    if(s<0){
      action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
      // Raised chrome strokes follow the hatch pressing.
      const letters={
        G:['440400404222'],O:['0040440400'],L:['040040'],F:['000444','0232'],
        T:['0444','2420'],S:['440402424000'],I:['2024']
      };
      const badge=(name,start)=>{
        for(const [i,c] of [...name].entries())for(const path of letters[c]){
          const point=j=>cap(-1,start+.033*i+.006*Number(path[j]),.754+.007*Number(path[j+1]),.006);
          for(let j=2;j<path.length;j+=2)rod(point(j-2),point(j),.0038,steel,7);
        }
      };
      badge('GOLF',-.524);
      if(rightHandDrive)badge('TSI',.514);
    }
    const y=s>0?.718:.888,x=endAt(s,y,0);
    // The front badge follows the rake of the nose. Seat its lower
    // edge proud of the slats and return the black rim to the grille.
    const face=(a,b,d)=>s>0?[x+.042-.56*a+d,y+.829*a,b]:[x-.038-d,y+a,b];
    const ring=(u,r,d)=>face(r*Math.cos(u*Math.PI*2),r*Math.sin(u*Math.PI*2),d);
    if(s>0){
      const seat=material('badge surround',0x060605,.37,.88);
      surface(seat,48,4,(u,v)=>ring(1-u,.043+.032*v,-.055+.034*v));
      surface(seat,48,3,(u,v)=>ring(1-u,.075-.004*v,-.021*(1-v)));
      surface(seat,12,12,(u,v)=>{
        const a=2*v-1,b=2*u-1;
        return face(.071*a*Math.sqrt(1-b*b/2),.071*b*Math.sqrt(1-a*a/2),.002*(1-a*a)*(1-b*b));
      });
    }else{
      oval(x-.016,y,0,.024,.072,.072,black);
      oval(x-.033,y,0,.009,.059,.059,black);
    }
    const rim=s>0?material('badge chrome',0x959490,.18,.95):bright;
    line(u=>ring(u,s>0?.068:.066,0),s>0?.005:.004,rim,48);
    const monogram=(a,b)=>rod(face(...a,.006),face(...b,.006),s>0?.006:.004,rim,8);
    for(const t of sides){
      monogram([s>0?.057:.051,t*.022],[.005,0]);
      monogram([.026,t*.047],[s>0?-.046:-.041,t*.021]);
      monogram([s>0?-.046:-.041,t*.021],[-.004,0]);
    }
    release();
  }
  // Rounded cooling opening, bumper lip and black slats.
  const grille=material('grille polymer',0x090a09,.63,.78);
  const intake=(u,v,d)=>cap(1,(2*u-1)*(.746+.064*v-.075*(2*v-1)**4),
      .27+.163*v+(.044-.026*v)*(2*u-1)**4,d);
  surface(grille,48,14,(u,v)=>intake(u,v,.004));
  const fins=material('intake fins',0x141613,.67,.72);
  for(const v of [.14,.35,.56,.77])line(u=>intake(.25+.5*u,v,.005),.0023,fins,36);
  for(const t of sides)for(const v of [.27,.5,.73])
    line(u=>intake(.5+t*(.27+.22*u),v,.006),.0034,fins,20);
  for(const v of [0,1])line(u=>intake(u,v,.006),.004,steel,48);
  for(const t of sides){
    surface(black,5,12,(u,v)=>intake(.5+t*(.223+.029*v+.038*u),v,.009));
  }
  const slats=material('upper grille',0x070807,.49,.9);
  surface(slats,38,8,(u,v)=>{
    const q=2*u-1;
    return cap(1,q*(.421+.036*v),.656+.100*v-(.022-.006*v)*q*q+.006*q**12,.006);
  });
  for(const y of [.675,.705,.734])line(u=>cap(1,(2*u-1)*.426,y+.002-.004*(2*u-1)**2,.012),.0045,slats);
  for(const t of sides){
    line(u=>cap(1,t*(.856+.144*u),.696-.069*rise(u/.69),.002),.0015,steel);
    // The bumper joint starts on the raised lip, clear of the wheel opening.
    const [ax,radius]=arches[1],jointY=.61;
    const start=ax+Math.sqrt(radius**2-(jointY-r)**2);
    line(u=>{
      const x=mix(start,2.0995,u),y=jointY+.017*rise((x-start)/.144);
      const p=flank(t,x,y);
      const lip=clip((Math.hypot(x-ax,y-r)-radius)/.045);
      p[2]=mix(t*.881,p[2],lip*lip);
      return p;
    },.0015,steel);
  }
  // Stations are normalized lateral position and height in metres for
  // the lower and upper rails. Both sides share one pressing and one UV set.
  const headRails=[
    [0.40588, 0.6627, 0.44384, 0.73634],
    [0.4745, 0.62737, 0.50894, 0.76272],
    [0.55773, 0.63406, 0.57506, 0.78601],
    [0.6544, 0.64417, 0.67218, 0.81804],
    [0.73203, 0.65139, 0.75728, 0.84149],
    [0.80076, 0.66504, 0.83631, 0.85584],
    [0.85835, 0.68352, 0.89931, 0.85718],
    [0.88619, 0.70349, 0.93532, 0.84269],
    [0.91648, 0.7465, 0.95124, 0.82551],
    [0.94171, 0.77706, 0.94968, 0.807]];
  const tailRails=[
    [.4214,.8614,.4211,.8727],[.453,.8343,.446,.9249],[.4968,.82,.4916,.9542],
    [.5663,.8194,.5614,.9689],[.6355,.8208,.6647,.9856],[.7267,.8203,.747,.9963],
    [.8159,.8168,.8224,1.002],[.8912,.8207,.8823,1.0029],[.9536,.8276,.9261,.9866],
    [.9821,.8337,.9496,.9645],[.9897,.8523,.9656,.9319],[.9848,.8813,.9775,.9032]];
  function railPoint(rails,u,v){
    const n=rails.length-1,i=Math.min(n-1,Math.floor(u*n)),t=u*n-i;
    function interp(k){
      const a=rails[Math.max(0,i-1)][k],b=rails[i][k],c=rails[i+1][k],d=rails[Math.min(i+2,n)][k];
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
    }
    return [mix(interp(0),interp(2),v),mix(interp(1),interp(3),v)];
  }
  lamp.color.setHex(0xd8d7d1);
  lamp.roughness=.49;
  lamp.metalness=.71;
  lamp.map=facets(bowl);
  const brake=red.clone();
  brake.color.setHex(0xf60102);
  brake.clearcoat=.055;
  brake.metalness=.86;
  brake.map=facets(ruby);
  const reverse=material('prismatic lens',0xffede5,.31,.02);
  reverse.map=facets(flutes);
  const uv=(u,v)=>[u,v];
  for(const s of sides){
    const lens=(u,v,h=0)=>{
      const [q,y]=railPoint(headRails,u,v);
      // Two reflector bowls under the cover. Follow the swept outer edge.
      const bowlAt=(x,y,w,h)=>Math.max(0,1-((u-x)/w)**2-((v-y)/h)**2);
      const recess=.004*(bowlAt(.247,.49,.096,.36)+bowlAt(.58,.49,.152,.42));
      return cap(1,s*q,y+.003,.011+h+.004*Math.sin(v*Math.PI)-recess);
    };
    surface(lamp,90,36,lens,null,null,uv);
    // A dark backing encloses the reflector along the perimeter.
    for(const v of [0,1])surface(black,54,3,(u,t)=>lens(u,v,-.014+.016*t));
    for(const v of [0,1])line(u=>lens(u,v,.002),.004,black,48);
    for(const u of [0,1])line(v=>lens(u,v,.002),.003);
    // Return the lens into the dark backing at the grille.
    surface(black,4,32,(u,v)=>lens(.001+.018*u,v,-.015+.023*u));
    // The indicator sits behind a clear circular optic. Match the
    // underlying reflector when off and keep separate switched emission.
    orange.color.copy(lamp.color);
    orange.map=lamp.map;
    orange.roughness=lamp.roughness;
    orange.metalness=lamp.metalness;
    const bulb=(u,v)=>{
      const theta=2*Math.PI*u;
      return [.404+.053*v*Math.cos(theta),.62+.158*v*Math.sin(theta)];
    };
    surface(orange,32,6,(u,v)=>lens(...bulb(u,v),.0015),null,null,bulb);
    const light=(u,v,h=0)=>{
      const [q,y]=railPoint(tailRails,u,v);
      return cap(-1,s*q,y-.002*(1-v),.01+.003*Math.sin(v*Math.PI)+h);
    };
    // Follow the actual split at the hatch rather than splitting the texture.
    const cut=v=>{
      let a=.3,b=.4;
      for(let i=0;i<12;i++){
        const u=(a+b)*.5;
        if(railPoint(tailRails,u,v)[0]<.647)a=u;
        else b=u;
      }
      return (a+b)*.5;
    };
    for(const inner of [true,false]){
      if(inner)action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
      const coord=(u,v)=>[inner?u*cut(v):mix(cut(v),1,u),v];
      for(const [mat,lo,hi] of [[brake,.282,1],[reverse,0,.282]]){
        const map=(u,v)=>coord(u,mix(lo,hi,v));
        surface(mat,44,mat===brake?18:8,(u,v)=>light(...map(u,v)),null,null,map);
      }
      for(const v of [0,.282,1])line(u=>light(...coord(u,v),.001),v===.282?.002:.003,black,44);
      for(const u of [0,1])line(v=>light(...coord(u,v),.001),.003);
      release();
    }
    // The dark lower valance wraps underneath both corner reflectors.
    const reflector=(u,v,h)=>cap(-1,s*(.657+.26*u+.043*(1-v)*(1-2*u)),.383+.033*v-.007*Math.sin(Math.PI*u),h);
    surface(black,36,8,(u,v)=>cap(-1,s*u*.929,.302+v*(.077-.052*rise((u-.49)/.4))*(1-rise((u-.87)/.13)),.007));
    surface(red,24,5,(u,v)=>reflector(u,v,.011));
    for(const v of [0,1])line(u=>reflector(u,v,.012),.0025,black,24);
  }
}
