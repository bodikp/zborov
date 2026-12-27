import approaches from './approaches.json' with {type:'json'}
import dukViews from './street.json' with {type:'json'}
import sarViews from './sarisViews.json' with {type:'json'}
import {saris} from './sariska.js'
const street=dukViews
import {houses} from './duklianska.js'
import {at,angle,k} from './atlas.js'
import * as T from 'three'
import {H} from './land.js'
export const startStreet=9,walkIndex=24,roofIndex=25
export const roofs=[...houses].sort((a,b)=>a[0]-b[0])
export const extraStart=roofIndex+roofs.length
export const interiorStart=extraStart+street.length-14
const radians=Math.PI/180
export const streetNames=street.map((d,i)=>[d.name,[d.pose[0],d.pose[1],2.55],null,0,0,d.note])
export function streetCamera(i,aspect,street=dukViews){
 const [u,v,y,yaw,pitch,hf]=street[i].pose
 const [x,z]=at(u,v),a=yaw*radians-angle
 const f=2*Math.atan(Math.tan(hf*radians*.5)/(Math.max(aspect,.98)))/radians
 const height=y??H(x,z)+2.55
 return [[x,height,z],[x+Math.sin(a)*30,height+30*Math.tan(pitch*radians),z-Math.cos(a)*30],f]
}
export function streetURL(d){
 let [lat,lon,h,p,f]=d.real
 return 'https://www.google.com/maps/@?api=1&map_action=pano&pano='+d.key+'&viewpoint='+lat+'%2C'+lon+'&heading='+h+'&pitch='+p+'&fov='+f
}
const byNo=n=>houses.find(q=>q[0]===n)
const $=id=>document.getElementById(id)
export const sarStart=interiorStart+visits.length,sarWalk=sarStart+sarViews.length,sarAir=sarWalk+1
export const surveyStart=sarAir+saris.length
export const surveyNames=approaches.map(d=>[d.name,[...d.pose.slice(0,2),2.55],null,0,0,d.note])
export const surveyCam=(i,a)=>streetCamera(i,a,approaches)
export const sarNames=sarViews.map(d=>[d.name,[d.pose[0],d.pose[1],2.55],null,0,0,d.note])
export const sarCamera=(i,a)=>streetCamera(i,a,sarViews)
const dukRoofs=roofs
export function openStudy(E,index,year,go){
 const sar=index>=sarStart,street=sar?sarViews:dukViews,roofs=sar?saris:dukRoofs,roadName=sar?'Šarišská ':'Duklianska '
 const byNo=n=>roofs.find(q=>q[0]===n)

 let i=sar?(index< sarWalk?index-sarStart:0):index>=extraStart?index-extraStart+14:Math.max(0,Math.min(index-startStreet,street.length-1))
 const dialog=$('streetStudy'),aerial=$('airBox'),photo=$('airPhoto'),out=$('studyImage'),marks=$('studyMarks')
 const excerpt=$('districtCrop'),ref=$('streetRef')
 let aerialMode=sar?index>=sarWalk:year===1955||index>=23&&index<extraStart,block=roofs[index-(sar?sarAir:roofIndex)]||byNo(street[i].house),wide=index===23||index===24,local=null
 if(index>=roofIndex&&index<extraStart||wide||sar&&index>=sarWalk)match()
 const choices=$('houseSelector'),studies=$('streetSelector')
 choices.replaceChildren();if(!sar)choices.add(new Option('Lower block',''))
 for(let q of roofs)choices.add(new Option(roadName+(sar?q[11]+'/'+q[0]+([23,33].includes(q[0])?' ?':''):q[0]),q[0]))
 studies.replaceChildren()
 street.forEach((d,j)=>studies.add(new Option(d.name+' · '+d.note,j)))
 function draw(){
   const d=street[i],q=block,focus=q[0]
   const localView=!sar&&[1,14,17].includes(focus)
   $('fromRoad').textContent=aerialMode&&!wide&&d.house!==focus&&!localView?'Nearby street':'Street'
   $('usePose').textContent=aerialMode?'Fly above':'Visit in 3D'
   choices.value=wide?'':focus;studies.value=i
   $('streetHeading').textContent=aerialMode?wide?'Duklianska':roadName+(sar?q[11]+'/'+focus:focus):d.name
   $('streetDate').textContent=aerialMode?'12 August 2025   /   Aerial survey':(sar?'August 2024':i===0?'April 2012':'May 2026')+'   /   Google Street View'
   $('streetDesc').textContent=aerialMode&&wide?'Select a house for a closer look at its roof and plot.':q.at(-1)
   $('streetStudyNote').textContent=year===1955?'The aerial shows the modern site. No clear roof is visible at the current position of No. 27 on the historical mosaic. The local flight year is unresolved.':aerialMode?'North up. Slide between the survey and the 3D roofs. Tree cover and the lean of taller walls can hide roof edges.':!sar&&i===0?'The modern model retains the present dark roof. The older image gives a clearer view of the windows and stone base.':'View the original panorama in Google Maps. Framing can vary by device.'
   ref.href=streetURL(d)
   for(let [id,visible] of [['streetPick',!aerialMode],['roofPick',aerialMode],['streetRef',!aerialMode],['studyFile',!aerialMode],['credits25',aerialMode],['oldPhoto',year===1955],['measure',!aerialMode&&d.marks.length>0],['markLegend',!aerialMode&&d.marks.length>0],['splitCompare',aerialMode||!!local]])$(id).hidden=!visible
   let isAerial=aerialMode
   $('fromAir').setAttribute('aria-pressed',isAerial)
   $('fromRoad').setAttribute('aria-pressed',!isAerial)
   $('fromRoad').disabled=year!==2026
   let cam
   if(isAerial){
    const w=wide?232.5:64,h=wide?216:50,cx=wide?351.25:q[2],cz=wide?16:q[3]
    const [x,z]=at(cx,cz)
    const a=w/2/Math.sqrt(k),b=h/2/Math.sqrt(k)
    cam=new T.OrthographicCamera(-a,a,b,-b,1,280)
    cam.position.set(x,H(x,z)+125,z);cam.up.set(-Math.sin(angle),0,-Math.cos(angle));cam.lookAt(x,H(x,z),z)
    out.width=wide?1240:960;out.height=Math.round(out.width*h/w)
    const east=cx>431;photo.src=assets[sar?'sari.jpg':east?'duk-east.jpg':'dukla25.jpg'];photo.alt='Ortofotomozaika SR, 12 August 2025'
    Object.assign(photo.style,{width:(sar?33600:east?41700:23250)/w+'%',height:(sar?66900:east?29100:21600)/h+'%',left:((sar?-10:east?400:235)-cx+w/2)*100/w+'%',top:((sar?-760:east?-280:-92)-cz+h/2)*100/h+'%'})
    marks.innerHTML=''
   }else{
    const [p,t,f]=streetCamera(i,1363/936,street)
    cam=new T.PerspectiveCamera(f,1363/936,.048,17000)
    cam.position.fromArray(p);cam.lookAt(...t)
    out.width=1363;out.height=936
    if(local){photo.src=local;photo.alt='Local reference';Object.assign(photo.style,{width:'100%',height:'100%',left:0,top:0})}
    const last=d.marks.at(-1)
    marks.innerHTML=d.marks.map(m=>{
     const [,,,x,y,X,Y]=m
     return '<g stroke="'+(m===last?'#75f9ed':'#fffef3')+'" stroke-width="3"><path d="M'+x+','+y+'L'+X+','+Y+'"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="currentColor"/><circle cx="'+X+'" cy="'+Y+'" r="10" fill="none"/></g>'
    }).join('')
    if(last)$('markLegend').textContent='Dot = observation · Ring = model · Teal = last check point ('+Math.round(Math.hypot(last[3]-last[5],last[4]-last[6]))+' px at 1363 × 936).'
   }
   E.studyFrame(cam,out)
   aerial.style.aspectRatio=out.width+'/'+out.height
   aerial.style.setProperty('--aspect',out.width/out.height)
   $('studySlide').value=50;split()
 }
 function split(){
  const use=aerialMode||local,f=$('studySlide').value
  excerpt.hidden=!use;excerpt.style.clipPath='inset(0 '+(100-f)+'% 0 0)'
  $('airDivide').hidden=!use;$('airDivide').style.left=f+'%'
  marks.style.display=!aerialMode&&$('studyCheck').checked?'block':'none'
 }
 function release(){if(local)URL.revokeObjectURL(local);local=null;$('fileReference').value=''}
 function match(){
  const j=street.findIndex(d=>d.house===block[0]&&!(block[0]===32&&d.note==='Two setbacks')&&!(block[0]===33&&d.note==='Open plot between houses'))
  if(sar){
    i=j>=0?j:street.reduce((best,d,k)=>Math.hypot(d.pose[0]-block[2],d.pose[1]-block[3])<Math.hypot(street[best].pose[0]-block[2],street[best].pose[1]-block[3])?k:best,0)
    return
  }
  i=j>=0?j:({1:9,14:30,17:31}[block[0]]??0)
 }
 choices.onchange=()=>{wide=!choices.value;block=byNo(+choices.value)||byNo(27);match();draw()}
 studies.onchange=()=>{release();i=+studies.value;block=byNo(street[i].house);wide=false;draw()}
 $('fromAir').onclick=()=>{release();aerialMode=true;draw()}
 $('fromRoad').onclick=()=>{aerialMode=false;wide=false;block=byNo(street[i].house);draw()}
 $('studySlide').oninput=$('studyCheck').onchange=split
 $('studyBack').onclick=()=>dialog.close()
 $('usePose').onclick=()=>{dialog.close();go(sar?(aerialMode?sarAir+roofs.indexOf(block):sarStart+i):aerialMode?(wide?23:roofIndex+roofs.indexOf(block)):i<14?i+9:extraStart+i-14)}
 $('fileReference').onchange=e=>{const file=e.target.files[0];if(!file)return;release();local=URL.createObjectURL(file);draw()}
 dialog.onclose=release
 dialog.showModal();draw()
}

