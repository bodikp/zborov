import visitPlan from './visit-plan.json' with {type:'json'}
import {mixComparison} from '../renderer/comparison.js';
import {motionPad} from '../renderer/navigation.js'
import {touchPreference} from './input.js'
import {arrival} from './streetTour.js'
import {homestead} from '../../assets/scenes/homestead.js'
import {openStudy,walkIndex,interiorStart,openCollection,sarStart,sarWalk} from './streetUI.js'
import faces from './faces.json'
import {drawPlan} from './plan.js'
import {history as sources,byView,inventoryURL,thaly} from './history.js'
import {gate,level as portalFloor} from './geography.js'
import {names,places} from './fortress.js'
import {init,views,tours,route} from './engine.js'
import * as T from 'three'
const $=id=>document.getElementById(id)
const icons={
 prev:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',down:'<path d="M5 9l7 7 7-7"/>',
 leaf:'<path d="M21 3c-6 2-13-.8-16 7-3 10 10 12 14 4 1.7-4 1-7 2-11Z M3 21 15 9"/>',
 cloud:'<circle cx="4" cy="10" r="1.2"/><circle cx="11" cy="5" r="1.2"/><circle cx="19" cy="9" r="1.2"/><circle cx="11" cy="13" r="1.2"/><circle cx="7" cy="19" r="1.2"/><circle cx="17" cy="17" r="1.2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 map:'<path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zm6-2v15m6-12v15"/>',
 split:'<path d="M10 4H4a1 1 0 00-1 1v14a1 1 0 001 1h6m4 0h6a1 1 0 001-1V5a1 1 0 00-1-1h-6M12 2v20M4 14l3-3 4 5m2-1 3-3 4 4"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 rise:'<path d="M12 20V4m-7 7 7-7 7 7"/>',sink:'<path d="M12 4v16m-7-7 7 7 7-7"/>',
 fastMotion:'<path d="m4 5 7 7-7 7m9-14 7 7-7 7"/>',
 home:'<path d="M3 11l9-8 9 8m-16-1v10h5v-6h4v6h5V10"/>',
 fly:'<path d="m3 10 18-7-7 18-3-8-8-3Zm8 3L21 3"/>',
 walk:'<circle cx="13.5" cy="4" r="2"/><path d="M5 13l2-4 5-1 4 4h3M12 8l-2 6 5 3 1.5 5M4 21l4-3 2-4"/>',
 close:'<path d="M5 5l14 14M5 19L19 5"/>',expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 eye:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 cross:'<circle cx="12" cy="12" r="7"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/>',
 tune:'<path d="M2 6h5m4 0h11M2 12h12m4 0h4M2 18h7m4 0h9"/><circle cx="9" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="11" cy="18" r="2"/>'
}
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[e.dataset.icon]+'</svg>'))
const show=(s,b)=>$(s).toggleAttribute('hidden',!b),flag=(s,b)=>{$(s).classList.toggle('selected',b);$(s).setAttribute('aria-pressed',b)},on=(s,f)=>$(s).onclick=f
let running=false,study=-1
on('benchRun',()=>E.stopTest())
on('bench',async()=>{
 if(busy||running)return
 endReview()
 if(year!==1680)await era(1680)
 toggle()
 if($('drawbridge').getAttribute('aria-pressed')==='true')$('drawbridge').click()
 running=true
 show('benchRun',true);document.body.classList.add('measuring')
 E.benchmark(r=>{
  running=false;show('benchRun',false);document.body.classList.remove('measuring')
  $('trialText').textContent=r?r.frames+' intervals · '+r.median.toFixed(1)+' ms median · '+r.p95.toFixed(1)+' ms p95 · '+r.stalls+' over 100 ms':'Test stopped.'
  toggle('settings')
  $('trialText').scrollIntoView({block:'nearest'})
 })
})
const comparisons=[[1680,1],[1955,1],[2026,1],[1680,2],[2026,3],[1680,13],[1680,26],[1680,23],[1680,28],[1955,9],[1680,0],[2026,8]]
const displays=['light','balanced','crisp']
function displayQuality(k){
 if(k!==E.settings.profile)E.quality('profile',k)
 for(const id of displays)flag(id+'Display',id===k)
}
for(const key of displays)on(key+'Display',()=>displayQuality(key))
const effects={sky:'Shelter from the sky',bounce:'Reflected sunlight',cascade:'Fine sun shadows',contact:'Contact shadows',reflections:'Sky and room reflections',detail:'Surface and craft detail',woodland:'Near trees and undergrowth',still:'Refine still views'}
for(const [key,label]of Object.entries(effects)){
 const button=document.createElement('button')
 button.className='setting';button.id='fx-'+key;button.textContent=label
 $('lightOptions').append(button)
 button.onclick=()=>{
   let v=!E.settings[key]
   if(key==='still')button.textContent=label
   if(E.settings.original)grade(false)
   button.setAttribute('aria-pressed',v);E.quality(key,v)
 }
}
function grade(before){
 flag('plain',before);flag('grade',!before);flag('reviewA',before);flag('reviewB',!before)
 if(E.settings.original!==before)E.quality('original',before)
}
function endReview(){
 study=-1;show('review',false)
}
async function seekStudy(i){
 if(busy)return
 study=(i+comparisons.length)%comparisons.length
 const [n,v]=comparisons[study]
 toggle()
 if(n!==year)await era(n)
 go(v,true,true)
 $('reviewCount').textContent=num(study+1)+' / 12'
 show('review',true)
}
on('plain',()=>grade(true));on('grade',()=>grade(false))
on('reviewA',()=>grade(true));on('reviewB',()=>grade(false))
on('reviewStart',()=>{grade(false);seekStudy(0)})
on('endReview',()=>{endReview();grade(false);resetText()})
on('nextStudy',()=>seekStudy(study+1));on('previousStudy',()=>seekStudy(study-1))
window.addEventListener('slowgraphics',()=>{
 $('fx-still').setAttribute('aria-pressed','false')
 $('fx-still').textContent='Refine still views · paused for speed'
 if(E&&!running&&!walking)resetText()
})
window.addEventListener('lightframe',e=>{
 if(!E)return
 const m=e.detail,{field,supported,original}=E.settings
 const format=m.buffer.join(' × ')+' px'+(E.settings.samples?' · '+E.settings.samples+'× MSAA':'')
 const label=format+' · Fixed during motion'
 if($('motionNote').textContent!==window.siteText(label))$('motionNote').textContent=label
 const text=[E.settings.lite?'Basic lighting':original?'Original':field, E.settings.lite?'Reduced shaders':m.software?'Software graphics':'WebGL 2',supported?m.samples?m.samples+' still samples':'Live':'Basic resolve',
 m.frames>3?m.frames+' motion frames · '+m.median.toFixed(1)+' ms median · '+m.tail.toFixed(1)+' ms p95':'',m.memory.geometries+' geometries · '+m.memory.textures+' textures',m.issue].filter(Boolean).join(' · ')
 if($('lightReadout').textContent!==window.siteText(text))$('lightReadout').textContent=text
})
const num=n=>String(n).padStart(2,'0')
let rapid=false,noticeTimer
window.addEventListener('travelmsg',e=>toast(e.detail))
function toast(msg,gate=false){
 clearTimeout(noticeTimer)
 $('notice').firstElementChild.textContent=msg;show('atGate',gate);show('notice',true)
 noticeTimer=setTimeout(()=>show('notice',false),gate?6000:3400)
}
function acceptPose(status){
 if(!status||lab)return
 walking=status.walking
 if(status.hover)toast('No floor here in this year. Flying at the same spot.')
 else if(status.moved>0)toast('Moved '+status.moved.toFixed(1)+' m to clear the structure.')
 else if(status.moved<0)toast('This spot is blocked. Choose a nearby view.',true)
}
function fromGate(){
 village=-1
 toggle();endReview();show('notice',false)
 if($('drawbridge').getAttribute('aria-pressed')==='true'){$('drawbridge').setAttribute('aria-pressed','false');E.bridge(false)}
 tour=1;auto=false;paused='';walking=E.startGate();resetText()
 if(!walking)toast('The gate is blocked.')
}
on('startGate',fromGate);on('atGate',fromGate)
for(const control of document.querySelectorAll('.motion,#stick,#stage')){
 for(const key of ['contextmenu','selectstart','dragstart'])control.addEventListener(key,e=>e.preventDefault())
}
$('run').addEventListener('pointerdown',e=>{if(e.pointerType==='touch')e.preventDefault()})
on('run',()=>{rapid=!rapid;flag('run',rapid);E.boost(rapid)})
import {openAtlas} from './streetAtlas.js'
import {surveyStart} from './streetUI.js'
import {destinations,atlasStart,memorialStart} from './villageStops.js'
import {drawVillage} from './villageUI.js'
const monumentAt=i=>destinations[i]?.[6]?.landmark
const surroundings=i=>monumentAt(i)==='belfry'?memorialStart+2:4
const firstPlate=route.findIndex(f=>f.epoch)
let village=-1,returnPose=null
const entrances={0:0,1:2,5:4,6:6},outside=i=>[0,0,1,1,5,5,6][i-interiorStart]??i
const count=()=>year===2026?destinations.length:Math.min(destinations.length,interiorStart)
const localPhoto=(villageIndex=outside(village))=>firstPlate+(villageIndex===5||villageIndex===6?5:villageIndex===0||villageIndex>6?(year===1955?0:2):(year===1955?4:3))
function arrive(index){
 if(!E||busy)return
 if(year===1680){year=1955;E.era(year)}
 E.inspectLayer(false)
 toggle();endReview();village=(index+count())%count()
 auto=free=walking=false;show('notice',false);E.village(village);resetText()
}
for(let [i,[name]]of destinations.entries()){
 let b=document.createElement('button');b.innerHTML='<span>'+num(i+1)+'</span>'+name;b.onclick=()=>arrive(i);$('townOptions').append(b)
}
function riverWalk(){
 if(busy||year===1680)return
 arrive(0);walking=auto=E.beginRiver();resetText()
 if(!walking)toast('The start of the trail is blocked.')
}
on('riverWalk',riverWalk)
for(const [i,caption] of [[0,'Manor'],[1,'Museum'],[2,'St Sophia’s'],[4,'St Margaret’s'],[6,'St Anne’s']]){
 let b=document.createElement('button');b.textContent=caption;b.className='guide'
 b.onclick=()=>arrive(interiorStart+i);$('doorList').append(b)
}
on('goSar',()=>arrive(sarStart))
function sarTrip(){
 if(busy||year!==2026)return
 arrive(sarWalk);walking=auto=E.beginRiver('sar');resetText()
}
on('sarTrip',sarTrip)
function atlas(){toggle();openAtlas(atlasStart,arrive,village)}
on('openAtlas',atlas)
on('menuAtlas',async()=>{if(busy)return;if(year!==2026){await era(2026);arrive(3)}atlas()})
on('menuMap',()=>toggle('tourlist'))
on('menuGallery',studio)
$('worldToggle').addEventListener('click',()=>{E?.stopInput();show('notice',false)})
function gallery(){toggle();openCollection(E,arrive,village)}
on('streetAlbum',gallery)
function studio(){
 let i=village
 if(monumentAt(i))i=surroundings(i)
 if(i>=memorialStart)return location.assign('atlas.html#d'+[0,0,1,2][i-memorialStart])
 let j=i>=atlasStart&&i<atlasStart+21?96+i-atlasStart:i>=9&&i<23?i-9:i>=55&&i<76?i-55+14:i>=83&&i<101?i-83+35:i>=140&&i<168?i-140+53:i>=76&&i<=82?i-76+86:({0:93,1:94,5:53,6:54,3:2})[i]??2
 location.assign('compare.html#'+j)
}
on('studioOpen',studio);on('studioAlbum',studio)
function dukWalk(){
 if(busy||year===1680)return
 arrive(walkIndex);walking=auto=E.beginRiver(true);resetText()
 if(!walking)toast('The start of the road is blocked.')
}
function studyStreet(){toggle();openStudy(E,village,year,arrive)}
on('goDuk',()=>arrive(9));on('dukWalk',dukWalk);on('seeDuk',()=>{arrive(9);studyStreet()})
on('district',async()=>{if(busy)return;if(village>=0){go(0,true);return}if(year===1680)await era(2026);arrive(0)})
on('goFort',()=>go(0,true))
on('studyLandmark',()=>{plate=localPhoto();compare(true)})
let free=false,destination='',paused='',E,year=1680,tour=0,plate=0,lab=false,walking=false,auto=false,light=1,panel='',marks=false,mode='wipe',split=50,busy=false
const hint='WASD or arrows to move · IJKL or Ctrl+arrows to look · E/Q for height · Shift for speed'
function toggle(k=''){
 if(village>=0&&k==='tourlist')k='townlist'
 if(village>=0&&k==='about')k='townstory'
 panel=panel===k?'':k
 if(panel&&auto&&village>=0){E.cross(false);auto=false;resetText()}
 if(panel==='townlist'){
  show('openAtlas',year===2026);show('sarArea',year===2026);show('doorArea',year===2026);show('streetAlbum',year===2026);show('studioOpen',year===2026)
  drawVillage($('townPlan'),year,village,E.camera,arrive)
  $('townLegend').textContent=year===1955?'Circa 1955 · Approximate roofs':'2026 · Simplified footprints'
  ;[...$('townOptions').children].forEach((o,i)=>{o.hidden=i>=count();o.classList.toggle('active',i===village&&!free)})
 }
 if(panel==='townstory'&&route.length){
   const r=route[localPhoto()]
   $('zImage').src=assets[r.source];$('zSource').textContent=r.name+' · '+r.credit
 }
 if(panel){E?.stopInput();show('notice',false)}
 if(panel==='about')updateWall()
 if(panel==='tourlist'&&E){
  if(auto&&walking&&year===1680){paused=destination;auto=false;E.cross(false);resetText()}
  drawPlan($('fieldPlan'),year,tour,tours,(j,now)=>walking&&year===1680&&tours[j]?.[4]?depart(tours[j][4]):go(j,now),E.camera)
  show('startGate',!walking);show('getBack',walking);show('backtrack',walking&&year!==1680&&E.canBacktrack)
  show('walkgate',walking&&year===1680)
  $('getBack').textContent=year===1680?'Walk to the main path':'Return to entrance'
  $('quickTitle').textContent=walking?'Walk to a room':'Room viewpoints'
  $('goWalk').textContent=walking?'Walk to the palace':'Walk the four gates'
  $('guideLabel').textContent=''
  $('guideLabel').textContent=year===1680?'Gold · Four gates   /   Teal · Room paths':'Tap a number · Shared plan'
 }
 for(let id of ['settings','tourlist','about','infoBox','townlist','townstory'])show(id,panel===id)
 show('panel',!!panel);$('panel').scrollTop=0
}
on('layers',()=>toggle('settings'));on('info',()=>toggle('about'));on('locations',()=>toggle('tourlist'));on('place',()=>toggle('tourlist'));on('dismiss',()=>toggle())
window.addEventListener('pointerdown',e=>{if(panel&&!e.target.closest('#panel,#layers,#locations,#place,#info,#visitbtn'))toggle()})
function walkingLabel(){
 if(!walking||!E)return
 const key=E.walkRoom()
 show('visitbtn',!!key&&!auto)
 if(auto&&year===1680){
  $('number').textContent='Walking to   /   1680'
  $('viewname').textContent=names[destination]||({gate:'Entrance',main:'Main path'})[destination]||'Four gates'
 }else if(key&&!auto){
  $('visitbtn').textContent='Walk to main path'
  $('number').textContent=key==='treasury'?'March inventory · 1680':key==='vinegar'?'April 1684 comparison':'On foot · 1680'
  $('viewname').textContent=names[key]
 }else if(!auto){
  $('number').textContent='On foot   /   '+year
  $('viewname').textContent='Explore freely'
 }
}
function depart(key){
 toggle()
 if(year!==1680||!walking)return
 destination=key;paused=''
 $('drawbridge').setAttribute('aria-pressed','false')
 auto=E.travelTo(key)
 resetText()
 if(!auto){$('number').textContent='Move closer to the marked path';$('viewname').textContent='No clear route'}
}
function returnToWalk(){
 if(year===1680){depart('main');return}
 toggle();auto=false;E.toPath();resetText()
}
on('getBack',returnToWalk)
on('walkgate',()=>depart('gate'))
on('backtrack',()=>{toggle();auto=false;E.backtrack();resetText()})
window.addEventListener('locationchange',walkingLabel)
window.addEventListener('manualflight',()=>{
 if(!walking&&!lab&&!free&&study<0){free=true;resetText()}
})
function resetText(){
 $('home').setAttribute('aria-label','Reset to castle hill')
 document.querySelector('.brand h1').textContent=village<0?'Makovica':'Zborov'
 document.querySelector('.brand .small').textContent=village<0?'Zborov  /  Slovakia':'Šariš  /  Slovakia'
 $('district').lastChild.textContent=village<0?'Visit village':'Visit castle'

 if(!walking){paused='';destination=''}else free=true
 $('number').textContent=walking?'On foot   /   '+year:'View '+num(tour+1)+' / '+num(tours.length)+'   ·   '+year
 $('viewname').textContent=walking?'Explore freely':(year===1955&&tour===1?'Lower Gate':tours[tour][0])
 $('hint').innerHTML=matchMedia('(pointer:coarse)').matches?'Double-tap to approach · Pinch to move · Tap to stop':walking?'WASD or arrows to walk · IJKL or Ctrl+arrows to look · Shift to run':hint
 $('cross').textContent=auto?'Pause':year===1680?(paused?'Resume':'Walk to…'):'Cross bridge'
 const sel=tours[tour][4]
 $('leg').textContent=sel==='treasury'?'21 March 1680  ·  Inventory study':sel==='vinegar'?'24 April 1684  ·  Comparison':sel?'Proposed location  ·  '+(tour===26?'19 February':'Interior'):'Monday, 19 February'
 $('visitbtn').textContent=sel==='treasury'?'Explore 69 inventory entries':tour===0?'The story behind 1680':'View evidence'
 show('leg',(year===1680||tour>=19)&&!walking);show('visitbtn',year===1680&&!walking)
 show('periodOpts',year===1680);show('firstRoom',year===1680)
 show('walk',true);if(year!==1680&&tour>=19)$('leg').textContent='Same camera · '+year
 if(!lab&&E){
  const params=new URLSearchParams(location.search)
  if(study<0)params.delete('review')
  else params.set('review',String(study+1))
  if(E.settings.original)params.set('look','before')
  else params.delete('look')
  window.history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+'#'+year+'/'+(village>=0?(auto?(village===sarWalk?'sar-walk':village===walkIndex?'duk-walk':'river-walk'):(monumentAt(village)??'village-'+village)):auto&&year===1680?'to-'+destination:tour))
 }
 for(let [i,b]of [...$('options').children].entries())if(i>=19)b.lastChild.textContent=(year===1680?'':'Site of · ')+(names[tours[i][4]]||tours[i][0])

 show('cross',walking);show('stick',true);show('heightButtons',!walking)
 $('run').lastChild.textContent=walking?'Run':'Fast'
 flag('run',rapid)
 if(walking&&year===1955)$('cross').textContent='Gate'
 if(!walking&&year===1680&&['watch','treasury'].includes(sel))$('leg').textContent='Reconstructed stair · Inferred route'
 walkingLabel()
 show('compare',!walking);$('compare').lastChild.textContent=monumentAt(village)?'Wider view':village>=memorialStart?'Aerial map':village>=atlasStart?'Street atlas':village>=surveyStart?'Street views':village>=interiorStart&&village<sarStart?'Outside':year===2026&&village in entrances?'Go inside':village>=9?'Compare':'Match photos'
 if(free&&!walking){
   $('number').textContent='In flight   /   '+year
   $('viewname').textContent='Explore freely'
   show('leg',false);show('visitbtn',false)
 }
 if(village>=0){
  const spot=destinations[village]
  $('home').setAttribute('aria-label','Village centre')
  $('number').textContent=(walking?'On foot':free?'In flight':'Village   /   '+num(village+1)+' · '+num(count()))+'   ·   '+(year===1955?'c. 1955':year)
  $('viewname').textContent=free?(walking?'Explore on foot':'Explore freely'):spot[0]
  $('leg').textContent=spot[5]
  $('cross').textContent=auto?'Stop walk':'Village map'
  if(village>=9&&year===1955&&!free){$('leg').textContent='Modern address · Earlier landscape';if(village===9)$('viewname').textContent='Site of No. 27'}
  if(auto)$('viewname').textContent=village===sarWalk?'Šarišská':village===walkIndex?'Duklianska':'River walk'
  show('leg',!free);show('visitbtn',false)
 }
 flag('fly',!walking);flag('walk',walking)
 for(const {button,year:n} of visitPlan.eras)flag(button,year===n)
 for(let [i,b] of [...$('options').children].entries())b.classList.toggle('selected',!free&&i===tour)
}
function go(i,now=false,reviewing=false){
 E.inspectLayer(false)
 if(!reviewing)endReview()
 if(village>=0){village=-1;now=true}
 toggle();show('notice',false);let count=tours.length;tour=(i+count)%count;free=walking=auto=false;E.look(tour,now);resetText()
}
for(let [i,t] of tours.entries()){
 let b=document.createElement('button');b.innerHTML='<span>'+num(i+1)+'</span>'+(names[t[4]]||t[0]);b.onclick=()=>walking&&year===1680&&t[4]?depart(t[4]):go(i);$('options').append(b)
 if(t[4]){let btn=document.createElement('button');btn.textContent=names[t[4]];btn.onclick=()=>walking&&year===1680?depart(t[4]):go(i,true);$('quickRooms').append(btn)}
}
on('home',()=>village>=0?arrive(3):go(0));on('prev',()=>village<0?go(tour-1):arrive(village-1));on('next',()=>village<0?go(tour+1):arrive(village+1));
on('fly',()=>{
 if(!walking)return
 endReview();walking=auto=false;E.walk(false);resetText()
})
on('walk',()=>{
 if(walking){toggle('tourlist');return}
 endReview();paused='';auto=false
 const prev=E.camera.position.clone()
 walking=E.walk(true);resetText()
 if(!walking)toast('Fly closer to an open floor to walk here.',true)
 else{
  show('notice',false)
  const d=prev.distanceTo(E.camera.position)
  if(d>.65)toast('Landed '+d.toFixed(1)+' m away on the nearest clear floor.')
 }
})
on('cross',()=>{
 if(village>=0){if(auto){auto=false;E.cross(false);resetText()}else toggle('townlist');return}
 if(year===1955){returnToWalk();return}
 if(year===1680){
  if(auto){paused=destination;auto=false;E.cross(false);resetText()}
  else if(paused)depart(paused)
  else toggle('tourlist')
  return
 }
 auto=!auto
 if(!E.cross(auto)){auto=false;toast('Move onto the bridge to cross.',true)}
 resetText()
})
window.addEventListener('walkdone',e=>{
 if(e.detail==='sar'){village=sarWalk;toast('Upper Šarišská')}
 if(e.detail==='duk'){village=year===2026?74:9;toast(year===2026?'Upper Duklianska':'Site of Duklianska 27')}
 if(e.detail==='river'){village=2;toast('Kamenec footbridge')}
 if(auto&&year===1680)paused=e.detail==='arrived'?'':destination
 auto=false;resetText()
 if(e.detail==='blocked')$('number').textContent='Path blocked · Move to resume'
})
motionPad($('stick'),$('rise'),$('sink'),{
 start(){if(auto){if(year===1680)paused=destination;auto=false;E.cross(false);resetText()}},
 stick:(x,y)=>E?.stick(x,y),lift:y=>E?.lift(y)
})
async function era(n){
 if(year===n||busy)return
 if(lab&&village>=0)compare(false)
 if(n===1955&&village>=sarStart){village=5;free=true}
 if(n===1955&&village>=interiorStart&&village<sarStart){
   const j=outside(village)
   if(!free)arrive(j)
   else village=j
   toast('The interiors are modelled for 2026 only.')
 }
 if(n===1680&&village>=0){if(lab)compare(false);go(0,true);toast('1680 covers Makovica only.')}

 busy=true;$('busy').textContent='Opening '+n+'…';show('busy',true)
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 try{
  auto=false;paused='';destination='';show('notice',false)
  const status=await E.era(n);year=n;acceptPose(status);resetText();toggle()
  if(lab){updateStats();frame()}
 }finally{busy=false;show('busy',false)}
}
for(const {button,year:n} of visitPlan.eras)on(button,()=>{endReview();era(n)})
for(let [id,key] of [['laser','survey'],['sfm','cloud'],['trees','foliage']])on(id,()=>{let b=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',b);E[key](b)})
function sunlight(n){light=n;[...$('light').children].forEach((b,i)=>b.classList.toggle('selected',i===n));E.setLight(n)}
;[...$('light').children].forEach((b,i)=>b.onclick=()=>sunlight(i));on('lightstep',()=>sunlight((light+1)%3))
function frame(){
 let a=$('stage');a.removeAttribute('style');a.classList.remove('paired','tall')
 if(lab){
 let f=route[plate],ratio=f.width/f.height,top=document.querySelector('header').getBoundingClientRect().bottom+10,room=Math.max(30,$('lab').getBoundingClientRect().top-top-13)
 const pair=mode==='both',tall=pair&&innerWidth/room<ratio
 a.classList.toggle('paired',pair);a.classList.toggle('tall',tall)
 if(pair)ratio*=tall?.5:2
 let w=Math.min(innerWidth,room*ratio),h=w/ratio
 Object.assign(a.style,{width:w+'px',height:h+'px',left:(innerWidth-w)/2+'px',top:(top+(room-h)*.5)+'px'})
 }
 E.resize()
}
function updateStats(){
 let f=route[plate]
 if(f.epoch){
   $('stats').innerHTML='<b>'+f.tests+' check marks · '+f.hold+' px median</b>'+f.width+' px wide · '+year+' landmark only'
   show('points',true);show('marks',marks);flag('points',marks);return
 }
 $('stats').innerHTML=year!==2026?'<b>'+year+' interpretation</b>Modern photograph · context only':f.n?'<b>'+f.n+(f.check?' check points':' fit points')+' · 1,600 px width</b>Median '+f.med+' px &nbsp; · &nbsp; P90 '+f.p90+' px':'<b>Estimated camera</b>Sparse photo alignment · unscored'
 show('points',!!f.n&&year===2026);show('marks',marks&&!!f.n&&year===2026);flag('points',marks)
}
function display(k){
 let reframe=k!==mode&&(mode==='both'||k==='both');mode=k;if(reframe)frame();for(let s of ['original','wipe','blend','both','model'])flag(s,k===s)
 show('slider',k==='wipe')
 mixComparison($('photo'),$('slider'),k==='blend'?'fade':k,k==='blend'?48:split)
}
function photo(n){
 const start=village<0?0:firstPlate,len=village<0?firstPlate:route.length-firstPlate
 plate=start+((n-start)%len+len)%len;let f=route[plate]
 if(f.epoch&&year!==f.epoch){year=f.epoch;E.era(year);resetText()}
 $('choose').value=plate;$('photoCount').textContent=num(plate-start+1)+' / '+num(len)+'   ·   '+f.group+'   ·   '+f.year
 $('photoInfo').textContent=f.credit;$('photo').src=assets[f.source];$('photo').alt=f.name+' · '+f.credit
 updateStats();frame();E.look(tours.length+plate,true)
 $('marks').innerHTML=(f.marks||[]).map(([x,y,u,v,b])=>{
 let w=x*100+'%',h=y*100+'%',p=u*100+'%',q=v*100+'%',c=b?'#4debd7':'#ffbe56'
 return '<line x1="'+w+'" y1="'+h+'" x2="'+p+'" y2="'+q+'" stroke="'+c+'" stroke-width="2"/><circle cx="'+w+'" cy="'+h+'" r="3.5" fill="white" stroke="#30352d"/><circle cx="'+p+'" cy="'+q+'" r="4.5" stroke="'+c+'" stroke-width="2" fill="none"/>'
 }).join('')
 display(mode)
}
route.forEach((p,i)=>$('choose').add(new Option(p.name+' · '+p.year,i)))
$('choose').onchange=()=>photo(+$('choose').value)
function compare(b){
 if(!route.length)return
 endReview()
 if(b&&village>=0&&!lab){
  returnPose={p:E.camera.position.toArray(),t:E.camera.getWorldDirection(new T.Vector3()).multiplyScalar(8).add(E.camera.position).toArray(),f:E.camera.fov,year,free,walking}
 }
 if(b){
   for(let [i,opt] of [...$('choose').options].entries())opt.disabled=opt.hidden=(i>=firstPlate)!==(village>=0)
 }
 lab=b;toggle();document.body.classList.toggle('photoMode',b)
 for(let k of ['exitCompare','pair','lab'])show(k,b)
 if(lab)photo(plate);else{
  frame()
  if(returnPose){
   const p=returnPose;returnPose=null
   if(year!==p.year){year=p.year;E.era(year)}
   E.direct(p.p,p.t,p.f);free=p.free;walking=p.walking&&E.walk(true);resetText()
  }else go(tour,true)
 }
}
on('compare',()=>{if(monumentAt(village))return arrive(surroundings(village));if(village>=memorialStart)return location.assign('atlas.html#d'+[0,0,1,2][village-memorialStart]);if(village>=atlasStart)return atlas();if(village>=surveyStart)return gallery();if(village>=interiorStart&&village<sarStart)return arrive(outside(village));if(year===2026&&village in entrances)return arrive(interiorStart+entrances[village]);if(village>=9){studyStreet();return}if(village>=0)plate=localPhoto();else if(plate>=firstPlate)plate=0;compare(true)});on('exitCompare',()=>compare(false))
on('back',()=>photo(plate-1));on('forward',()=>photo(plate+1))
for(let k of ['original','wipe','blend','both','model'])on(k,()=>display(k))
on('points',()=>{marks=!marks;updateStats()})
let bar=$('slider')
function slide(n){split=Math.max(1,Math.min(99,n));display('wipe')}
bar.onpointerdown=e=>{bar.setPointerCapture(e.pointerId)}
bar.onpointermove=e=>{if(bar.hasPointerCapture(e.pointerId)){let r=$('stage').getBoundingClientRect();slide(100*(e.clientX-r.left)/r.width)}}
bar.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.stopPropagation();slide(split+(e.key==='ArrowLeft'?-3:3))}}
window.addEventListener('keydown',e=>{
 if($('streetStudy').open||$('collection').open||$('worldMenu').open||$('atlasBox').open)return
 if(!E||busy)return
 if(running){if(e.key==='Escape')E.stopTest();return}
 if(e.key.toLowerCase()==='b'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!lab){grade(!E.settings.original);return}
 if(study>=0&&!panel&&e.key==='Escape'){endReview();grade(false);resetText();return}
 if(e.key==='Escape'){if(panel)toggle();else if(lab)compare(false);else go(0);return}
 if(e.target.tagName==='SELECT'||!lab)return
 if(['ArrowRight','ArrowLeft'].includes(e.key)){let k=e.key==='ArrowRight'?1:-1;photo(plate+k)}
})
window.addEventListener('resize',()=>{if(E)frame()})
$('cutline').oninput=e=>{let n=+e.target.value;$('outLevel').textContent=(475+n*1.028).toFixed(1);E.setOption('level',n)}
for(let [id,key] of [['evidence','evidence'],['slice','slice'],['snow','snow'],['paths','paths'],['roofs','cut'],['people','people'],['shell','bare'],['drawbridge','bridge']]){
 on(id,()=>{let val=$(id).getAttribute('aria-pressed')!=='true'
 $(id).setAttribute('aria-pressed',val)
 if(key==='paths')show('pathKey',val)
 if(key==='evidence')show('legend',val);if(key==='slice')show('cutControls',val)
 if(key==='bridge'){if(walking){E.cross(false);E.walk(false);walking=auto=false;resetText()}
 E.bridge(val)}else{
   const state=E.setOption(key,val)
   if(state){acceptPose(state);resetText()}
 }})
}
on('goWalk',()=>{if(!walking)fromGate();depart('hall')})
function story(){
 const k=tours[tour][4]||byView[tour]||'home',note=sources[k]
 $('context').innerHTML='<h3>'+note[1]+'</h3><div class="small">'+note[0]+'</div><p>'+note[2]+'</p>'
 const link=(url,label)=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+'</a>'
 $('sources').innerHTML=link(note[4],note[3])+(k==='home'?link(thaly,'Thaly · Dating the visit'):'')
 const btn=(p,s,h)=>{let b=document.createElement('button');b.innerHTML=s;b.onclick=h;$(p).append(b)}
 $('keyline').replaceChildren();$('inventory').replaceChildren()
 if(k==='treasury'){
   let items=places.treasury.userData.inventory
   $('keyline').innerHTML='<p>Choose an entry to look at its storage area. Some objects share a container. The year stays at 1680.</p>'
   for(let item of items)btn('inventory','<span>'+num(item.id)+'</span>'+item.label+(item.mode==='bundled'?' · packed':''),()=>{toggle();E.lookAtItem(item.centre)})
 }else{
   btn('keyline','Palace lunch',()=>go(26,true));btn('keyline','March inventory',()=>go(28,true));btn('keyline','All rooms',()=>toggle('tourlist'));btn('keyline','Sources & credits',()=>toggle('about'))
 }
 toggle('infoBox')
}
on('visitbtn',()=>walking?returnToWalk():story())
faces.forEach((r,i)=>$('faceList').add(new Option(num(1+(i>>1))+r.side+' · '+r.name+' ('+r.count+')',i)))
$('faceList').onchange=updateWall
function updateWall(){
 const slot=$('visuals'),r=faces[Number($('faceList').value)]
 slot.replaceChildren()
 if(!r?.views.length){slot.textContent='No qualifying camera';return}
 for(let key of r.views.slice(0,3)){
   let i=route.findIndex(v=>v.key===key),v=route[i]
   let b=document.createElement('button'),im=document.createElement('img')
   im.src=assets[v.source];im.alt=v.name
   b.append(im,document.createTextNode(v.year+' · '+num(i+1)))
   b.onclick=async()=>{if(busy)return; if(year!==2026)await era(2026);plate=i;compare(true)}
   slot.append(b)
 }
}
async function linkTo(){
 if($('streetStudy').open)$('streetStudy').close()
 if($('collection').open)$('collection').close()
 let [stamp,place]=window.location.hash.slice(1).split('/'),date=Number(stamp),idx=Number(place)
 if(!stamp&&(!location.search||new URLSearchParams(location.search).has('lite'))){date=visitPlan.start.year;place=visitPlan.start.place}
 if(!visitPlan.eras.some(e=>e.year===date))date=visitPlan.fallback
 if(lab)compare(false)
 if(date!==year){year=date;await E.era(date)}
 E.inspectLayer(false)
 if(date===2026&&place==='duklianska'){
   arrive(3)
   const params=new URLSearchParams(location.search)
   Object.assign(E.street.options,{enabled:params.get('street')!=='off',edition:params.get('street')==='g13'?'g13':'g36',scope:params.has('pilot')?'pilot':'street',mode:['gpu','meshlets','full'].includes(params.get('draw'))?params.get('draw'):'clusters'})
   await arrival(E,params.get('view')==='entry'?'entry':+params.get('sv')||27)
   history.replaceState(null,'',location.pathname+location.search+'#2026/duklianska')
   return
 }
 if(date===2026&&place==='lab-yard'){
   arrive(3);E.inspectLayer(true);toast('Lab yard · Fictional placement')
   history.replaceState(null,'',location.pathname+location.search+'#2026/lab-yard')
   return
 }
 if(!route.length&&date===2026&&place!=='river-walk'&&!/^village-[0-8]$/.test(place)&&!Number.isInteger(idx)){arrive(3);return}
 if(date===2026&&place){
  const index=destinations.findIndex((_,i)=>monumentAt(i)===place)
  if(index>=0){arrive(index);return}
 }
 if(date===2026&&place==='atlas'){arrive(3);atlas();return}
 if(date===2026&&place==='survey'){arrive(surveyStart);gallery();return}
 if(date===2026&&place==='sar-walk'){sarTrip();return}
 if(date===2026&&place==='sar-street'){arrive(sarStart);studyStreet();return}
 if(date===2026&&place==='duk-views'){arrive(9);gallery();return}
 if(date!==1680&&['duk-street','duk-air'].includes(place)){
   arrive(place==='duk-air'?23:9);studyStreet();return
 }
 if(date!==1680&&place==='river-walk'){riverWalk();return}
 if(date!==1680&&place==='duk-walk'){dukWalk();return}
 if(date!==1680&&/^village-[0-9]+$/.test(place)&&+place.split('-')[1]<destinations.length){arrive(date===1955?outside(Number(place.split('-')[1])):Number(place.split('-')[1]));return}
 if(date===2026&&place==='gatehouse'){
  const frame=(x,y,z)=>{const [u,v]=gate(x,z);return [u,y+portalFloor,v]}
  go(1,true)
  E.direct(frame(6.55,10.9,3.15),frame(3.3,6.55,-3.5),E.camera.aspect<1?83:56)
  $('viewname').textContent='Gatehouse'
  window.history.replaceState(null,'',location.pathname+location.search+'#2026/gatehouse');return
 }
 // Reproducible checks at the gate, bend and palace thresholds. These
 // are inspection views of the model, separate from photo-match poses.
 const checks={
  seats:[20,'Stone seats',[-38.61,-19.5,-31.7],[-37.37,-20.03,-29.09]],
  bend:[1,'Old Gate ascent',[-7.16,-11.55,-41.82],[-1.2,-10.6,-40.22]],
  gallery:[26,'Upper gallery',[5.17,7.42,-15.89],[-1.91,6.46,-16.5]],
  hall:[26,'Palace threshold',[4.81,7.42,-15.27],[5.87,7,-8.71]]
 }
 if(date===1680&&Object.hasOwn(checks,place)){
   const [i,name,p,t]=checks[place]
   go(i,true);E.direct(p,t,E.camera.aspect<1?82:62)
   $('viewname').textContent=name;$('number').textContent='Inspection   /   1680'
   show('leg',false);show('visitbtn',false)
   window.history.replaceState(null,'',location.pathname+location.search+'#1680/'+place)
   return
 }
 if(date===1680&&place==='stairs'){
  go(7,true)
  if($('paths').getAttribute('aria-pressed')!=='true')$('paths').click()
  E.direct([-28,27,51],[-4,6,1],E.camera.aspect<1?88:42)
  window.history.replaceState(null,'',location.pathname+location.search+'#1680/stairs')
  return
 }
 if(date===1680&&place?.startsWith('to-')&&[...Object.keys(names),'main','gate'].includes(place.slice(3))){
   fromGate();depart(place.slice(3));return
 }
 if(place==='gate'){fromGate();return}
 if(place==='walk'&&date===1680){$('goWalk').click();return}
 go(idx>=0&&idx<tours.length&&Number.isInteger(idx)?idx:0,true)
}
async function start(){
 try{
  await document.fonts.ready
  E=await init({layer:homestead,dragScene:touchPreference(),aimSpot:$('aimSpot'),collectionOpen:()=>$('collection').open})
  displayQuality(E.settings.profile)
  const params=new URLSearchParams(location.search)
  grade(params.get('look')==='before')
  for(const k in effects){
    const el=$('fx-'+k);el.setAttribute('aria-pressed',E.settings[k])
    if(!E.settings.supported&&(k==='still'||k==='contact')||E.settings.lite&&['still','contact','bounce','sky','reflections'].includes(k)){el.disabled=true;el.setAttribute('aria-pressed','false')}
  }
  E.R.domElement.addEventListener('webglcontextlost',()=>{
   $('retryLite').href='?lite=1'+location.hash
   failScene('The graphics session ended. Try basic lighting or open a photograph.')
  })
  await linkTo()
  if(params.has('review'))await seekStudy(Math.max(0,Math.min(11,(parseInt(params.get('review'),10)||1)-1)))
  window.addEventListener('hashchange',linkTo)
  clearTimeout(tardy);show('splash',false)
 }catch(e){clearTimeout(tardy);failScene('3D could not start. Open a reference view or try a WebGL 2 browser.');console.error(e)}
}
start()
