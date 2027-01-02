import {grade,path as castleRoad} from './passage.js'
import {trail,local,gate,level,deck} from './geography.js'
// Local frame in metres. +X east, +Z south. Datum for the conceptual courtyards ~475 m.
// The scale bar on plan MK-P003 is 20 m long at approximately 102 pixels.
export const site=(u,v)=>[(288-v)/5.1,(u-478)/5.1];
export const clamp=(f,a=0,b=1)=>Math.max(a,Math.min(b,f));
export function sm(a,b,v){let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
export const mix=(a,b,f)=>a+(b-a)*f;
const floor=Math.floor
export function hash(x,y){let n=Math.imul(x,1597334677)^Math.imul(y,3812015801);n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return ((n^n>>>16)>>>0)/4294967296}
let seed=1955
export function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
export function noise(x,y){
 let i=floor(x),j=floor(y),u=sm(0,1,x-i),v=sm(0,1,y-j)
 return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)
}
export const fb=(x,z)=>.53*noise(x,z)+.26*noise(1.92*x-.39*z,2.17*z+.4*x)+.14*noise(4.41*x,4.32*z)+.07*noise(8.5*x,9.3*z)
export const core=[[385,244],[552,223],[578,241],[548,282],[540,312],[494,347],[461,351],[383,315]]
export const second=[[299,196],[435,165],[563,153],[672,169],[685,207],[667,287],[624,353],[477,441],[435,429],[308,342]]
export const outer=[[182,311],[242,210],[311,131],[650,100],[752,98],[917,151],[1040,89],[1055,118],[954,164],[823,448],[650,610],[498,674],[410,650],[252,500],[210,371]]
const contours=[core,second,outer].map(p=>p.map(([x,y])=>site(x,y)))
export function poly(x,z,p){
 let d=1e9,inside=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let X=p[i][0],Z=p[i][1],u=p[j][0]-X,v=p[j][1]-Z,dx=x-X,dz=z-Z,t=clamp((u*dx+v*dz)/(u*u+v*v));
 d=Math.min(d,(dx-t*u)**2+(dz-t*v)**2);
 if((Z>z)!=(p[j][1]>z)&&dx<u*dz/v)inside=!inside
 }
 return Math.sqrt(d)*(inside?-1:1)
}
export function outside(x,z){return poly(x,z,contours[2])}
import {valley,loadSurvey,x0,x1,z0,z1} from './atlas.js'
let dsm
const sample=(data,w,x,z)=>{let i=floor(x),j=floor(z),k=i+w*j;return mix(mix(data[k],data[k+1],x-i),mix(data[k+w],data[k+w+1],x-i),z-j)}
import {grade as fordGrade} from './geo/grade.js'
import {grid as localGrid} from './atlas.js'
function far(x,z){
 let h=sample(dsm,561,clamp(x/25+280,0,559.99),clamp(z/25+280,0,559.99))*.25-225
 const v=valley(x,z,h-10+5*(fb(x*.074,z*.074)-.5))
 if(x> -340&&x<1680&&z< -220&&z> -2490&&!globalThis.baseSurvey){const [u,b]=localGrid(x,z);return fordGrade(u,b,v)}
 return v
}
const grid=new Float32Array(641*641)
export function prepareHeights(arrays){
 globalThis.assets={};
 for(const [i,key] of ['ground','valley'].entries()){
   const bytes=new Uint8Array(arrays[i]);let b='';
   for(let k=0;k<bytes.length;k+=8192)b+=String.fromCharCode(...bytes.subarray(k,k+8192));
   globalThis.assets[key+'.bin']=','+btoa(b);
 }
 makeHeight(arrays[2]);
}

