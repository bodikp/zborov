// Visible stone groups, not an identification of graves or of those interred.
import site from './cemetery.json' with {type:'json'}
import {H,hash} from '../land.js'
import {at} from '../atlas.js'
export {site}
const {min,max,cos,sin,atan2,hypot}=Math
export function burialGrounds(P,fence,tree){
 const B=P.block
 const slab=(c,x,y,z,w,h,d,m='plain')=>B(m,c,x,y,z,w,h,d)
 const cross=(x,z,y,h,w,d,m,c)=>{
  B(m,c,x,y+h/2,z,w*.22,h,d)
  for(const s of [-1,1])B(m,c,x+s*w*.305,y+h*.68,z,w*.39,h*.184,d)
 }
 const posts=(p,q,step,doit)=>{
  let dx=q[0]-p[0],dz=q[1]-p[1],l=hypot(dx,dz),n=Math.ceil(l/step)
  for(let i=0;i<n;i++){
   P.frame(p[0]+dx*(i+.5)/n,p[1]+dz*(i+.5)/n,atan2(-dz,dx));doit(i,l/n)
  }
 }
 // The western return, roadside railing and open drive are modeled with the street.
 const wall=site.areas['55640292']
 for(let j=18;j<wall.length;j++)fence(wall[j],wall[(j+1)%wall.length],'wire',1.17)
 fence(wall[0],wall[1],'wire',1.17);fence(wall[1],wall[2],'wire',1.17)
 fence([547.73,-98.08],[564.41,-59.04],'wire',1.17)
 // Clipped hedges around the military precinct with the path left open.
 for(const [a,b]of [[[517.14,-82.61],[518.93,-77.28]],[[520.27,-73.10],[529.46,-45.5]],[[529.46,-45.5],[564.41,-59.04]]]){
  posts(a,b,1.32,(j,w)=>{
   const top=.72+.13*hash(j,93)
   B('leaf',j%4===0?0x4c5a2e:0x45552e,0,.31,0,w+.015,top,.55)
   B('leaf',0x667240,0,.31+top*.55,0,w+.015,.15,.46)
  })
 }
 // G04 and BEL-04 show a red finish on the high cross.
 P.frame(542.9,-63.03,.407)
 slab(0x85847d,0,.08,0,1.18,.38,.83,'stone')
 cross(0,0,.26,4.02,1.65,.235,'plain',0x883626)
 slab(0xb6af9d,0,.29,.49,1.34,.61,.2,'marble')
 P.rect(0,2,0,1.23,4,.85)
 // Keep the old tower’s daylight slots. Shared wayside geometry now
 // supplies the visible two-tiered belfry and its individual post contacts.
 P.reserve(()=>{
   P.frame(515.44,-70.15,.41)
   for(const x of [-.81,.81])for(const z of [-.62,.62]){
    B('stone',0x9f9a8b,x,.07,z,.34,.46,.34)
    B('oak',0x845531,x,1.76,z,.18,3.11,.18)
   }
   for(const z of [-.62,.62])B('oak',0x684127,0,3.19,z,2.1,.22,.24)
   B('oak',0x6e4228,0,2.96,0,1.89,.17,.18)
   B('oak',0x7c5034,0,1.06,0,1.83,1.45,.16)
   for(let j=-2;j<=2;j++)slab(0x9e9c92,.32*j,1.11,-.092,.29,1.07,.032,'metal')
   P.roof('slate',0x545654,0,3.28,0,2.42,2.05,1,1.16,.025)
 })
 // Crosses, slabs and monuments share a local frame with their collision shape.
 for(const [i,[x,z,w,d,a,t,,tone]] of site.plots.entries()){
  const seed=hash(i,734)
  const mark=(s,u)=>H(...at(x+w*s*cos(a)+d*u*sin(a),z-w*s*sin(a)+d*u*cos(a)))
  const corners=[mark(.5,.5),mark(-.5,.5),mark(.5,-.5),mark(-.5,-.5)]
  const lo=min(...corners),hi=max(...corners),dz=hi-lo
  P.frame(x,z,a,hi)
  if(t===1){
   slab(0x7f827d,0,-.03-dz/2,0,w*.66,.16+dz,d)
   cross(0,0,.05,.73,w,d*.7,'marble',0x9b9990)
   P.rect(0,.36,0,w,.88,d).plot=i
  }else if(t===2){
   const h=d>.4?.13:.63+.72*seed
   slab(seed>.51?0x968370:0x8e8980,0,(h-dz-.12)/2,0,w,h+dz+.12,d,'stone')
   if(h>.4)slab(0xb4a58f,0,h+.049,0,.83*w,.10,d*.94)
   P.rect(0,h*.5,0,w,h+.13,d).plot=i
  }else{
   const g=tone>209?0xd2cec3:tone>174?0xb4b0aa:0x838380
   const cap=seed<.19?0x585856:seed<.37?0x928a83:g
   const h=.13+.135*hash(i,49)
   slab(0x908c83,0,(h-.11-dz)/2,0,w*.958,h+dz+.11,d*.963,'marble')
   slab(g,0,h+.035,0,w,.07,d,'marble')
   if(d>1.14&&w>1.1){
    let H=.48+seed*.51
    slab(cap,0,h+.124,-.356*d,w*.87,.115,.24,'marble')
    slab(cap,0,h+.18+H*.5,-.356*d,w*(seed>.7?.51:.64),H,.164,'marble')
    if(seed>.81)cross(0,-.356*d+.091,h+.25,H*.74,min(.32,w*.2),.026,'metal',0xbfa679)
    if(seed<.27){
     const u=w*.28
     slab(0x72492f,u,h+.16,-d*.133,.155,.18,.155)
     slab(0x425022,u,h+.296,-d*.133,.215,.127,.21)
     slab(seed<.14?0xe1d8b9:0xb26050,u-.037,h+.38,-d*.133,.117,.074,.111)
    }
   }
   P.rect(0,.33-dz/2,0,w,.85+dz,d).plot=i
  }
 }
 // Sparse old wall segments along the Jewish cemetery. Their height and
 // condition are inferred. Leave the clearing open and avoid adding text.
 const j=site.areas['55639671']
 for(const n of [0,1,2,3,4,6]){
  posts(j[n],j[n+1],2.23,(i,w)=>{
   let seed=hash(i,n+15)
   if(seed<.21)return
   B('stone',0x999383,0,.17,0,w-.04,.48+seed*.59,.38)
  })
 }
 for(const [i,[x,z,h]]of [[535,-67,8.1],[546,-79,7.3],[554,-65,8.2],[510,-59,8.5],[492,-38.4,7.7],[498,-42.4,7.6],[551,-54.3,7.2],[562,-11.3,5.8],[-344,-274,9.7],[-316,-284,7.7],[-307,-280,9.1],[-321,-244,9.4]].entries()){
  if(i!==4&&i!==5&&i!==7)tree(x,z,h,i+3)
 }
}
