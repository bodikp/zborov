import {stations} from './samples.js'
const $=id=>document.getElementById(id),canvas=$('map'),ctx=canvas.getContext('2d'),img=new Image()
let en=false;try{en=localStorage.getItem('zborov.locale')==='en'}catch{}
const txt=(sk,english)=>en?english:sk
const number=n=>n.toLocaleString(en?'en-US':'sk-SK',{maximumFractionDigits:1})
const state={home:true,road:true,bridge:true,fence:false,original:false,aerial:true,checks:false,before:false,stones:true}
const defs=[['home','#75e0fb','Strechy','Roofs'],['road','#ffbd61','Cesty','Roads'],['bridge','#fff4be','Mosty','Bridges'],['fence','#ff98bd','Ploty a zábradlia','Fences and rails'],['original','#fff','Pôvodná mapa','Source map'],['aerial','#93d6ae','Snímka','Aerial'],['checks','#abf0a8','Merania','Samples'],['before','#ffb778','Strechy v14','v14 roofs'],['stones','#67e5ee','Náhrobky','Markers']]
const named={'50952090':['Kostol sv. Žofie','St Sophia’s Church'],'50952056':['Šerédyho kaštieľ','Šerédy manor'],'51103422':['Kostol sv. Margity','St Margaret’s Church'],'51103425':['Kaplnka sv. Anny','St Anne’s Chapel'],'51103464':['Šarišská 249/9','Šarišská 249/9']}
const photos={'51103388':119,'51103464':120,'50952090':118,'51103422':117,'51103425':117,'50952056':93}
const burialNames=[['Obecný cintorín','Municipal cemetery'],['Vojenský cintorín','Military cemetery'],['Židovský cintorín','Jewish cemetery']]
const burialKeys=['55640292','171646405','55639671']
const burialViews=[189,191,192]
const quick=['d0','c60335229','b51103388','b51103464','b51103422','b50952090']
const bridgeName={'60335229':['Most pri Hlavnej','Hlavná bridge'],'277881848':['Lávka pri námestí','Square footbridge'],'813095838':['Most pri Šarišskej','Šarišská bridge'],'813095843':['Most na ulici SNP','SNP bridge'],'1574826644':['Zákutie','Zákutie']}
const roadTypes={path:['Chodník','Path'],track:['Poľná cesta','Track'],steps:['Schody','Steps'],footway:['Chodník','Footpath'],residential:['Miestna cesta','Residential street'],primary:['Hlavná cesta','Main road'],secondary:['Cesta II. triedy','Secondary road'],tertiary:['Cesta III. triedy','Local road'],service:['Prístupová cesta','Access road']}
const shortLabel=f=>f.type==='d'?txt(...burialNames[f.id]):f.type==='b'?named[f.k]?txt(...named[f.k]):f.n?[f.n,f.num].filter(Boolean).join(' '):txt('Stavba','Building')+' '+f.k:f.type==='c'?bridgeName[f.k]?txt(...bridgeName[f.k]):(f.w<3?txt('Lávka','Footbridge'):txt('Most','Bridge'))+' '+(f.id+1):f.n||txt(...(roadTypes[f.t]||['Cesta','Road']))
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const bounds=p=>{const x=p.map(q=>q[0]),z=p.map(q=>q[1]);return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}

