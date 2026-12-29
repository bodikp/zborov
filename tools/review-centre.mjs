import {createCanvas,loadImage} from '@napi-rs/canvas'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
// Private comparison, separate from the public Lab. See the Zborov review.
import tones from '../places/sk/localities/zborov/geo/roof25.json' with {type:'json'}
const [dir,survey,out,stills]=process.argv.slice(2)
if(!out)throw Error('Provide the project export directory, survey tiles and output HTML')
const earlier=process.argv.find(a=>a.startsWith('--before='))?.slice(9)
const heights=new Map(existsSync(dir+'/heights.json')?JSON.parse(readFileSync(dir+'/heights.json')).map(r=>[r.id,r]):[])
const rows=JSON.parse(readFileSync(dir+'/centre.json'))
const {poses}=JSON.parse(readFileSync(dir+'/emitted.json'))
const green=existsSync(dir+'/planting.json')?JSON.parse(readFileSync(dir+'/planting.json')):null
const restored=new Set(green?.restored.map(q=>q.join()))
const N=360,cache=new Map()
const selection=process.argv.find(a=>a.startsWith('--selection='))?.slice(12)
const templates=!!selection||process.argv.includes('--templates')
const picks=templates?JSON.parse(readFileSync(selection||dir+'/template-review.json')):null
const byId=new Map(rows.map(row=>[row.id,row]))
const review=picks?picks.map(id=>{
 if(!byId.has(id))throw Error('Unknown review address '+id)
 return byId.get(id)
}):rows
const roofs=new Map()
for(const [id,pose] of Object.entries(poses)){
 const rings=(pose.faces??[]).filter(([m])=>['metal','ceramic','slate','tile','standing','clay','ribbed'].includes(m)).map(f=>f[3])
 if(!rings.length)continue
 const points=rings.flat(),xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 roofs.set(id,{rings,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)})
}
let html=''
for(const {id,street,ring,num,tag,access,template} of review){
 const xs=ring.map(a=>a[0]),zs=ring.map(a=>a[1])
 const span=l=>Math.max(...l)-Math.min(...l),mid=l=>Math.min(...l)+span(l)/2
 const extent=Math.max(46,Math.max(span(xs),span(zs))*1.3)
 const xy=([x,z])=>[(x-mid(xs))*N/extent+N/2,(z-mid(zs))*N/extent+N/2]
 const c=createCanvas(N,N),g=c.getContext('2d')
 for(let j=0;j<13;j++)for(let k=0;k<15;k++){
   const [x,y]=xy([j*153.6-988,k*153.6-868]),d=153.6*N/extent
   if(x>N||y>N||x+d<0||y+d<0)continue
   const key=j+'-'+k
   if(!cache.has(key))cache.set(key,await loadImage(survey+'/'+key+'.webp'))
   g.drawImage(cache.get(key),x,y,d,d)
 }
 const photo=c.toDataURL('image/jpeg',.88)
 const mask=createCanvas(N,N),r=mask.getContext('2d')
 function outline(rings,colour){
   r.clearRect(0,0,N,N)
   for(const ring of rings){
     r.beginPath();for(const a of ring)r.lineTo(...xy(a));r.closePath();r.fill();r.stroke()
   }
   const pixels=r.getImageData(0,0,N,N).data
   g.fillStyle=colour
   for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){
     const i=y*N+x
     if(pixels[i*4+3]>128&&[1,-1,N,-N].some(j=>pixels[(i+j)*4+3]<128))g.fillRect(x-1,y-1,2,2)
   }
 }
 const owner=poses[id].coveredBy??id
 if(templates)for(const [key,roof] of roofs){
   if(key===owner||roof.right<mid(xs)-extent/2||roof.left>mid(xs)+extent/2||
      roof.top>mid(zs)+extent/2||roof.bottom<mid(zs)-extent/2)continue
   outline(roof.rings,'rgba(255,255,255,.7)')
 }
 outline(roofs.get(owner)?.rings??[],'#00ffff')
 for(const {line} of access)if(line){g.strokeStyle='#ffbb34';g.lineWidth=2;g.beginPath();for(const a of line)g.lineTo(...xy(a));g.stroke()}
 if(green){
   function mark(p,colour,r){
     const [x,z]=xy(p)
     if(x<0||x>N||z<0||z>N)return
     g.beginPath();g.arc(x,z,r,0,2*Math.PI)
     g.lineWidth=1;g.strokeStyle='#16342e';g.fillStyle=colour;g.fill();g.stroke()
   }
   for(const root of green.roots){
     if(Math.abs(root[0]-mid(xs))>extent/2||Math.abs(root[1]-mid(zs))>extent/2)continue
     mark(root,restored.has(root.join())?'#beff3b':'#fff',3)
   }
   for(const bed of green.beds)if(bed.id===id&&bed.basis==='yard25')mark([bed.x,bed.z],'#ff83da',3.5)
 }
 const label=template??(access.length?'Fitted elevation':tag==='yes'?'Individual structure':tag)
 const frame=(path,title)=>{
   const file=path+'/g36-'+id+'_centre.jpg'
   if(!path||!existsSync(file)){
     if(earlier)throw Error('Missing comparison '+file)
     return ''
   }
   return '<figure><figcaption>'+title+'</figcaption><img alt="'+title+'" loading="lazy" src="data:image/jpeg;base64,'+readFileSync(file,'base64')+'"></figure>'
 }
 const view=(earlier?frame(earlier,'Before'):'')+frame(stills,earlier?'After':'Street view')
 const h=heights.get(id)
 const note=h?.delta!=null?' · Survey '+h.observed.toFixed(2)+' m · Model '+h.height.toFixed(2)+' m':''
 html+=`<article><h2><a href="https://zborov-lab.bodikp.chatgpt.site/production.html?building=${id}#centre">${street} ${num||tag} ↗</a></h2>
 <p>${label} · ${id} · ${extent.toFixed(0)} m · ${tones[id]?.[0]??'no'} roof sample${note}</p>
 <section class="${earlier?selection?'detail':'pair':view?'triple':''}"><img loading="lazy" alt="2025 orthophoto" src="${photo}"><img loading="lazy" alt="Registered roof outline" src="${c.toDataURL('image/jpeg',.93)}">${view}</section></article>`
}
writeFileSync(out,`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Zborov · 2026</title>
<style>body{background:#f8f7ef;color:#193b32;font:16px/1.45 system-ui;margin:4vw auto;width:min(94%,1200px)}
a{color:inherit}h1,h2{font:normal 2.1rem Georgia}h2{font-size:1.45rem;margin-bottom:0}
article{padding:0 0 1.4rem;border-top:1px solid #ced4c8;break-inside:avoid}
section{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;align-items:center;max-width:750px}section.triple{grid-template-columns:1fr 1fr 1.6fr;max-width:none}
section.detail{max-width:none}section.detail>img{max-width:360px;justify-self:center}
figure{margin:0;min-width:0}figcaption{font-weight:600;margin-bottom:.35rem}section.pair{max-width:none;grid-template-columns:1fr 1fr 1.6fr 1.6fr}img{width:100%}p{max-width:78ch} @media(max-width:690px){section,section.triple,section.pair{grid-template-columns:1fr 1fr}section.triple img:nth-child(3){grid-column:span 2}section.detail figure{grid-column:span 2}}</style>
<h1>Zborov · Street survey in 2026</h1>
<p>${review.length} records. ${selection?'Selected addresses. White outlines show neighboring roofs.':templates?'Lowest edge contrast per numbered template. White outlines show neighboring roofs.':''} North up, with no manual shifts. Cyan marks the roof projection in the survey export. Amber lines are inferred paths. Compare visible edges, allowing for tree cover, overhang and image displacement. Roof samples describe colour only.</p>
${green?'<p>White dots mark existing trees. Lime dots mark restored canopy positions. Pink dots mark low planting inferred from textured vegetation near this building. Dots show model centres, not measured trunk positions.</p>':''}
<p>Address links open the deployed Lab, which may differ from these captures. Heights are fit checks against survey inputs. Ground views show inferred façades and gardens. The orthophoto cannot verify them.</p>
<p>Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · cropped and registered with model overlays. Footprints © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL). Height estimates derived from DMR 5.0 and DMP 1.0 © ÚGKK SR (CC BY 4.0).</p>
<main>${html}</main>`)