export function makeHeight(bytes){
 loadSurvey()
 const laser=new Int16Array(Uint8Array.from(atob(assets['ground.bin'].split(',')[1]),x=>x.charCodeAt(0)).buffer)
 // Signed quarter-unit offsets. The river valley south of the castle
 // goes 25 counts below the -225 datum. Decode before interpolation.
 dsm=new Int16Array(bytes)
 if(dsm.length!==561*561)throw Error('Unexpected relief dimensions')
 for(let j=0;j<=640;j++)for(let i=0;i<=640;i++){
 const x=(i-320)*.5,z=(j-320)*.5
 let c=outside(x,z)
 let h=sample(laser,341,x+170,z+170)*.01
 const g=poly(x,z,contours[0]),r=local(x,z),[u,v]=r
 h=mix(h,Math.min(h,1.6+.55*(fb(x*.25,z*.25)-.4)),sm(4,-2,g))
 h=mix(h,-8.6+.052*(z+5),sm(10,5,Math.abs(x+21.6))*sm(15,6,Math.abs(z-6)))
 h=mix(h,-26.6+(x+29)*.018,sm(22,15,Math.abs(x+34))*sm(15,8,Math.abs(z-.93*x-77)))
 if(v>-34&&v<40&&Math.abs(u)<23){
   const berm=sm(-32,-19,v)*sm(18,11,Math.abs(u))
   const cut=sm(-.25,4,v)*sm(16.45,13.35,v)
   const plane=deck(v)-.07-.01*Math.max(0,-v)
   h=mix(h,plane-cut*(3.45+.22*Math.sin(u*1.6)),berm*sm(38,24,v))
 }
 // Cut the rising south path into the hillside and soften the palace court.
 h=mix(h,-8.36-0.063*(z-12),sm(8.2,4.2,Math.abs(x+21-(z-14)*.96))*sm(4,10,z)*sm(40,28,z))
 h=grade(x,z,h,u,v,sm,mix)
 h+=(noise(x*1.6,z*1.6)-.5)*.104+.16*(fb(x*.55,z*.55)-.5)
 const t=sm(107,158,Math.max(Math.abs(x),Math.abs(z)))
 grid[i+641*j]=mix(h,far(x,z),t)
 }
}
export function H(x,z){return Math.abs(x)>=160||Math.abs(z)>=160?far(x,z):sample(grid,641,320+2*x,320+2*z)}
// Occupancy and top-height raster for contact darkening and walking.
const occ=new Float32Array(601*601);occ.fill(-200)
export const crest=(x,z)=>occ[Math.round(300+x*2)+Math.round(300+z*2)*601]??-200
export function occupy(x,z,r,h){
 let u=300+x*2,v=300+z*2,R=r*2
 for(let i=Math.floor(u-R);i<=u+R;i++)for(let j=Math.floor(v-R);j<=v+R;j++)if((i-u)**2+(j-v)**2<=R*R)occ[i+601*j]=Math.max(occ[i+601*j],h)
}
export function ao(x,y,z,nx=0,nz=0){
 let shadow=0; const U=[1,.707,0,-.707,-1,-.707,0,.707]
 for(let i=0;i<8;i++){
 let dx=U[i],dz=U[(i+2)%8]
 if(dx*nx+dz*nz<-.01)continue
 let a=0
 for(let r=1;r<=8;r*=2){
 let h=crest(x+dx*r,z+dz*r)-y
 if(h>0)a=Math.max(a,Math.min(1,h/(r*1.4))*(1-r*.095))
 }
 shadow+=a
 }
 return clamp(1-shadow*.137,.33,1)
}
import {waterProfile} from '../../assets/ground/settlement.js'
import channel from '../../places/sk/localities/zborov/geo/channel.json' with {type:'json'}
export const channelRadius=7.5
export const shoreline=waterProfile(channel,channelRadius,475)
// The nested survey mesh splits each cell on its NW–SE diagonal.
// Grading between its vertices can differ from the rendered triangles.
const spacing=4
export function surveySurface(x,z,elevation=H){
 return triangleSurface(x,z,elevation,spacing)
}
// The castle grid is one metre inside the first 112 m of each axis.
export function hillSurface(x,z,elevation=H){
 return triangleSurface(x,z,elevation,1)
}
function triangleSurface(x,z,elevation,spacing){
 const a=Math.floor(x/spacing)*spacing,b=Math.floor(z/spacing)*spacing
 const u=(x-a)/spacing,v=(z-b)/spacing
 return elevation(a,b)*(1-Math.max(u,v))+elevation(a+spacing,b+spacing)*Math.min(u,v)+
   (u>v?elevation(a+spacing,b):elevation(a,b+spacing))*Math.abs(u-v)
}
// Both surfaces are affine inside each triangle. The maximum intrusion
// occurs at a paving corner, a terrain corner or an edge intersection.
// Paving corners already have clearance. Include the NW–SE diagonals.
export function surveyIntrusion(a,b,c,elevation=H){
 let need=0
 const sample=(x,y,z)=>{need=Math.max(need,surveySurface(x,z,elevation)-y)}
 const edge=(p,q)=>{
   const dx=q[0]-p[0],dz=q[2]-p[2]
   function cuts(x,d){
     if(!d)return
     const end=x+d
     for(let k=(Math.floor(Math.min(x,end)/spacing)+1)*spacing;k<Math.max(x,end);k+=spacing){
       const t=(k-x)/d
       sample(p[0]+t*dx,p[1]+t*(q[1]-p[1]),p[2]+t*dz)
     }
   }
   cuts(p[0],dx);cuts(p[2],dz);cuts(p[0]-p[2],dx-dz)
 }
 edge(a,b);edge(b,c);edge(c,a)
 const dx=b[0]-a[0],dz=b[2]-a[2],ux=c[0]-a[0],uz=c[2]-a[2],det=dx*uz-dz*ux
 if(Math.abs(det)<1e-12)return need
 const start=i=>Math.ceil(Math.min(a[i],b[i],c[i])/spacing)*spacing
 for(let x=start(0);x<Math.max(a[0],b[0],c[0]);x+=spacing){
   for(let z=start(2);z<Math.max(a[2],b[2],c[2]);z+=spacing){
     const s=((x-a[0])*uz-(z-a[2])*ux)/det,t=(dx*(z-a[2])-dz*(x-a[0]))/det
     if(s>=0&&t>=0&&s+t<=1)sample(x,a[1]+s*(b[1]-a[1])+t*(c[1]-a[1]),z)
   }
 }
 return need
}

