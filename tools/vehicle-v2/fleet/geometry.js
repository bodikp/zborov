import {BoxGeometry,Vector3} from 'three';
import {deformSurface} from "../../../assets/vehicles/body-fit.js";
// Dimensions in metres. Keep attachments on the same curved bumper sections.
export const profiles={
  fabia:{waist:.643,nose:.257,rake:.733,stern:.154,lean:.264,taper:.885,grille:.322,drop:.174},
  kodiaq:{waist:.667,nose:.275,rake:.735,stern:.171,lean:.405,taper:.859,grille:.438,drop:.187},
  sprinter:{waist:.488,nose:.132,rake:.706,stern:.045,lean:.128,taper:.919,grille:.478,drop:.281},
  t5:{waist:.585,nose:.135,rake:.558,stern:.095,lean:.141,taper:.943,grille:.396,drop:.203}
};

export function ends({lift,apron,coach,bare,wrap,focus,key,l,w,y0,waist,d,paint,steel,black,bright,red,canvas,lamp,orange,material,surface,rod,oval,box}){
  const [g,drop]=coach?{
    fabia:[.304,.198],kodiaq:[.528,.19],sprinter:[.595,.169],t5:[.706,.146]
  }[key]:[profiles[key].grille,profiles[key].drop];
  const van=key==='t5'||key==='sprinter',sprinter=key==='sprinter',scout=key==='kodiaq';
  const top=waist-.116,base=y0+.013,edge=d-.094;
  const lens=material('lamp cover',0xb9c7cf,.071,.17);
  Object.assign(lens,{transparent:true,opacity:.28,depthWrite:false});
  const reflector=material('faceted reflector',0xcad1d4,.144,.87);
  const rubber=sprinter&&!wrap?black:paint;
  // Front apron and quarter returns share a section, including the lower fold.
  function front(z,y,offset=0){
    const t=(y-base)/(top-base);
    return [l+.032*Math.sin(Math.PI*t)-.052*(1-t)**6+offset,y,z];
  }
  surface(rubber,64,24,(u,v)=>front(edge*(2*u-1),base+(top-base)*v));
  surface(paint,44,5,(u,v)=>{
    const z=u*2-1;
    return [l-.01*v,top-.004+v*(.019+.014*(1-z*z)),z*edge];
  });
  for(const s of [-1,1]){
    surface(rubber,16,22,(u,v)=>{
      const y=base+v*(top-base);
      const [x]=front(edge,y);
      return [x-(x-l+.167)*u*u,y,s*(edge+.103*(2*u-u*u))];
    });
    surface(paint,18,8,(u,v)=>[-l+.188*u,top-.092*(1-v)+.114*u,s*(edge+.1*(2*u-u*u))]);
  }
  if(wrap){
    // Moulded valance, with a narrow shut line under the body-colour section.
    const split=sprinter?.559:scout?.284:.153;
    const lineY=base+split*(top-base);
    surface(sprinter||scout?black:paint,48,10,(u,v)=>front(edge*(2*u-1),base+(lineY-base)*v,.004));
    surface(steel,44,2,(u,v)=>front(edge*(2*u-1),lineY+.004*v,.006));
    for(const side of [-1,1]){
      surface(sprinter||scout?black:paint,16,12,(u,v)=>{
        const y=base+(lineY-base)*v;
        const [x]=front(edge,y);
        return [x-(x-l+.167)*u*u+.004,y,side*(edge+.103*(2*u-u*u)+.003)];
      });
    }
  }
  const shelf=top-(coach?({fabia:.021,kodiaq:.014,sprinter:.097,t5:.041})[key]:.018);
  const taper=coach?(key==='t5'?.018:sprinter?.097:.18):.177;
  const grille=(u,v,t)=>front((2*u-1)*g*(1-taper*(1-v)),shelf-drop*(1-v),t+(coach&&!van?.012*(1-(2*u-1)**2):0));
  const surround=coach?material('radiator inset',0x08090a,.38,.18):black;
  surface(surround,32,10,(u,v)=>grille(u,v,.007));
  for(let i=0;i<=(van?4:16);i++){
    const a=(i+.25)/(van?4.5:16.5);
    surface(coach?(van?bright:steel):van?steel:bright,14,3,(u,v)=>van?grille(u,a+.033*v,.013):grille(a+.012*v,u,.014));
  }
  const line=(at,r,m,n=18)=>{
    for(let j=0;j<n;j++)rod(at(j/n),at((j+1)/n),r,m,8);
  };
  for(const k of [0,1]){
    line(u=>grille(u,k,.017),.009,bright);
    line(u=>grille(k,u,.017),.009,bright);
  }
  const centre=coach?shelf-(van?drop*.48:-.012):top-(van?.018+drop*.48:.015);
  const radius=coach?(sprinter?.082:van?.076:.046):van?.083:.04;
  const [cx]=front(0,centre,.032);
  oval(cx,centre,0,.014,radius,radius,black);
  line(t=>[cx+.014,centre+radius*Math.sin(t*2*Math.PI),radius*Math.cos(t*2*Math.PI)],.006,bright,32);
  if(sprinter)for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3;
    rod([cx+.016,centre,0],[cx+.016,centre+radius*Math.cos(a),radius*Math.sin(a)],.005,bright);
  }
  if(coach&&key==='t5'){
    for(const s of [-1,1]){
      const at=(z,y)=>[cx+.016,centre+y,s*z];
      rod(at(.037,.061),at(0,.004),.005,bright,8);
      rod(at(.062,.022),at(.031,-.051),.005,bright,8);
      rod(at(.031,-.051),at(0,-.004),.005,bright,8);
    }
  }
  const intakeY=base+(coach?(scout?.132:sprinter?.105:van?.226:.069):.061);
  if(!apron){
    const iw=w*(scout?.83:van?.56:.424),ih=coach?(scout?.173:van?.138:.13):van?.128:.116;
    const vent=(u,v,t)=>front((u*2-1)*iw*(1-.067*(1-v)**4),intakeY+ih*v,t);
    surface(black,40,6,(u,v)=>vent(u,v,.006));
    for(let j=1;j<=3;j++)line(u=>vent(u,j/4,.01),.004,steel);
    if(coach&&scout){
      line(u=>vent(u,.036,.021),.014,bright);
      line(u=>vent(u,-.36,.026),.025,bright);
      for(const s of [-1,1]){
        const fog=(u,v,h)=>front(s*(.472+.24*u),top-.295+.042*u+.069*v,h);
        surface(black,20,5,(u,v)=>fog(u,v,.013));
        surface(reflector,16,4,(u,v)=>fog(.043+.903*u,.2+.568*v,.018));
      }
    }
  }
  for(const s of [-1,1]){
    const low=focus&&key==="t5"?.156:wrap?(scout?.115:van?.205:.176):(scout?.091:van?.175:.15);
    const light=(u,v,t)=>{
      if(wrap){
        const q=u+.06*(v-.5)*(1-u)+(focus&&key==="t5"?.58*(1-u):0);
        const y=top-(focus&&key==="t5"?.081:.019)-low*(1-v)+(focus&&key==="fabia"?.098:.05)*q+.041*q*(1-v)+.012*Math.sin(Math.PI*u);
        const z=g+.004+(edge-g+.089)*q;
        const r=Math.max(0,(z-edge)/.089);
        const [x]=front(0,y);
        return [x-(x-l+(focus&&key==="t5"?.377:.143))*r*r+t*(1-.81*r),y,s*(Math.min(z,edge)+.103*(2*r-r*r)+t*r)];
      }
      const z=g+.012+(edge-g-.026)*(.94*u+.06*v);
      return front(s*z,top-.018-low*(1-v)+u*(scout?.043:.039)+.035*u*(1-v)+.013*Math.sin(Math.PI*u),t);
    };
    if(!bare){
      surface(black,28,10,(u,v)=>light(u,v,.012));
      for(const a of [.27,.685]){
        const size=low*.325;
        surface(reflector,24,6,(u,v)=>{
          const k=u*2*Math.PI;
          return light(a+.177*v*Math.cos(k),.51+.343*v*Math.sin(k),.014+.016*v*v);
        });
        oval(...light(a,.51,.021),.009,size*.42,size*.42,lamp);
      }
      surface(lens,28,12,(u,v)=>light(u,v,.036+.009*Math.sin(Math.PI*u)));
      line(v=>light(.942,.29+.42*v,.041),.006,orange,5);
      line(u=>light(u,.932,.038),.005,bright);
    }
    if(scout&&!coach)surface(steel,12,4,(u,v)=>light(.21+.52*u,-1.04+.59*v,.009));
    if(!apron&&!van&&!scout)surface(black,20,8,(u,v)=>{
      const round=coach?.026*(2*v-1)**4:0;
      return front(s*((coach?.352:.396)+round+((coach?.299:.232)-2*round)*u),intakeY+(coach?.13:.105)*v+.017*u,.008);
    });
    if(!apron&&van)oval(...front(s*.642,intakeY+.054,.007),.018,.043,.063,reflector);
    if(!bare){
      const width=scout?.401:van?.173:.239,height=scout?.129:van?.345:.283;
      const tail=(u,v,t)=>[-l-.017-t,top-height*.49+v*height+u*.027,s*(edge-width+.012+width*(u+.11*(v-.5)))];
      if(wrap){
        const end=(v,t)=>tail(1,v,t);
        surface(red,18,9,(u,v)=>{
          const [x,y,z]=end(v,.006);
          return [x+.154*u*u,y+.033*u,s*(Math.abs(z)+(.105-.11*width*(v-.5))*(2*u-u*u))];
        });
        surface(black,18,4,(u,v)=>{
          const [x,y,z]=end(v,.005);
          return [x+.062*u,y,s*(Math.abs(z)-width)];
        });
      }
      surface(red,26,8,(u,v)=>tail(u,v,.006));
      surface(reflector,18,4,(u,v)=>tail(.05+.85*u,.226+.155*v,.014));
      for(const a of [.51,.68,.85])line(u=>tail(.045+.89*u,a,.012),.003,red);
    }
    box(-l-.014,base+.132,s*w*.698,.029,.031,.162,red,.011);
  }
  const py=top-drop-.101;
  if(!bare)box(l+.047,py,0,.014,.124,.53,black,.006);
  if(!bare)box(l+.058,py,0,.009,.104,.506,canvas);
  if(!lift)box(-l+.012,base+.064,0,.158,.137,w*2-.2,sprinter?black:paint,.059);
}

