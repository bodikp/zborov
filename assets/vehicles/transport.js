import {grain} from './grain.js';
import {types,wagonTrack} from './types.js';
import {buildVehicle} from './workshop.js';
import {wheelId,fleet, motorVehicle} from './fleet.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const tau = 2*Math.PI, v = p => new T.Vector3(...p), sides = [-1,1];

// Metres, +X forward. Bake static parts by finish for repeated street placement.
export function vehicle(key,animate=false,options){
  const moving=animate===true;
  if(Object.hasOwn(types,key))return buildVehicle(key,moving,options);
  if(Object.hasOwn(fleet,key))return motorVehicle(key,moving);
  const root=new T.Group(), batches=new Map();
  let section='';
  root.name=key;
  const finish=(color,roughness=.65,metalness=0,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
  const iron=finish(0x453d35,.65,.64), steel=finish(0xb2b4af,.31,.78);
  const rubber=finish(0x242321,.86), enamel=finish(0x153737,.32,.42);
  const brass=finish(0xc59851,.38,.68), leather=finish(0x743e24,.54);
  enamel.name='enamel';
  const map=key==='roadster'?null:grain();
  const wood=[0xb29872,0xb59974,0x997e5e,0xa48a67].map(c=>finish(c,.85,0,map));
  for(const m of wood)m.name='ash';
  let count=0;
  function part(g,m,p,rotation){
    if(g.index)g=g.toNonIndexed();
    // Exposure lightens high faces. Old iron has a dark core, rust along
    // seams and polished contact edges. Bake variation for portable glTF.
    if(rotation)g.applyQuaternion(rotation);
    g.translate(...p);
    const pos=g.attributes.position,norm=g.attributes.normal;
    const colors=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const patch=.5+.5*Math.sin(13*x+6*y+11*z+Math.sin(30*y+4*z));
      const fleck=.5+.5*Math.sin(245*x+28*y+92*z);
      const wet=Math.max(0,1-y/.39)*(.38+.62*patch);
      const sky=Math.max(0,norm.getY(i));
      const tone=.82+.12*patch+.06*sky-.43*wet;
      const rust=m===iron?(.18+.57*patch+.25*fleck)**3:0;
      const dust=m===rubber?.095*wet:0;
      const values=m===iron?[tone+.53*rust,tone-.07*rust,tone-.35*rust]:
        [tone+dust,tone+dust*.77,tone+dust*.54-.057*wet];
      colors.set(values.map(c=>Math.max(0,Math.min(1,c))),i*3);
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    m.vertexColors=true;
    const joint=moving?section:'';
    if(!batches.has(joint))batches.set(joint,new Map());
    const materials=batches.get(joint);
    if(!materials.has(m))materials.set(m,[]);
    materials.get(m).push(g);
  }
  const orient=(axis,d)=>new T.Quaternion().setFromUnitVectors(v(axis),d.clone().normalize());
  function board(a,b,h,w,m=wood[count%4]){
    const d=v(b).sub(v(a)), length=d.length();
    const g=new RoundedBoxGeometry(length,h,w,1,Math.min(.005,h/5,w/5));
    if(m.map){
      // Small dressing marks and a slight crown along long wooden edges.
      const position=g.attributes.position;
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),z=position.getZ(i);
        position.setY(i,position.getY(i)+(length>.6?.0014:0)*Math.sin(4*x+count*2.36+z*7));
      }
      const uv=g.attributes.uv, pos=g.attributes.position;
      for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)*.42+.137*count,(pos.getY(i)+pos.getZ(i))*1.6+.317*count);
      count++;
    }
    part(g,m,v(a).lerp(v(b),.5).toArray(),orient([1,0,0],d));
  }
  function rod(a,b,r,m=iron,end=r){
    const d=v(b).sub(v(a));
    const g=new T.CylinderGeometry(end,r,d.length(),16);
    if(m.map){
      const p=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<p.count;i++)uv.setXY(i,p.getY(i)*.58+count*.131,(p.getX(i)+p.getZ(i))*2.5+count*.339);
      count++;
    }
    part(g,m,v(a).lerp(v(b),.5).toArray(),orient([0,1,0],d));
  }
  function oval(p,x,y,z,m){part(new T.SphereGeometry(1,24,12).scale(x,y,z),m,p)}
  function ring(p,r,t,m){part(new T.TorusGeometry(r,t,12,80),m,p)}
  function arc(p,r,t,m,start,sweep){
    part(new T.TorusGeometry(r,t,10,48,sweep).rotateZ(start),m,p);
  }
  function wheel(x,r,z,s){
    const at=d=>[x,r,z+s*d];
    const band=(inner,outer,width,m)=>{
      const profile=[[inner,-width],[outer-.003,-width],[outer,-width+.003],[outer,width-.003],[outer-.003,width],[inner,width],[inner,-width]];
      part(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80).rotateX(Math.PI/2),m,at(0));
    };
    band(r-.062,r-.009,.027,wood[2]);
    band(r-.01,r,.031,iron);
    // Segments of the wooden felloe meet between pairs of spokes.
    for(let i=0;i<6;i++){
      const a=(i+.25)*tau/6;
      const seam=d=>[x+d*Math.cos(a),r+d*Math.sin(a),z+s*.027];
      rod(seam(r-.061),seam(r-.011),.0019,iron);
    }
    rod(at(-.102),at(.102),.085,wood[0],.06);
    for(const d of [-.081,.077])rod(at(d-.013),at(d+.013),d<0?.085:.069,iron);
    rod(at(.102),at(.122),.041,iron);
    rod(at(.122),at(.133),.022,steel);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      const radial=(l,d)=>[x+l*Math.cos(a),r+l*Math.sin(a),z+s*d];
      rod(radial(.056,.014),radial(r-.051,0),.022,wood[i%4],.014);
      if(i%2===0)rod(radial(r-.035,.026),radial(r-.035,.031),.008);
    }
  }
  if(key==='wagon'||key==='handcart'){
    const big=key==='wagon', L=big?1.56:.66, B=big?.46:.33, H=big?.72:.49;
    const track=big?wagonTrack/2:B+.175;
    // Place the cart axle ahead of the box centre. The unloaded shafts
    // then counterbalance less of the bed resting on the rear feet.
    const axles=big?[[-1,.51],[1,.41]]:[[.102,.356]];
    for(const [x,r] of axles){
      section=big&&x===1?'axle':'';
      rod([x,r,-track],[x,r,track],.035);
      board([x,r+.05,-B-.05],[x,r+.05,B+.05],.108,.108);
      for(const s of sides){
        section=wheelId(x,r,s*track);
        wheel(x,r,s*track,s);
        section='';
        board([x-.085,(H+r)/2,s*.23],[x+.085,(H+r)/2,s*.23],H-r-.022,.108);
        board([x-.032,(H+r)/2,s*.23],[x+.032,(H+r)/2,s*.23],H-r,.117,iron);
      }
    }
    // Bound ends on the cross bolsters and exposed cotters at the hub.
    for(const [x,r] of axles)for(const s of sides){
      const z=s*track;
      section=wheelId(x,r,z);
      rod([x,r-.029,z+s*.127],[x,r+.042,z+s*.127],.005,steel);
      oval([x,r+.037,z+s*.127],.009,.009,.006,iron);
      section='';
      const h=r+.05;
      board([x-.056,h,s*(B+.004)],[x+.056,h,s*(B+.004)],.114,.034,iron);
    }
    for(let j=0;j<7;j++){
      const z=(j-3)*2*B/7;
      board([-L,H,z],[L,H,z],.043,2*B/7-.003);
      for(const [x] of axles)rod([x,H+.021,z],[x,H+.024,z],.007);
    }
    for(const s of sides){
      board([-L,H-.063,s*.23],[L,H-.063,s*.23],.088,.081);
      if(big){
        // Flared removable ladder sides, each seated on two projecting bolsters.
        for(const [x] of axles){
          if(s===1)board([x,H-.047,-.69],[x,H-.047,.69],.05,.076);
          board([x,H-.05,s*.507],[x,H+.897,s*.807],.064,.058);
          board([x,H-.068,s*.399],[x,H+.374,s*.63],.046,.048);
          for(const y of [.034,.758]){
            const z=s*(.507+(y+.05)*.317);
            rod([x,H+y,z-s*.046],[x,H+y,z+s*.044],.012);
            oval([x,H+y,z+s*.048],.017,.017,.006,iron);
          }
        }
        for(const y of [0,.72]){
          const z=s*(B+y*.42);
          board([-L-.13,H+y+.052,z],[L+.13,H+y+.052,z],.073,.066);
          for(const x of [-1.58,-1,1,1.58])board([x-.027,H+y+.052,z],[x+.027,H+y+.052,z],.079,.072,iron);
        }
        for(let i=-5;i<=5;i++){
          const x=i*.289+.012*Math.sin(i*7.8+s);
          rod([x,H+.05,s*B],[x+.163+.016*Math.cos(2*i+s),H+.78,s*(B+.302)],.023,wood[(i+6)%4],.019);
        }
        for(const x of [-1,1]){
          // Forged eyes on the upper rail.
          const z=s*(B+.303);
          rod([x,H+.79,z],[x,H+.852,z],.009,iron);
          part(new T.TorusGeometry(.029,.006,8,24),iron,[x,H+.873,z]);
        }
        // The twin draw braces follow the pole down to the iron collar.
        section='pole';
        board([1,.487,s*.34],[1.88,.375,0],.068,.068);
      section='';
      }else{
        for(let i=0;i<3;i++){
          const y=H+.084+i*.128;
          board([-L,y,s*B],[L,y,s*B],.121,.032);
          // Recessed carriage bolts and washers along each strap.
          for(const x of [-.57,.57])rod([x,y,s*.381],[x,y,s*.390],.017,iron);
          board([s*(L-.019),y,-B+.016],[s*(L-.019),y,B-.016],.121,.032);
        }
        for(const x of [-.57,.57]){
          board([x,H-.074,s*.365],[x,H+.419,s*.365],.043,.044,iron);
          for(let i=0;i<3;i++)oval([x,H+.084+i*.128,s*.390],.011,.011,.005,steel);
        }
        for(const x of [-.57,.57]){
          // Top binding plate folds over the plank edge.
          board([x-.024,H+.412,s*.309],[x+.024,H+.412,s*.367],.014,.054,iron);
          rod([x,H+.377,s*.317],[x,H+.415,s*.317],.009,iron);
        }
        // Heel brace, grip ferrule and narrow straps at the shaft roots.
        board([-.545,.089,s*.23],[-.25,.421,s*.23],.028,.036);
        board([-.408,.425,s*.23],[-.32,.425,s*.23],.101,.095,iron);
        board([.342,.425,s*.23],[.414,.451,s*.233],.07,.071,iron);
        rod([1.487,.83,s*.286],[1.519,.835,s*.286],.029,iron);
        board([.34,.425,s*.23],[1.52,.84,s*.286],.052,.05);
        rod([1.49,.83,s*.286],[1.73,.865,s*.286],.026,wood[1]);
        board([-.47,.427,s*.23],[-.56,.0055,s*.23],.051,.051);
      }
    }
    if(big){
      // Iron turntable and kingpin connect the front bolster to the pole.
      part(new T.TorusGeometry(.177,.016,10,48).rotateX(tau/4),iron,[1,.551,0]);
      rod([1,.411,0],[1,.698,0],.028,iron);
      section='pole';
      for(const x of [1.31,1.88,2.92])board([x-.041,.54-(x-1.041)*.187,0],[x+.041,.54-(x-.959)*.187,0],.085,.091,iron);
      board([1,.54,0],[3.59,.055,0],.077,.082);
      rod([3.39,.093,0],[3.61,.0542,0],.055);
      part(new T.TorusGeometry(.057,.012,10,32).rotateX(Math.PI/2),iron,[3.65,.05,0]);
      section='';
      rod([-1,.555,0],[1,.555,0],.055,wood[2]);
    }
  }else if(key==='roadster'){
    bicycle();
  }else throw new RangeError('Unknown vehicle '+key);
  for(const [joint,materials] of batches)for(const [m,parts] of materials){
    const mesh=new T.Mesh(mergeGeometries(parts),m);
    mesh.castShadow=mesh.receiveShadow=true;
    if(joint)mesh.userData.joint=joint;
    root.add(mesh);
  }
  return root;

  function bicycle(){
    const seat=[-.157,.833,0], crank=[0,.292,0], head=[.422,.833,0], crown=[.432,.802,0];
    for(const x of [-.46,.616]){
      const hub=[x,.35,0], rear=x<0;
      section=wheelId(x,.35,0);
      ring(hub,.33,.02,rubber);
      ring(hub,.311,.011,steel);
      section=rear?'':'fork';
      arc(hub,.381,.018,enamel,rear?.26:.92,rear?3.16:2.86);
      arc(hub,.399,.0018,brass,rear?.26:.92,rear?3.16:2.86);
      rod([x,.35,-.065],[x,.35,.065],.018,steel);
      for(const s of sides){
        rod([x,.35,.061*s],[x,.35,.071*s],.011,iron);
        rod([x,.35,.035*s],[x,.35,.04*s],.033,steel);
        const dropout=[x,.35,s*.052];
        if(rear){
          rod(dropout,[-.157,.833,s*.021],.008,enamel);
          rod(dropout,[0,.292,s*.038],.011,enamel);
          rod(dropout,[-.64,.773,s*.067],.005,steel);
          rod(dropout,[-.821,.469,s*.03],.003,steel);
        }else{
          rod(dropout,[.54,.477,s*.047],.008,enamel,.012);
          rod([.54,.477,s*.047],[.45,.736,s*.035],.012,enamel,.017);
          rod(dropout,[.279,.173,s*.015],.003,steel);
        }
      }
      section=wheelId(x,.35,0);
      for(let i=0;i<36;i++){
        const a=i*tau/36,b=a+(i%4<2?1:-1)*.82;
        rod([x+.029*Math.cos(b),.35+.029*Math.sin(b),i%2?.039:-.039],
            [x+.31*Math.cos(a),.35+.31*Math.sin(a),0],.00115,steel);
      }
    section='';
    }
    for(const [a,b] of [[seat,head],[seat,crank],[crank,crown],[head,crown]]){
      rod(a,b,.016,enamel);
      for(const [p,q] of [[a,b],[b,a]]){
        const end=v(p).lerp(v(q),.063);
        rod(p,end.toArray(),.019,enamel);
        rod(end.toArray(),end.lerp(v(q),.009).toArray(),.0194,brass);
      }
    }
    section='fork';
    rod(crown,[.45,.736,0],.016,enamel);
    rod([.45,.736,-.047],[.45,.736,.047],.019,enamel);
    section='';
    rod(seat,[-.185,.932,0],.013,steel);
    oval([-.21,.955,0],.104,.027,.086,leather);
    oval([-.11,.948,0],.083,.019,.034,leather);
    for(const s of sides){
      const coils=Array.from({length:101},(_,i)=>{
        const a=i*tau/20;
        return v([-.246+.018*Math.cos(a),.892+i*.0005,s*.05+.018*Math.sin(a)]);
      });
      part(new T.TubeGeometry(new T.CatmullRomCurve3(coils),100,.0025,6),steel,[0,0,0]);
      rod([-.25,.894,s*.05],[-.14,.926,0],.004,steel);
      rod([-.694,.774,s*.067],[-.27,.774,s*.067],.006,enamel);
      rod([-.27,.774,s*.067],seat,.005,enamel);
      section='fork';
      rod([.467,1.022,0],[.44,1.048,s*.176],.012,steel);
      rod([.44,1.048,s*.176],[.362,1.059,s*.239],.012,steel);
      rod([.362,1.059,s*.239],[.246,1.059,s*.251],.017,rubber);
      rod([.365,1.059,s*.239],[.355,1.059,s*.24],.018,brass);
      section='crank';
      rod([0,.292,s*.069],[s*.147,.292+s*.075,s*.069],.009,steel);
      rod([s*.147,.292+s*.075,s*.069],[s*.147,.292+s*.075,s*.173],.007,steel);
      for(const dx of [-.023,.023])board([s*.147+dx,.292+s*.075,s*.083],[s*.147+dx,.292+s*.075,s*.17],.018,.023,rubber);
    section='';
    }
    for(let i=0;i<6;i++)rod([-.69+i*.083,.774,-.068],[-.69+i*.083,.774,.068],.005,enamel);
    oval([-.701,.775,0],.011,.022,.028,finish(0xb82312,.24));
    section='fork';
    rod(head,[.364,1,0],.013,steel);
    rod([.364,1,0],[.467,1.022,0],.014,steel);
    // Front brake lever, cable housing and caliper.
    rod([.365,1.058,-.24],[.252,1.016,-.226],.005,steel);
    const cable=new T.CatmullRomCurve3([[.36,1.05,-.238],[.55,1.035,-.19],[.586,.892,-.087],[.464,.738,-.032]].map(v));
    part(new T.TubeGeometry(cable,32,.003,8),rubber,[0,0,0]);
    for(const s of sides){
      rod([.45,.736,0],[.481,.714,s*.046],.006,steel);
      rod([.481,.714,s*.046],[.522,.645,s*.026],.006,steel);
      board([.507,.64,s*.022],[.54,.651,s*.022],.011,.014,rubber);
    }
    oval([.443,1.072,.152],.033,.023,.033,brass);
    rod([.433,.863,0],[.534,.863,0],.022,enamel,.053);
    rod([.53,.863,0],[.542,.863,0],.055,steel);
    const lens=finish(0xd4d1bc,.12,.32);lens.name='headlamp lens';
    oval([.54,.863,0],.014,.048,.048,lens);
    // Bottle dynamo and the clipped feed up the fork to the lamp.
    rod([.496,.553,-.084],[.527,.635,-.057],.021,steel,.013);
    rod([.527,.635,-.057],[.534,.658,-.038],.009,rubber);
    rod([.49,.567,-.082],[.492,.572,-.042],.008,enamel);
    const wire=new T.CatmullRomCurve3([[.496,.55,-.084],[.477,.627,-.046],[.445,.742,-.042],[.429,.817,-.029],[.466,.853,-.014]].map(v));
    part(new T.TubeGeometry(wire,24,.002,6),rubber,[0,0,0]);
    for(let i=-4;i<=4;i++){
      const z=i*.009,h=Math.sqrt(.046**2-z*z);
      const points=Array.from({length:10},(_,j)=>{
        const y=(j/4.5-1)*h;
        return v([.54+.014*Math.sqrt(1-(y*y+z*z)/.048**2),.863+y,z]);
      });
      part(new T.TubeGeometry(new T.CatmullRomCurve3(points),10,.0008,5),steel,[0,0,0]);
    }
    section='crank';
    rod([0,.292,-.077],[0,.292,.077],.025,steel);
    ring([0,.292,.058],.094,.009,steel);
    section='';
    rod([-.46,.35,.055],[-.46,.35,.061],.04,iron);
    ring([-.46,.35,.058],.041,.005,iron);
    section='crank';
    for(let j=0;j<5;j++)rod([0,.292,.058],[.093*Math.cos(j*tau/5),.292+.093*Math.sin(j*tau/5),.058],.006,steel);
    section='';
    // Roller chain at half-inch pitch, with tangent runs on both sprockets.
    const left=[-.46,.35,.058],right=[0,.292,.058];
    const span=v(right).sub(v(left)),angle=Math.atan2(span.y,span.x);
    const delta=Math.acos((.043-.1)/span.length());
    const point=(p,r,a)=>[p[0]+r*Math.cos(a),p[1]+r*Math.sin(a),p[2]];
    const links=(a,b)=>{
      const n=Math.round(v(a).distanceTo(v(b))/.0127);
      rod(a,b,.0027,iron);
      for(let i=0;i<n;i++){
        const q=v(a).lerp(v(b),i/n);
        rod([q.x,q.y,.054],[q.x,q.y,.062],.0025,steel);
      }
    };
    for(const t of sides)links(point(left,.043,angle+t*delta),point(right,.1,angle+t*delta));
    for(const [p,r,start,sweep] of [[left,.043,angle+delta,tau-2*delta],[right,.1,angle-delta,2*delta]]){
      arc(p,r,.003,iron,start,sweep);
      const n=Math.round(tau*r/.0127);
      for(let i=0;i<n;i++)rod(point(p,r-.006,tau*i/n),point(p,r+.001,tau*i/n),.003,steel);
    }
    // Saddle rivets, tyre valves and textured grip ends.
    for(const t of sides){
      for(let i=0;i<4;i++)oval([-.281+i*.023,.971,t*(.051+.02*Math.sin(i*.7))],.004,.004,.004,brass);
      section='fork';
      for(let i=0;i<9;i++)ringGrip(t,i);
    section='';
    }
    function ringGrip(t,i){
      const a=[.343-i*.01,1.059,t*(.241+i*.001)];
      rod(a,[a[0]-.002,a[1],a[2]],.018,rubber);
    }
    for(const x of [-.46,.616]){section=wheelId(x,.35,0);rod([x,.039,0],[x,.066,0],.0035,brass)}
    section='';
    if(!moving)rod([-.31,.33,-.04],[-.365,.005,-.213],.007,iron);
  }
}
