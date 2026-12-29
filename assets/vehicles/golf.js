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
      const v=Math.min(255,Math.max(0,(a-24)*1.31));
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
export function golfBody({estatePlate,material,surface,box,oval,rod,action,release,steering,
  paint,glass,black,bright,steel,lamp,red,orange,seat,f,b,r}){
  const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;
  const clip=t=>Math.max(0,Math.min(1,t));
  const rise=t=>clip(t)**2*(3-2*clip(t));
  function line(point,width,material=black,n=16){
    for(let i=0;i<n;i++)rod(point(i/n),point((i+1)/n),width,material,7);
  }
  // The hatch glass is tinted more deeply than the front door windows.
  const rearGlass=glass.clone();
  rearGlass.opacity=.86;
  rearGlass.color.setHex(0x142125);
  rearGlass.ior=1.25;
  rearGlass.clearcoat=.07;
  const doorGlass=glass.clone();
  doorGlass.opacity=.43;
  const sill=.221;
  const belt=x=>.934-.042*x;
  const front=.814,rear=-1.722;
  const top=x=>belt(x)-.069*clip((x-front)/1.286)**2+.039*Math.sin(Math.PI*clip((x-front)/1.286))+.012*rise((-x-1.81)/.25);
  const base=x=>sill+(x>0?-.02:.107)*rise((Math.abs(x)-1.68)/.43);
  const breadth=(x,y)=>.842+.043*Math.sin(Math.PI*clip((y-sill)/(top(x)-sill)))
    -.036*(1-rise((y-sill)/.145))+.013*Math.exp(-(((top(x)-y-.145)/.039)**2));
  // The shoulder runs around each bumper. Both end caps use the same
  // section as the ends of the longitudinal pressings and lid.
  const endAt=(s,y,q)=>{
    const nose=s===1;
    const depth=nose?.425-.006*rise((y-.52)/.36):.302-.022*rise((y-.49)/.35);
    const tuck=.084*(1-rise((y-.24)/.155))+(nose?.115:.119)*rise((y-.5)/(nose?.38:.54));
    return s*(2.0995-tuck-depth*(.6*q*q+.4*q**8));
  };
  function flank(s,x,y){
    const sign=Math.sign(x),start=x<0?1.696:1.575;
    const t=clip((Math.abs(x)-start)/(2.0995-start));
    return [x+(endAt(sign,y,1)-sign*2.0995)*t,y,s*breadth(x,y)];
  }
  const cap=(s,q,y,offset=0)=>[endAt(s,y,q)+s*offset,y,q*(1+.095*(1-q**6))*breadth(s*2.0995,y)];
  // Carry the outer headlight corner into the wing and bonnet pressing.
  const brow=q=>.102*rise((Math.abs(q)-.395)/.47)*(1-rise((Math.abs(q)-.873)/.127));
  const edge=(s,q)=>top(s*2.0995)+(s===1?-.05:.026)*(1-q*q)+(s>0?brow(q):0);
  const rail=x=>1.417-.057*((x+.604)/.997)**4-.019*rise((x+.42)/.41)-.012*rise((-x-1.23)/.27);
  const railZ=x=>.688-.049*((x+.65)/.99)**4;
  const head=v=>mix(front,.083,v)+.29*v*(1-v)-.149*v**6;
  const tail=v=>mix(rear,-1.526,v)+.002*Math.sin(v*Math.PI);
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
      surface(doorGlass,26,18,pane);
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
        oval(.644,1.003,s*.918,.079,.058,.108,paint);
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
    const bow=s===1?mix(.221,.152,v):mix(.19,.118,v);
    return [X+s*(bow*(1-q*q)+off),Y+mix(s>0?.061:.035,.051,v)*(1-q*q),q*Z];
  }
  surface(paint,38,32,(u,v)=>{
    const q=2*v-1,a=screen(-1,q,1),b=screen(1,q,1);
    const x=mix(tail(1),head(1),u);
    return [mix(a[0],b[0],u),rail(x)+(.051+.022*Math.sin(Math.PI*u))*(1-q*q),q*railZ(x)];
  });
  for(const s of sides){
    if(s<0)action('Hatch','z',-1.15,tail(1),rail(tail(1)),0);
    surface(s<0?rearGlass:glass,36,20,(u,v)=>screen(s,2*u-1,v));
    for(const t of [0,1]){
      surface(black,32,3,(u,v)=>screen(s,2*u-1,t+(t?-1:1)*v*.047,.003));
      surface(black,3,18,(u,v)=>screen(s,(2*t-1)*(1-u*.033),v,.003));
    }
    if(s<0){
      surface(paint,36,10,(u,v)=>{
        const [x,y,z]=screen(s,u*2-1,1);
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
      const center=mix(screen(s,0,0)[1],edge(s,0),u)+Math.sin(Math.PI*u)*(s>0?.105:.008);
      const rim=cap(s,1,edge(s,1));
      const correction=X-mix(s>0?front:rear,rim[0],u);
      return [mix(a[0],b[0],u)+q**4*correction,mix(center,Y,q*q)+(s>0?brow(q)*u**4:0)+
        (s>0?.032:.018)*Math.sin(Math.PI*u)*q**4*(1-q**12),mix(a[2],b[2],u)];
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
      return [x-s*depth*v,y-.046*v*rise(depth/.12),z*(1-.22*v)];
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
      for(const t of sides)line(u=>cap(-1,t*.647,.658+(edge(-1,.647)-.658)*u,.004),.003);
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
  const grille=material('grille polymer',0x101414,.62,.02);
  const intake=(u,v,d)=>cap(1,(2*u-1)*(.678+.045*v-.051*(2*v-1)**4),
      .281+.14*v+.013*(2*u-1)**6,d);
  surface(grille,48,14,(u,v)=>intake(u,v,.008));
  for(const v of [.17,.38,.59,.80])line(u=>intake(u,v,.014),.005,grille,44);
  for(const v of [0,1])line(u=>intake(u,v,.011),.003,steel,48);
  surface(grille,38,8,(u,v)=>cap(1,(2*u-1)*(.416+.056*v),.633+.109*v,.009));
  for(const y of [.655,.692,.725])line(u=>cap(1,(2*u-1)*.408,y,.013),.004,grille);
  // Stations are normalized lateral position and height in metres for
  // the lower and upper rails. Both sides share one pressing and one UV set.
  const headRails=[
    [.3942,.6598,.4385,.7352],[.4685,.6268,.5065,.7624],[.5524,.6339,.5731,.7862],
    [.6511,.6452,.6718,.8191],[.7302,.6533,.756,.8435],[.8002,.667,.8315,.8584],
    [.8578,.6851,.8886,.8615],[.8852,.7051,.9132,.8479],[.9106,.7489,.9216,.8304],
    [.9237,.7797,.9229,.8111]];
  const tailRails=[
    [.4214,.8614,.4211,.8727],[.453,.8343,.446,.9249],[.4968,.82,.4916,.9542],
    [.5663,.8194,.5614,.9689],[.6355,.8208,.6647,.9856],[.7267,.8203,.747,.9963],
    [.8159,.8168,.8224,1.002],[.8912,.8207,.8823,1.0029],[.9536,.8276,.9261,.9866],
    [.9821,.8337,.9496,.9645],[.9897,.8523,.9656,.9319],[.9788,.8813,.9715,.9032]];
  function railPoint(rails,u,v){
    const n=rails.length-1,i=Math.min(n-1,Math.floor(u*n)),t=u*n-i;
    function interp(k){
      const a=rails[Math.max(0,i-1)][k],b=rails[i][k],c=rails[i+1][k],d=rails[Math.min(i+2,n)][k];
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
    }
    return [mix(interp(0),interp(2),v),mix(interp(1),interp(3),v)];
  }
  lamp.color.setHex(0xf7faff);
  lamp.roughness=.21;
  lamp.metalness=.08;
  lamp.map=facets(bowl);
  const brake=red.clone();
  brake.color.setHex(0xff0911);
  brake.clearcoat=.17;
  brake.metalness=.06;
  brake.map=facets(ruby);
  const reverse=material('prismatic lens',0xf5f6f8,.23,.16);
  reverse.map=facets(flutes);
  const uv=(u,v)=>[u,v];
  for(const s of sides){
    const lens=(u,v,h=0)=>{
      const [q,y]=railPoint(headRails,u,v);
      // Two reflector bowls under the cover. Follow the swept outer edge.
      const bowlAt=(x,y,w,h)=>Math.max(0,1-((u-x)/w)**2-((v-y)/h)**2);
      const recess=.004*(bowlAt(.247,.49,.096,.36)+bowlAt(.58,.49,.152,.42));
      return cap(1,s*q,y,.011+h+.004*Math.sin(v*Math.PI)-recess);
    };
    surface(lamp,90,36,lens,null,null,uv);
    for(const v of [0,1])line(u=>lens(u,v,.002),.004,black,48);
    for(const u of [0,1])line(v=>lens(u,v,.002),.003);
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
      return cap(-1,s*q,y,.01+.003*Math.sin(v*Math.PI)+h);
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
    surface(red,18,4,(u,v)=>cap(-1,s*(.576+.24*u+.029*(1-v)*(1-2*u)),.318+.036*v,.005));
  }
}
