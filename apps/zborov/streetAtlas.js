import d from './district.json' with {type:'json'}
import {estates} from './valley.js'
export const streets=d.names.map(name=>{
 let path=d.streets[name][0][1],j=Math.floor(path.length/2),[x,z]=path[j-1],[X,Z]=path[j],u=(x+X)/2,v=(z+Z)/2,r=22/(Math.hypot(X-x,Z-z)||1)
 return [name,[u,v,1.74],[u+r*(X-x),v+r*(Z-z),2],59,0,'Street centreline']
})
export function openAtlas(start,go,current){
 const get=id=>document.getElementById(id),dialog=get('atlasBox'),menu=get('roadMenu'),c=get('atlasMap'),g=c.getContext('2d'),img=new Image(),range=get('atlasRange')
 menu.replaceChildren(...d.names.map(n=>new Option(n,n)))
 menu.selectedIndex=current>=start&&current<start+21?current-start:0
 function draw(){
  const lines=d.streets[menu.value],pts=lines.flatMap(a=>a[1]),X=pts.map(p=>p[0]),Z=pts.map(p=>p[1]),x=Math.min(...X),z=Math.min(...Z),w=Math.max(...X)-x,h=Math.max(...Z)-z
  const size=Math.max(w,h,100)+85,u=x+(w-size)/2,v=z+(h-size)/2,r=c.width/size
  g.setTransform(r,0,0,r,-u*r,-v*r);g.fillStyle='#223731';g.fillRect(u,v,size,size)
  if(img.naturalWidth)g.drawImage(img,-1000,-900,2000,2304)
  g.globalAlpha=+range.value/100
  g.fillStyle='#10231e88';g.fillRect(u,v,size,size)
  let count=0
  for(let {id,x,z,w,d:D,a,ring} of [...estates[2026].accepted,{id:50952056,x:27,z:162,w:22,d:20,a:.21},{id:50952090,x:1,z:1,w:28,d:17,a:.077},{id:51103422,x:96,z:-333,w:37,d:14,a:.23},{id:51103425,x:76,z:-316,w:7,d:7,a:.21}]){
   let selected=d.lots[id]?.[0]===menu.value
   if(selected)count++
   g.save();g.translate(x,z);g.rotate(-a);g.fillStyle=selected?'#ffde94':'#edead4a6';if(ring){
     g.rotate(a);g.translate(-x,-z);g.beginPath();for(const pt of ring)g.lineTo(...pt);g.closePath();g.fill()
   }else g.fillRect(-w/2,-D/2,w,D)
   g.restore()
  }
  g.lineCap='round';g.lineJoin='round'
  for(let [n,paths] of Object.entries(d.streets))for(let [width,p] of paths){
   g.beginPath();for(let [x,z] of p)g.lineTo(x,z)
   g.strokeStyle=n===menu.value?'#ffab49':'#fff8';g.lineWidth=Math.max(width,3/r);g.stroke()
  }
  let [a,b]=streets[menu.selectedIndex][1];g.beginPath();g.arc(a,b,11/r,0,7);g.fillStyle='white';g.fill()
  g.globalAlpha=1
  get('roadInfo').textContent=count+' street-tagged buildings · '+(menu.selectedIndex<6?'Detailed area':'Approximate area')
 }
 img.onload=draw;img.src=assets['atlas25.jpg'];menu.onchange=range.oninput=draw
 get('enterRoad').onclick=()=>{dialog.close();go(start+menu.selectedIndex)}
 get('foldAtlas').onclick=()=>dialog.close()
 dialog.showModal();draw()
}