import {insideVisit,visits} from './insideVillage.js'
export function openCollection(E,go,atView=9){
 const album=$('collection'),grid=$('collectionGrid')
 const ratio=1363/936
 grid.replaceChildren()
 const cards=street.map((d,j)=>[d.name,j<14?j+9:extraStart+j-14,streetCamera(j,ratio),streetURL(d),d.marks.length])
 cards.push(...sarViews.map((d,j)=>[d.name,sarStart+j,sarCamera(j,ratio),streetURL(d),d.marks.length]))
 cards.push(...visits.map(([name],j)=>[name,interiorStart+j,insideVisit(j,ratio)]))
 cards.push(...approaches.map((d,j)=>[d.name,surveyStart+j,surveyCam(j,ratio),d.url,0,d]))
 const paint=new Map()
 for(const [j,[title,i,cam,url,n,view]] of cards.entries()){
  const div=document.createElement('div'),b=document.createElement('button'),c=document.createElement('canvas')
  c.width=408;c.height=280
  b.append(c,title+(url?' · '+(view??(i>=sarStart?sarViews[i-sarStart]:street[j])).note:''))
  b.onclick=()=>{album.close();go(i)}
  div.append(b)
  if(url){
   const a=document.createElement('a')
   a.textContent=(view?view.date:i>=sarStart?'August 2024':j?'May 2026':'April 2012')+' · Street View'
   a.target='_blank';a.rel='noopener';a.href=url
   div.append(a,n?'  ·  '+n+' points':'')
  }
  div.dataset.section=view?"3":j<street.length?'0':url?'1':'2'
  grid.append(div)
  paint.set(div,()=>{
    const [p,t,f]=cam,C=new T.PerspectiveCamera(f,ratio,.048,17000)
    C.position.fromArray(p);C.lookAt(...t)
    E.studyFrame(C,c)
  })
 }
 const tabs=[...$('albumTabs').children]
 function section(index){
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',index===j))
   for(const el of grid.children)el.hidden=+el.dataset.section!==index
   album.scrollTop=0
   if(album.open&&!window.IntersectionObserver){for(const div of paint.keys())if(!div.hidden)ready.add(div);if(!job)job=requestAnimationFrame(step)}
 }
 tabs.forEach((b,j)=>b.onclick=()=>section(j))
 section(atView>=surveyStart?3:atView>=sarStart?1:atView>=interiorStart?2:0)
 album.showModal();album.scrollTop=0;$('closeAlbum').onclick=()=>album.close()
 // Draw only the visible rows and a short look-ahead. Queued rows can
 // leave the viewport before their turn during a quick scroll.
 let job=0
 const ready=new Set()
 function step(){
  job=0
  if(!album.open||!ready.size)return
  const div=ready.values().next().value
  ready.delete(div)
  if(!div.hidden)paint.get(div)?.()
  if(!div.hidden){paint.delete(div);observer?.unobserve(div)}
  if(ready.size)job=requestAnimationFrame(step)
 }
 const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{
  if(!album.open)return
  for(const e of entries){
   if(e.isIntersecting&&paint.has(e.target))ready.add(e.target)
   else ready.delete(e.target)
  }
  if(!job&&ready.size)job=requestAnimationFrame(step)
 },{root:album,rootMargin:'300px 0px'}):null
 for(const div of paint.keys())observer?observer.observe(div):ready.add(div)
 if(!observer)job=requestAnimationFrame(step)
 album.onclose=()=>{observer?.disconnect();cancelAnimationFrame(job);grid.replaceChildren();E.request()}
}
