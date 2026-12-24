import {branches} from './journey.js'
import {path,rooms} from './passage.js'
import {layout,portals} from './fabric.js'
import {H} from './land.js'
// All coordinates are the same site metres as the WebGL scene. North is approximately up.
export function drawPlan(node,n,i,tours,go,camera){
 const ns='http://www.w3.org/2000/svg'
 node.replaceChildren()
 function put(tag,attrs,txt,p=node){
  const e=document.createElementNS(ns,tag)
  for(let k in attrs)e.setAttribute(k,attrs[k])
  if(txt)e.textContent=txt
  p.append(e);return e
 }
 const grid=[]
 for(let x=-99;x<68;x+=2){
  let line=[];grid.push(line)
  for(let z=-65;z<118;z+=2)line.push(H(x,z))
 }
 let d=''
 for(let a=1;a<grid.length;a++)for(let b=1;b<grid[0].length;b++){
  const vs=[grid[a-1][b-1],grid[a][b-1],grid[a][b],grid[a-1][b]]
  for(let h=5*Math.ceil(Math.min(...vs)/5);h<Math.max(...vs);h+=5){
   let count=0
   for(let k=0;k<4;k++){
    let v=vs[k],w=vs[(k+1)%4]
    if((v>h)===(w>h))continue
    const u=(h-v)/(w-v)
    d+=(count++%2?'L':'M')+(-101+a*2+2*[u,1,1-u,0][k]).toFixed(2)+' '+(-67+b*2+2*[0,u,1,1-u][k]).toFixed(2)
   }
  }
 }
 put('path',{d,stroke:'#83a593','stroke-width':.39,opacity:.38,fill:'none'})
 for(let [j,r]of layout.entries()){
  if(j>=46&&j<50&&n!==2026)continue
  put('polyline',{points:r.points.map(([x,z])=>x+','+z).join(' '),stroke:'#e9dbb8','stroke-width':Math.max(.81,r.depth),'stroke-linejoin':'round',fill:'none'})
 }
 if(n===1680)put('polyline',{points:path.map(([x,z])=>x+','+z).join(' '),fill:'none',stroke:'#ffb05c','stroke-width':1.5,'stroke-dasharray':'3 1.6'})
 if(n===1680)for(const branch of Object.values(branches))put('polyline',{points:branch.map(([x,z])=>x+','+z).join(' '),fill:'none',stroke:'#60d6c1','stroke-width':1.38,'stroke-linejoin':'round'})
 const pin=(x,z,j,dx=0,dz=0)=>{
  const btn=put('g',{tabindex:0,role:'button','aria-label':({passage:'Stone seats',chamber:'Corner chamber',hall:'Lunch at the palace'})[tours[j][0]]||tours[j][0],class:'pin',transform:'translate('+x+' '+z+')'})
  if(dx||dz)put('path',{d:'M0 0L'+dx+' '+dz,stroke:'#ffda90','stroke-width':.78},'',btn)
  put('circle',{cx:dx,cy:dz,r:6.25,fill:j===i?'#ffe6a8':'#132a24',stroke:'#e6c485','stroke-width':.68},'',btn)
  put('text',{x:dx,y:dz+2.3,'font-size':6.7,fill:j===i?'#132a24':'#fff2d6','text-anchor':'middle'},String(j+1).padStart(2,0),btn)
  btn.onclick=()=>go(j,true)
  btn.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(j,true)}}
 }
 if(n===1680){
  const shift=[[0,0],[0,0],[0,0],[-3,-2],[6,1],[0,0],[6,6],[11,-5],[0,8],[-4,0]]
  for(let [j,[x,z]] of Object.values(rooms).entries())pin(x,z,j+19,...shift[j])
 }else for(let [k,j] of Object.entries({old:11})){let p=portals[k];pin(p.x,p.z,j)}
 pin(31,106,1);pin(1,55,3);pin(-72,-7,9);pin(2,-43,12);pin(0,-17.8,14)
 if(camera){
  const p=camera.position
  const v=camera.getWorldDirection(p.clone())
  const g=put('g',{'pointer-events':'none',transform:'translate('+p.x+' '+p.z+') rotate('+(Math.atan2(v.x,-v.z)*180/Math.PI)+')'})
  put('path',{d:'M0 -7 L3 2 L0 1 L-3 2 Z',fill:'#f7ffff',stroke:'#164e53','stroke-width':.85},'',g)
  put('circle',{cx:0,cy:0,r:1.95,fill:'#36dfbf',stroke:'#f7ffff','stroke-width':.63},'',g)
 }
 put('path',{d:'M-88 99v4h24v-4M46 -32v-15l-2 7 2-3 2 3-2-7',stroke:'#e2d9bc',fill:'none','stroke-width':.67})
 put('text',{x:-88,y:96,'font-size':5.5,fill:'#e2d9bc'},'≈ 25 m')
 put('text',{x:43.7,y:-50,'font-size':6,fill:'#e2d9bc'},'N')
}