let patch
export function surveyGround(x,z){
 if(patch&&x>=patch.left&&x<=patch.right&&z>=patch.near&&z<=patch.far)return surveySurface(x,z)
}
export function landMesh(T,mat){
 const axis=[0];let v=0
 for(let [end,step]of [[112,1],[230,4.4],[500,15],[1000,24],[2300,55],[6900,120]])while(v<end)axis.push(v+=step)
 const xy=axis.slice(1).reverse().map(x=>-x).concat(axis),w=xy.length
 let pos=[],uv=[],col=[],idx=[]
 const xi=xy.findIndex(t=>t> -405)+1,xe=xy.findLastIndex(t=>t<x1)-1,zi=xy.findIndex(t=>t>z0-210)+1,ze=xy.findLastIndex(t=>t< -216)-1
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
 const x=xy[i],z=xy[j],y=H(x,z),k=j*w+i,r=Math.hypot(x,z)
 pos.push(x,y,z);uv.push(x/6,z/6)
 let s=r<150?ao(x,y,z):1,grass=fb(x*.142,z*.142)
 let shade=(.74+.47*fb(x*.031,z*.031))*s
 const stones=r<149&&crest(x,z)>y-.2?1:0
 let f=sm(78,225,r)
 col.push(shade,grass*(1-stones*.6)*sm(.22,1.45,trail(x,z)+(.5-noise(x*.9,z*.6))*.45),f)
 if(i&&j&&!(i>xi&&i<=xe&&j>zi&&j<=ze))idx.push(k-w-1,k-1,k,k-w-1,k,k-w)
 }
 // A nested survey patch reuses the exact coarse border, with a stitched perimeter.
 const finer=(lo,hi)=>{let a=[];for(let i=Math.ceil((xy[lo]+spacing)/spacing)*spacing;i<xy[hi]-spacing;i+=spacing)a.push(i);return a}
 const xs=finer(xi,xe),zs=finer(zi,ze),fw=xs.length,fh=zs.length,base=pos.length/3
 patch={left:xs[0],right:xs.at(-1),near:zs[0],far:zs.at(-1)}
 for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){
   let x=xs[i],z=zs[j],k=pos.length/3
   pos.push(x,H(x,z),z);uv.push(x/6,z/6);col.push(.89+.24*noise(x*.055,z*.055),1,1)
   if(i&&j)idx.push(k-fw-1,k-1,k,k-fw-1,k,k-fw)
 }
 function zipBorder(o,n,step,i,m,inc,coord){
   let a=0,b=0
   while(a<n-1||b<m-1){
     const q=o+a*step,t=i+b*inc
     if(b===m-1||a<n-1&&pos[(q+step)*3+coord]<pos[(t+inc)*3+coord]){
       idx.push(q,t,q+step);a++
     }else{idx.push(q,t,t+inc);b++}
   }
 }
 const j0=idx.length
 for(let v of [0,1]){
 zipBorder((v?ze:zi)*w+xi,xe-xi+1,1,base+v*(fh-1)*fw,fw,1,0)
 zipBorder(zi*w+(v?xe:xi),ze-zi+1,w,base+v*(fw-1),fh,fw,2)
 }
 for(let i=j0;i<idx.length;i+=3){
   let [a,b,c]=[idx[i]*3,idx[i+1]*3,idx[i+2]*3]
   if((pos[b]-pos[a])*(pos[c+2]-pos[a+2])>(pos[c]-pos[a])*(pos[b+2]-pos[a+2]))[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]]
 }
 const g=new T.BufferGeometry()
 for(const [key,arr] of Object.entries({position:pos,uv,color:col}))g.setAttribute(key,new T.Float32BufferAttribute(arr,key==='uv'?2:3))
 // Interpolate both offsets on the same triangles used for walking.
 const margin=new Float32Array(pos.length/3*2).fill(6)
 for(let i=base;i<pos.length/3;i++){
   const {edge,rise}=shoreline(...localGrid(pos[3*i],pos[3*i+2]),pos[3*i+1])
   margin[2*i]=edge; margin[2*i+1]=rise
 }
 g.setAttribute('waterMargin',new T.BufferAttribute(margin,2))
 g.setIndex(idx);g.computeVertexNormals()
 const o=new T.Mesh(g,mat);o.receiveShadow=true;o.name='Makovica hill and surroundings';return o
}

export function floorY(x,z){
 const [u,v]=local(x,z)
 if(v>-.85&&v<16.55&&Math.abs(u)<1.45)return deck(v)
 return H(x,z)
}


// The survey mesh interpolates a coarser grid than the ground query.
export const pavedHeight=(x,z)=>Math.max(H(x,z),surveySurface(x,z))
