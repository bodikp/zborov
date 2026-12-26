const $=q=>document.querySelector(q)
const canvas=$('canvas'),plate=$('#plate')
let scene,camera,controls,renderer,tick,previous,time=4.7,paused=false
const old=location.hash==='#1950',year=old?'1950':'2026'
for(const a of document.querySelectorAll("nav a"))a.onclick=e=>{
 e.preventDefault()
 location.assign("life.html"+(canvas.hidden?"":"?live")+a.hash)
}
const title=old?'Gazdovstvo · 1950':'Kaviareň · 2026'
$('h1').textContent=title
plate.src='assets/life/'+year+'.png'
plate.alt=old?'Man raking hay beside a horse cart and hens':'Friends talking over coffee on the terrace'
document.querySelector('[href="#'+year+'"]').setAttribute('aria-current','true')
window.onhashchange=()=>location.reload()
function resize(){
 const {width:w,height:h}=$('main').getBoundingClientRect()
 renderer.setSize(w,h,false)
 camera.aspect=w/h
 camera.fov=2*Math.atan(Math.tan(.32)*Math.max(1,1.55/camera.aspect))*180/Math.PI
 camera.updateProjectionMatrix()
}
function reset(){
 camera.position.set(...(old?[-.77,1.31,5.22]:[-.44,1.08,3.21]))
 controls.target.set(0,old?.82:.73,old?-.28:0)
 controls.update()
}
async function init(){
 const [T,{OrbitControls},{setting},{default:maps}]=await Promise.all([import('three'),import('three/addons/controls/OrbitControls.js'),import('./assets/life/settings.js'),import('./life-maps.js')])
 renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 scene=new T.Scene();scene.fog=new T.FogExp2(0xe9daba,.038)
 camera=new T.PerspectiveCamera(40,1,.03,100)
 controls=new OrbitControls(camera,canvas)
 controls.maxPolarAngle=Math.PI*.498;controls.maxDistance=11;controls.minDistance=.5;controls.enablePan=false
 const loader=new T.TextureLoader()
 const sky=loader.load('assets/scenes/kloofendal-sky.webp')
 sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace
 scene.background=sky
 scene.add(new T.HemisphereLight(0xfffaff,0xd6bbab,1.43))
 const sun=new T.DirectionalLight(0xffe0b5,3.18)
 sun.position.set(6,6,2);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:26})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.006;sun.shadow.bias=-.00016
 scene.add(sun)
 const floor=loader.load(old?maps.soil:maps.paving)
 floor.anisotropy=8
 tick=setting(scene,old,floor)
 reset();resize();new ResizeObserver(resize).observe($('main'))
 renderer.setAnimationLoop(now=>{
  if(!canvas.hidden){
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
  try{await (ready??=init())}
  catch(e){console.error(e);show(false);$('#caption').textContent='3D unavailable. Showing the AI-generated concept.'}
 }
}
$('#reset').onclick=()=>{if(controls)reset()}
$('#pause').onclick=()=>{$('#pause').textContent=(paused=!paused)?'Play':'Pause'}
$('#live').onclick=()=>show(true)
$('#still').onclick=()=>show(false)
show(location.search.includes('live'))
