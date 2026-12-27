// Local evidence review only. Never copy the visitor survey tiles to Lab.
// node tools/review-duklianska.mjs exports/site-zborov/media/survey /tmp/review.html
import {writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {grid} from '../packages/world/atlas.js'
import {makeHeight} from '../packages/world/land.js'
import {elevation} from '../packages/world/terrain.mjs'
import {properties,construct} from '../packages/world/duklianska2026.js'
import {coverings} from '../assets/architecture/catalog.js'
const [directory,out]=process.argv.slice(2)
if(!out)throw Error('Supply the survey tile directory and output HTML path')
globalThis.assets={'ground.bin':','+elevation('ground').toString('base64'),'valley.bin':','+elevation('valley').toString('base64')}
makeHeight(new Uint8Array(elevation('relief')).buffer)
const N=384,extent=44,scale=N/extent,cache=new Map()
const sheet=createCanvas(1080,900),overview=sheet.getContext('2d')
let cards='',index=0
for(const p of [...properties.values()].sort((a,b)=>a.s-b.s)){
 const photo=createCanvas(N,N),roof=createCanvas(N,N)
 const c=photo.getContext('2d'),r=roof.getContext('2d')
 const xy=(x,z)=>[(x-p.x)*scale+N/2,(z-p.z)*scale+N/2]
 // Same transform as apps/visitor/atlas.js. No per-image alignment.
 for(let i=0;i<13;i++)for(let j=0;j<15;j++){
   const [x,y]=xy(i*153.6-988,j*153.6-868),d=153.6*scale
   if(x>N||y>N||x+d<0||y+d<0)continue
   const key=i+'-'+j
   if(!cache.has(key))cache.set(key,await loadImage(directory+'/'+key+'.webp'))
   c.drawImage(cache.get(key),x,y,d,d)
 }
 // Project emitted surfaces in the same survey frame, including hips and
 // returning wings. No panorama, terrain drape or camera perspective.
 const faces=[]
 construct(p,{quad(material,tone,...args){
   if(!coverings.includes(material))return
   const vertices=args.slice(0,4)
   const [[x,h,z],[a,b,d],,[u,v,w]]=vertices
   const nx=(b-h)*(w-z)-(d-z)*(v-h),nz=(a-x)*(v-h)-(b-h)*(u-x)
   const ny=(d-z)*(u-x)-(a-x)*(w-z)
   if(Math.abs(ny)<1e-8)return
   const light=.86+.28*Math.sign(ny)*(nx+nz)/Math.hypot(nx,ny,nz)
   const rgb=[16,8,0].map(s=>Math.min(255,Math.round(((tone>>s)&255)*light)))
   faces.push({h:vertices.reduce((a,v)=>a+v[1],0),rgb,points:vertices.map(([x,,z])=>xy(...grid(x,z)))})
 }})
 if(!faces.length)throw Error('No roof '+p.id)
 for(const {points,rgb} of faces.sort((a,b)=>a.h-b.h)){
   r.beginPath()
   for(const [x,y] of points)r.lineTo(x,y)
   r.closePath()
   r.fillStyle=r.strokeStyle='rgb('+rgb.join(',')+')'
   r.lineWidth=.8;r.fill();r.stroke()
 }
 const mask=r.getImageData(0,0,N,N).data
 const line=createCanvas(N,N),l=line.getContext('2d')
 l.fillStyle='#27ffff'
 for(let i=0;i<N*N;i++)if(mask[4*i+3]>128&&[-1,1,-N,N].some(j=>mask[4*(i+j)+3]<128))
   l.fillRect(i%N-1,Math.floor(i/N)-1,2.5,2.5)
 const label=p.number===9?'9 · Dom smútku':p.number
 cards+='<article><header><b>'+label+'</b> '+(p.house?.template??'hall')+' · '+p.colour+'</header><section><img src="'+photo.toDataURL('image/jpeg',.94)+'"><img class="roof" src="'+roof.toDataURL()+'"><img class="line" src="'+line.toDataURL()+'"></section><small>OSM '+p.id+' · '+(p.height?p.height+' m survey estimate':'Height inferred')+'</small></article>'
 const x=index%6*180,y=Math.floor(index++/6)*180
 overview.drawImage(photo,x,y,180,180);overview.drawImage(line,x,y,180,180)
 overview.fillStyle='#162f26';overview.fillRect(x,y,34,21)
 overview.fillStyle='white';overview.font='bold 14px sans-serif';overview.fillText(String(p.number),x+6,y+16)
}
writeFileSync(out,`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Duklianska · Roof review</title>
<style>body{font:16px/1.45 system-ui;color:#16382f;background:#f7f5ed;margin:3vw}h1{font:normal 36px Georgia;margin-bottom:0}nav{position:sticky;top:0;background:#f7f5ed;z-index:2;padding:15px 0;display:flex;gap:16px;align-items:center;flex-wrap:wrap}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:24px}section{position:relative;aspect-ratio:1;background:#283933}img{width:100%;position:absolute}header{padding:7px 0}b{font-size:21px;margin-right:10px}small{color:#486252}input{accent-color:#125840;vertical-align:middle}.roof{opacity:var(--alpha,0)}.line{opacity:var(--edge,1)}p{max-width:850px}</style>
<h1>Duklianska · 30 roofs</h1><p>North up · 44 m across each view · EPSG 8353 · Ordered along the road. Cyan outlines show the 2026 model over the 2025 orthophoto. Slide to see the projected roof planes. Look for missing wings, ridge direction and offsets. Tree cover and apparent roof displacement can obscure the wall position. Heights and façades cannot be verified here.</p>
<nav><label>Model opacity <input type="range" min="0" max="100" value="0" oninput="document.body.style.setProperty('--alpha',value/100)"></label><label><input type="checkbox" checked onchange="document.body.style.setProperty('--edge',checked?1:0)"> Outline</label></nav>
<main>${cards}</main><p>Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · cropped and registered with model overlays. Footprints © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL). Height estimates derived from DMR 5.0 and DMP 1.0 © ÚGKK SR (CC BY 4.0).</p>`)
if(process.argv[4])writeFileSync(process.argv[4],sheet.toBuffer('image/png'))
