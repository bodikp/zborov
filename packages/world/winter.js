import * as T from 'three'
// Branch silhouettes are generated once and shared across the woodland.
export function coppice(seed){
 const cvs=document.createElement('canvas');cvs.width=cvs.height=512
 const c=cvs.getContext('2d');c.lineCap='round'
 function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 function branch(x,y,a,len,r,depth){
  let t=a+.26*(rand()-.5),u=x+Math.sin(t)*len,v=y-Math.cos(t)*len
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.52*Math.sin(a),y-len*.52*Math.cos(a),u,v)
  c.strokeStyle=['#534334','#412f24','#745944','#64503e'][Math.floor(rand()*4)];c.lineWidth=Math.max(1.92,r);c.stroke()
  if(!depth||v<13||u<15||u>497)return
  branch(u,v,t*(depth>6?.47:.83)+.27*(rand()-.5),len*(.72+.135*rand()),r*.72,depth-1)
  let side=rand()>.5?1:-1
  for(let j=0;j<(depth>4||rand()>.55?2:1);j++){
   let k=.38+.59*rand()
   branch(x+(u-x)*k,y+(v-y)*k,t*.83+side*(.34+.79*rand()),len*(.51+.3*rand()),r*.49,depth-1)
   side=-side
  }
 }
 branch(256,506,rand()*.1-.05,105,17,9)
 let map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace
 return map
}