let W,H,DPR,X=148,Y=155,Z=8,pending=false,db,sel,mode='c',subset=[],all,byKey
let grounds=[],engine='sun'
function renderPair(source){
 engine=source
 $('pathtrace').setAttribute('aria-pressed',String(source==='sun'))
 $('realtime').setAttribute('aria-pressed',String(source==='raster'))
 if(sel?.type==='d')$('still').src='media/'+source+'/'+(burialViews[sel.id]-68)+'.webp'
}
$('pathtrace').onclick=()=>renderPair('sun')
$('realtime').onclick=()=>renderPair('raster')
let types=['b','r','c','d'],labels=['homes','streets','spans','yards']
const show=()=>{if(!pending){pending=true;requestAnimationFrame(paint)}}
const tiles=new Map(),visibleTiles=new Set()
function photo(){
 ctx.drawImage(img,-1000,-900,2000,2304)
 if(Z<2.15)return
 const size=153.6
 visibleTiles.clear()
 const left=Math.max(0,Math.floor((X-W/Z/2+988)/size)),right=Math.min(12,Math.floor((X+W/Z/2+988)/size))
 const top=Math.max(0,Math.floor((Y-H/Z/2+868)/size)),bottom=Math.min(14,Math.floor((Y+H/Z/2+868)/size))
 for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
  const k=i+'-'+j
  visibleTiles.add(k)
  let tile=tiles.get(k)
  if(!tile){tile=new Image();tile.decoding='async';tile.onload=show;tile.src='media/survey/'+k+'.webp';tiles.set(k,tile)}
  if(tile.complete&&tile.naturalWidth)ctx.drawImage(tile,i*size-988,j*size-868,size+.02,size+.02)
 }
 for(let k of tiles.keys())if(tiles.size>25&&!visibleTiles.has(k))tiles.delete(k)
}
function path(p,color,width,closed=false,fill){
 ctx.beginPath();for(let q of p)ctx.lineTo(q[0],q[1])
 if(closed)ctx.closePath()
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 ctx.lineWidth=width/Z;ctx.strokeStyle=color;ctx.stroke()
}
function drawRoad(r,c,hot){
 let A=[],B=[],p=r.p
 for(let i=0;i<p.length;i++){
  let u=p[Math.max(0,i-1)],v=p[Math.min(i+1,p.length-1)],x=v[0]-u[0],y=v[1]-u[1],l=Math.max(.0001,Math.hypot(x,y))
  let w=(r.W[Math.max(0,i-1)]+r.W[Math.min(r.W.length-1,i)])/4
  A.push([p[i][0]-w*y/l,p[i][1]+w*x/l]);B.push([p[i][0]+w*y/l,p[i][1]-w*x/l])
 }
 if(!hot&&Z<1.1){path(p,c,Math.max(.65,r.W[0]*Z));return}
 if(hot){path(A.concat([...B].reverse()),c,0.5,true,c+'38');ctx.setLineDash([.45,.45]);path(p,c,1.25);ctx.setLineDash([])}
 path(A,c,hot?2.5:1.5);path(B,c,hot?2.5:1.5)
}
function paint(){
 pending=false
 if(!db||!img.naturalWidth||!W||!H)return
 ctx.setTransform(DPR,0,0,DPR,0,0)
 ctx.fillStyle='#2a4037';ctx.fillRect(0,0,W,H)
 ctx.translate(W*.5,H*.5);ctx.scale(Z,Z);ctx.translate(-X,-Y)
 ctx.lineCap='round';ctx.lineJoin='round'
 if(state.aerial){photo();ctx.fillStyle='rgba(8,26,24,.17)';ctx.fillRect(-1000,-900,2000,2304)}
 let lo=X-W/(2*Z)-15,hi=X+W/(2*Z)+15,top=Y-H/(2*Z)-15,bt=Y+H/(2*Z)+15
 if(state.original){
  ctx.setLineDash([5/Z,4/Z])
  for(const rec of db.originalNetwork)path(rec.p,'#fff',1.6)
  ctx.setLineDash([])
  for(const rec of db.originalNetwork)for(let q of rec.parts)path(q,'#f98565',3.6)
 }
 for(let f of all){
  let [a,b,c,d]=f.bounds;if(a>hi||b>bt||c<lo||d<top)continue
  ctx.globalAlpha=f===sel?1:Z>1?.8:.64
  if(mode!=='d'&&state.before&&f.type==='b'&&db.previous[f.k]){
   ctx.setLineDash([6/Z,4/Z]);path(db.previous[f.k][1],'#ffc078',f===sel?3:1.6,true);ctx.setLineDash([])
  }
  if(state.original&&f.src){
   ctx.setLineDash([5/Z,4/Z]);path(f.src,'#ffffff',1.6,f.type==='b');ctx.setLineDash([])
  }
  if(f.type==='r'&&state.road)drawRoad(f,defs[1][1],f===sel)
  if((f.type==='b'&&state.home)||(f.type==='c'&&state.bridge)){
   const color=f.type==='b'?defs[0][1]:defs[2][1]
   if(f===sel)path(f.p,'#132322a6',5,true)
   path(f.p,color,f===sel?2.8:Z>1?1.7:1,true,color+(f===sel?'30':'12'))
  }
 }
 ctx.globalAlpha=1
 if(state.fence)for(let p of db.posts)if(p[0][0]>lo-50&&p[0][0]<hi+50&&p[0][1]>top-50&&p[0][1]<bt+50)path(p,defs[3][1],2.3)
 if(mode==='d'){
  for(let f of grounds){
   if(f!==sel&&sel.id===2)continue
   path(f.p,'#1c2b2a',3.9,true);path(f.p,'#b5f6be',2.25,true)
   if(!state.stones)continue
   for(let [x,z,w,d,a,t]of f.shapes){
    const c=Math.cos(a),s=Math.sin(a)
    path([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w*c/2+v*d*s/2,z-u*w*s/2+v*d*c/2]),t===1?'#ffedb6':'#60e1f1',Z>5?1.5:1,true)
   }
  }
 }
 if(state.checks&&sel&&mode!=='d'){
  const scale=Math.min(3.8,Math.max(1.1,Z*(sel.W ? .51 : .185)))
  stations(sel,(x,y,kind)=>{
   if(x<lo||x>hi||y<top||y>bt)return
   ctx.fillStyle=['#e7e8e0','#ff9276','#9afaac'][kind]
   ctx.strokeStyle='#10231f';ctx.lineWidth=1/Z
   ctx.beginPath();ctx.arc(x,y,scale/Z,0,Math.PI*2);ctx.fill();ctx.stroke()
  })
 }
 if(sel&&Z<.95){const [a,b,c,d]=sel.bounds;ctx.beginPath();ctx.arc((a+c)/2,(b+d)/2,12/Z,0,7);ctx.strokeStyle='#fff';ctx.lineWidth=2.2/Z;ctx.stroke()}
 let units=[.5,1,2,5,10,20,50,100,200,500,1000].filter(n=>n*Z<Math.min(132,W*.28)).pop()||.5
 $('mapScale').style.width=(units*Z)+'px';$('mapScale').textContent=number(units)+' m'
}
function resize(){W=canvas.clientWidth;H=canvas.clientHeight;DPR=Math.min(2.5,devicePixelRatio||1);canvas.width=W*DPR;canvas.height=H*DPR;show()}
function frame(b){
 const [a,y,c,d]=b;X=(a+c)*.5;Y=(y+d)*.5
 Z=Math.min(45,W/Math.max(26,c-a+Math.max(12,(c-a)*.33)),H/Math.max(30,d-y+Math.max(13,(d-y)*.55)))
 if(W<720&&Z>2){Z*=.88;Y-=26/Z}
 show()
}
function camera(){frame(sel.bounds)}
function reset(){X=-4;Y=230;Z=Math.min(W/2010,H/2240);show()}
function zoom(k,p=[W/2,H/2]){
 let z=Math.min(65,Math.max(.105,Z*k))
 X+=(p[0]-.5*W)*(1/Z-1/z);Y+=(p[1]-.5*H)*(1/Z-1/z);Z=z;show()
}
function choosePoint(point){
 const x=X+(point[0]-W/2)/Z,z=Y+(point[1]-H/2)/Z
 let best=1e4,winner
 for(const f of all){
  if(f.type==='d'||!state[{b:'home',c:'bridge',r:'road'}[f.type]])continue
  let [a,b,c,d]=f.bounds,s=12/Z+6
  if(a>x+s||c<x-s||b>z+s||d<z-s)continue
  let dist=Infinity,interior=false
  for(let j=0;j<f.p.length;j++){
   const [u,v]=f.p[j],[A,B]=f.p[(j+1)%f.p.length]
   if(j===f.p.length-1&&f.type==='r')break
   if((v>z)!==(B>z)&&x<(A-u)*(z-v)/(B-v)+u)interior=!interior
   const dx=A-u,dz=B-v,t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/Math.max(1e-8,dx*dx+dz*dz)))
   const gap=Math.hypot(x-u-dx*t,z-v-dz*t)
   dist=Math.min(dist,gap-(f.type==='r'?f.W[j]/2:0))
  }
  if(f.type!=='r'&&interior)dist=f.type==='c'?-8:-5
  if(dist*Z<14&&dist<best){best=dist;winner=f}
 }
 if(winner)select(winner,false)
}
let pointers=new Map(),tap
const local=e=>{const a=canvas.getBoundingClientRect();return [e.clientX-a.left,e.clientY-a.top]}
const gesture=()=>{let [a,b]=pointers.values();return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[...a,1]}
canvas.onpointerdown=e=>{if(!db)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));tap=pointers.size===1?local(e):null}
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 const previous=gesture(),q=local(e);pointers.set(e.pointerId,q)
 if(tap&&Math.hypot(tap[0]-q[0],tap[1]-q[1])>5)tap=null
 const now=gesture()
 X-=(now[0]-previous[0])/Z;Y-=(now[1]-previous[1])/Z
 if(previous[2]&&now[2])zoom(now[2]/previous[2],now);else show()
}
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);tap=null}
canvas.onpointerup=e=>{if(tap&&pointers.size===1)choosePoint(local(e));pointers.delete(e.pointerId);tap=null}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),local(e))}
canvas.ondblclick=e=>zoom(1.9,local(e))
$('plus').onclick=()=>zoom(1.55);$('minus').onclick=()=>zoom(1/1.55);$('home').onclick=camera;$('whole').onclick=reset
const reasons={
 joined:['Spoločná strecha alebo prístavba.','Shared roof or annex.'],
 clearance:['Úzky priechod pri budove.','Narrow clearance beside a building.'],
 footprint:['Obrys sa výrazne líši od mapy.','The outline differs substantially from the map.'],
 loss:['Zhoda s leteckou snímkou klesla.','The aerial match decreased.'],
 green:['Na okraji prevláda zeleň.','Green pixels occur frequently along the edge.'],
 weak:['Aspoň polovica profilov má slabý kontrast.','At least half the profiles have low contrast.'],
 vary:['Výsledok závisí od miesta merania.','The match varies with sample position.'],
 offset:['Na mnohých miestach je výrazná hrana ďalej ako 60 cm.','Many visible edges fall outside 60 cm.'],
 mixed:['Zhoda je len čiastočná.','The two passes show partial agreement.'],
 stable:['Obe merania majú výraznú zhodu.','Both passes show strong agreement.']
}
function summary(f){
 const box=$('crosscheck')
 box.hidden=f.type==='d'
 if(box.hidden)return
 const [hits,dim,green,reason]=db.review[f.key]
 box.textContent=txt('Iné body na tej istej snímke','Other points in the same image')+' · '+number(100*hits/f.v[1])+' %. '+txt(...reasons[reason])
 if(!f.v[0])box.textContent+=txt(' Polohu treba overiť ďalším zdrojom.',' Check the placement against another source.')
}
function auditFile(){
 const rows=['feature,way,grade,samples,match,second_hits,low_contrast,green,reason']
 for(const f of all){
  if(f.type==='d')continue
  rows.push([f.key,f.k,['review','partial','strong'][f.v[0]],f.v[1],f.v[2],...db.review[f.key]].join(','))
 }
 $('download').href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}))
}
function navigator(){

 subset=all.filter(f=>f.type===mode&&(!$('uncertain').checked||!f.v[0]))
 const pick=$('pick');pick.replaceChildren()
 for(let i=0;i<subset.length;i++){
  const f=subset[i]
  const opt=document.createElement('option');opt.value=f.key;opt.textContent=shortLabel(f)+(mode==='r'?' · '+(f.id+1):'');pick.append(opt)
 }
}
function select(f,reframe=true,preserve=false){
 if(!f)return
 const changed=f.type!==mode
 sel=f;mode=f.type
 $('uncertain').parentElement.hidden=mode==='d';if(mode==='d')$('uncertain').checked=false
 if(!preserve&&f.v[0]&&$('uncertain').checked)$('uncertain').checked=false
 if(changed||!subset.includes(f))navigator()
 for(let i=0;i<types.length;i++)$(labels[i]).setAttribute('aria-pressed',String(mode===types[i]))
 $('pick').value=f.key;$('list').replaceChildren();$('find').value=''
 if(reframe&&mode==='d')camera()
 if(reframe&&mode!=='d'){
  const key={b:'home',r:'road',c:'bridge'}[mode]
  state[key]=true;$(key+'Layer').checked=true;camera()
 }
 $('key').hidden=mode==='d'||!state.checks
 $('checksLayer').parentElement.hidden=mode==='d'
 $('beforeLayer').parentElement.hidden=mode==='d'
 $('stonesLayer').parentElement.hidden=mode!=='d'
 $('renderers').hidden=$('preview').hidden=mode!=='d'
 let [level,n,hit,res]=f.v
 const unit=v=>number(v)+' m'
 $('name').textContent=shortLabel(f);$('counter').textContent=(subset.indexOf(f)+1)+' / '+number(subset.length)
 const detail=mode==='d'?txt('Pohrebisko','Burial ground'):mode==='b'?txt('Budova','Building'):mode==='c'?txt('Most alebo lávka','Bridge or footbridge'):txt('Úsek','Section')+' '+(f.id+1)
 $('tag').textContent=detail
 $('signal').style.setProperty('--level',['#f59b76','#f5d486','#84d6ad'][level])
 $('signal').textContent=[txt('Na kontrolu','Needs review'),txt('Čiastočná zhoda','Partial match'),txt('Výrazná zhoda hrán','Strong edge match')][level]
 const stat=(v,t)=>'<div><b>'+v+'</b><small>'+t+'</small></div>'
 let extra=mode==='c'?stat(unit(f.w),txt('Šírka mostovky','Deck width')):mode==='r'?stat(unit(f.l),txt('Dĺžka úseku','Section length')):stat(number(n),txt('Profily strechy','Roof profiles'))
 $('stats').innerHTML=extra+stat(Math.round(hit*100)+' %',txt('Zhoda hrán do 0,6 m','Edges within 0.6 m'))
 $('blurb').textContent=mode==='c'?(f.ways.length>1?txt('Vozovka aj oba chodníky vedú po spoločnej mostovke.','The road and both sidewalks share one deck.'):txt('Dĺžka modelu vrátane napojenia na brehy je ','The modeled span including landings is ')+unit(f.l)+'.')+(f.h==='partial'?txt(' Časť okrajov je zakrytá.',' Part of the outline is obscured.'):''):mode==='r'?txt('Šírka úseku v modeli je ','Modeled width of this section is ')+unit(Math.min(...f.W))+' – '+unit(Math.max(...f.W))+'.':f.group?txt('Časť pôdorysu je pod spoločnou strechou susedného domu.','Part of the footprint shares a roof with its neighbor.'):({fit:txt('Polohu sme spresnili podľa leteckej snímky.','Position adjusted against the aerial image.'),map:txt('Poloha vychádza z mapy. Presah strechy je odhad.','The wall follows the mapped footprint. Roof overhang is estimated.'),landmark:txt('Samostatný model podľa pôdorysu a fotografií.','Individually modeled from the plan and photographs.'),custom:txt('Samostatný model podľa snímok zhora aj z ulice.','Individually modeled using aerial and street views.'),join:txt('Prístavba je napojená na susednú stavbu.','An annex adjoins the neighboring building.')})[f.why]
 if(mode==='d'){
  $('signal').style.setProperty('--level','#e4ce9d')
  $('signal').textContent=txt('Odhad podľa snímok','Estimated from imagery')
  $('stats').innerHTML=stat(number(f.shapes.length),txt('Skupiny kameňov v modeli','Modeled stone groups'))+stat(number(Math.round(f.area))+' m²',txt('Mapovaná plocha','Mapped area'))
  $('blurb').textContent=txt(...[
    ['Modrou sú vyznačené skupiny pomníkov podľa leteckej snímky. Počet kameňov nie je počtom hrobov.','Cyan marks groups of monuments estimated from above. A group can represent several graves.'],
    ['Štyri polia, živý plot, pamätný kríž a drevená zvonica. Umiestnenie jednotlivých krížov je približné.','Four fields, hedge, memorial cross and timber bell tower. The positions of individual crosses are approximate.'],
    ['Na čistine vidno len časť náhrobkov. Pod korunami stromov sme ďalšie kamene nedopĺňali.','Only the stones visible in the clearing are represented. Other stones may be hidden under the trees.']
  ][f.id])
  const view=burialViews[f.id]
  renderPair(engine);$('still').alt=shortLabel(f)
  $('preview').href='./#2026/village-'+view
 }
 summary(f)
 const old=mode==='b'&&db.previous[f.k]
 $('trend').hidden=!old
 if(old){
  const loss=old[0]-hit
  $('trend').textContent=txt('Zhoda vo verzii 14','Match in version 14')+'  '+number(old[0]*100)+' %'+(Math.abs(loss)<.0001?txt(' · bez zmeny',' · unchanged'):'  →  '+number(hit*100)+' %')
  if(loss>.15001)$('blurb').textContent+=txt(' Zhoda s leteckou snímkou klesla o vyše 15 percentuálnych bodov.',' The aerial match fell by more than 15 percentage points.')
 }
 const links=$('links');links.replaceChildren()
 function link(url,name){let a=document.createElement('a');a.href=url;a.textContent=name;if(url.startsWith('https')){a.target='_blank';a.rel='noopener'}links.append(a)}
 if(mode==='d'){
   link('./#2026/village-'+burialViews[f.id],txt('Otvoriť v 3D','Open in 3D'))
   if(!f.id)link('./#2026/village-190',txt('Na chodníku','At path level'))
   link(['https://www.virtualnycintorin.sk/en/cintorin/2033','https://kriegsgraeberstaetten.volksbund.de/friedhof/zborov','https://cdp.jewishgen.org/eastern-europe/slovakia/zborov'][f.id],txt('Zdroj','Source'))
 }
 if(f.k==='51103590')link('atlas.html#d0',txt('Cintorín','Cemetery'))
 if(photos[f.k])link('compare.html#'+photos[f.k],txt('Porovnať s 3D','Compare with 3D'))
 if(f.links?.length)$('blurb').textContent+=txt(' Šírka je zúžená pri budove.',' The route narrows beside a building.')
 if(f.gaps?.length){
  $('blurb').textContent+=txt(' Priebeh sa miestami líši od pôvodnej mapy.',' Part of this route differs from the source map.')
  const b=document.createElement('button')
  b.textContent=txt('Zobraziť odchýlku','Show offset')
  b.onclick=()=>{
   state.original=true;$('originalLayer').checked=true
   frame(bounds(db.originalNetwork.filter(o=>f.gaps.includes(o.k)).flatMap(o=>o.parts).flat()))
  }
  links.append(b)
 }
 if(f.type==='b'&&f.iou<.53&&!f.group)$('blurb').textContent+=txt(' Obrys strechy sa výrazne líši od pôdorysu v mape.',' The roof outline differs substantially from the mapped footprint.')
 for(let k of new Set([f.k,...(f.origin||f.ways||[])]))link('https://www.openstreetmap.org/way/'+k,'OSM '+k)
 history.replaceState(null,'','#'+f.key);show()
}
const next=i=>select(subset[(subset.indexOf(sel)+i+subset.length)%subset.length])
$('prev').onclick=()=>next(-1);$('next').onclick=()=>next(1)
$('pick').onchange=e=>select(byKey[e.target.value])
$('uncertain').onchange=()=>{navigator();select(subset[0],true,true)}
for(let i=0;i<types.length;i++)$(labels[i]).onclick=()=>{
 mode=types[i];if(mode==='d')$('uncertain').checked=false;navigator()
 let f=subset.find(q=>q.key===['b51103388','r0','c60335229','d0'][i])||subset[0];select(f)
}
function search(){
 const term=norm($('find').value.trim()),list=$('list');list.replaceChildren()
 if(!term)return
 let candidates=all.filter(f=>norm([shortLabel(f),f.k,f.n,f.num,f.key,...(f.origin||[])].filter(Boolean).join(' ')).includes(term))
 candidates.sort((a,b)=>Number(norm(shortLabel(b))===term)-Number(norm(shortLabel(a))===term))
 for(let f of candidates.slice(0,24)){
  const b=document.createElement('button')
  b.textContent=shortLabel(f)+(f.type==='r'?' · '+(f.id+1):'')
  b.onclick=()=>select(f);list.append(b)
 }
 if(!candidates.length){let div=document.createElement('div');div.textContent=txt('Bez výsledkov','No results');list.append(div)}
}
$('find').oninput=search;$('find').onkeydown=e=>{if(e.key==='Enter')$('list').querySelector('button')?.click();if(e.key==='Escape')$('list').replaceChildren()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#hints'))$('list').replaceChildren()})
canvas.onkeydown=e=>{if(e.key==='+'||e.key==='=')zoom(1.5);if(e.key==='-')zoom(.65);if(e.key==='ArrowRight')next(1);if(e.key==='ArrowLeft')next(-1)}
function translate(){
 document.documentElement.lang=en?'en':'sk'
 $('download').textContent=txt('Stiahnuť všetky merania','Download all checks')+' · CSV'
 document.title='Zborov · '+txt('Kontrola geometrie','Geometry review')
 const strings={yards:['Cintoríny','Cemeteries'],date:['Ortofoto 2025','Aerial 2025'],language:['EN','SK'],world:['3D obec','3D village'],mGallery:['Porovnania','Comparisons'],homes:['Budovy','Buildings'],streets:['Cesty','Roads'],spans:['Mosty','Bridges'],review:['Na kontrolu','Review only'],how:['Ako čítať mapu','Reading this map'],north:['S','N'],
 note:['Porovnávame model obce z roku 2026 s leteckými snímkami z roku 2025. Priblížte mapu a ťuknite na budovu, cestu alebo most. Modrá čiara sleduje strechu modelu. Okraje ciest sú približné, najmä na križovatkách. Prerušovaná biela čiara ukazuje východiskový pôdorys alebo os trasy.','Compare the 2026 model with 2025 aerial imagery. Zoom in and tap a building, road or bridge. Blue traces the projected 3D roof. Road margins are approximate, especially at junctions. Dashed white lines show the original footprint or route.'],
 sources:['Percento vyjadruje podiel profilov, v ktorých sa výrazná hrana na snímke našla do 60 cm od obrysu modelu. Stromy, tiene a posun vysokých striech môžu výsledok skresliť. Nejde o geodetické meranie. Na kontrolu sú označené aj napojenia stavieb a úzke priechody.','The percentage counts sampled profiles with a strong image edge within 60 cm of the modeled outline. Trees, shadows and roof displacement can affect it. This is an image comparison, without survey-grade accuracy. Building joins and narrow clearances are flagged for review too.']}
 strings.previousText=['Prerušovaná oranžová čiara ukazuje strechy pred úpravou. Porovnanie je dostupné pre 1 610 pôvodných budov. Medzi prípady na kontrolu patria aj poklesy zhody o viac ako 15 percentuálnych bodov.','Dashed amber lines show the previous roof outlines. The comparison covers 1,610 buildings. A decline of more than 15 percentage points also puts a building on the review list.']
 strings.keyText=['Vrstva Merania zobrazuje kontrolné body na zvolenom objekte. Zelená znamená zhodu do 60 cm, oranžová väčšiu odchýlku a sivá slabý kontrast. Vo vrstve Pôvodná mapa sú oranžovou zvýraznené časti pôvodných trás vzdialené viac ako 2,5 m od siete modelu.','Samples shows checks on the selected object. Green indicates a match within 60 cm, orange a larger offset and grey weak contrast. The Source map layer highlights original paths more than 2.5 m from the model network in orange.']
 for(let [k,v] of Object.entries(strings))$(k).textContent=txt(...v)
 $('key').innerHTML='<span style="color:#9afaac">●</span> '+txt('do 60 cm','≤60 cm')+'　<span style="color:#ff9276">●</span> '+txt('nad 60 cm','>60 cm')+'　<span style="color:#e7e8e0">●</span> '+txt('slabý kontrast','weak contrast')
 $('find').placeholder=txt('Ulica, číslo alebo ID','Street, number or ID')
 for(let [k,s,e] of [['map','Letecká snímka a model','Aerial image and model'],['pick','Výber objektu','Select a feature'],['find','Hľadať','Search'],['plus','Priblížiť','Zoom in'],['minus','Oddialiť','Zoom out'],['home','Zamerať výber','Fit selection'],['whole','Celá obec','Whole village'],['prev','Predchádzajúci','Previous'],['next','Nasledujúci','Next']]){
  $(k).title=txt(s,e);$(k).setAttribute('aria-label',txt(s,e))
 }
 $('legend').replaceChildren()
 for(let [key,color,sk,english] of defs){
  const label=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox';box.id=key+'Layer';box.checked=state[key];box.onchange=()=>{state[key]=box.checked;if(key==='checks')$('key').hidden=!box.checked;show()}
  label.style.setProperty('--c',color);label.append(box,txt(sk,english));$('legend').append(label)
 }
 $('places').replaceChildren()
 for(let k of quick){
  let b=document.createElement('button');b.textContent=shortLabel(byKey[k]);b.onclick=()=>select(byKey[k]);$('places').append(b)
 }
 const count=all.filter(f=>f.type!=='d'&&!f.v[0]).length
 $('download').title=number(count)+' '+txt('na kontrolu','needing review')
 navigator()
}
$('language').onclick=()=>{en=!en;try{localStorage.setItem('zborov.locale',en?'en':'sk')}catch{}translate();select(sel,false)}
async function init(){
 img.src='media/atlas25.jpg'
 let [r,second]=await Promise.all([fetch('media/audit.json'),fetch('media/review.json'),img.decode()])
 if(!r.ok)throw Error(r.status)
 db=await r.json()
 if(!second.ok)throw Error(second.status)
 db.review=(await second.json()).features
 const items=Object.entries(db.buildings).map(([k,v])=>({...v,k,key:'b'+k,type:'b'}))
 items.sort((a,b)=>a.n&&b.n?(a.n.localeCompare(b.n,'sk')||+a.num- +b.num):Number(!!b.n)-Number(!!a.n))
 all=[...items,...db.roads.map((v,i)=>({...v,id:i,key:'r'+i,type:'r'})),...db.bridges.map((v,i)=>({...v,id:i,key:'c'+v.k,type:'c'}))]
 grounds=burialKeys.map((k,id)=>{
  const p=db.sites.areas[k]
  const area=Math.abs(p.reduce((t,[x,y],i)=>t+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)/2)
  return {p,area,id,k,key:'d'+id,type:'d',shapes:db.sites.plots.filter(r=>r[5]===id),v:[1,0,0,null]}
 })
 all.push(...grounds)
 auditFile()
 byKey=Object.fromEntries(all.map(f=>[f.key,f]))
 for(let f of all)f.bounds=bounds(f.p)
 new ResizeObserver(resize).observe(canvas)
 resize();translate();select(byKey[location.hash.slice(1)]||byKey.c60335229)
 window.addEventListener('hashchange',()=>select(byKey[location.hash.slice(1)]||byKey.c60335229))
 $('attention').hidden=true
}
init().catch(e=>{$('attention').textContent=txt('Mapu sa nepodarilo načítať. Skúste znova.','The map could not load. Please reload.');console.error(e)})
