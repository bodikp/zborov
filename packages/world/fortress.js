import * as T from 'three'
import {bends,pier} from './ramp.js'
import {buildLinks} from './circulation.js'
import {H,noise,sm,mix} from './land.js'
import {gate,level} from './geography.js'
import {layout,extra,layers,portals,root,height} from './fabric.js'
import {entry,path,rooms,road,worldPt,localPt,segment} from './passage.js'
import {makeKit,group,bounded,obstructions,passable} from './joinery.js'
import {carpenter} from './carpentry.js'
import {furnish} from './chambers.js'
import {household} from './life.js'
const {PI,cos,sin,hypot,ceil,atan2}=Math
const {Vector3:V}=T
export const roomViews=[],shutters=[],raised={value:0},places={},names={guard:'Guardroom',passage:'Stone seats',cellar:'Vaulted cellar',bakery:'Bakehouse',kitchen:'Kitchen',vinegar:'Vinegar store',watch:'Watch room',hall:'Lunch at the palace',chamber:'Corner chamber',treasury:'March treasury'}
const plus=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const pt=([x,z],y)=>[x,y,z]
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
export function castle(maps,variant){
 const {beam,post,flush}=makeKit(maps),carp=carpenter(maps),plain=household(maps)
 function place(parent,kind,index){
  const mesh=plain(parent,kind,index)
  if(variant&&kind!=='cart'&&kind!=='horse')variant(mesh,parent,kind,index)
 }
 const {roofs:R,lost:L,fittings:F,actors:A,interiors:I}=layers
 const iron=0x514d44,oak=0xc6a37b,dark=0x987350,white=0xfef7df
 function roof(label,poly,y,rise,opt={}){
  let x=0,z=0
  for(let p of poly){x+=p[0]/poly.length;z+=p[1]/poly.length}
  let local=([u,v])=>[u-x,v-z]
  let g=group(R,x,y,z,0,label)
  carp.roof(g,poly.map(local),rise,{...opt,ridge:opt.ridge?.map(local)})
 }
 function stack(x,z,y,h){carp.chimney(group(R,x,y,z,0,'Chimney'),h)}
 function light(x,z,y,angle,w,h,shutters=false,hex=false){
   const g=group(F,x,y,z,angle,'Leaded window')
   carp.window(g,w,h,{shutters,hex})
 }
 function wall(a,b,low,top,depth=.62,cut=[],mat='lime',t=white,tag='Conjectural wall'){
  let l=hypot(b[0]-a[0],b[1]-a[1]),rot=atan2(b[1]-a[1],b[0]-a[0])
  if(l<.05)return
  // Ground-bearing masonry crosses slopes. Fit the footing under both faces
  // and both ends, retaining the sill elevations and all upper-room floors.
  const founded=tag==='Conjectural wall'
  if(founded){
    const count=ceil(l/.22)
    for(let i=0;i<=count;i++){
      const [x,z]=plus(a,b,i/count)
      for(const off of [-.5,0,.5]){
       const terrain=H(x-off*depth*sin(rot),z+off*depth*cos(rot))
       low=Math.min(low,terrain-.36)
      }
    }
  }
  extra.push({a,b,low,top,depth,cut,tag,founded})
  function section(e,s,y,u){
   if(s-e<.005||u-y<.001)return
   let m=plus(a,b,(e+s)*.5/l)
   bounded(...m,s-e,depth,-rot,y,u,tag)
   const p=plus(a,b,e/l),q=plus(a,b,s/l)
   beam(L,pt(p,(y+u)/2),pt(q,(y+u)/2),depth,u-y,mat,t)
  }
  let last=0
  for(let [f,w,y,h,win]of cut.sort((a,b)=>a[0]-b[0])){
   let lo=l*f-w/2,hi=lo+w
   section(last,lo,low,top);section(lo,hi,low,y);section(lo,hi,y+h,top)
   if(win){
    const [x,z]=plus(a,b,f),e=win<0?-1:1
    light(x-sin(rot)*depth*.44*e,z+cos(rot)*depth*.44*e,y,-rot+(e<0?PI:0),w,h,true,true)
    beam(L,pt(plus(a,b,(lo-.16)/l),y-.09),pt(plus(a,b,(hi+.16)/l),y-.09),depth+.28,.18,'wall',white)
   }
   last=hi
  }
  section(last,l,low,top)
  beam(L,pt(a,top-.135),pt(b,top-.135),depth+.14,.22,mat,white)
 }
 function floor(a,b,width,y,m='oak',c=oak,layer=L,thick=.18){beam(layer,pt(a,y-thick/2),pt(b,y-thick/2),width,thick,m,c)}
 function windows(n,y,w=1.07,h=1.8,side=-1){return Array.from({length:n},(_,i)=>[(i+.5)/n,w,y,h,side])}
 const pts=i=>layout[i].points,ends=i=>[pts(i)[0],pts(i).at(-1)]
 function vent(i){
  let row=layout[i]
  for(let o of row.holes){
   const p=row.at(row.len*o.frac),y=p.y0+o.base,head=height(i,p,o.frac)
   if(i===42&&o.width>1&&o.base+p.y0<level+.15)continue // open passage to the guardroom
   if(o.kind==='door'||o.kind==='slit'||o.width<.54||o.height>3.25||o.width>1.87||head<y+o.height-.05)continue
   let [x,z]=[p.x,p.z],face=(x+7)*-sin(p.rot)+z*cos(p.rot)>0?1:-1,depth=row.depth*.33
   const ang=-p.rot+(face===1?0:PI)
   if(o.kind==='glass'||[0,1,2,3,4,6,7,8,9,10,13,17,23,25,40,41,42,43,44,53].includes(i)){
    light(x-sin(p.rot)*face*depth,z+cos(p.rot)*face*depth,y,ang,o.width+.03,o.height-o.r*.87,o.r<.09&&o.width>1,i<11)
   }
  }
 }
 for(let i=0;i<layout.length;i++)vent(i)
 // Upper ward. Roof contours, passages and masonry extensions take their bearings from the registered wall axes.
 const east=pts(0),west=pts(2),N=pts(4)
 roof('Upper east palace',[[1.26,-14.72],[10,-15],[12.66,5.21],[2.27,6.5]],11.32,5.52,{ridge:[[5.9,-10],[7.07,1.2]],dormers:true,tile:true,overhang:.62})
 wall([1.88,-14.35],[3.08,5.78],.17,11.4,.76,[[.17,1.22,1.5,2.42],[.38,1.15,6.88,1.86,1],[.59,1.15,6.88,1.86,1],[.8,1.15,6.88,1.86,1]])
 wall([2.8,5.75],[11.5,5.19],.18,11.43,.76,[[.42,1.46,1.42,2.58]])
 wall([1.92,-14.28],[9.4,-14.56],.1,11.38,.8,[[.39,1.55,5.64,2.7],[.78,1.09,6.87,1.95,-1]])
 roof('Gate above the stair',[[-5.95,-19.36],[9.46,-19.35],[9.93,-13.78],[-6.45,-13.4]],10.24,4.35,{ridge:[[-3,-16.54],[6.1,-16.54]],dormers:true,tile:true})
 wall([-5.43,-18.74],[-5.82,-14],-.21,10.29,.72,[])
 wall([-5.8,-14.1],[1.89,-14.35],.55,10.29,.69,[[.22,1.44,6.76,1.74,1],[.577,1.54,5.68,2.72],[.848,2.18,1.23,3.18]])
 // Private apartments built against the rounded west and southern curtain.
 const wing=[[-6.38,-17.52],[-1.97,-13.6],[-2.43,3.38],[-10.5,5.8],[-12.92,-4.76],[-10.5,-11.5]]
 roof('West lodgings',wing,10.23,5.4,{ridge:[[-6.92,-11.71],[-7.24,.61]],dormers:true,tile:true})
 wall([-2.3,-14.3],[-2.53,4.77],.12,10.3,.62,[[.22,1.39,5.62,2.74],[.51,1.45,1.51,2.35],[.71,1.16,6.92,1.74,-1],[.87,1.01,6.92,1.74,-1]])
 wall([-10.9,3.7],[-2.37,3.73],.77,10.29,.73,windows(2,7,1.03,1.71,1))
 wall([-10.5,-4.93],[-2.43,-4.93],1.47,9.98,.51,[[.49,1.5,5.68,2.42]])
 floor([-6.06,-14.41],[-6.06,.83],7.46,5.8)
 roof('Bastion room',[[...pts(6)[0]],...pts(6).slice(1)],12.98,4.26,{spike:true,overhang:1.1})
 roof('South apartments',[[-11.28,3.2],[-1.83,2.44],[4.79,6.33],[4,15.53],[-4.23,12.2],[-9.96,7.4]],10.23,4.88,{ridge:[[-5,5.6],[.72,10]],tile:true})
 wall([-2.46,3.73],[4.3,7.2],1.2,10.26,.76,[[.47,1.7,1.32,2.67],[.78,1.14,7,1.88,-1]])
 wall([4.25,7.2],[3.8,14.97],1.1,10.26,.73,[[.26,2.12,2.93,2.77]])
 roof('Southern gallery',[[ -16.58,2.65],[-11.71,2.13],[-6.69,6.59],[.28,11.6],[4.42,15.65],[-4.16,16.36],[-12.38,11.89]],6.96,3.21,{ridge:[[-12,4.33],[-3,13.16]]})
 roof('Round stair',pts(18),6.75,3.47,{spike:true,overhang:.84})
 stack(-8.34,.41,10.24,6.46);stack(8.4,-11.54,10.97,5.4);stack(-4.68,-9.47,9.94,5.81)
 // Nebojsa. The south return and eastern wall are the high standing fragments.
 wall([3.67,15.36],[3.94,6.5],1.2,21.64,1.61,[[.697,2.05,2.93,2.77],[.26,1.02,10.51,1.57,1]])
 wall([3.86,6.98],[11.46,5.34],1.46,21.6,1.65,[[.39,1.33,14.95,2.51],[.73,.8,18.88,1.23,-1]])
 roof('Nebojsa',[[2.69,6.33],[12.38,4.1],[13.01,14.97],[10.32,17],[5.97,17.24],[2.5,15.75]],21.57,9.8,{spike:true,overhang:.59,flag:true,dormers:true})
 for(let y of [18.88,20.63,21.45])for(let [a,b]of [[[2.56,6.23],[12.5,4.16]],[[2.58,6.34],[2.49,15.44]],[[2.59,15.57],[7.6,17.35]],[[7.6,17.35],[12.9,15.48]],[[12.91,15.6],[12.54,4.2]]]){
  beam(L,pt(a,y),pt(b,y),.37,.22,'lime',0xe5cd9d)
 }
 // Clock, gilded metal hands and hour batons.
 function clock(x,z,angle){
  const g=group(F,x,19.57,z,angle,'Tower clock')
  for(let [r,c,d]of [[1.14,0xe0c186,.02],[1.025,0x283539,.1],[.11,0xffcb6b,.18]]){
   let m=new T.Mesh(new T.CylinderGeometry(r,r,.115,48),new T.MeshStandardMaterial({color:c,roughness:.53}))
   m.rotation.x=PI/2;m.position.z=d;g.add(m)
  }
  for(let i=0;i<12;i++){
   const P=r=>[r*sin(i*PI/6),r*cos(i*PI/6),.181]
   beam(g,P(.78),P(.94),.045,.055,'brass',0xffdb80)
  }
  for(let [x,y]of [[.09,.82],[-.36,.49]])beam(g,[0,0,.205],[x,y,.205],.064,.063,'brass',0xffe4a0)
 }
 clock(8.09,17.47,.08);clock(13.02,10.14,PI/2-.024)
 // West defensive palace and connected round bastion
 roof('West palace',[[-29.23,-7.85],[-15.33,-9.36],[-15.35,2.9],[-29.18,6.18]],9.18,6.57,{dormers:true,tile:true,ridge:[[-24.41,-.88],[-20.16,-1.52]]})
 stack(-26,-4.45,8.16,7)
 for(let [id,rise] of [[14,7.23],[20,7.8],[22,5.49],[25,6.38],[35,7.6],[37,7.37]]){
   let q=pts(id),a=q[0],b=q.at(-1),h=height(id,{},0)
   if(id!==37){
    if(id!==25&&id!==22)wall(a,b,Math.min(H(...a),H(...b))-1,h,1.03,[[.5,1.74,h-5.51,2.36]])
    else wall(a,b,h-2.8,h,.71,[[.51,.91,h-2.16,1.34,1]])
   }
   roof('Bastion '+id,id===37?q.slice(0,-1):q,h-.02,rise,{spike:true,overhang:1.1,flag:id===20||id===35})
 }
 roof('Northern blockhouse',pts(31).slice(0,-1),-10.83,4.86,{overhang:.85,dormers:true})
 roof('Lower granary',[[-38.28,43.81],[-25.44,56.39],[-30.36,61.65],[-43.27,49.25]],-19.4,4.75,{ridge:[[-37.92,49.22],[-30.66,56.69]],dormers:true})
 wall(pts(51)[1],pts(52)[1],-29.5,-19.32,.78,windows(4,-22.2))
 wall([-53.02,-38.2],[-46.2,-34.21],-29,-16.57,.85)
 roof('Lower lodgings',[[-53.2,-39.15],[-45.5,-34.36],[-59.9,-17.72],[-67.1,-23.01]],-16.6,4.75,{dormers:true,ridge:[[-53.03,-32],[-60.79,-22.71]]})
 roof('Stable range',[[-66.2,-24.16],[-59.21,-18.7],[-70.4,-6.19],[-75.4,-12.44]],-17.47,4.4,{ridge:[[-65.2,-18.63],[-70,-12.15]]})
 // Footings and curtain links. Close the breaks between surviving fragments.
 for(let [i,j,which]of [[32,35,0],[35,36,1],[20,15,0],[21,20,1],[24,25,0],[22,24,1],[15,14,1],[39,53,1],[40,41,1]]){
   const a=ends(i),b=ends(j),[u,v]=a.flatMap(x=>b.map(z=>[x,z])).sort(([a,b],[c,d])=>hypot(a[0]-b[0],a[1]-b[1])-hypot(c[0]-d[0],c[1]-d[1]))[0]
   if(hypot(u[0]-v[0],u[1]-v[1])>.3)wall(u,v,Math.min(H(...u),H(...v))-3,Math.min(height(i,{},which),height(j,{},which)),1.4,[],'wall')
 }

 // Lower and old gate towers.
 const G=(x,z)=>gate(x,z),gt=[G(-2.3,-.14),G(-7.38,-2.3),G(-8,-4.4),G(-6.12,-10.88),G(5.24,-8.62),G(4.88,.32)]
 roof('Lower Gate',gt,-9.46,6.21,{ridge:[G(-3.71,-5.9),G(.7,-4.65)],dormers:true,flag:true,overhang:.48})
 wall(G(-2.4,-9.58),G(4.46,-8.28),-23.65,-9.46,1.03,[[.33,2.72,-22.2,4.12],[.73,1.19,-16.72,1.87,1]],'wall')
 floor(G(0,-1),G(0,-9),3.85,-16.75)
 roof('Old Gate',rect(-38.64,-30.66,6.42,7.33),-12.33,4.4,{spike:true,overhang:.55})
 wall([-41.4,-27.39],[-41.56,-34.03],-24.5,-12.28,.9,windows(2,-16.32), 'wall')
 wall([-35.66,-27.84],[-35.93,-34.32],-24.3,-12.28,.92,windows(2,-16.4),'wall')
 wall([-41.56,-34.04],[-35.9,-34.38],-25.3,-12.28,.85,[[.49,2.85,-21.64,4.08]],'wall')
 // Middle gate tower, turn and covered ascending stair to the upper portal
 for(let sign of [-1,1]){
   let x=-.61+sign*2.73
   wall([x,-34.07],[x+.24,-29.02],-13.4,1.59,.83,[[.63,1.6,-9.72,3.06],[.24,.57,-3.21,1.24,-1]],'wall')
 }
 wall([-3.09,-29.04],[2.42,-29.04],-11.4,1.59,.79,[[.5,3.21,-9.63,6.31]],'wall')
 roof('Middle Gate',rect(-.51,-31.66,6.3,6.28),1.54,4.28,{spike:true,flag:true})
 // A stair rises toward the entry. The wooden gallery stops before the moving leaf.
 roof('Filagória',[[-2.32,-29.1],[1.53,-29.1],[2,-21.74],[-1.55,-21.74]],5.25,2.35,{ridge:[[-.27,-27.69],[.1,-23.14]]})
 for(let s of [-1,1]){
   for(let j=0;j<=4;j++){
    let z=-29.05+j*1.77,x=-.32+j*.125+s*1.56
    post(L,[x,H(x,z)-.32,z],5.61-H(x,z),.22,'oak',dark)
    for(let k of [-1,1])beam(L,[x,4.1,z],[x,5.17,z+k*.83],.15,.14,'oak',oak)
   }
   beam(L,[s*1.56-.33,5.21,-29.14],[s*1.56+.18,5.21,-21.91],.21,.32)
   // Boarded screens on the tall sides of the stair
   for(let k=0;k<19;k++){
     let z=-28.89+.363*k,x=-.32+k*.024+s*1.56,lo=mix(-6,2.4,k/18)
     post(L,[x,lo,z],4.03-lo,.16,'oak',k%2?dark:oak)
   }
 }
 // The outworks are deliberately tied to the outer wall stations.
 function walkTop(i,start=0,end=1){
   let b=layout[i],len=b.len,steps=ceil(len*(end-start)/2)
   let prev
   for(let j=0;j<=steps;j++){
    let t=mix(start,end,j/steps),p=b.at(len*t),sgn=((p.x+11)*-sin(p.rot)+(p.z-8)*cos(p.rot))>0?-1:1
    const P=(r,dy)=>[p.x-sin(p.ang)*sgn*r,height(i,p,t)+dy,p.z+cos(p.ang)*sgn*r]
    if(prev){
     let a=b.depth*.5
     beam(F,prev(a+.61,-1.92),P(a+.61,-1.92),1.3,.17)
     beam(F,prev(a+1.17,-.97),P(a+1.17,-.97),.095,.105)
     beam(F,prev(a+.23,-2.12),P(a+.23,-2.12),.17,.24,'oak',dark)
     beam(F,prev(0,-.06),P(0,-.06),b.depth+.21,.21,'lime',0xceb898)
    }
    beam(F,P(.39,-3.56),P(b.depth*.5+1.13,-2.05),.17,.17,'oak',dark)
    beam(F,P(b.depth*.5+1.16,-2.09),P(b.depth*.5+1.16,-.93),.117,.117)
    prev=P
   }
 }
 for(let i of [21,24,29,30,32,36,38,15,27])walkTop(i)
 // Bridge decks use the original pier and portal axes. Local coordinates along the bridge are +Z.
 function bridge(start,finish,width,{stairs=false,handrail=true,moving=false,tail=0,support=true,edge=.45,openFoot=false}={}){
   let [a,b,h]=start,[u,v,y]=finish,l=hypot(u-a,v-b),angle=atan2(u-a,v-b)
   let parent=moving?group(L,a,h,b,angle,'Bridge bearing'):L
   let pivot=moving?group(parent,0,0,0,0,'Pivoting leaf'):parent
   if(moving)shutters.push({pivot,a,b,u,v,l,tail,start,finish,width})
   const bend=bends.get(start)
   const P=bend?bend.at:(x,z,d=0)=>moving?[x,(y-h)*z/l+d,z]:[a+x*cos(angle)+z*sin(angle),h+(y-h)*z/l+d,b+z*cos(angle)-x*sin(angle)]
   const N=stairs?ceil(Math.abs(y-h)/.233):ceil((l+tail)/.256),pitch=(l+tail)/N
   for(let j=0;j<N;j++){
    let d=-tail+(j+.5)*pitch
    const cut=bend?[-width/2,width/2].flatMap(u=>[-1,1].map(v=>{
      const [x,,z]=P(u,d+v*(pitch-.005)/2)
      return [x,z]
    })):null
    beam(pivot,P(-width/2,d,-.065),P(width/2,d,-.065),pitch-.009,.13,'oak',[0xd0ab86,0xc19f78,0xaf946e,0xbfa381][j%4],undefined,cut)
    if(stairs)beam(pivot,P(-width/2,d-pitch/2,-.088),P(width/2,d-pitch/2,-.088),.045,.246,'oak',dark)
   }
   for(let s of [-1,1]){
    const w=s*(width/2-.11),anchor=s*width*.34
    beam(pivot,P(anchor,-tail,-.25),P(anchor,l,-.25),.24,.32,'oak',dark)
    let n=ceil(l/1.72)
    if(handrail){
     for(let j=0;j<=n;j++){
      let d=(openFoot&&s===-1?1.01:0)*(1-j/n)+l*j/n
      if(!bend||j||bend.index===18)beam(pivot,P(w,d,-.31),P(w,d,1.01),.127,.134,'oak',dark)
      if(j<n)beam(pivot,P(w,d,.055),P(w,(j+1)*l/n,.91),.084,.097)
     }
     for(let r of [.23,1])beam(pivot,P(w,openFoot&&s===-1?1.01:0,r),P(w,l,r),.122,.128,'oak',r===1?oak:dark)
    }
    if(!moving&&support)for(let j=0;j<n;j+=2){
     let d=l*j/n,q=P(anchor,d,-.2),lo=H(q[0],q[2])-.55
     beam(pivot,[q[0],lo,q[2]],q,.244,.25,'oak',dark)
     if(q[1]-lo>1.5)beam(pivot,[q[0],Math.max(q[1]-3,lo),q[2]],P(anchor,Math.min(l,d+2.2),-.29),.18,.19,'oak',dark)
    }
    if(moving){
     beam(parent,P(0,0,-.11),P(s*(width*.56),0,-.11),.19,.19,'iron',iron)
     // Counterweighted chains track the rotating leaf in local bearing coordinates.
     const tether=new T.Mesh(new T.CylinderGeometry(.028,.028,1,8),new T.MeshStandardMaterial({color:iron,metalness:.68,roughness:.49}))
     parent.add(tether);const item=shutters.at(-1)
     ;(item.chains??=[]).push({tether,w,above:tail?3.06:3.4})
    }
   }
   const from=tail?[a-(u-a)*tail/l,b-(v-b)*tail/l,h]:start
   passable.push({a:from,b:finish,w:width*.5,move:moving,edge,bend})
 }
 bridge([...(gate(0,-.02)),level],[...gate(0,2.84),level],2.49,{moving:true,tail:1.49,handrail:false})
 bridge([...gate(0,2.84),level],path[0],2.68)
 bridge([...gate(0,-1.48),level],entry(-10.08,-21.67),2.78,{handrail:false,support:false,edge:0})
 // Stone apron carries the last span onto the court paving.
 floor(gate(0,-10.07),gate(0,-12.06),2.81,-21.77,'road',0xdfc9ad,L,.38)
 for(let j=18;j<=22;j++)bridge(path[j],path[j+1],2.76)
 bridge(path[23],pier,2.76)
 post(L,pt(pier,H(...pier.slice(0,2))-1.46),pier[2]-H(...pier.slice(0,2))+1.14,2.07,'wall',0xd9cbb5)
 bridge(path[24],pier,2.46,{moving:true,handrail:false,support:false})
 bridge(path[24],path[25],2.66,{handrail:false})
 bridge(path[25],path[26],2.37,{stairs:true,openFoot:true})
 bridge(path[27],path[26],2.21,{moving:true,handrail:false,support:false})
 bridge(path[27],path[28],2.47,{handrail:false})
 // Fit the lower landing to the actual foot of the palace stair.
 passable.push({a:[-1.655,-3.713,1.617],b:[-1.655,-1.87,1.617],w:.542,move:false,edge:0})
 floor([-1.655,-3.713],[-1.655,-1.87],1.084,1.617,'road',0xe3d5be,L,.34)
 bridge([-1.36,-3.71,1.62],[-1.36,-9.48,5.8],1.67,{stairs:true})
 // Fit the gallery to the deepest measured return (z -17.81).
 // All three thresholds butt into the same south edge with no stacked surfaces.
 floor([-1.39,-9.48],[-1.39,-14.41],1.79,5.8)
 floor([4.79,-14.41],[4.79,-12.54],2.4,5.796)
 floor([-6.38,-16.195],[8.46,-16.195],3.57,5.8)
 for(let x=-5;x<=7;x+=2)beam(L,[x,5.49,-14.24],[x,5.49,-17.93],.21,.29,'oak',dark)
 // The roof valleys meet above a flat boarded soffit. Keep it with the
 // removable roofs and leave the hall doorway and upper windows clear.
 floor([-5.78,-16.12],[8.33,-16.12],4.02,9.97,'oak',oak,R,.15)
 for(let x=-5.3;x<8.3;x+=1.12)beam(R,[x,9.69,-14.26],[x,9.69,-17.99],.19,.27,'oak',dark)
 for(let [x,z,r]of [[-2.35,-9.6,-.02],[2.56,-9.31,.08],[-2.55,2.8,.15]])post(L,[x,1.36,z],4.29,.19)
 // Inferred timber approach to the bakehouse over the modern depression.
 // Shared survey terrain remains untouched. The final landing is level.
 floor([-48.54,20.25],[-47.58,20.25],.61,-23.42,'road',0xd8c3a7,L,.38)
 bridge([-48.14,20.49,-23.42],[-57.11,29.00,-26.06],1.86)
 bridge([-57.11,29.00,-26.06],[-58.39,29.33,-26.06],1.58,{handrail:false})
 // Studded open door leaves. All point out of the centre of the walking corridor.
 function door(x,y,z,rot,wide,tall){
  for(let s of [-1,1]){
   const g=group(F,x+cos(rot)*s*wide*.5,y,z-sin(rot)*s*wide*.5,rot+s*1.52,'Oak leaf')
   for(let j=0;j<9;j++){let u=-s*wide*(j+.5)/18;beam(g,[u,0,0],[u,tall,0],wide/18-.004,.124,'oak',j%3?oak:dark)}
   for(let b of [.18,tall*.55,tall-.22])for(let k of [-1,1]){
    beam(g,[0,b,k*.073],[-s*wide*.465,b,k*.073],.032,.1,'iron',iron)
    for(let j=1;j<7;j++){let u=-s*wide*j/14;beam(g,[u,b,k*.085],[u,b,k*.114],.041,.041,'brass',0xb49c69)}
   }
  }
 }
 for(let p of Object.values(portals))door(p.x,p.key==='old'?rooms.passage[2]+.029:p.y0+p.hole.base+.52,p.z,-p.rot,p.width*.965,2.62)
 // Autumn and winter yard surfaces. The grading below the paving is common to all dates.
 // Cut the last paving course to the same line as the first timber tread.
 const apron=bends.get(path[17]),width=2.76
 const corners=[-width/2,width/2].flatMap(u=>[0,apron.l].map(d=>{
   const [x,,z]=apron.at(u,d)
   return [x,z]
 }))
 beam(F,apron.at(-width/2,apron.l/2,-.094),apron.at(width/2,apron.l/2,-.094),apron.l,.19,'road',0xf2e2c5,undefined,corners)
 for(let i=3;i<17;i++){
   const a=path[i],b=path[i+1],length=hypot(a[0]-b[0],a[1]-b[1]),n=ceil(length/.83)
   for(let j=0;j<n;j++){
    const Q=t=>[mix(a[0],b[0],t),mix(a[2],b[2],t)-.077,mix(a[1],b[1],t)]
    beam(F,Q(j/n),Q((j+1)/n),2.37+noise(i,j)*.47,.16,'road',0xf2e2c5)
   }
 }
 floor([.5,-15],[.5,4],3.23,1.63,'road',0xe3d5be,F)

 // Room shells sit on named floor datums, with independent removable interior dressing.
 for(let [kind,r] of Object.entries(rooms)){
   const [x,z,y,a,w,d,h]=r,m=group(I,x,y,z,a,names[kind]);places[kind]=m
   const W=w/2,D=d/2,P=(u,v)=>worldPt(r,u,v).slice(0,2)
   const g=group(L,x,y,z,a,'Floor · '+names[kind]),ceiling=group(R,x,y,z,a,'Ceiling · '+names[kind])
   let ground=['guard','cellar','passage','vinegar','bakery','kitchen'].includes(kind)
   let base=ground?'road':'oak'
   const cols=ceil(w/.295)
   if(kind==='watch'){
    // The last flight comes through the floor. Trim the opening before laying boards.
    for(let j=0;j<cols;j++){
     const u=-W+(j+.5)*w/cols
     const tail=u<-.68?-.55:u<.52?2.31:D+.14
     beam(g,[u,-.069,-D-.14],[u,-.069,tail],w/cols-.004,.135,base,j%3?0xc6a07e:0xb68e69)
    }
   }else if(!ground){
    for(let j=0;j<cols;j++)beam(g,[-W+(j+.5)*w/cols,-.069,-D-.14],[-W+(j+.5)*w/cols,-.069,D+.14],w/cols-.004,.135,base,j%3?0xc6a07e:0xb68e69)
   }else floor([-W-.15,0],[W+.15,0],d+.35,0,base,kind==='vinegar'?0xca7c53:0xe5d3b6,g)
   // Exposed beams and floor-to-wall shadow line
   floor([-W-.16,0],[W+.16,0],d+.4,h+.13,'oak',0xcaa178,ceiling,.17)
   for(let j=0;j<=ceil(d/1);j++){
    let b=-D+d*j/ceil(d/1);beam(ceiling,[-W-.13,h-.134,b],[W+.13,h-.134,b],.21,.29,'oak',dark)
   }
   if(kind==='cellar'){
    for(let k=0;k<27;k++){
     let t=PI*(k+.5)/27,u=W*cos(t),v=2.31+1.5*sin(t)
     let a=group(ceiling,u,v,0,0,'Vault')
     a.rotation.z=atan2(-1.5*cos(t),W*sin(t))
     beam(a,[0,0,-D],[0,0,D],.39,.22,'lime',0xe1d1ae)
    }
   }
   for(let k of [-1,1]){
    if(kind==='guard'&&k===1){
      beam(g,[W,.09,-D],[W,.09,-1.62],.12,.18,'oak',dark)
      beam(g,[W,.09,.36],[W,.09,D],.12,.18,'oak',dark)
    }else beam(g,[k*W,.09,-D],[k*W,.09,D],.12,.18,'oak',dark)
   }
   // A detached veneer on the blind sides is an inferred partition; open sides meet the original masonry.
   function part(a,b,holes=[],e=h,th=.37){wall(P(...a),P(...b),y-(ground?2:.12),y+e,th,holes,'lime',0xffefd7,names[kind])}
   const door=[[.5,1.48,y-.09,2.55]],win=windows(1,y+1,1.24,1.7,1)
   if(['kitchen','bakery','vinegar'].includes(kind)){
     let high=h+1.47
     part([-W,-D],[W,-D],windows(2,y+1.3,.97,1.31,-1),high,.65)
     part([W,-D],[W,D],windows(2,y+1.34,.95,1.24,-1),high,.65)
     part([-W,D],[-W,-D],[],high,.65)
     if(kind==='vinegar'){
      // Conjectural lining opens onto the existing middle gate side bay.
      part([-W,D],[W,D],[[.21,1,y+1.05,1.66,1],[.66,1.50,y-.11,2.55]],high,.65)
      floor([-4.23,-31.04],[-.49,-31.04],1.81,-9.26,'road',0xe5d3b6,L)
     }else part([-W,D],[W,D],[[.19,1,y+1.05,1.66,1],...door,[.81,1,y+1.05,1.66,1]],high,.65)
     roof(names[kind],rect(0,0,w+.67,d+.67).map(q=>P(...q)),y+high-.05,4.47,{dormers:true})
     if(kind!=='vinegar')stack(...P(-W+.57,-1.5),y+h,6)
   }
   if(kind==='watch'){
     part([-W,-D],[W,-D],win);part([.57,D],[W,D],[])
     part([W,-D],[W,D],win);part([-W,-D],[-W,D],win)
   }
   if(kind==='treasury'){
     part([-W,-D],[W,-D],win);part([-W,D],[W,D],[[.19,1.44,y-.09,2.55]])
     part([W,-D],[W,D],windows(2,y+1,1,1.71,1))
     part([-W,D],[-W,-D])
   }
   if(kind==='hall'){
     part([-W,-D],[W,-D],win)
     // Narrow gap from east wall to its plaster lining. Match the actual openings along its sloping axis.
     let edge=layout[0],o=edge.holes.filter(o=>o.kind==='glass').map(o=>{
      let b=edge.at(o.frac*edge.len),[,v]=localPt(r,b.x,b.z)
      return [(v+D)/d,o.width+.15,b.y0+o.base-.02,o.height+.08]
     })
     part([-W,-D],[-W,D],o,h,.29)
   }
   if(kind==='chamber')part([-W,-D],[W,-D],win)
   if(kind==='cellar'){
    for(let s of [-1,1])part([s*W,-D],[s*W,D])
    part([-W,-D],[W,-D],[[.5,.84,y+1.6,.71,-1]])
    part([-W,D],[W,D],door)
   }
   if(kind==='guard'){part([-W,-D],[W,-D]);part([-W,D],[W,D],win)}
   if(kind==='passage')for(let s of [-1,1])part([s*W,-D],[s*W,D])
   if(['bakery','kitchen','cellar'].includes(kind)){
    floor([-.93,D+.46],[.93,D+.46],.92,0,'road',0xe2d1bd,g,.32)
   }
   furnish(m,kind,w,d,h,maps)
   const view=m.userData.chamberCamera||{position:[0,1.55,D-.53],target:[0,1.19,-1.24],fov:67}
   const camera=p=>pt(worldPt(r,p[0],p[2]),y+p[1])
   roomViews.push([names[kind],camera(view.position),camera(view.target),view.fov,kind])
   for(let [dx,dz,b,t] of m.userData.solids||[])bounded(...P(dx,dz),b,t,a,y-.05,y+1.75,'object')
 }
 buildLinks(group(L,0,0,0,0,'Timber passages'),beam)
 // Service yard outbuildings along the western curtain.
 function barn(r,top){
  const [x,z,y,a,w,d]=r,P=(u,v)=>worldPt(r,u,v).slice(0,2),pt=rect(0,0,w,d).map(q=>P(...q))
  for(let j=0;j<4;j++)wall(pt[j],pt[(j+1)%4],y-3.4,top,.59,j===2?[[.48,2.44,y-.23,3.05],...[[.14,.77,y+1.23,1.21,-1],[.84,.77,y+1.23,1.21,-1]]]:j===1?windows(2,y+1.51,.7,1,-1):[],'wall')
  roof('Service range',pt,top,4,{dormers:true,overhang:.77})
 }
 barn([-68.28,11.77,-26.91,1.23,14.6,6.39],-20.07)
 barn([-22.68,60.56,-25.54,2.79,10.2,6.93],-18.11)
 barn([24.9,59.92,-16.15,-1.86,13.24,6.21],-11.04)
 // Water supply and drum hoist. A wheel is documented only later.
 let well=group(F,6.81,H(6.81,27.73)+.06,27.73,0,'Well head')
 for(let j=0;j<22;j++){
  const p=(i,y)=>[1.39*cos(i*PI/11),y,1.39*sin(i*PI/11)]
  beam(well,p(j,-.17),p(j+1,-.17),.58,1.89,'wall')
  beam(well,p(j,.83),p(j+1,.83),.75,.21,'lime',white)
 }
 for(let s of [-1,1])post(well,[s*1.16,.87,0],2.4,.16)
 beam(well,[-1.65,2.06,0],[1.7,2.06,0],.24,.26,'oak',dark)
 beam(well,[.13,2,0],[.13,.12,0],.026,.027)
 floor([-1.12,0],[1.12,0],2.24,.12,'iron',0x111816,well)
 roof('Well canopy',rect(6.81,27.73,3.33,3.12),well.position.y+3.27,1.66,{spike:true})
 bounded(6.81,27.73,3,3,0,well.position.y-1,well.position.y+2,'well')
 // Small household. These scenes are illustrative.
 function pose(x,z,y,rot,kind,id){
   let o=group(A,x,y??H(x,z),z,rot,kind);place(o,kind,id)
 }
 pose(...gate(-1.11,4.45),level-.04,.29,'guard',0)
 pose(...gate(1.52,-6),level,2.72,'guard',1)
 pose(-40.08,-23.92,null,-.73,'guard',2)
 pose(-1.82,-33.09,-9.51,.12,'guard',0)
 pose(-12,51.42,null,-1.3,'carrier',2)
 pose(12.61,72.18,null,2.52,'servant',0)
 pose(-33.4,37.8,null,.14,'carrier',1)
 pose(-31.55,40.27,null,2.3,'servant',1)
 pose(-.38,-13.29,1.65,.34,'servant',1)
 for(let [kind,x,z,k] of [['hall',-.18,-5.69,'servant'],['kitchen',-1.36,-.14,'cook'],['bakery',.25,.35,'carrier']]){
   let r=rooms[kind];pose(...worldPt(r,x,z),r[3]+(k==='cook'?-2.47:k==='carrier'?1.74:-.51),k,1)
 }
 const cart=group(A,-24.01,-26.51,44.3,2.45,'Supply cart')
 place(cart,'cart',0);place(group(cart,2.30,0,0),'horse',0)
 flush();carp.pack(R);carp.pack(F);changeBridge(0)
}
export function changeBridge(n){
 raised.value=n
 for(let {pivot,chains,l,start,finish,tail}of shutters){
   pivot.rotation.x=-n*(tail?1.17:1.04)
   for(let {tether,w,above}of chains){
     let a=new V(w,above,0),b=new V(w,finish[2]-start[2],l-.19).applyEuler(pivot.rotation)
     tether.position.copy(a).lerp(b,.5);tether.scale.y=a.distanceTo(b)
     tether.quaternion.setFromUnitVectors(new V(0,1,0),b.sub(a).normalize())
   }
 }
}
