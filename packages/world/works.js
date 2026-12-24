import * as T from 'three'
import {gate,ca,sa,level,deck} from './geography.js'
import {H,site,rand,occupy} from './land.js'
const V=T.Vector3, PI=Math.PI
// Construct roofs from triangular planes and beams in local metres. All fittings share a single draw.
export function works(scene,world,arc){
 const pos=[],col=[],uv=[],shade=new T.Color()
 const v=p=>new V(...p)
 const seg=(a,b,c,t,k=1)=>{let f=shade.set(t).clone().multiplyScalar(k)
 for(let p of [a,b,c]){pos.push(...p);col.push(f.r,f.g,f.b)}}
 const face=(a,b,c,d,t,k)=>{seg(a,b,c,t,k);seg(a,c,d,t,k)}
 function beam(a,b,w,h,t,up=new V(0,1,0)){
  let p=v(a),q=v(b),z=q.clone().sub(p).normalize()
  if(Math.abs(z.dot(up))>.999)up=new V(1,0,0)
  let x=new V().crossVectors(z,up).normalize().multiplyScalar(w/2),y=new V().crossVectors(x,z).normalize().multiplyScalar(h/2)
  let p0=[p,q].flatMap(j=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([u,w])=>j.clone().addScaledVector(x,u).addScaledVector(y,w).toArray()))
  for(let i=0;i<4;i++){let j=(i+1)%4;face(p0[i],p0[j],p0[j+4],p0[i+4],t,i===0?1.08:i===2?.66:.9)}
  face(...p0.slice(0,4),t,.76);face(...p0.slice(4),t,.76)
 }
 const dark=0x39271f,oak=0x6c4d37,iron=0x322f2d,lead=0x555760,cedar=0xac8358,cap=0xafa599
 function sheet(a,b,c,d,k=lead,n=16){
   face(a,b,c,d,k);beam(a,b,.13,.16,dark);beam(c,d,.13,.16,dark)
   beam(a,d,.14,.17,dark);beam(b,c,.14,.17,dark)
   for(let i=0;i<=n;i++){
     let p=v(a).lerp(v(b),i/n),q=v(d).lerp(v(c),i/n)
     p.y+=.027;q.y+=.027;beam(p.toArray(),q.toArray(),.035,.055,iron)
     if(!(i%2)){p.y-=.15;q.y-=.15;beam(p.toArray(),q.toArray(),.12,.18,oak)}
   }
 }
 function roof(x,z,r,h,b=12,k=lead,angle=0,r2=r){
   let prev,peak=[x,h+1.04,z]
   for(let i=0;i<=b;i++){
    let a=i/b*2*PI+angle,p=[x+r*Math.cos(a),h,z+r2*Math.sin(a)]
    if(i){seg(peak,prev,p,k,.75+rand()*.27);beam(p,prev,.16,.18,dark)
     for(let j=0;j<4;j++){let q=v(p).lerp(v(prev),j/4);beam([x,h+1.065,z],[q.x,h+.025,q.z],.032,.062,iron)}
     beam([x,h+.87,z],p,.16,.16,oak)
    }prev=p
   }
 }
 function g(u,y,s){let [x,z]=gate(u,s);return[x,level+y,z]}
 const gateWall=(pairs,depth,heights,opts={})=>world(pairs.map(p=>gate(...p)),depth,heights.map(h=>h+level),{rough:.17,plaster:.15,...opts,cut:opts.cut?.map(([f,w,b,...a])=>[f,w,b+level,...a])})
 // Stone threshold between the timber deck and the inside of the gate.
 for(let j=0;j<11;j++)for(let i=0;i<5;i++){
  const x=(i-2.5)*.509,z=-(j+.5)*.285
  beam(g(x,-.077,z),g(x+.504,-.077,z),.281,.138,(i+j)%3?0x97856d:0xb3a28e)
 }
 // Portal and high flanks. Front at d=0, bridge towards positive d.
 gateWall([[-2.28,-.75],[1.83,-.75]],1.5,[10.53,10.52,10.48,10.46,9.64,9.62,10.4,10.46,10.5,10.54,10.5,10.44,10.47],{cut:[[.555,2.92,-.53,4.09,1.06,.19],[.255,.14,7.13,.21],[.645,.14,7.13,.21]]})
 gateWall([[-1.95,-.72],[-6.65,-2.76],[-7.48,-4.4],[-6.6,-7.65],[-5.52,-10.31]],1.4,[10.57,10.45,10.36,10.21,9.95,9.8,9.9,9.55,9.45,9.12,8.7],{cut:[[.246,.39,2.42,.61],[.36,.39,2.39,.61],[.767,.62,3.01,1.12,.18,.12]],batter:.042})
 gateWall([[-5.5,-10.25],[-2.46,-9.6],[-1.76,-2],[-2,-1]],1.2,[7.41,8.14,8.5,9.8,10,10.24,10.42],{cut:[[.44,1.24,-.15,2.2,.37,.16],[.55,.62,4.2,1.54,.19]]})
 gateWall([[1.83,-.8],[1.8,-6.45],[2.75,-7.4],[4.58,-7.6]],1.38,[10.47,9.87,9.57,9.19,9.13,8.68,8.4,8.4],{cut:[[.485,.98,2.59,2.2,.43,.15],[.491,.94,5.97,2.11,.21,.12]]})
 gateWall([[1.9,-.4],[4.22,-.4],[5,-4],[4.42,-8.42]],1.42,[3.68,3.7,3.77,3.81,3.92,5.47,6.65])
 gateWall([[-1.55,-2.7],[1.81,-2.7]],1.1,[9.2,9.2],{cut:[[.465,2.95,-.5,3.56,.84,.18]]})
 for(let j=0;j<=4;j++)beam(g(-2.2,9.35,-1.35-j*.98),g(2.27,9.35,-1.35-j*.98),.24,.28,oak)
 for(let side of [-1,1]){
   sheet(g(0,3.59,.97),g(0,3.59,-1.1),g(side*1.69,2.52,-1.1),g(side*1.69,2.52,.97),dark,7)
   beam(g(0,3.45,.82),g(side*1.49,2.48,.82),.12,.14,oak)
 }
 beam(g(-1.52,2.5,.76),g(1.52,2.5,.76),.14,.18,dark)
 beam(g(0,2.5,.76),g(0,3.5,.76),.11,.11,dark)
 // One framed lean-to over the gate. The eave follows the wall to its widest point.
 // All infill ends are scribed to the pitch rather than stacked as a second gable.
 const roofY=u=>5.98-.33*(u-2.15),inner=2.16,outer=5.99,back=-4.39,front=.79
 sheet(g(inner,roofY(inner),front),g(inner,roofY(inner),back),g(outer,roofY(outer),back),g(outer,roofY(outer),front),0x58483c,20)
 for(let v of [-.12,-2.0,-3.86]){
  const u=4.03-.213*v
  beam(g(u,3.51,v),g(u,roofY(u)-.16,v),.175,.17,dark)
  beam(g(2.06,roofY(2.06)-.22,v),g(outer-.28,roofY(outer-.28)-.22,v),.145,.16,oak)
  beam(g(u,3.79,v),g(u+.56,roofY(u+.56)-.26,v),.11,.115,oak)
 }
 beam(g(4.04,3.68,-.1),g(4.88,3.82,-3.94),.18,.19,dark)
 for(let v of [-.13,-4.04]){
   let edge=v> -1?4.11:4.91
   beam(g(2.38,3.57,v),g(2.38,5.75,v),.18,.18,dark)
   for(let j=0;j<13;j++){
    const y=3.63+.166*j,u=Math.min(edge,2.15+(5.98-y-.285)/.33)
    if(u>2.34)beam(g(2.29,y,v+.085),g(u,y,v+.085),.132,.163,j%3?0x533f32:0x614a39)
   }
 }
 // Inset boarded closures in the two narrow reveals. The adjacent returns
 // otherwise show through their backs as a torn sliver of stone.
 function shutter(x,y,v,width,height,dx,dz){
   let s=(u,h,d=0)=>g(x+dx*u-dz*d,y+h,v+dz*u+dx*d)
   for(let j=0;j<8;j++){
    let a=width*((j+.5)/8-.5)
    beam(s(a,0),s(a,height),width/8+.004,.082,j%2?0x493627:0x553f2e,new V(-ca*dz+sa*dx,0,sa*dz+ca*dx))
   }
   for(const h of [.23,height-.32])beam(s(-width*.45,h,.057),s(width*.45,h,.057),.044,.092,iron)
 }
 // Local coordinates along and normal to each return.
 shutter(3.29,0,-6.11,1.01,2.51,.9965,-.0834)
 shutter(3.29,3.16,-6.11,1.01,2.12,.9965,-.0834)
 shutter(3.29,6.71,-6.11,.99,1.91,.9965,-.0834)
 for(let s of [-1,1])beam(g(s*1.2,-.19,.28),g(s*1.2,-.36,16.4),.24,.37,oak)
 for(let i=0;i<=100;i++){
   let f=i/100,d=f*16.34;beam(g(-1.365,-.065-.18*f,d),g(1.365,-.065-.18*f,d),.155,.11,[0x89715c,0x937c66,0x857365,0x826b53,0x958270][Math.floor(rand()*5)])
 }
 for(let j=0;j<=9;j++){
   let d=.12+1.79*j
   for(let s of [-1,1]){
    let u=s*1.26,t=-d*.011
    beam(g(u,t+1.12,d),g(u,t-(j%3?.4:4.3),d),.165,.165,dark)
    beam(g(u,t+1.14,d),g(u,t+1.18,d),.215,.215,iron)
    if(j<9){
      beam(g(u,t+1,d),g(u,t+.98,d+1.79),.15,.13,oak)
      beam(g(u,t+.1,d),g(u,t+.94,d+1.79),.104,.115,oak)
      beam(g(u,t+.94,d),g(u,t+.1,d+1.79),.098,.11,oak)
    }
    if(j%3===0&&j<9){beam(g(u,t-3.2,d),g(u,t-.32,d+3.7),.17,.17,dark);beam(g(u,t-.32,d),g(u,t-3.2,d+3.7),.17,.17,dark)}
    let [x,z]=gate(s*1.52,d);occupy(x,z,.32,level+1)
   }
 }
 for(let s of [-1,1]){
  gateWall([[s*3.92,.12],[s*3.92,16.48]],.74,[-.15,-.1,-.12,-.13,-.2])
  beam(g(s*3.92,-.067,.12),g(s*3.92,-.14,16.53),.85,.095,cap)
 }
 // Cobble threshold under the last pair of deck boards
 gateWall([[-4.32,16.68],[4.32,16.68]],.88,[-.19,-.19],{rough:.045})
 for(let j=0;j<3;j++)for(let k=0;k<17;k++){
  let x=-4.3+.51*k,d=16.48+.42*j
  beam(g(x,-.214,d),g(x+.497,-.214,d),.405,.092,k%3?0xaaa08c:0x928875)
 }
 for(let s of [-1,1]){
  beam(g(1.46*s,-.65,16.8),g(1.46*s,1.06,16.8),.19,.2,oak)
  beam(g(s*1.28,.96,16.23),g(s*1.46,.98,16.8),.132,.145,dark)
 }
 // Entrance boards, ties and the timber infill above the lean-to
 for(let s of [.67,1.18])beam(g(s,-.35,16.87),g(s,1.04,16.87),.045,.05,iron)
 for(let i=0;i<7;i++)beam(g(.625,.32+.104*i,16.91),g(1.22,.32+.104*i,16.91),.05,.098,i<2?0x695340:0x443b35)
 for(let y of [.91,.85,.76,.666])beam(g(.685,y,16.949),g(1.16,y,16.949),.015,.024,0xdbcca6)

 // Small covered structure inside the arch and notice boards.
 gateWall([[-6.3,-8.2],[-2.86,-8.2],[-2.83,-11.75],[-6,-11.83]],.44,[2.56,2.32,2.34],{cut:[[.57,.94,-.25,2.2,.09]]})
 sheet(g(-6.65,3.57,-5.8),g(-6.65,3.57,-12.2),g(-2.15,2.49,-12.2),g(-2.15,2.49,-5.8),0x594d40,28)
 beam(g(-2.14,2.29,.255),g(-1.55,2.29,.255),.05,.71,0xede2c9)
 beam(g(-1.76,3.8,.225),g(-.92,3.8,.225),.045,.34,0xd5b15f)
 // Two protected bastion roofs, their eaves and strapping
 roof(-14.0,29.1,5.27,1.21,10,0x525761,.1,5.52)
 roof(-76.1,-6.4,7.08,-15.04,9,0x868789,.1,6.86)
 // The polygonal bastion in the lower ward has an open crown.
 // Standing seam roof over the north-west lower range.
 sheet([-65.4,-18.26,-23.4],[-51.5,-18.26,-39.35],[-45.53,-19.69,-34.3],[-59.5,-19.69,-18.3],0x797b82,37)
 // Timber fascia and store in the lower court. Parallel to the polygonal bastion.
 const L=(x,h,d)=>[-38.06+x*.708+d*.706,-26.84+h,44.46+x*.706-d*.708]
 world([[-38.06,44.46],[-38.06+.708*17,44.46+.706*17]],.77,[-23.16,-23.2],{rough:.04,cut:[[.42,1.57,-27.7,3,.08,.16],[.73,.86,-25.99,1.8,.04,.13],[.13,.55,-25.77,.8]]})
 for(let i of [0,17])world([L(i,0,0),L(i,0,-6.34)].map(p=>[p[0],p[2]]),.8,[-22.38,-21.49],{rough:.09})
 for(let j=0;j<110;j++){
 let x=.075+j*.154
 if([2,4.2,8.1,9.5,14].some(t=>Math.abs(x-t)<.51))continue
 beam(L(x,3.59,0),L(x,4.8,0),.151,.155,j%3?cedar:0x916448)
 }
 for(let h of [3.52,4.72])beam(L(0,h,0),L(17,h,0),.32,.22,oak)
 for(let x of [2,4.2,8.1,9.5,14])beam(L(x-.5,4.12,-.078),L(x+.5,4.12,-.078),.07,1.12,0x211e15)
 sheet(L(-.45,4.64,.88),L(17.6,4.64,.88),L(17.6,5.98,-6.62),L(-.45,5.98,-6.62),0x47464b,34)
 for(let x of [7.15,12.47])for(let i=-3;i<4;i++)beam(L(x+.17*i,.14,.385),L(x+.17*i,2.83,.385),.159,.15,i%2?0x735033:0x916341)
 for(let i=0;i<19;i++)beam(L(17.4+i*.26,.18,-5.19),L(17.4+i*.26,.18,-.14),.25,.18,i%2?0x695a44:0x70614d)
 for(let i=0;i<8;i++)beam(L(10.07,.73+i*.26,.43),L(11.1,.73+i*.26,.43),.06,.24,0x966d43)
 // Access ramp against the inner palace, low timber rails and deck
 const A=[-24.13,-8.35,14.78],B=[-26.78,-5.37,5.46]
 beam(A,B,1.44,.18,0x705a44)
 for(let side of [-1,1])for(let i=0;i<9;i++){
 let p=v(A).lerp(v(B),i/8);p.x+=side*.66
 beam(p.toArray(),[p.x,p.y+.92,p.z],.055,.055,iron)
 if(i<8){let q=v(A).lerp(v(B),(i+1)/8);beam([p.x,p.y+.92,p.z],[q.x+side*.66,q.y+.92,q.z],.058,.058,iron)}
 }
 // Cap stones on the repaired gallery
 beam([-28.46,6.88,5.2],[-16.06,6.88,2.1],1.95,.16,0x786e65)
 gateWall([[1.95,-6.36],[4.34,-6.56],[4.6,-9.93]],1.17,[9.78,9.58,9.46,8.8],{cut:[[.227,.92,.06,2.38,.24,.13],[.227,.92,3.21,1.98,.14,.13],[.227,.9,6.76,1.78,.09,.12]]})
 // Outer court seating and stone footings
 for(let [x,z] of [[-10,57],[-5,58],[2,59],[7,63],[10,66],[-9,60],[-16,56],[-25,39],[-48,12]]){
 let h=H(x,z)+.44;beam([x-1.2,h,z-.44],[x+1.2,h,z+.44],.38,.19,0x786041)
 for(let d of [-1,1])beam([x+d*.88,h,z+d*.32],[x+d*.88,h-.86,z+d*.32],.22,.22,dark)
 }
 const geom=new T.BufferGeometry()
 for(let [k,a] of Object.entries({position:pos,color:col}))geom.setAttribute(k,new T.Float32BufferAttribute(a,3))
 geom.computeVertexNormals();let obj=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}));obj.castShadow=obj.receiveShadow=true;obj.name='Bridge, hood, protective roofs and timber works';scene.add(obj)
}
