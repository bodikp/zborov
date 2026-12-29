import {compactCabin} from './cabin.js';
import {bowl,ruby} from './golf-optics.js';
// Five-door Type 5K. Body stations in metres, +X forward. LS-GOLF-ROME
// constrains the doors and glazing. Both ends follow LS-GOLF-5K-01/02.
export function golfBody({estatePlate,material,surface,box,oval,rod,action,release,steering,
  paint,glass,black,bright,steel,lamp,red,orange,seat,f,b,r}){
  const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;
  const clip=t=>Math.max(0,Math.min(1,t));
  const rise=t=>clip(t)**2*(3-2*clip(t));
  function line(point,width,material=black,n=16){
    for(let i=0;i<n;i++)rod(point(i/n),point((i+1)/n),width,material,7);
  }
  const sill=.214;
  const belt=x=>.934-.042*x;
  const front=.814,rear=-1.793;
  const top=x=>belt(x)-.069*clip((x-front)/1.286)**2+.039*Math.sin(Math.PI*clip((x-front)/1.286))+.012*rise((-x-1.81)/.25);
  const base=x=>sill+(x>0?.012:.075)*rise((Math.abs(x)-1.68)/.43);
  const breadth=(x,y)=>.842+.043*Math.sin(Math.PI*clip((y-sill)/(top(x)-sill)))
    -.036*(1-rise((y-sill)/.145))+.013*Math.exp(-(((top(x)-y-.145)/.039)**2));
  // The shoulder runs around each bumper. Both end caps use the same
  // section as the ends of the longitudinal pressings and lid.
  const endAt=(s,y,q)=>{
    const nose=s===1;
    const depth=nose?.371-.023*rise((y-.52)/.36):.253-.039*rise((y-.49)/.35);
    const tuck=.084*(1-rise((y-.24)/.155))+(nose?.084:.101)*rise((y-.5)/(nose?.38:.54));
    return s*(2.0995-tuck-depth*(.6*q*q+.4*q**8));
  };
  function flank(s,x,y){
    const sign=Math.sign(x),start=x<0?1.74:1.598;
    const t=clip((Math.abs(x)-start)/(2.0995-start));
    return [x+(endAt(sign,y,1)-sign*2.0995)*t,y,s*breadth(x,y)];
  }
  const cap=(s,q,y,offset=0)=>[endAt(s,y,q)+s*offset,y,q*(1+.095*(1-q**6))*breadth(s*2.0995,y)];
  const edge=(s,q)=>top(s*2.0995)+(s===1?-.048:.026)*(1-q*q);
  const rail=x=>1.407-.049*((x+.604)/.997)**4;
  const railZ=x=>.688-.049*((x+.65)/.99)**4;
  const head=v=>mix(front,.083,v)+.22*v*(1-v)-.138*v**6;
  const tail=v=>mix(rear,-1.526,v)+.016*Math.sin(v*Math.PI);
  const pillar=v=>-.294-.109*v;
  const jamb=v=>-1.23+.065*v-.083*Math.sin(Math.PI*v)+.091*v**9;
  const side=(s,x,v,off=0)=>[x,mix(belt(x),rail(x),v),s*(mix(.842,railZ(x),v)+.025*Math.sin(Math.PI*v)+off)];
  const floor=x=>Math.max(base(x),...[b,f].map(ax=>{
    const delta=Math.abs(x-ax);
    return delta<.351?r+Math.sqrt(.351**2-delta**2):sill;
  }));
  for(const s of sides){
    const door=(rearDoor)=>action(rearDoor?'Rear doors':'Front doors','y',s*1.1,rearDoor?pillar(0):front,0,s*.842);
    // The hind door turns forward at the wheel house and meets the sill.
    const cut=(i,v)=>[-2.0995,-1.23+.324*(1-rise((v-.12)/.83)),pillar(0),front,2.0995][i];
    for(let i=0;i<4;i++){
      if(i===1||i===2)door(i===1);
      const panel=(u,v)=>{
        const x=mix(cut(i,v),cut(i+1,v),u);
        return flank(s,x,Math.max(floor(x),mix(base(x),top(x),v)));
      };
      surface(paint,62,30,panel);
      if(i>0)line(v=>panel(0,v),.003,black,30);
      release();
    }
    for(const ax of [b,f]){
      const arch=(u,a)=>[ax+a*Math.cos(u*Math.PI),r+a*Math.sin(u*Math.PI)];
      surface(black,64,3,(u,v)=>[...arch(u,.35),s*(.887-.235*v)]);
      surface(paint,64,8,(u,v)=>{
        const [x,y]=arch(u,.35+.045*v);
        return [x,y,s*mix(.889,breadth(x,y),v*v)];
      });
      for(const t of sides){
        surface(paint,7,9,(u,v)=>{
          const x=ax+t*(.35+.045*u);
          const y=mix(base(x),r,v);
          return [x,y,s*mix(breadth(x,y),.889,(1-u*u)*rise(v))];
        });
        surface(black,6,3,(u,v)=>[ax+t*.35,mix(base(ax+t*.35),r,u),s*(.811+.074*rise(u)-.156*v)]);
      }
    }
    box(-.06,.224,s*.773,1.84,.044,.071,black,.018);
    line(v=>side(s,head(v),v),.026,paint,28);
    // Rear quarter and curved C pillar, continuous from belt to cant rail.
    surface(paint,20,18,(u,v)=>side(s,mix(tail(v),jamb(v),u),v));
    line(v=>side(s,tail(v),v),.012,paint);
    for(const aft of [false,true]){
      door(aft);
      const pane=(u,v,off=0)=>side(s,mix(aft?jamb(v):pillar(v),aft?pillar(v):head(v),u),v,off);
      surface(glass,26,18,pane);
      for(const t of [0,1]){
        const thickness=aft===Boolean(t)?.039:.019;
        surface(black,3,18,(u,v)=>pane(t+(t?-1:1)*thickness*u,v,.003));
        line(u=>pane(u,t),.011);
      }
      if(aft)line(v=>pane(.315,v,.004),.011);
      const x=aft?-1.008:-.106,y=belt(x)-.114,z=breadth(x,y);
      oval(x,y,s*z,.111,.037,.009,steel);
      box(x,y+.009,s*(z+.017),.195,.031,.041,paint,.015);
      if(!aft){

        rod([.743,.94,s*.831],[.629,.997,s*.916],.026,black);
        oval(.64,.995,s*.916,.079,.065,.106,black);
        oval(.644,1.014,s*.918,.079,.058,.108,paint);
        oval(.584,1.004,s*.924,.019,.049,.092,bright);
      }
      release();
    }
    line(u=>side(s,mix(tail(1),head(1),u),1),.011,paint,32);
    if(s>0)line(t=>{
      const x=-1.49+.087*Math.cos(t*2*Math.PI),y=.91+.087*Math.sin(t*2*Math.PI);
      return flank(s,x,y);
    },.002,steel,32);
    // Stationary B-pillar and sill are visible between open doors.
    box(-.294,.602,s*.781,.073,.764,.087,black,.025);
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
    {width:1.49,front:.139,rear:-.736,dash:.592,hip:.448});
  box(.433,1.304,0,.042,.077,.243,black,.02);
  rod([.433,1.309,0],[.312,1.375,0],.014,black);
  box(-1.411,.678,0,.76,.068,1.443,seat,.03);

  // Curved ends of the roof meet the header and hatch, including at centre.
  function screen(s,q,v,off=0){
    const x=s===1?head(v):tail(v);
    const [X,Y,Z]=side(1,x,v);
    const bow=s===1?mix(.221,.152,v):mix(.147,.118,v);
    return [X+s*(bow*(1-q*q)+off),Y+mix(s>0?.061:.035,.051,v)*(1-q*q),q*Z];
  }
  surface(paint,38,32,(u,v)=>{
    const q=2*v-1,a=screen(-1,q,1),b=screen(1,q,1);
    const x=mix(tail(1),head(1),u);
    return [mix(a[0],b[0],u),rail(x)+(.051+.025*Math.sin(Math.PI*u))*(1-q*q),q*railZ(x)];
  });
  for(const s of sides){
    if(s<0)action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    surface(glass,36,20,(u,v)=>screen(s,2*u-1,v));
    for(const t of [0,1]){
      surface(black,32,3,(u,v)=>screen(s,2*u-1,t+(t?-1:1)*v*.047,.003));
      surface(black,3,18,(u,v)=>screen(s,(2*t-1)*(1-u*.033),v,.003));
    }
    if(s<0){
      surface(paint,36,10,(u,v)=>{
        const [x,y,z]=screen(s,u*2-1,1);
        return [x-.077*v,y+.007-.06*v**4,z];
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
      const center=mix(screen(s,0,0)[1],edge(s,0),u)+Math.sin(Math.PI*u)*(s>0?.099:.008);
      const rim=cap(s,1,edge(s,1));
      const correction=X-mix(s>0?front:rear,rim[0],u);
      return [mix(a[0],b[0],u)+q**4*correction,mix(center,Y,q*q)+
        (s>0?.053:.018)*Math.sin(Math.PI*u)*q**4*(1-q**12),mix(a[2],b[2],u)];
    };
    if(s>0)action('Bonnet','z',.94,front,.942,0);
    else action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    if(s>0){
      const seam=v=>.921-.239*v;
      surface(paint,48,28,(u,v)=>upper((u*2-1)*seam(v),v));
      for(const t of sides)line(v=>upper(t*seam(v),v),.0016,steel,36);
      release();
      for(const t of sides)surface(paint,18,28,(u,v)=>upper(t*mix(seam(v),1,u),v));
    }else surface(paint,64,26,(u,v)=>upper(u*2-1,v));
    if(s<0){
      const panel=(q,v)=>cap(-1,q,mix(.658,edge(-1,q),v));
      surface(paint,36,16,(u,v)=>panel(.647*(2*u-1),v));
      release();
      for(const t of sides)surface(paint,16,16,(u,v)=>panel(t*(.647+.353*u),v));
    }
    release();
    // The bumper folds under the body into a shallow lower apron.
    surface(black,36,4,(u,v)=>{
      const [x,y,z]=cap(s,2*u-1,base(s*2.0995));
      const depth=clip((Math.abs(x)-(s>0?1.62:1.74))/.397)*.397;
      return [x-s*depth*v,y-.046*v,z*(1-.22*v)];
    });
    surface(paint,52,24,(u,v)=>cap(s,2*u-1,mix(base(s*2.0995),s>0?edge(s,2*u-1):.658,v)));
    const plateY=s>0?.52:.531;
    const plateX=s>0?2.104:2.108;
    if(s<0)surface(paint,36,8,(u,v)=>cap(-1,(2*u-1)*(.392-.045*(2*v-1)**4),
      .445+.175*v,.003+.011*Math.sin(Math.PI*v)**2));
    box(s*plateX,plateY,0,.022,.124,.524,black,.009);
    estatePlate(s,s*(plateX+.014),plateY,.109);
    if(s<0){
      line(u=>cap(-1,u*1.294-.647,.658+.013*(2*u-1)**8,.004),.002);
      for(const t of sides)line(u=>cap(-1,t*.647,.658+.366*u,.004),.003);
    }
    if(s<0)action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    const y=s>0?.691:.896,x=endAt(s,y,0);
    oval(x+s*.016,y,0,.024,.072,.072,bright);
    oval(x+s*.033,y,0,.009,.059,.059,black);
    const monogram=(a,b)=>rod([x+s*.044,y+a[0],a[1]],[x+s*.044,y+b[0],b[1]],.005,bright,8);
    for(const t of sides){
      monogram([.051,t*.022],[.005,0]);
      monogram([.026,t*.047],[-.041,t*.021]);
      monogram([-.041,t*.021],[-.004,0]);
    }
    release();
  }
  // Rounded cooling opening, bumper lip and black slats.
  const intake=(u,v,d)=>cap(1,(2*u-1)*(.655+.038*v-.051*(2*v-1)**4),
      .281+.154*v+.013*(2*u-1)**6,d);
  surface(black,48,14,(u,v)=>intake(u,v,.008));
  for(const v of [.17,.38,.59,.80])line(u=>intake(u,v,.014),.005,black,44);
  for(const v of [0,1])line(u=>intake(u,v,.011),.003,steel,48);
  surface(black,38,8,(u,v)=>cap(1,(2*u-1)*(.398+.058*v),.633+.109*v,.009));
  for(const y of [.655,.692,.725])line(u=>cap(1,(2*u-1)*.408,y,.013),.004,black);
  // Reflector facets follow the curved lens. Only the intensity pattern is
  // sampled. Pigment, Fresnel response and switched illumination are live.
  function sample(data,u,v){
    return data.charCodeAt(Math.round(31*v)*96+Math.round(95*u))/255;
  }
  lamp.color.setHex(0xe2e8ed);
  lamp.roughness=.168;
  lamp.metalness=.29;
  red.color.setHex(0xd80b14);
  const reverse=material('prismatic lens',0xa7acae,.184,.52);
  for(const s of sides){
    const lens=(u,v,h=0)=>{
      const q=.39+.549*u+.023*(v-.5)-.039*(2*u-1)*(2*v-1)**4;
      const y=.604+.027*u+.009*u**5+v*(.101+.064*Math.sin(Math.PI*u*.91));
      return cap(1,s*q,y,.011+h+.006*Math.sin(v*Math.PI));
    };
    surface(lamp,80,27,lens,null,(u,v)=>{
      const a=.008+sample(bowl,u,v)**2;
      return [a,a,a];
    });
    for(const v of [0,1])line(u=>lens(u,v,.002),.005,black,40);
    for(const u of [0,1])line(v=>lens(u,v,.002),.004);
    surface(orange,8,4,(u,v)=>lens(.905+.037*u,.38+.22*v,.004));
    const light=(u,v)=>{
      const q=.423+.573*u-.039*(2*u-1)*(2*v-1)**4;
      const y=.798+.009*u+v*(.147+.039*Math.sin(Math.PI*u));
      const p=cap(-1,s*q,y,.009+.009*Math.sin(v*Math.PI));
      p[0]+=.026*u**8;
      p[2]+=s*.028*u**5;
      return p;
    };
    // Inner lens on the hatch and fixed outer lens on the quarter.
    const cut=(.647-.423)/.568;
    for(const [a,b] of [[0,cut],[cut,1]]){
      if(!a)action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
      const at=(u,v)=>light(mix(a,b,u),v);
      surface(red,40,20,(u,v)=>at(u,.298+.702*v),null,(u,v)=>{
        const l=.027+sample(ruby,mix(a,b,u),v)**2;
        return [l,l,l];
      });
      surface(reverse,40,6,(u,v)=>at(u,.3*v),null,(u,v)=>{
        const a=.17+.48*Math.sin(71*u)**2+.21*v;
        return [a,a,a];
      });
      for(const v of [0,.298,1])line(u=>at(u,v),.004,black,30);
      for(const u of [0,1])line(v=>at(u,v),.003);
      release();
    }
    surface(red,18,4,(u,v)=>cap(-1,s*(.576+.24*u+.029*(1-v)*(1-2*u)),.318+.036*v,.005));
  }
}