export function tailgate({surface,paint,l,d,waist,y0,key,black,bright,rod,oval,material,fixed,panels,hatch=false,rear=false}){
  const edge=d-.094;
  const top=waist-.116;
  const van=key==='t5'||key==='sprinter',scout=key==='kodiaq';
  const split=van?.29:scout?.35:.315;
  function skin(z,v,h=0){
    const r=z/edge;
    const roll=panels?.043*smooth((split+.038-v)/.083)+.026*Math.exp(-(((v-split)/.051)**2)):0;
    return [-l-.009*Math.sin(Math.PI*v)-roll-h,y0+(top-y0+.032*(1-r*r))*v,z];
  }
  const revised=scout&&hatch&&panels;
  const separate=revised||(rear&&panels);
  const seam=revised?.55:split+.046;
  const stationary=separate?fixed:draw=>draw();
  if(separate){
    fixed(()=>surface(paint,48,24,(u,v)=>skin((2*u-1)*edge,v*seam)));
    surface(paint,48,20,(u,v)=>skin((2*u-1)*edge,seam+v*(1-seam)));
  }else surface(paint,48,panels?44:18,(u,v)=>skin((2*u-1)*edge,v));
  if(panels){
    const stroke=(fn,r,m,n=30)=>{
      for(let j=0;j<n;j++)rod(fn(j/n),fn((j+1)/n),r,m,8);
    };
    const lip=key==='sprinter'?.865:scout?.84:.79;
    stroke(u=>skin((2*u-1)*edge*lip,seam,.004),.004,black);
    for(const s of [-1,1]){
      stroke(u=>skin(s*edge*(lip+.084*u),seam+(.993-seam)*u,.003),.0036,black);
    }
    if(rear&&van)fixed(()=>{
      const red=material('rear reflector',0x980812,.21,.21);
      for(const s of [-1,1]){
        surface(red,12,4,(u,t)=>skin(s*edge*(.694+.194*u),.079+.048*t,.021));
      }
    });
    if(scout||key==='sprinter')stationary(()=>{
      const bumper=rear&&!scout?material('bumper polymer',0x484950,.62,.03):black;
      surface(bumper,48,20,(u,v)=>skin((2*u-1)*edge,v*(split-.019),.006));
      if(revised){
        const red=material('rear reflector',0x990d09,.21,.18);
        // Recessed reflector band and the silver rear guard.
        surface(black,60,5,(u,t)=>skin((2*u-1)*edge,.549+.059*t-.053*(2*u-1)**2,.011));
        for(const s of [-1,1]){
          surface(red,14,5,(u,t)=>skin(s*edge*(.745+.249*u),.554+.049*t-.053*(.745+.249*u)**2,.014));
        }
        const guard=(u,t,h)=>skin(edge*u*(.943+.034*t),.031+.151*t+.068*(1-u*u),h+.023);
        surface(bright,64,8,(u,t)=>guard(2*u-1,t,.018));
        surface(black,32,5,(u,t)=>guard((2*u-1)*(.519-.084*t),.18+.45*t,.021));
        for(const s of [-1,1]){
          surface(black,16,5,(u,t)=>guard(s*(.645+.227*u-.041*t),.2+.385*t,.021));
        }
      }else if(!rear)stroke(u=>skin((2*u-1)*edge,.13,.012),scout?.016:.007,scout?bright:black);
    });
    if(key==='sprinter'){
      stroke(u=>skin(0,.333+.667*u,.006),.009,black);
      if(rear){
        stroke(u=>skin(.038+.18*u,.934,.024),.022,black);
        surface(black,56,4,(u,t)=>skin((2*u-1)*edge,.731+.036*t,.017));
      }else stroke(u=>skin(.038+.18*u,.694,.02),.019,black);
    }else{
      const v=revised?1.006:scout?.87:.902;
      const [x,y]=skin(0,v,.017);
      oval(x,y,0,.017,.048,.048,bright);
      oval(x-.012,y,0,.009,.037,.037,black);
      if(revised){
        // Liftgate pull below the badge and above the number plate.
        surface(black,48,4,(u,t)=>skin(.82*(u-.5),.889+.04*t,.021));
      }else if(rear){
        if(key==='t5'){
          surface(paint,32,8,(u,t)=>skin(.61*(u-.5),.763+.074*t,.034+.012*Math.sin(t*Math.PI)));
          stroke(u=>skin(.57*(u-.5),.76,.029),.006,black);
          surface(paint,48,8,(u,t)=>skin(2*edge*(u-.5),.465+.063*t,.02*Math.sin(t*Math.PI)));
        }
      }else stroke(u=>skin(.62*(u-.5),v-.089,.012),.012,bright);
    }
  }
  for(const s of [-1,1])stationary(()=>{
    surface(paint,16,20,(u,v)=>[-l-.009*Math.sin(Math.PI*v)+.141*u*u,
      y0+(top-y0+.054*u)*v,s*(edge+.096*(2*u-u*u))]);
  });
}

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function shape(g,{L,W,key,O,B}){
  const l=L/2,axle=l-O;
  const [front,rear,sill]={
    fabia:[.066,.151,.042],kodiaq:[.041,.059,.056],
    t5:[.101,.099,.017],sprinter:[.121,.133,.039]
  }[key];
  deformSurface((x,y,z,out)=>{
    const nose=x>0,end=nose?x-axle:axle-B-x;
    const v=smooth((end-.29)/((nose?O:L-O-B)-.31));
    const low=smooth((.77-y)/.64);
    const rim=smooth((Math.abs(z)-W*.23)/(W*.23));
    out[0]=-Math.sign(x)*v*low*rim*(nose?.055:.087);
    out[1]=low*(v*(nose?front:rear)*(.75+.25*rim)+sill*smooth(-end/.5));
    out[2]=0;
  })(g);
}

