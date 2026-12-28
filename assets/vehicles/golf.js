// Five-door Type 5K. Body stations in metres, +X forward. LS-GOLF-ROME
// constrains the doors and glazing. Both ends follow LS-GOLF-5K-01/02.
export function golfBody({surface,box,oval,rod,action,release,chair,steering,
  paint,glass,black,bright,steel,lamp,red,orange,canvas,seat,f,b,r}){
  const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;
  const clip=t=>Math.max(0,Math.min(1,t));
  const rise=t=>clip(t)**2*(3-2*clip(t));
  function line(point,width,material=black,n=16){
    for(let i=0;i<n;i++)rod(point(i/n),point((i+1)/n),width,material,7);
  }
  const sill=.191;
  const belt=x=>.967-.052*x;
  const front=.814,rear=-1.793;
  const top=x=>belt(x)-.015*clip((x-front)/1.286)**2-.048*rise((-x-1.81)/.25);
  const base=x=>sill+.065*rise((Math.abs(x)-1.68)/.43);
  const breadth=(x,y)=>.842+.043*Math.sin(Math.PI*clip((y-sill)/(top(x)-sill)))
    -.053*(1-rise((y-sill)/.188))+.016*Math.exp(-(((top(x)-y-.145)/.039)**2));
  // The shoulder runs around each bumper. Both end caps use the same
  // section as the ends of the longitudinal pressings and lid.
  const endAt=(s,y,q)=>{
    const nose=s===1;
    const depth=nose?.283+.068*rise((y-.52)/.36):.205-.036*rise((y-.49)/.35);
    const tuck=.088*(1-rise((y-.24)/.21))+(nose?.094:.106)*rise((y-.5)/(nose?.38:.54));
    return s*(2.0995-tuck-depth*Math.abs(q)**2.9);
  };
  function flank(s,x,y){
    const sign=Math.sign(x),start=x<0?1.793:1.59;
    const t=clip((Math.abs(x)-start)/(2.0995-start));
    return [x+(endAt(sign,y,1)-sign*2.0995)*t,y,s*breadth(x,y)];
  }
  const cap=(s,q,y,offset=0)=>[endAt(s,y,q)+s*offset,y,q*breadth(s*2.0995,y)];
  const edge=(s,q)=>top(s*2.0995)+(s===1?-.076:.018)*(1-q*q);
  const rail=x=>1.403-.051*((x+.64)/.97)**6;
  const railZ=x=>.681-.026*((x+.64)/.97)**4;
  const head=v=>mix(front,.094,v)+.32*v*(1-v)-.167*v**6;
  const tail=v=>mix(rear,-1.432,v)-.047*Math.sin(v*Math.PI);
  const pillar=v=>-.294-.088*v;
  const jamb=v=>-1.23+.129*v-.062*Math.sin(Math.PI*v)+.065*v**9;
  const side=(s,x,v,off=0)=>[x,mix(belt(x),rail(x),v),s*(mix(.842,railZ(x),v)+.026*Math.sin(Math.PI*v)+off)];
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
      for(const t of sides)box(ax+t*.359,.26,s*.831,.019,.116,.099,paint,.009);
    }
    box(-.06,.219,s*.813,1.84,.083,.079,paint,.031);
    // Rear quarter and curved C pillar, continuous from belt to cant rail.
    surface(paint,20,18,(u,v)=>side(s,mix(tail(v),jamb(v),u),v));
    line(v=>side(s,tail(v),v),.022,paint);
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
      const x=aft?-1.008:-.106,y=belt(x)-.131,z=breadth(x,y);
      oval(x,y,s*z,.111,.037,.009,steel);
      box(x,y+.009,s*(z+.017),.195,.031,.041,paint,.015);
      if(!aft){
        line(v=>side(s,head(v),v),.037,paint,28);
        rod([.743,.94,s*.831],[.629,1.006,s*.936],.026,black);
        oval(.64,1.004,s*.938,.079,.065,.106,black);
        oval(.644,1.023,s*.94,.079,.058,.108,paint);
        oval(.584,1.013,s*.946,.019,.049,.092,bright);
      }
      release();
    }
    line(u=>side(s,mix(tail(1),head(1),u),1),.029,paint,28);
    if(s>0)line(t=>{
      const x=-1.49+.087*Math.cos(t*2*Math.PI),y=.91+.087*Math.sin(t*2*Math.PI);
      return flank(s,x,y);
    },.002,steel,32);
    chair(.139,.448,s*.41);chair(-.736,.447,s*.415);
  }
  box(0,.255,0,3.51,.096,1.26,black,.04);
  box(1.264,.687,0,.622,.161,.975,black,.067);
  box(1.264,.783,0,.47,.057,.51,steel,.026);
  box(.696,.758,0,.366,.231,1.541,black,.076);
  box(-1.411,.678,0,.76,.068,1.443,seat,.03);
  steering(.485,.842,-.427);
  // Curved ends of the roof meet the header and hatch, including at centre.
  function screen(s,q,v,off=0){
    const x=s===1?head(v):tail(v);
    const [X,Y,Z]=side(1,x,v);
    const bow=s===1?mix(.195,.167,v):mix(.109,.118,v);
    return [X+s*(bow*(1-q*q)+off),Y+mix(.035,.051,v)*(1-q*q),q*Z];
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
        return [x-.068*v,y+.011-.045*v**4,z];
      });
      line(u=>screen(-1,.57*u,.094,.024),.009);
      box(-1.637,1.355,0,.054,.024,.382,red,.011);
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
      const center=mix(screen(s,0,0)[1],edge(s,0),u)+Math.sin(Math.PI*u)*(s>0?.041:.008);
      const rim=cap(s,1,edge(s,1));
      const correction=X-mix(s>0?front:rear,rim[0],u);
      return [mix(a[0],b[0],u)+q**4*correction,mix(center,Y,q*q),mix(a[2],b[2],u)];
    };
    if(s>0)action('Bonnet','z',.94,front,.942,0);
    else action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    surface(paint,46,22,(u,v)=>upper(u*2-1,v));
    if(s<0){
      const panel=(q,v)=>cap(-1,q,mix(.658,edge(-1,q),v));
      surface(paint,36,16,(u,v)=>panel(.647*(2*u-1),v));
      release();
      for(const t of sides)surface(paint,16,16,(u,v)=>panel(t*(.647+.353*u),v));
    }
    release();
    // The bumper folds under the body into a shallow lower apron.
    surface(black,36,4,(u,v)=>{
      const [x,y,z]=cap(s,2*u-1,base(2.0995));
      return [x-s*.397*v,y-.046*v,z*(1-.22*v)];
    });
    surface(paint,52,24,(u,v)=>cap(s,2*u-1,mix(base(2.0995),s>0?edge(s,2*u-1):.658,v)));
    const plateY=s>0?.512:.557;
    const plateX=s>0?2.102:2.091;
    if(s<0)surface(steel,36,8,(u,v)=>cap(-1,(2*u-1)*(.392-.045*(2*v-1)**4),.464+.161*v,.003));
    box(s*plateX,plateY,0,.022,.124,.524,black,.009);
    box(s*(plateX+.014),plateY,0,.009,.107,.508,canvas);
    if(s<0){
      line(u=>cap(-1,u*1.294-.647,.658,.004),.003);
      for(const t of sides)line(u=>cap(-1,t*.647,.658+.366*u,.004),.003);
    }
    if(s<0)action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    const y=s>0?.674:.934,x=endAt(s,y,0);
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
  surface(black,38,8,(u,v)=>cap(1,(2*u-1)*(.633+.062*v),.302+.126*v,.006));
  surface(black,32,6,(u,v)=>cap(1,(2*u-1)*(.417+.042*v),.632+.109*v,.009));
  for(const y of [.334,.369,.405,.668,.705])line(u=>cap(1,(2*u-1)*(y>.6?.41:.621),y,.012),.004,steel);
  for(const s of sides){
    const lens=(u,v,h=0)=>{
      const q=.395+.572*u+.037*(v-.5)-.043*(2*u-1)*(2*v-1)**4;
      const y=.613+.034*u+.013*u**4+v*(.101+.058*Math.sin(Math.PI*u*.84));
      return cap(1,s*q,y,.012+h);
    };
    surface(black,26,10,lens);
    for(const v of [0,1])line(u=>lens(u,v,.003),.007);
    for(const u of [.26,.705]){
      const [,y,z]=lens(u,.51);
      const ring=(t,radius,offset)=>{
        const a=2*Math.PI*t;
        const q=(Math.abs(z)+radius*Math.cos(a))/breadth(2.0995,y);
        return cap(1,s*q,y+radius*Math.sin(a),offset);
      };
      surface(bright,32,8,(t,v)=>ring(t,.054*v,.018+.009*v*v));
      surface(lamp,32,8,(t,v)=>ring(t,.033*v,.024+.01*v));
      line(t=>ring(t,.054,.026),.005,black,32);
    }
    surface(orange,6,5,(u,v)=>lens(.865+.069*u,.283+.317*v,.007));
    const light=(u,v)=>cap(-1,s*(.469+.529*u-.048*(2*u-1)*(2*v-1)**4),
      .817+.012*u+v*(.161+.027*Math.sin(Math.PI*u)),.012);
    // Separate the movable half of the lamp at the hatch shut line.
    action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    surface(red,14,10,(u,v)=>light(.337*u,v));
    const strip=(u,v)=>{const p=light(u,.079+.173*v);p[0]-=.004;return p};
    surface(bright,14,3,(u,v)=>strip(.337*u,v));
    release();
    surface(red,24,10,(u,v)=>light(.337+.663*u,v));
    for(const t of [0,1]){
      line(u=>light(.337+.663*u,t),.005);
      action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
      line(u=>light(.337*u,t),.005);
      release();
    }
    line(v=>light(1,v),.005);
    line(v=>light(.337,v),.004);
    surface(bright,22,3,(u,v)=>strip(.337+.663*u,v));
    surface(red,14,4,(u,v)=>cap(-1,s*(.603+.246*u),.323+.036*v,.004));
  }
}
