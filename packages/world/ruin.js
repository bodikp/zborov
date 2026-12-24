import {layout,layers,portals,cuts,register,survival,height,prepare} from './fabric.js'
import {masonry} from './masonry.js'
import {works} from './works.js'
import {gate} from './geography.js'
// Plan marks [u,v] reference the 1152 x 768 MK-P003 scan. y=0 at the upper ward.
// Crowns are profiles in metres. "abs" fixes a common height for the keep.
import * as T from 'three'
import {H,site,ao,occupy,noise,rand,fb,mix,sm,clamp} from './land.js'
const V=T.Vector3,{sin,cos,PI,hypot}=Math
export const rubble=[], sprigs=[], built=[], details=[]
export function makeCastle(scene,material,trim){
prepare(scene)
let pos,color,uv,index,vn
let bins=Array.from({length:3},()=>[[],[],[],[]])
function use(k){[pos,color,uv,index]=bins[k];vn=pos.length/3}
use(0)
function emit(points,coords,reverse,k){
 const n=vn
 for(let p of points){
  pos.push(p.x,p.y,p.z);color.push(p.sh*k,p.f,p.t)
  if(!coords)uv.push(p.u,p.v)
  vn++
 }
 if(coords)uv.push(...coords)
 for(let j=1;j<points.length-1;j++)index.push(n,n+j+(reverse?1:0),n+j+(reverse?0:1))
}
function path(points,depth,levels,op={}){
 const id=layout.length,single=id>=46&&id<=49;use(single?1:0);let start=index.length/3; let pts=points.map(p=>site(...p))
 let s=[0]
 for(let i=1;i<pts.length;i++) s.push(s[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 const len=s.at(-1),salt=rand()*43,cut=cuts(id,op.cut||[],len),f=salt%1
 const profile=t=>{
 let p=t*(levels.length-1),k=Math.min(levels.length-2,Math.floor(p));return mix(levels[k],levels[k+1],p-k)}
 const marks=[...s],restoredMarks=[];let holes=[]
 for(let [frac,width,base,height,r=0,edge=0,kind] of cut){
  const lo=frac*len-width/2,hi=lo+width
  if(lo<0||hi>len)continue
  let spl=Array.from({length:11},(_,i)=>lo+width*i/10)
  ;(kind==='door'&&id!==2?restoredMarks:marks).push(...spl);holes.push({lo,hi,base,height,r,edge,frac,width,kind})
 }
 for(let i=0;i<len;i+=.64)marks.push(i)
 marks.sort((a,b)=>a-b)
 const at=t=>{
  let j=1;while(j<s.length-1&&t>s[j])j++
  let q=(t-s[j-1])/(s[j]-s[j-1])
  const p=pts[j-1],b=pts[j],x=mix(p[0],b[0],q),z=mix(p[1],b[1],q),rot=Math.atan2(b[1]-p[1],b[0]-p[0])
  let ground=H(x,z),y0=op.abs?0:op.datum??ground
  let m=profile(t/len),weather=(noise(t*1.45,salt)-.5)*.48+(noise(t*.48,salt)-.5)*.86+(noise(t*4,salt)-.5)*.28
  let top=y0+m+weather*(op.rough??1)
  let ang=rot,offset=1
  if(j<s.length-1&&Math.abs(s[j]-t)<1e-6){
   let after=Math.atan2(pts[j+1][1]-b[1],pts[j+1][0]-b[0])
   let h=Math.atan2(sin(after-rot),cos(after-rot))*.5
   ang+=h;offset=Math.min(1.45,1/Math.cos(h))
  }
  return {x,z,j,ground,y0,rot,ang,offset,top,m,t}
 }
 // Proposed openings may only remove hypothetical courses. Existing apertures keep their IDs.
 for(let j=holes.length-1;j>=0;j--){
    const o=holes[j]
    if(!o.kind)continue
    let exposed=true
    for(let u=0;u<=12;u++){
      const p=at(o.lo+o.width*u/12)
      if(p.y0+o.base<p.top+.06)exposed=false
    }
    if(!exposed)holes.splice(j,1)
 }
 const row={points:pts,depth,levels,op,holes,len,at,s};register(id,row)
 function section(t,k){
    const p=at(t),f=t/len,base=Math.min(p.top,id===20?Math.max(-3.96,survival(id,p,f)):survival(id,p,f)),original=p.top
    p.reference=original
    if(k===0)p.top=base
    if(k===1&&!single)p.foot=base
    if(k===2){
     p.foot=base
     p.top=Math.max(height(id,p,f),base+.08)
    }
    return p
 }
 for(let k of single?[1]:[0,1,2]){
 if(k===1&&!single&&survival(id,{ground:-100,top:0,t:0},0)===0)continue
 use(k)
 const begin=index.length/3
 masonry({at:t=>section(t,k),marks:k===2?[...marks,...restoredMarks].sort((a,b)=>a-b):marks,holes:k===2?holes:holes.filter(o=>o.kind!=='door'||id===2),depth,op,salt,f,pointNoise:noise,sm,clamp,emit,baseDepth:4.5,batter:.012,wear:op.rough??1,
 decorate(M,openings){
  if(k!==0)return
  let nx=-sin(M.rot),nz=cos(M.rot)
  if(!openings.some(o=>o.base+M.y0<M.ground+.4))occupy(M.x,M.z,depth/2+.4,M.top)
  if(M.top>M.ground-.2&&(op.rough??1)>.5){
   for(let j=0;j<3;j++) {
    let v=(rand()-.5)*depth
    rubble.push([M.x+nx*v,M.top-.081,M.z+nz*v,.14+rand()*.32,.085+rand()*.22,.13+rand()*.34,0])
   }
   if(rand()<.087)sprigs.push([M.x,M.top+.08,M.z,.24+rand()*.6])
   if(rand()<.11){
    let v=(.5+rand()*.95)*depth*(rand()>.5?1:-1)
    let x=M.x+nx*v,z=M.z+nz*v
    rubble.push([x,H(x,z),z,.19+rand()*.69,.15+rand()*.36,.18+rand()*.48,1])
   }
  }
  if((op.rough??1)>.5&&M.top-M.ground>1.3&&rand()<.055){
   let side=rand()>.5?1:-1
   let x=M.x+nx*side*depth*.51,z=M.z+nz*side*depth*.51
   sprigs.push([x,M.top-.06,z,.35+rand()*.8])
  }
 }})
 // The lower-gate return intersects two other curtain ends. Close the back
 // of each reveal with a continuous recessed stone liner, shared by all years.
 // The modern boarding sits just in front. Never exceed the surviving sill/head.
 if(id===53&&k===0){
  for(const hole of holes){
   const mid=section(hole.frac*len,0)
   const bottom=hole.base-.045
   const top=Math.min(hole.base+hole.height+.025,...[hole.lo,hole.hi,mid.t].map(t=>section(t,0).top-.075))
   if(top<=bottom)continue
   const P=(i,j,d)=>{
     const a=i*(hole.width+.09)*.5,b=d?.08:.275,y=j?top:bottom
     return {x:mid.x+a*cos(mid.rot)-b*sin(mid.rot),z:mid.z+a*sin(mid.rot)+b*cos(mid.rot),y,
      sh:.56,f:.14,t:.32,u:(mid.t+a)/4.2,v:y/4.2}
   }
   const B=[P(-1,0,0),P(1,0,0),P(1,1,0),P(-1,1,0),P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1)]
   for(const face of [[0,1,2,3],[7,6,5,4],[4,5,1,0],[3,2,6,7],[4,0,3,7],[1,5,6,2]]){
     emit(face.map(i=>B[i]),null,false,.84)
   }
  }
 }
 row.bands??=[]
 row.bands.push({start:begin,end:index.length/3,id,bin:k})
 if(!k||single)built.push({points:pts,depth,start:begin,end:index.length/3,id,bin:k})
 }
 for(let o of holes){
  if(!o.edge)continue
  let g=at(o.frac*len),R=o.width/2,sy=g.y0+o.base+o.height-o.r,delta=o.edge
  if([-.48,0,.48].some(f=>{const p=at(o.frac*len+o.width*f);return p.top<g.y0+o.base+o.height+.08}))continue
  function ashlar(xx,yy,l,h,r){
   const b=new T.Object3D();b.position.set(g.x+cos(g.rot)*xx,yy,g.z+sin(g.rot)*xx)
   b.rotation.set(0,-g.rot,r,'YXZ');b.scale.set(l,h,depth+.16+rand()*.09)
   b.updateMatrix();details.push(b.matrix.clone())
  }
  if(o.r>.05)for(let i=0;i<13;i++){
   let u=(i+.5)*PI/13
   ashlar((R+delta*.5)*cos(u),sy+(o.r+delta*.5)*sin(u),PI/13*(Math.hypot(R*sin(u),o.r*cos(u))+delta*.44),delta+.03*rand(),Math.atan2(o.r*cos(u),-R*sin(u)))
  }
  else ashlar(0,sy+delta*.46,o.width+1.6*delta,delta,0)
  for(let i=0;i<(o.height-o.r)/.34-.5;i++)for(let side of [-1,1])ashlar((R+delta*.49)*side,sy-.175-i*.34,delta+.06*rand(),.328,0)
 }

}
function arc(u,v,r,start,end,levels,opt={},thick=1.32){
 let count=Math.ceil((end-start)/12)
 path(Array.from({length:count+1},(_,i)=>{let a=(start+i*(end-start)/count)*PI/180;return [u+r*cos(a),v+r*sin(a)]}),thick,levels,opt)
}
// Upper castle. The tall remnant is the eastern face of the former keep.
path([[383,244],[474,233],[513,229]],2.06,
 [4.4,4.1,3.3,3.9,2.8,2.4,3.1,2.3,2.6,3.6,3,2.45,3.3,4.1,3.82,2.5,2.4,4.4],
 {abs:true,plaster:.22,rough:1.3})
path([[504,231],[548,229],[556,230],[568,238]],2.23,[18.75,19,19.1,19,19.27,19.14,18.95,18.77,16.6,9,7],{abs:true,plaster:.95,batter:.052,rough:.66,cut:[[.317,.59,7.59,2.48,.24,.06],[.329,.67,11.44,1.43,.29,.08],[.336,.79,15.95,1.5,.35,.08]]})
path([[566,234],[575,249],[563,264],[548,271],[535,307],[509,333],[479,348],[451,349],[390,317]],1.93,
 [7,5.7,2.4,3.3,2.2,1.5,2.4,3.2,4.6,6.1,7.1,7.3,6.8,6.1,6.5,5,4.3,3.8,3],{abs:true,rough:1.2,cut:[[.53,1.24,3.5,2.1,.52,.18],[.616,1.08,3.7,1.89,.48,.15],[.725,.98,3.4,1.84,.42,.17]]})
path([[505,231],[514,250],[539,265]],1.8,[8.65,4.4,2.6,2.1,1.3,1.4],{abs:true,plaster:.5})
path([[384,245],[387,272],[383,313]],1.45,[6.3,5.4,7.6,7.2,4,5,3,5,4],{abs:true,cut:[[.27,1.16,2.3,2.24,.41,.24],[.595,1.8,-1.8,4.1,.87,.23],[.85,.86,2,1.75,.4,.16]]})
path([[383,244],[374,230],[352,202],[326,181]],1.64,[4,2,-5.8,-6.3,-6.9,-6.3,-6.1],{abs:true})
path([[411,328],[404,353],[448,373],[454,352]],1.65,[4.5,4,6.4,6.7,7.3,11.8,12.52,12.24,7.5,5,5,5,5],{abs:true,plaster:.65,cut:[[.5,1.32,-.25,2.34,.5,.22],[.5,1.21,4.15,2.06,.51,.16],[.5,1.12,8.63,2.16,.56,.14]]})
// Southern keep return. Follow the crook in the laser ridge across the front.
world([[11.78,14.4],[9.74,15.56],[7.42,15.95],[5.81,15.84],[3.36,14.86]],2.42,[18.9,19.1,19.31,19,18.95,18.76,18.34,14.2,8.5,4.32],{rough:.58,batter:.06,plaster:.62,cut:[[.483,.71,15.9,1.4,.32,.052],[.494,1.02,12.5,1.53,.27,.12],[.222,.3,1.54,.39],[.552,.28,1.53,.39]]})
for(let i=0;i<12;i++){
 let b=new T.Object3D();b.position.set(12.52-i*.555,15.18,15.55+Math.min(i*.305,1.94));b.rotation.y=i>6?.13:.48;b.scale.set(.657,.33,.64);b.updateMatrix();details.push(b.matrix.clone())
}
// A surviving ledge across the upper remnant
for(let i=0;i<18;i++){
 let [x,z]=site(504.4+2.72*i,224.1-i*.126)
 let block=new T.Object3D();block.position.set(x,15.16,z);block.rotation.y=.101;block.scale.set(.59,.31,.48);block.updateMatrix();details.push(block.matrix.clone())
}
// Western palace return and high broken corner
// Repaired western palace. Openings read in front elevation from the second ward.
function world(pts,d,h,opt={}){path(pts.map(([x,z])=>[478+z*5.1,288-x*5.1]),d,h,{abs:true,rough:.11,plaster:.29,...opt})}
world([[-28.4,5.21],[-16.18,2.18]],1.53,[6.84,6.78,6.84],{plaster:.43,cut:[
 [.105,1.13,-5.74,2.35,.42,.18],[.306,.82,-4.1,1.32,.28,.16],[.551,.77,-4.12,1.26,.26,.15],[.814,.77,-4.1,1.26,.24,.13],
 [.682,1.86,-9.29,3.57,.49,.21],[.4,.67,-7.87,1.05,.3],[.136,.85,-7.96,1.05,.26],
 [.31,1.38,-.38,1.63,.39,.19],[.65,1.4,-.38,1.65,.42,.22],[.31,1.49,3.77,1.72,.43,.2],[.65,1.46,3.77,1.74,.43,.2]]})
world([[-16.18,-8.62],[-16.5,-5.4],[-16.48,-1.4],[-16.18,2.18]],1.6,[11.9,8,6.1,6.4,6.3,5.9,5.8,5.75],{rough:.24,plaster:.52,cut:[[.33,1.15,2.1,2,.42,.18],[.61,1.25,2.1,1.98,.42,.19],[.72,.89,-5.8,1.84,.2,.18]]})
world([[-16.18,-8.62],[-28.4,-7.16]],1.42,[6.2,6.14,6.12,6.1],{cut:[[.82,1.31,-7.8,2.7,.53,.18],[.68,1.2,2.9,2,.36,.21]]})
path([[306,342],[331,361],[378,395],[437,432]],1.74,[-1.45,-.8,-1.35,-.75,-1.6,-1.45,-1.48,-1.1,-.93,-.81,-.2,.8,1,1.2,1.2],{abs:true,rough:1.4,plaster:.62,cut:[[.187,1.62,.4,2.25,.7,.2],[.46,1.25,5,2,.57,.18],[.45,1.35,1.13,2.6,.53,.18],[.66,1.2,-.8,2.4,.62,.19],[.803,1.09,-.23,1.6,.36,.19],[.76,1.6,-5.7,3.41,.74,.24]]})
path([[365,385],[383,339]],1.5,[-1,-1.2,-1.5,-1.4,.2,.87],{abs:true,cut:[[.31,.76,1.5,2.05,.36,.15]]})
path([[308,342],[299,224]],1.26,[2,3.6,3.25,3.4,3.2,3,3.7],{datum:-7.5,cut:[[.43,1.94,-1.8,4.34,.9,.23]]})
arc(301,207,29,70,330,[4,4.2,4.1,4.2,3.8,4.4,4.3,4.1,4.1,4],{datum:-7.6,cut:[[.325,.7,3.3,1.55,.3,.12],[.595,.85,3.3,1.45,.3,.1],[.68,.36,1.5,.64]]})
world([[20.9,-30.3],[23,-14.4],[26.3,20.1],[25.8,35.9]],1.36,[-5.2,-5.3,-5.9,-8.8,-10,-10.3,-10.3,-8.2,-7.6,-7.43,-7.46,-4.6,-1.6],{rough:.62,cut:[[.76,2,-15.7,5.87,.78,.17]]})
// Retaining masonry and gallery at upper terrace
world([[-16.18,2.18],[-14.64,6.5],[-12.56,9.83],[-8.34,13.26],[-4.2,15.4],[-1.25,16.37],[2.56,16.15],[5.86,16.2]],1.64,[5.95,6.19,5.99,5.63,5.31,5.08,5.37,4.65,5.16,4.95,4.2,4.61,4.12,3.4,3.22,3.21],{rough:.38,plaster:.76,cut:[[.13,.49,2.4,.66],[.59,.58,1.93,1.37,.24,.14]]})
world([[-15.66,3.05],[-15.63,-7.6],[-16.39,-9.1]],1.55,[5.98,5.6,5.26,9.34,11.28,12.13],{rough:.54,cut:[[.27,1.1,1.9,2.27,.3,.14]]})
world([[1.5,16.4],[1.67,18.26],[3.69,19.69],[7.42,19.21],[9.3,16.66]],1.2,[3.08,3.16,3.14,3.64,4,6.91],{rough:.77,cut:[[.53,.36,.92,.53]]})
world([[22.08,37.5],[21.85,30.48],[21.41,28.56],[20.61,23.33],[18.76,21.44],[18.36,18.3],[17.36,15.4],[14.7,13.64]],1.49,[-2.8,-2,-1.8,-1.22,-3.16,-3.52,-4.18,-4.13,-3.51,-3.14,-3.93,-3.76,-5.02,-4.66,-4.16],{rough:.98,cut:[[.16,1.07,-6.72,2.11,.32,.21],[.43,1.1,-7.13,1.75,.4,.12]]})
// South-east bastion, intermittent crown and repaired curved curtain
arc(695,194,29,226,475,[.1,-.12,-1.6,-1.7,.51,.42,-1.5,-1.7,.45,.56,-1.43,-1.62,.3,.49,-1.49,-1.45,.58,.16,-.35],{abs:true,rough:.32,plaster:.22,cut:[[.24,.71,-5.38,1.06,.17,.12],[.45,.89,-5.31,1.12,.22,.14],[.65,.82,-5.24,1.11,.16,.13],[.82,.79,-5.38,1.1,.19,.13],[.43,1.07,-8.09,1.19,.22,.18],[.72,1.12,-8.08,1.17,.24,.18],[.18,.55,-8,.91]]},1.6)
world([[14.22,39.89],[10.5,39.48],[5.6,38.74],[1.82,37.66],[-2,36.43],[-5.71,34.51],[-10.9,31.5]],1.55,[-2.04,-2.28,-2.41,-2.47,-2.44,-2.22,-2.11],{rough:.08,plaster:.27,cut:Array.from({length:11},(_,i)=>[(i+.41)/11,.43,i%2?-6.34:-3.91,.61,.08,.04])})
arc(626,359,22,-53,166,[.6,.59,.67,.69,.62,.62],{abs:true,rough:.07,plaster:.63,cut:[[.27,.71,-2.32,1.37,.36,.16],[.44,.66,-2.3,1.36,.31,.14],[.64,.74,-2.29,1.37,.31,.15],[.53,.61,-6.72,1.16,.17,.08]]},1.71)
world([[-17.3,28.26],[-11.76,23.97],[-9.75,26.1],[-9.43,29.6]],1.48,[.61,.63],{cut:[[.36,2.76,-12.98,6.12,1.51,.28],[.672,1.05,-5.45,2.34,.45,.14],[.68,.99,-2.41,1.86,.37,.15]]})
world([[-17.67,27.4],[-25.68,14.86],[-29.47,3.2]],1.6,[-2.31,-2.12,-2.1,-2.16,-2.1,-2.04,-1.95],{cut:Array.from({length:9},(_,i)=>[(.54+i)/9,.54,i%2?-4.11:-5.99,.77,.12,.09])})
arc(467,449,27,-29,217,[6.2,6.7,6.6,6.41,6.72,5.96,6.86,6.71,6.7],{abs:true,rough:.22,plaster:.53,cut:[[.21,1.04,2.49,1.72,.29,.2],[.4,1.07,2.48,1.74,.28,.2],[.63,1,2.42,1.77,.29,.18],[.49,1.11,-.83,1.38,.31,.16],[.81,.6,-.6,1,.16],[.61,1.28,-4.42,1.98,.31,.17],[.35,1.1,-4.56,1.86,.24,.18]]},1.77)
world([[-28.4,-7.16],[-28.4,-3.5],[-28.4,5.21]],1.32,[4.12,3.76,3.65,-1.4,-1.63,-1.73],{cut:[[.56,.52,-3.6,1.45],[.81,.5,-3.3,1.49]]})
world([[-31.5,-7.4],[-34,-34],[-23.5,-40.6]],1.22,[-9.08,-11.43,-12.1,-12.76,-13.17,-13.28,-12.44,-12.6],{rough:.87})
world([[-32.62,-28],[-39.7,-27.63],[-43.65,-27.4]],.82,[-14.3,-16.38,-18.5,-19.37],{rough:.4})
// North and west outer ranges
world([[-6,-57],[12,-47.8],[30,-32.4],[31,-19.6]],1.14,[-16.55,-16.74,-18.79,-20.65,-19.95,-17.6,-16.01,-15.43,-14.2,-14.75],{rough:.87})
world([[31,-19.6],[34.5,-1.2],[36.2,35.7],[37,54],[29,77],[27,84]],1.21,[-19.03,-19.64,-19.7,-20.1,-19.5,-19.94,-19.3,-18.54,-18.11,-15.77,-13.61,-13.5,-13.62,-13.5,-13,-12.44],{rough:.19,cut:Array.from({length:10},(_,i)=>[.675+.032*i,.52,-15.18,.61])})
world([[-6,-57],[-16.4,-57.4],[-16.4,-51.1],[-7,-51],[-6,-57]],1.22,[-15.62,-15.67,-15.75,-15.32,-15.64],{rough:.48,cut:[[.15,.69,-18.31,1.1,.15],[.69,1.33,-22.35,2.53,.49]]})
world([[-16,-52.2],[-40,-43.3],[-53.02,-38.2],[-64.4,-24.7],[-74.91,-12.15]],1.4,[-16.46,-16.65,-16.25,-16.79,-17.41,-17.98,-17.88,-17.82,-17.62],{rough:.6,cut:[[.176,.36,-18.15,.6],[.38,.67,-19.3,1.15],[.5,.61,-19.3,1.02],[.76,.54,-19.4,.91],[.89,.62,-19.44,.94]]})
world([[-46.2,-34.21],[-59.9,-18.5],[-66.2,-23.35]],.96,[-19.85,-19.81,-19.7],{cut:[[.28,1.38,-25,2.71,.05,.14],...[.07,.165,.42,.51,.605,.68].map(f=>[f,.83,-22.56,1.39,.12,.12])]})
world([[-70.21,-7.1],[-59.9,-18.5]],.97,[-23,-22.1,-23.62,-23.3,-23.22,-22.18,-22.43],{rough:1.14,cut:[.18,.5,.8].map(f=>[f,2.25,-28.3,4.27,.76,.17])})
arc(448,675,30,-30,226,[-15.62,-15.47,-15.65,-15.42],{abs:true,rough:.16,cut:[[.25,.74,-19.54,1.24,.23],[.48,.87,-19.51,1.32,.24],[.68,.68,-19.56,1.14,.21],[.59,.74,-22.14,1.16,.14]]},1.62)
world([[-71.8,-9.85],[-70,-.4],[-75.5,6],[-65,33],[-43.15,55.2]],1.45,[-21.23,-21.68,-22,-22.41,-22.13,-22.53,-21.85,-21.58,-21.25],{rough:.14,cut:Array.from({length:10},(_,i)=>[.07+.096*i,.65,-23.99,.94,.11,.07])})
world([[-43.15,55.2],[-46.6,59.31],[-43.23,64.69],[-36,68],[-29.47,65.65],[-27,61.28],[-38,50.3],[-43.15,55.2]],1.66,[-16.49,-16.34,-16.51,-16.32,-16.29,-16.32],{cut:Array.from({length:8},(_,i)=>[.057+i*.125,.92,-19.52,1.22,.2,.15])})
world([[-29.4,63.7],[-26.86,66.3],[-15,69.4],[8.4,82.7],gate(-7.39,-4.12)],1.47,[-19.96,-20.26,-20.06,-20.4,-20.21,-20.37,-20,-19.55,-19.44,-18.95,-18.89,-18.42,-17.5,-14],{rough:.12,cut:Array.from({length:11},(_,i)=>[.055+i*.086,.57,-22.36+2.35*i/10,.95,.13,.05])})
world([[27,84],gate(4.29,-7.81)],1.49,[-12.32,-13.34,-14.02])
works(layers.modern,world,arc)
for(let k=0;k<3;k++){use(k)
// AO integrates neighbouring walls only after all heights have been entered.
const geometry=new T.BufferGeometry()
for(let [name,arr] of Object.entries({position:pos,color,uv}))geometry.setAttribute(name,new T.Float32BufferAttribute(arr,name==='uv'?2:3))
geometry.setIndex(index);geometry.computeVertexNormals()
const n=geometry.attributes.normal.array,c=geometry.attributes.color.array
for(let i=0;i<pos.length;i+=3)c[i]*=ao(pos[i],pos[i+1],pos[i+2],n[i],n[i+2])
const o=new T.Mesh(geometry,material);o.castShadow=o.receiveShadow=true;o.name=['Shared masonry','Conservation courses','Lost masonry'][k];[layers.shared,layers.repair,layers.lost][k].add(o)
}
const box=new T.BoxGeometry(1,1,1),cutBlocks=new T.InstancedMesh(box,trim,details.length)
details.forEach((a,i)=>{cutBlocks.setMatrixAt(i,a);cutBlocks.setColorAt(i,new T.Color([0xb89c81,0xa5896f,0x956d52,0x946347,0xbaa282][i%5]))})
cutBlocks.castShadow=cutBlocks.receiveShadow=true;layers.detail.add(cutBlocks)
}
