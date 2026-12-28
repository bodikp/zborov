import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {wheelId} from './fleet.js';
import {types} from './types.js';

const pi=Math.PI, sides=[-1,1], V=p=>new T.Vector3(...p);
export function buildVehicle(key,moving=false){
  const {L,W,H,B,O,r,R,type,color}=types[key],l=L/2,w=W/2,f=l-O,b=f-B;
  const root=new T.Group();root.name=key;
  const material=(name,color,roughness=.46,metalness=.1)=>new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide});
  const paint=material('enamel',color,.29,.23),black=material('seals',0x191f22),tyre=material('tyres',0x292929,.89),
    bright=material('chrome',0xc3c9cb,.28,.55),steel=material('steel',0x53585b),glass=material('safety glass',0x36535e,.13),
    seat=material('upholstery',0x483f36,.85),wood=material('ash',0x996338,.83),canvas=material('canvas',0xd5c39b,.9),
    lamp=material('headlamp lens',0xe9ead8,.15),red=material('stop light',0x990d09),orange=material('indicator',0xe07618),
    gold=material('brass',0xc79136,.25,.45);
  Object.assign(glass,{transparent:true,opacity:.66,depthWrite:false});
  const cart=['market','carriage','gig','timber'].includes(type),trailer=type==='trailer',tractor=type==='tractor',
    bike=type==='moto',bus=type==='coach',truck=['tipper','lorry'].includes(type),van=type==='van',classic=type==='saloon',tour=type==='tourer';
  const batches=new Map();
  let joint='';
  function part(g,m,p=[0,0,0]){
    if(g.index)g=g.toNonIndexed();
    if(!g.attributes.normal)g.computeVertexNormals();
    for(const attr of Object.keys(g.attributes))if(!['position','normal'].includes(attr))g.deleteAttribute(attr);
    g.translate(...p);
    if(!batches.has(joint))batches.set(joint,new Map());
    const set=batches.get(joint);if(!set.has(m))set.set(m,[]);
    set.get(m).push(g);
  }
  function box(x,y,z,a,h,d,m,c=0){
    part(c?new RoundedBoxGeometry(a,h,d,2,c):new T.BoxGeometry(a,h,d),m,[x,y,z]);
  }
  function rod(a,b,r,m,n=12,r2=r){
    const u=V(a),v=V(b),dir=v.clone().sub(u);
    if(dir.lengthSq()<1e-12)return;
    const g=new T.CylinderGeometry(r2,r,dir.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
    part(g,m,u.lerp(v,.5).toArray());
  }
  function oval(x,y,z,a,h,d,m){
    part(new T.SphereGeometry(1,24,14).scale(a,h,d),m,[x,y,z]);
  }
  function face(m,...points){
    const pos=[];
    for(let i=1;i<points.length-1;i++)pos.push(...points[0],...points[i],...points[i+1]);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));part(g,m);
  }
  function arc(cx,cy,z,a,r,m,start=0,end=pi){
    const pts=Array.from({length:33},(_,i)=>{
      const u=start+(end-start)*i/32;return new T.Vector3(cx+a*Math.cos(u),cy+a*Math.sin(u),z);
    });
    part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,r,8),m);
  }
  const action=(name,axis,angle,...pivot)=>joint=[name,axis,angle,...pivot].join(':');
  const tandem=key==='tatra'||key==='tgs';
  const axles=B?[[f,r],[b,R]]:[[b,R]];
  if(tandem)axles.push([b-1.33,R]);
  for(const [x,a] of axles){
    const width=bike?.085:cart?.065:tractor?a*.56:truck||bus?.285:.202;
    const track=bike?0:w-width/2-.024;
    rod([x,a,-track-.025],[x,a,track+.025],cart?.038:.07,steel);
    for(const s of bike?[1]:sides){
      const z=s*track;
      joint=moving?wheelId(x,a,z):'';
      const disc=(rad,d,offset,m)=>rod([x,a,z+s*(offset-d/2)],[x,a,z+s*(offset+d/2)],rad,m,40);
      const ring=(rad,d,offset,m)=>part(new T.TorusGeometry(rad,d,10,48),m,[x,a,z+s*offset]);
      if(cart||bike||tour){
        ring(a-(cart?.026:.044),cart?.026:.044,0,cart?wood:tyre);
        ring(a-(cart?.006:.077),.006,0,steel);
        for(let j=0;j<(bike?36:16);j++){
          const t=j*2*pi/(bike?36:16);
          rod([x,a,z],[x+(a-.036)*Math.cos(t),a+(a-.036)*Math.sin(t),z],bike?.003:.014,cart?wood:bright,7);
        }
        disc(.067,.145,0,steel);
      }else{
        disc(a*(tractor?.94:1),width*.77,0,tyre);
        for(const q of sides)ring(a*.81,a*.178,q*width*.245,tyre);
        const off=.48*width;
        disc(a*.645,.034,off,bright);disc(a*.58,.036,off+.005,tractor?paint:black);
        ring(a*.609,.011,off+.021,steel);
        const heavy=tractor||truck||bus||trailer;
        const count=classic||bus||truck?8:key==='golf'?10:5;
        for(let i=0;i<count;i++){
          const u=i*2*pi/count;
          if(!heavy)for(const e of [-.095,.095])rod([x,a,z+s*(off+.024)],
            [x+a*.57*Math.cos(u+e),a+a*.57*Math.sin(u+e),z+s*(off+.024)],a*.048,bright,6);
          const X=x+.17*a*Math.cos(u),Y=a+.17*a*Math.sin(u);
          rod([X,Y,z+s*(off+.045)],[X,Y,z+s*(off+.067)],.011,black,6);
        }
        if(heavy){
          disc(.56*a,.032,off+.021,tractor?paint:steel);
          disc(.34*a,.065,off+.055,tractor?paint:bright);
          disc(.2*a,.083,off+.082,steel);
          for(let i=0;i<8;i++){
            const u=i*pi/4,X=x+.265*a*Math.cos(u),Y=a+.265*a*Math.sin(u);
            rod([X,Y,z+s*(off+.087)],[X,Y,z+s*(off+.119)],.018,black,6);
          }
        }else disc(a*(classic?.47:.24),.046,off+.032,bright);
        if(tractor)for(let j=0;j<32;j++){
          const u=j*pi/16;
          part(new T.BoxGeometry(.083,a*.072,width).rotateY(j%2?.26:-.26).rotateZ(-u),tyre,
            [x+.948*a*Math.sin(u),a+.948*a*Math.cos(u),z]);
        }
      }
      joint='';
    }
  }
  function bed(x0,x1,y,h,rails=false){
    const mid=(x0+x1)/2,len=x1-x0,d=w-.09;
    if(type==='tipper')action('Tip bed','z',.53,x0,y,0);
    box(mid,y,0,len,.11,d*2,steel);
    for(let j=-4;j<=4;j++)box(mid,y+.068,d*j/4.55,len,.036,d*.21,wood);
    for(const s of sides){
      for(let i=0;i<5;i++)box(x0+.04+(len-.08)*i/4,y+h/2,s*d,.055,h+.12,.05,steel);
      if(!rails)for(let i=0;i<4;i++)box(mid,y+.12+h*(i+.5)/4,s*(d-.05),len,h/4-.009,.051,cart?wood:paint);
      box(mid,y-.09,s*(d-.07),len,.075,.1,black);
    }
    joint='';
    if(!rails){
      action('Tailgate','z',1.56,x0,y+.1,0);
      box(x0,y+.1+h/2,0,.06,h,d*1.9,paint);joint='';
      box(x1,y+.1+h/2,0,.06,h,d*1.9,paint);
    }
    action('Load','visible',1,0,0,0);
    if(rails)for(const x of [-1.48,1.48]){
      rod([x,y+.428,-.36],[x,y+.428,.36],.024,steel);
      for(const s of sides)rod([x,y+.428,s*.36],[x,y+.036,s*(d-.04)],.024,steel);
    }
    for(let i=-1;i<=1;i++){
      if(rails)rod([x0-.38,y+.26,i*.34],[x1+.38,y+.26,i*.34],.16,wood,18);
      else box(mid,y+.27,i*d*.57,len*.59,.35,d*.49,wood,.025);
    }
    joint='';
  }
  function chair(x,y,z,width=.43){
    box(x,y,z,.45,.12,width,seat,.05);
    box(x-.2,y+.26,z,.11,.56,width,seat,.04);
    if(!classic&&!tour&&!cart)box(x-.2,y+.62,z,.086,.18,width*.65,seat,.035);
  }
  function steering(x,y,z){
    rod([x+.2,y-.37,z],[x,y,z],.022,steel);
    part(new T.TorusGeometry(.17,.016,7,24).rotateY(1.13),black,[x,y,z]);
    rod([x,y,z-.17],[x,y,z+.17],.014,steel);
  }
  if(cart||trailer){
    const deck=R+.22;
    for(const [x,a] of axles)for(const s of sides){
      rod([x-.46,deck-.09,s*.36],[x,a+.023,s*.36],.034,steel);
      rod([x,a+.023,s*.36],[x+.46,deck-.09,s*.36],.034,steel);
      box(x,a+.065,s*.36,.113,.143,.105,steel);
    }
    if(B)rod([f,r,0],[f,deck,0],.116,steel);
    if(type==='gig'&&!moving)rod([-.71,.01,-.31],[-.53,deck,-.31],.036,wood);
    box(0,R+.086,0,L-.2,.14,.64,wood);
    for(const [x,a] of axles)box(x,(a+deck)/2,0,.17,deck-a,.71,wood);
    for(const s of sides){
      const end=l+(trailer?1.45:2.03);
      rod([f,deck-.12,s*.43],[end,trailer?.54:.72,s*(trailer?.04:.39)],.04,wood);
      rod([end-.19,trailer?.56:.72,s*(trailer?.08:.39)],[end,trailer?.54:.72,s*(trailer?.04:.39)],.044,steel);
    }
    if(type==='carriage'||type==='gig'){
      box(0,deck,0,L,.14,W-.43,paint,.05);
      for(const x of B?[.76,-.72]:[0])chair(x,deck+.23,0,W-.58);
      for(const s of sides){
        box(0,deck+.18,s*(w-.235),L-.2,.29,.074,paint,.03);
        rod([-l+.16,deck+.33,s*(w-.235)],[l-.16,deck+.33,s*(w-.235)],.019,gold);
        if(B){
          box(-.82,1.94,s*.543,1.36,.44,.071,black,.035);
          for(let i=0;i<5;i++)rod([-.75,1.17,s*.59],[-1.44+i*.3,H-.12,s*.58],.015,gold);
          rod([1.28,1.16,s*.54],[1.28,1.48,s*.54],.065,gold);
        }
      }
      if(B)box(-.8,H-.064,0,1.56,.128,1.22,black,.056);
    }else bed(-l,l,deck,type==='market'?.397:.67,type==='timber');
    if(type==='market'){
      for(let j=0;j<20;j++){
        const at=(x,i)=>[x,H-.63+.63*Math.sin(i*pi/20),.67*Math.cos(i*pi/20)];
        face(canvas,at(-l,j),at(l-.5,j),at(l-.5,j+1),at(-l,j+1));
        for(const x of [-l,-l+.88,0,l-.5])rod(at(x,j),at(x,j+1),.018,wood);
      }
      for(const s of sides)box(-.25,1.51,s*.669,L-.5,.44,.036,canvas);
    }
  }else if(bike){
    for(const s of sides){
      rod([b,r,s*.075],[.39,.72,s*.075],.026,paint);
      rod([f,r,s*.082],[.48,1,s*.082],.028,bright);
      rod([.48,1,0],[.31,1.01,s*.344],.018,bright);
      rod([-.89,.221,s*.16],[.22,.25,s*.16],.041,bright);
      rod([.22,.25,s*.16],[.22,.435,s*.069],.026,bright);
    }
    for(const [x,a] of axles)arc(x,a,0,.391,.052,paint,.46,2.81);
    rod([-.27,.43,0],[-.28,.78,0],.038,steel);
    rod([-.43,.6,0],[-.22,.416,0],.031,paint);
    rod([0,.24,-.224],[0,.24,.224],.023,black);
    rod([b,.4,.123],[0,.4,.123],.02,black);
    rod([b,.28,.123],[0,.28,.123],.02,steel);
    rod([b,.337,.104],[b,.337,.14],.099,steel);
    if(!moving)rod([0,.29,0],[-.23,.012,.22],.016,black);
    oval(.174,.74,0,.283,.149,.154,paint);oval(-.28,.78,0,.23,.056,.151,black);
    oval(.54,.89,0,.12,.11,.093,paint);oval(.636,.9,0,.03,.083,.085,lamp);
    box(0,.382,0,.357,.279,.247,steel,.069);
    for(let j=0;j<7;j++)box(.104,.49+j*.021,0,.183,.011,.233,bright);
  }else if(tractor){
    box(0,.69,0,L-.19,.32,.56,steel);
    const hood=key==='z25'?1.25:1.53;
    box(l-.791,hood-.31,0,1.58,.65,.889,paint,.117);
    box(l-.009,hood-.34,0,.039,.45,.702,black,.018);
    for(let i=-7;i<=7;i++)box(l+.012,hood-.34,.043*i,.012,.406,.011,bright);
    rod([l-1.29,hood-.3,.295],[l-1.29,H,.295],.048,steel);
    chair(b+.31,1.02,0);steering(b+.81,1.38,0);
    for(const s of sides){
      arc(b,R,s*.746,R+.076,.045,paint,.45,2.81);
      rod([b,R,s*.46],[b,R*2+.073,s*.62],.053,steel);
      for(let j=0;j<6;j++)box(l-.25-j*.079,hood-.23,s*.445,.031,.222,.014,black);
      for(let j=0;j<3;j++)box(b+.89,.44+j*.18,s*(.88-j*.067),.38,.04,.162,steel);
      box(b,2*R+.086,s*.812,1.31,.106,.47,paint,.033);
      box(l-.01,hood-.117,s*.339,.07,.126,.142,lamp);
      box(b+.91,.584,s*.671,.42,.063,.36,steel);
    }
    if(key==='proxima')cabin(-l+.096,.34,1.11,H,.719,1);
  }else if(truck){
    for(const [x,a] of axles)for(const s of sides){
      arc(x,a,s*(w-.126),a+.075,.049,black,.16,2.98);
      box(x-a-.035,a-.078,s*(w-.153),.043,.311,.293,black);
      rod([x-.44,.726,s*.592],[x,a,s*.74],.059,steel);
    }
    const start=key==='tgs'?l-2.16:l-3.07;
    bed(-l,start-.18,1.13,key==='tgs'?1.25:.68);
    box(0,.684,0,L-.1,.311,1.22,black);
    const end=key==='tgs'?l:l-1.46;
    cabin(start,end,1.05,H,w-.121,1);
    if(end<l)box(l-.78,1.286,0,1.56,.658,1.18,paint,.122);
    box(l,1.18,0,.048,.697,1.04,black);
    for(let j=0;j<9;j++)box(l+.03,.88+j*.078,0,.025,.021,1,bright);
    chair(start+.498,1.314,-.563);steering(start+.95,1.63,-.563);
  }else if(bus){
    box(0,.65,0,L-.09,.46,W-.32,steel,.09);
    cabin(-l,l,1.04,H-.22,w,11);
    for(const s of sides){
      for(const x of [f,b])arc(x,r,s*(w-.045),r+.056,.036,black);
      box(0,1.254,s*(w+.034),L-.125,.094,.016,steel);
      box(0,1.166,s*(w+.036),L-.125,.047,.016,orange);
      for(const x of [l-1.1,-.55]){
        box(x,.817,1.244,1.065,.43,.056,black);
        box(x,.812,1.28,.971,.068,.034,bright);
        rod([x,.648,1.292],[x,2.988,1.292],.026,black);
      }
    }
    box(l+.017,1.42,0,.043,.635,2.29,black,.021);
    for(let i=0;i<6;i++)box(l+.043,.702+i*.054,0,.021,.019,1.49,bright);
    for(const s of sides)rod([l+.05,1.76,s*.33],[l+.093,2.69,s*.923],.023,black);
    box(-1,H-.136,0,4,.264,1.58,canvas,.106);
    for(let row=-5;row<=4;row++)for(const z of [-.91,-.48,.48,.91])chair(row*.97,1.22,z);
    for(let i=0;i<10;i++)box(-l-.012,.935+.049*i,0,.03,.021,1.42,black);
  }else car();

  function cabin(x0,x1,y,h,d,n){
    const mid=(x1+x0)/2,len=x1-x0,belt=y+(h-y)*.381;
    box(mid,h-.059,0,len,.12,2*d,paint,.045);
    for(const s of sides){
      for(let i=0;i<n;i++){
        const x=x0+len*(i+.5)/n,a=len/n;
        const door=bus?s===1&&(i===5||i===10):true;
        if(door)action('Doors','y',-s*1.15,x+a/2,0,s*d);
        box(x,(belt+y)/2,s*d,a-.011,belt-y,.058,paint);
        box(x,(belt+h)/2,s*d,a-.059,h-belt-.077,.034,glass);
        box(x-a/2+.024,(belt+h)/2,s*d,.053,h-belt,.053,black);
        if(door)box(x-a*.31,belt-.08,s*(d+.043),.123,.031,.037,bright);
        joint='';
      }
      box(x1-.036,(belt+h)/2,s*d,.076,h-belt,.072,paint);
      box(s>0?x1:x0,(y+belt)/2,0,.056,belt-y,d*2,paint);
      box(s>0?x1:x0,(h+belt)/2,0,.042,h-belt-.065,d*1.97,glass);
      rod([x1-.105,belt+.214,s*d],[x1-.09,belt+.321,s*(d+.247)],.026,steel);
      box(x1-.09,belt+.32,s*(d+.26),.083,.327,.142,black,.038);
    }
  }
  function car(){
    const suv=type==='suv',high=van||suv,sedan=classic||tour;
    const y0=high?.218:.163,waist=H*(van?.568:classic?.601:.642),d=w-.045;
    const hood=l-(van?L*.165:tour?1.52:classic?1.38:L*.309);
    const back=-l+(sedan?.82:.119),slope=van?.47:tour?.041:classic?.467:.728;
    const roofF=hood-slope,roofB=back+(sedan?.51:van?.061:type==='estate'?.192:key==='golf'?.546:key==='duster'?.46:.302);
    const highZ=d*(van?.956:.846);
    // Keep the passenger cell open between the sills and the roof.
    box(0,y0+.078,0,L-.32,.142,W-.634,black,.067);
    if(!tour)box(0,waist-.287,0,L-.216,.17,W-.636,seat,.079);
    box(0,y0+.054,0,L-.25,.072,W-.57,steel);
    const tail=van?-.25*L:Math.max(back+.134,b+(type==='estate'?.236:.092));
    const head=van?hood-.08:Math.min(hood-.046,f-.15);
    for(const s of sides){
      const n=key==='tudor'||tour?1:2;
      const point=(x,y,z=d)=>[x,y,s*z];
      for(let j=0;j<n;j++){
        const split=van?head-1.32:(tail+head)/2;
        const x=j?split:tail,q=n===1||j?head:split;
        const rear=j===0&&n===2;
        const X=j===0?Math.max(roofB,x+.091):x+.02,Q=j===n-1?roofF:q-.026;
        const lower=u=>Math.max(y0,...[f,b].map(v=>Math.abs(u-v)<r+.041?r+Math.sqrt((r+.041)**2-(u-v)**2):y0));
        if(van&&rear)action('Sliding door','slide',-.87,0,0,s);
        else action(rear?'Rear doors':'Front doors','y',s*1.16,q,0,s*d);
        const width=q-x;
        for(let k=0;k<26;k++){
          const a=x+.005+(width-.01)*k/26,c=x+.005+(width-.01)*(k+1)/26;
          face(paint,point(a,lower(a)),point(c,lower(c)),point(c,waist),point(a,waist));
        }
        const top=H-.078;
        const p=[point(x,waist),point(q,waist),point(Q,top,highZ),point(X,top,highZ)];
        if(!tour){
          face(van&&rear&&key==='sprinter'?paint:glass,...p);
          for(let i=0;i<4;i++)rod(p[i],p[(i+1)%4],i===0?.018:.029,i===0?bright:black);
        }
        rod(point(x,lower(x)),p[0],.007,black);
        box(x+.161,waist-.083,s*(d+.019),.153,.031,.039,bright,.012);
        box((x+q)/2,waist-.2,s*(d+.008),width-.011,.021,.016,suv?black:paint);
        joint='';
      }
      // Quarter panels follow both wheel openings and taper into the fascias.
      for(const [start,end,ax] of [[-l,tail,b],[head,l,f]]){
        const top=u=>waist-.116*(Math.max(0,Math.abs(u)-l+.521)/.521)**2;
        const side=u=>d-.094*(Math.max(0,Math.abs(u)-l+.324)/.324)**2;
        for(let k=0;k<54;k++){
          const a=start+(end-start)*k/54,c=start+(end-start)*(k+1)/54;
          const low=u=>Math.abs(u-ax)<r+.041?r+Math.sqrt((r+.041)**2-(u-ax)**2):y0;
          face(paint,point(a,low(a),side(a)),point(c,low(c),side(c)),point(c,top(c),side(c)),point(a,top(a),side(a)));
        }
        arc(ax,r,s*d,r+.036,classic||tour?.059:.019,suv?black:paint);
      }
      if(!tour){
        const quarter=[point(back,waist),point(tail,waist),point(Math.max(roofB,tail+.091),H-.078,highZ),point(roofB,H-.078,highZ)];
        face(classic||key==='sprinter'?paint:glass,...quarter);
        for(let i=0;i<4;i++)rod(quarter[i],quarter[(i+1)%4],.025,paint);
        if(suv)box(0,.224,s*(w-.04),B-.57,.119,.076,black,.032);
        if(key==='duster'||key==='fabia')box(roofB+.14,H-.043,s*.592,.64,.062,.061,black,.023);
        face(paint,point(head,waist),point(hood,waist),point(roofF,H-.078,highZ));
      }
      rod(point(hood,waist),point(roofF,H-.06,highZ),.043,tour?gold:paint);
      rod(point(head-.05,waist),point(head-.15,waist+.076,w+.082),.019,black);
      oval(head-.148,waist+.083,s*(w+.095),.083,.061,.112,paint);
      if(suv||type==='estate')rod([roofB+.17,H,s*.595],[roofF-.147,H,s*.595],.018,bright);
      if(classic||tour){
        for(const a of [b,f])oval(a,r*1.92,s*(w-.139),r*1.55,.138,.183,paint);
        box((b+f)/2,y0+.052,s*(w-.03),B-.71,.07,.207,black,.032);
      }
    }
    face(glass,[hood,waist,-d],[hood,waist,d],[roofF,H-.063,highZ],[roofF,H-.063,-highZ]);
    for(const s of sides){
      action('Wipers','x',s*.45,hood,waist,s*d*.46);
      rod([hood,waist+.012,s*d*.46],[hood-.08,waist+.079,s*d*.46-.476],.009,black);
      joint='';
    }
    if(!tour){
      box((roofF+roofB)/2,H-.06,0,roofF-roofB+.114,.117,highZ*2+.097,paint,.058);
      if(type==='hatch')box(roofB+.019,H-.025,0,.25,.051,highZ*2,paint,.025);
      action('Hatch','z',-1.225,roofB,H-.067,0);
      face(glass,[back,waist,-d],[back,waist,d],[roofB,H-.078,highZ],[roofB,H-.078,-highZ]);
      for(const s of sides)rod([back,waist,s*d],[roofB,H-.063,s*highZ],.071,paint);
      box((-l+back)/2,waist-.091,0,back+l+.039,.146,2*d-.115,paint,.066);
      box(-l+.059,waist-.291,0,.105,.439,1.38*d,paint,.047);
      joint='';
    }else box(back-.36,waist-.158,0,.776,.31,W-.137,paint,.076);
    action('Bonnet','z',.93,hood,waist,0);
    for(let i=0;i<18;i++){
      const u=j=>hood+(l-hood)*j/18;
      const pt=(j,s)=>[u(j),waist-.116*(j/18)**3,s*(d-.09*(j/18)**5)];
      face(paint,pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1));
    }
    joint='';
    box(f,waist-.281,0,.69,.313,W-.662,black,.069);
    box(f,waist-.141,0,.453,.088,.49,steel,.031);
    box(l-.063,(waist+y0-.114)/2,0,.12,waist-y0-.114,2*d-.165,paint,.059);
    const gh=classic||tour?.437:suv?.214:.157,gw=classic||tour?.413:W*.41;
    box(l+.003,waist-.132-gh/2,0,.018,gh,gw,black);
    for(let j=-6;j<=6;j++){
      if(key==='golf'||key==='t5')box(l+.016,waist-.13-gh*(j+6)/12,0,.018,.006,gw,steel);
      else box(l+.016,waist-.132-gh/2,gw*j/13,.016,gh,.009,bright);
    }
    for(const x of [head-.668,tail+.186])for(const s of sides)chair(x,y0+.296,s*w*.49);
    steering(head-.231,waist-.037,-w*.49);
    if(!tour)box(hood-.115,waist-.117,0,.23,.21,W-.269,black,.054);
    if(tour){
      rod([roofF,H,-highZ],[roofF,H,highZ],.023,gold);
      part(new T.TorusGeometry(.308,.056,10,36).rotateY(pi/2),tyre,[-l-.073,.73,0]);
    }
  }
  if(!cart&&!bike&&!tractor){
    for(const s of sides){
      const y=bus?.761:truck?.784:H*(van?.448:.472);
      if(!trailer){
        if(classic||tour){
          rod([l-.176,y,s*w*.653],[l+.021,y,s*w*.653],.131,tour?gold:bright);
          oval(l+.026,y,s*w*.653,.038,.115,.115,lamp);
        }else{
          const x=l-.025;
          if(!truck&&!bus){
            const tip=key==='octavia'?.3:van?.44:type==='suv'?.23:.19;
            const line=[[l+.017,y-.063,s*w*.48],[l+.02,y+.061,s*w*.48],[l-.024,y+.079,s*w*.827],[l-tip,y+.153,s*(w-.022)],[l-.127,y-.071,s*w*.869]];
            face(lamp,...line);
            for(let j=0;j<line.length;j++)rod(line[j],line[(j+1)%line.length],.011,black);
            box(l-.014,.324,s*w*.614,.112,.104,.279,steel,.042);
            oval(l+.046,.327,s*w*.624,.012,.044,.054,lamp);
          }
          box(x,y,s*w*.666,.109,bus?.19:.131,W*.208,black,.044);
          box(x+.044,y,s*w*.666,.038,bus?.148:.106,W*.181,lamp,.018);
          for(const j of [-1,1])oval(x+.067,y,s*w*.666+j*.061,.01,.043,.044,bright);
        }
        box(l+.017,y,s*w*.855,.03,.088,.05,orange);
      }
      box(-l+.011,y,s*w*.731,.093,bus?.415:.16,.205,red,.033);
      box(-l-.039,y+.023,s*w*.731,.014,.034,.185,orange);
      const by=truck||bus?.523:trailer?.571:.291;
      box(s*(l-.045),by,0,.158,.17,W-.165,classic||tour?bright:black,.064);
      box(s*(l+.042),by+.04,0,.014,.108,.495,canvas);
      for(let i=-3;i<=3;i++)box(s*(l+.051),by+.04,i*.057,.005,.057,.026,black);
    }
  }
  for(const [name,materials] of batches)for(const [m,parts] of materials){
    const mesh=new T.Mesh(mergeGeometries(parts),m);
    mesh.castShadow=mesh.receiveShadow=true;
    if(name)mesh.userData.joint=name;
    root.add(mesh);
  }
  return root;
}
