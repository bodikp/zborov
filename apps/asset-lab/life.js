import {scenes,studies,seconds,readStudy} from './assets/life/studies.js'
import {reviews} from './assets/life/reviews.js'

const $=q=>document.querySelector(q)
const canvas=$('canvas'),plate=$('#plate'),view=$('#view'),solo=$('#solo'),frames=$('#frames')
const year=readStudy(location.hash).year,old=year===1950
const title=old?'Gazdovstvo · 1950':'Kaviareň · 2026'
const wide={scene:['Scene',...scenes[year].slice(1)]}
if(!old){
 wide.host=['Host portrait',[.13,1.15,.8],[.73,1.31,0]]
 wide.coat=['Host clothing',[-.36,1.02,1.24],[.73,.83,0]]
}
let scene,camera,controls,renderer,stage,sky,sun,neutral,previous,ready
let id='',views=wide,time=2.5,paused=false,dirty=true
$('h1').textContent=title
plate.alt=old?'Man raking hay beside a horse cart and hens':'Friends talking over coffee on the terrace'
for(const a of document.querySelectorAll('header nav a')){
 a.setAttribute('aria-current',a.hash==='#'+year)
 a.onclick=e=>{
  e.preventDefault()
  location.assign('life.html'+(canvas.hidden?'?concept':'')+a.hash)
 }
}
for(const key of ['',...Object.keys(studies).filter(k=>studies[k].year===year)]){
 const button=document.createElement('button')
 button.textContent=studies[key]?.title??'Scene'
 button.dataset.subject=key
 button.onclick=()=>{location.hash=year+(key?'/'+key:'')}
 $('#subjects').append(button)
}
function resize(){
 dirty=true
 const {width:w,height:h}=$('main').getBoundingClientRect()
 renderer.setSize(w,h,false)
 camera.aspect=w/h
 const aspect=id?1.1:1.55
 camera.fov=2*Math.atan(Math.tan(.32)*Math.max(1,aspect/camera.aspect))*180/Math.PI
 camera.updateProjectionMatrix()
}
function reframe(){
 const [,eye,target]=views[view.value]
 camera.position.set(...eye)
 controls.target.set(...target)
 controls.update()
 dirty=true
}
function isolate(){
 const only=id&&solo.checked
 stage.isolate(only?id:'',view.value)
 scene.background=only?neutral:sky
 // Keep the shadow texel size small enough to inspect toes and fingertips.
 const extent=only?(id==='hen'?.54:2.1):6
 const size=only?512:1536
 if(size!==sun.shadow.mapSize.x){
  sun.shadow.map?.dispose()
  sun.shadow.map=null
  sun.shadow.mapSize.set(size,size)
 }
 Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=only&&id==='hen'?.001:.0035
 sun.shadow.bias=only&&id==='hen'?-.00005:-.00016
 sun.target.position.set(...(only?studies[id].views.body[2]:[0,0,0]))
 sun.position.set(4,6,5).add(sun.target.position)
 dirty=true
}
function currentFrame(){
 return Math.round(time*studies[id].fps)%studies[id].frames
}
function clock(){
 const frame=currentFrame()
 frames.value=frame
 $('#clock').value='f'+frame+' · '+(frame/studies[id].fps).toFixed(2)+' s'
}
function remember(){
 const hash=id?[year,id,view.value,paused?currentFrame():'',solo.checked?'solo':''].join('/').replace(/\/+$/,''):year
 history.replaceState(null,'','life.html'+(canvas.hidden?'?concept':'')+'#'+hash)
}
function pause(value){
 paused=value
 $('#pause').textContent=paused?'Play':'Pause'
 if(id&&paused){
  time=currentFrame()/studies[id].fps
  dirty=true
  clock()
 }
 remember()
}
function seek(frame){
 const {frames:count,fps}=studies[id]
 time=((frame+count)%count)/fps
 pause(true)
}
function clearCompare(){
 const img=$('#comparison')
 if(img.src)URL.revokeObjectURL(img.src)
 img.removeAttribute('src')
 img.hidden=$('#wipe').hidden=true
 $('#compare').textContent='Compare…'
 $('#file').value=''
}
function select(){
 const route=readStudy(location.hash)
 if(route.year!==year)return location.reload()
 clearCompare()
 id=route.id
 const study=studies[id]
 for(const b of $('#subjects').children)b.setAttribute('aria-pressed',b.dataset.subject===id)
 $('#transport').hidden=$('#review').hidden=!study
 $('#speed').value=1
 solo.checked=!!route.solo
 views=study?.views??wide
 view.hidden=Object.keys(views).length===1
 view.replaceChildren(...Object.entries(views).map(([value,[name]])=>new Option(name,value)))
 view.value=route.view??'scene'
 if(id){
  frames.max=study.frames-1
  time=(route.frame??0)/study.fps
  clock()
 }else time=2.5
 $('h1').textContent=id?study.title+' · '+year:title
 $('#caption').textContent=id?study.action:'Drag to orbit · Scroll to zoom'
 isolate();resize();reframe()
 pause(id!==''&&route.frame!==null)
}
function draw(){
 stage.update(time)
 renderer.render(scene,camera)
 if(id)clock()
 dirty=false
}
async function init(){
 const [T,{OrbitControls},{setting},{default:maps},{loadPeople}]=await Promise.all([import('three'),import('three/addons/controls/OrbitControls.js'),import('./assets/life/settings.js'),import('./life-maps.js'),import('./assets/life/people.js')])
 const peopleTask=loadPeople(old)
 renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 scene=new T.Scene();scene.fog=new T.FogExp2(0xe9daba,.023)
 camera=new T.PerspectiveCamera(40,1,.03,100)
 controls=new OrbitControls(camera,canvas)
 controls.addEventListener("change",()=>{dirty=true})
 controls.maxPolarAngle=Math.PI*.54;controls.maxDistance=11;controls.minDistance=.14;controls.enablePan=false
 const loader=new T.TextureLoader()
 const [people,panorama,floor]=await Promise.all([peopleTask,loader.loadAsync('assets/life/people/fields.webp'),loader.loadAsync(old?maps.soil:maps.paving)])
 sky=panorama
 neutral=new T.Color(0xb8b8ad)
 sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace
 // Keep the visible panorama sharp without filtering a 4K reflection map.
 const light=document.createElement('canvas')
 light.width=512;light.height=256
 light.getContext('2d').drawImage(sky.image,0,0,512,256)
 scene.environment=new T.CanvasTexture(light)
 scene.environment.mapping=sky.mapping
 scene.environment.colorSpace=sky.colorSpace
 scene.environmentIntensity=.52
 scene.background=sky
 scene.backgroundRotation.y=scene.environmentRotation.y=1.42
 scene.add(new T.HemisphereLight(0xe6efff,0xffddc0,1.02))
 sun=new T.DirectionalLight(0xffe0c1,3.0)
 sun.position.set(4,6,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:26})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.003;sun.shadow.bias=-.00016
 scene.add(sun,sun.target)

 floor.anisotropy=8
 stage=setting(scene,old,floor,people)
 new ResizeObserver(resize).observe($('main'))
 renderer.setAnimationLoop(now=>{
  if(!canvas.hidden&&(!paused||dirty)){
   if(!paused&&previous){
    time+=Math.min(.1,(now-previous)/1000)*Number($('#speed').value)
    if(id&&solo.checked)time%=seconds(id)
   }
   draw()
  }
  previous=now
 })
}
async function show(live){
 plate.hidden=live;canvas.hidden=!live;$('#tools').hidden=true;$('#transport').hidden=true
 $('#live').setAttribute('aria-pressed',live)
 $('#still').setAttribute('aria-pressed',!live)
 clearCompare()
 if(!live){
  plate.src='assets/life/'+year+'.png'
  $('h1').textContent=title
  $('#caption').textContent='AI-generated concept · Independent of the 3D model'
  history.replaceState(null,'','life.html?concept'+(location.hash||'#'+year))
  return
 }
 $('#caption').textContent='Loading rigs and textures…'
 try{
  await (ready??=init())
  if(canvas.hidden)return
  $('#tools').hidden=false
  select()
 }catch(e){
  console.error(e);ready=null
  $('#caption').textContent='3D could not load. Check WebGL and the asset files, then select Live 3D to retry.'
 }
}
window.onhashchange=()=>{
 if(readStudy(location.hash).year!==year)return location.reload()
 if(stage&&!canvas.hidden)select()
}
view.onchange=()=>{clearCompare();isolate();reframe();remember()}
$('#reset').onclick=reframe
$('#pause').onclick=()=>{clearCompare();pause(!paused)}
$('#live').onclick=()=>{if(canvas.hidden||!stage)show(true)}
$('#still').onclick=()=>show(false)
solo.onchange=()=>{isolate();remember()}
frames.oninput=()=>seek(Number(frames.value))
$('#prev').onclick=()=>seek(currentFrame()-1)
$('#next').onclick=()=>seek(currentFrame()+1)
$('#review').onclick=()=>{
 pause(true)
 const review=reviews[id]
 $('#reviewTitle').textContent=studies[id].title+' · '+year
 $('#source').textContent=studies[id].source
 const labels=['Still realism','Appearance evidence','Motion realism','Action evidence']
 $('#results').replaceChildren(...labels.flatMap((name,i)=>{
  const term=document.createElement('dt'),value=document.createElement('dd')
  term.textContent=name
  value.textContent=review?.verdicts[i]??'Unverified'
  return [term,value]
 }))
 $('#note').textContent=review?.note??'Pending independent review.'
 $('#inspect').hidden=!review
 if(review)$('#inspect').textContent='Contact · f'+review.frame
 $('dialog').showModal()
}
$('#inspect').onclick=()=>{
 $('dialog').close()
 view.value='contact'
 view.onchange()
 seek(reviews[id].frame)
}
$('#save').onclick=()=>{
 draw()
 const a=document.createElement('a')
 a.download=[id,year,view.value,currentFrame(),solo.checked?'solo':'scene'].join('-')+'.png'
 a.href=canvas.toDataURL()
 a.click()
}
const wipe=$('#wipe'),img=$('#comparison')
wipe.oninput=()=>img.style.clipPath='inset(0 '+(100-wipe.value)+'% 0 0)'
$('#compare').onclick=()=>{
 if(img.hidden)$('#file').click()
 else {clearCompare();$('dialog').close()}
}
$('#file').onchange=e=>{
 const file=e.target.files[0]
 if(!file)return
 img.onload=()=>{
  img.hidden=wipe.hidden=false
  wipe.value=50;wipe.oninput()
  $('#compare').textContent='Remove image'
  $('dialog').close()
 }
 img.onerror=()=>{clearCompare();$('#note').textContent='Could not open that image. Choose a PNG, JPEG or WebP.'}
 img.src=URL.createObjectURL(file)
}
show(!location.search.includes('concept'))