// Raise the cowl independently of the lamp shelf. Keep the wheel assembly,
// roof and door sills fixed. Positive X is toward the radiator.
export function sections(g,spec,focus=false){
  shape(g,spec);
  const {L,W,key,H}=spec;
  const [rise,baseFall,retract]={
    fabia:[.096,.046,.042],kodiaq:[.057,.05,.035],
    t5:[.103,.061,.154],sprinter:[.153,.188,.018]
  }[key];
  const fall=focus?({fabia:.002,kodiaq:-.069,t5:.052,sprinter:.142})[key]:baseFall;
  const sill=H*profiles[key].waist,foot=L*(.5-profiles[key].nose);
  deformSurface((x,y,z,out)=>{
    const cowl=Math.exp(-(((x-foot)/.69)**2+((y-sill)/.41)**2));
    const end=smooth((x-foot+.06)/(L/2-foot-.12));
    const light=smooth((y-.32)/.42);
    const upper=smooth((y-H+.54)/.51);
    out[0]=-retract*cowl*(1-end)+.05*upper*smooth(x);
    out[1]=rise*cowl*(1-end)-fall*end*light;
    out[2]=0;
  })(g);
}

// Retain intermediate stations through the straight section of long curved
// rails. The standard rounded box spans that whole section with one quad.
export function panelBox(a,h,d,c){
  const segments=t=>Math.max(c?6:1,Math.ceil(t/.067));
  const g=new BoxGeometry(a,h,d,segments(a),segments(h),segments(d));
  if(!c)return g;
  const radius=Math.min(c,a/2,h/2,d/2);
  const half=new Vector3(a,h,d).multiplyScalar(.5).addScalar(-radius);
  const low=half.clone().negate(),p=new Vector3(),centre=new Vector3();
  const {position,normal}=g.attributes;
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i);
    centre.copy(p).clamp(low,half);
    p.sub(centre).normalize();
    normal.setXYZ(i,p.x,p.y,p.z);
    p.multiplyScalar(radius).add(centre);
    position.setXYZ(i,p.x,p.y,p.z);
  }
  return g;
}
