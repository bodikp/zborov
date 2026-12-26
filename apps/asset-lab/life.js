const $=q=>document.querySelector(q)
const canvas=$('canvas'),plate=$('#plate')
let scene,camera,controls,renderer,tick,previous,time=2.5,paused=false
const old=location.hash==='#1950',year=old?'1950':'2026'
for(const a of document.querySelectorAll("nav a"))a.onclick=e=>{
 e.preventDefault()
 location.assign("life.html"+(canvas.hidden?"?concept":"?live")+a.hash)
}
const title=old?'Gazdovstvo · 1950':'Kaviareň · 2026'
$('h1').textContent=title
plate.src='assets/life/'+year+'.png'
plate.alt=old?'Man raking hay beside a horse cart and hens':'Friends talking over coffee on the terrace'
document.querySelector('[href="#'+year+'"]').setAttribute('aria-current','true')
window.onhashchange=()=>location.reload()
function resize(){
 dirty=true
 const {width:w,height:h}=$('main').getBoundingClientRect()
 renderer.setSize(w,h,false)
 camera.aspect=w/h
 camera.fov=2*Math.atan(Math.tan(.32)*Math.max(1,1.55/camera.aspect))*180/Math.PI
 camera.updateProjectionMatrix()
}
function reset(){
 focus=0;lastView=null;controls.maxPolarAngle=Math.PI*.498
 camera.position.set(...(old?[.35,1.30,4.25]:[-.12,1.16,3.03]))
 controls.target.set(0,old?.86:.81,old?.07:0)
 controls.update()
}
let focus=0,lastView,dirty=true
function inspect(mode){
 if(!tick)return
 if(lastView===mode)focus++
 lastView=mode
 const id=old?'farmer':focus%2?'host':'guest'
 const subject=scene.getObjectByName(id)
 const target=subject.getObjectByName('Bip01_Head').getWorldPosition(camera.position.clone())
 const close=mode==='portrait'
 target.y+=close?.076:-.361
 const side=id==='host'?-1:1
 camera.position.copy(target)
 camera.position.x+=old?.48:side*(close?.57:1.02)
 camera.position.z+=close?.77:1.87
 controls.maxPolarAngle=close?1.94:Math.PI*.498
 camera.position.y+=close?(old?-.24:-.048):.08
 controls.target.copy(target)
 controls.update();dirty=true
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
 controls.maxPolarAngle=Math.PI*.498;controls.maxDistance=11;controls.minDistance=.5;controls.enablePan=false
 const loader=new T.TextureLoader()
 const [people,sky,floor]=await Promise.all([peopleTask,loader.loadAsync('assets/life/people/fields.webp'),loader.loadAsync(old?maps.soil:maps.paving)])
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
 const sun=new T.DirectionalLight(0xffe0c1,3.0)
 sun.position.set(4,6,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:26})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.006;sun.shadow.bias=-.00016
 scene.add(sun)

 floor.anisotropy=8
 tick=setting(scene,old,floor,people)
 reset();resize();new ResizeObserver(resize).observe($('main'))
 renderer.setAnimationLoop(now=>{
  if(!canvas.hidden&&(!paused||dirty)){
   dirty=false
   if(!paused&&previous)time+=Math.min(.1,(now-previous)/1000)
   tick(time);renderer.render(scene,camera)
  }
  previous=now
 })
}
let ready
async function show(live){
 plate.hidden=live;canvas.hidden=!live;$('#tools').hidden=!live
 $('#live').setAttribute('aria-pressed',live)
 $('#still').setAttribute('aria-pressed',!live)
 $('#caption').textContent=live?'Animated study · Drag to orbit, scroll or pinch to zoom.':'AI-generated concept · Imagined scene, independent of the 3D model.'
 if(live){
  dirty=true
  if(!tick)$('#caption').textContent='Loading rigged people and textures…'
  try{
   await (ready??=init())
   if(!canvas.hidden)$('#caption').textContent=old?'Drag to orbit · Scroll to zoom':'Repeat Portrait or Clothing to switch guests.'
  }
  catch(e){
   console.error(e);ready=null
   $('#caption').textContent='3D could not load. Check WebGL and the people assets, then select Live 3D to retry.'
  }
 }
}
$('#reset').onclick=()=>{if(controls)reset()}
$('#pause').onclick=()=>{$('#pause').textContent=(paused=!paused)?'Play':'Pause'}
$('#live').onclick=()=>show(true)
$('#still').onclick=()=>show(false)
for(const id of ['portrait','clothes'])$('#'+id).onclick=()=>inspect(id)
show(!location.search.includes('concept'))
