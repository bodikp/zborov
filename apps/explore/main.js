import {player} from './player.js'
import {duration,sample} from './path.js'
import {benchmark} from './benchmark.js'
import {provider} from '../../packages/world/visit-provider.js'
import {streetView} from '../../packages/renderer/street-view.js'
import {streetPlanting} from '../../packages/world/landscape.js'
import {flightSurface} from '../../packages/renderer/street-ground.js'
import {streetWalk} from '../../packages/renderer/navigation.js'

import site from './manifest.json' with {type:'json'}
const $=id=>document.getElementById(id)
const main=document.querySelector('main'),params=new URLSearchParams(location.search)
let lang=site.defaultLanguage
try{if(localStorage.getItem('zborov.locale')==='en')lang='en'}catch{}
const t=k=>site.locale[k][lang]
const world=site.worlds.find(w=>(!params.has("era")||String(w.era)===params.get("era"))&&w.id===(params.get('world')??location.pathname.split('/').pop().replace('-visit.html','')))
function url(w,id=w.start){
  const profile=params.get('profile')
  return './?world='+w.id+'&era='+w.era+(site.profiles.includes(profile)?'&profile='+profile:'')+'#'+id
}
function tourURL(w,item){
  const dest=new URL(url(w),location.href)
  dest.searchParams.set('tour',item.id)
  return dest.href
}
const tour=world?.tours.find(item=>item.id===params.get('tour'))
const brand=site.brand[lang]
document.documentElement.lang=lang
document.title=(world?world.name+' · ':'')+brand

async function open(w){
  const moduleURL='./'+w.id+'.js'
  const api=await import(moduleURL)
  const config=await provider(api,{...w,interior:tour?.interior??(params.get("detail")==="1")})
  const canvas=$('view')
  let group
  const live=streetView(canvas,fail,{...config,...w.view,compose(){
    const model=config.compose()
    group=model.group
    return model
  }},streetPlanting)
  const stop=()=>{
    const key=location.hash.slice(1).split('~')[0]
    return w.stops.find(s=>s.id===(w.aliases?.[key]??key))??w.stops.find(s=>s.id===w.start)
  }
  const body=config.walker(w.stops.find(s=>!s.shot).at)
  function pose(s){
    if(s.shot)return s.shot
    if(!body.place(...s.at))return null
    const [x,y,z]=s.look
    return {eye:body.eye,target:[x,y+body.eye[1]-1.62,z],fov:w.view?.fov??68,far:w.view?.far}
  }
  if(params.has('capture')){
    const shot=pose(stop())
    if(!shot)throw Error(stop().id)
    live.stand(shot)
    await live.ready
    window.capture={stats:live.stats,shot,check:()=>w.stops.filter(s=>!pose(s)).map(s=>s.id)}
    return
  }
  await controls({w,api,canvas,live,group,stop,body,pose})
}
function fail(error){
  console.error(error)
  main.innerHTML='<a href="./">'+brand+'</a><p role="alert">'+t('error')+'</p>'
}
if(world&&params.has('capture')){
  document.body.className='viewer'
  main.innerHTML='<canvas id="view"></canvas>'
  open(world).catch(fail)
}else render()

function render(){
  const header='<a class="brand" href="./"><svg viewBox="0 0 36 32" aria-hidden="true"><path fill="currentColor" d="M0 27 12 7l5 8L24 3l12 24H0Z"/><path fill="none" stroke="white" stroke-width="2" d="m9 18 4-2 4 3 7-8 4 6"/></svg>'+brand+'</a>'
  const language='<button id="language" lang="'+(lang==='sk'?'en':'sk')+'">'+(lang==='sk'?'English':'Slovenčina')+'</button>'
  if(!world){
    for(const w of site.worlds){
      const [era,id]=location.hash.slice(1).split('/')
      if(era===String(w.era)&&w.aliases?.[id])return location.replace(url(w,w.aliases[id]))
    }
    main.innerHTML='<header>'+header+'<nav><a href="'+site.lab+'">Asset Lab ↗</a>'+language+'</nav></header>'+
      '<section><h1>'+brand+'</h1><p>'+t('intro')+'</p></section><article>'+
      site.worlds.map(w=>'<div class="card"><a class="photo" href="'+url(w)+'" aria-label="'+w.name+'"><img src="'+w.id+'.jpg" alt=""><span>'+w.era+'</span></a><div class="copy"><h2>'+w.name+'</h2><p>'+w.description[lang]+'</p>'+stats(w,3)+'<a class="explore" href="'+url(w)+'">'+t('explore')+' ↗</a><div class="routes">'+w.tours.map(item=>'<a href="'+tourURL(w,item)+'">▶ '+item[lang]+'</a>').join('')+'</div></div></div>').join('')+'</article><footer>'+t('limits')+'</footer>'
  }else{
    const w=world
    document.body.className='viewer'
    const btn=k=>'<button id="'+k+'">'+t(k)+'</button>'
    const select=(key,items)=>'<select aria-label="'+t(key)+'" id="'+key+'">'+items.map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</select>'
    main.innerHTML='<canvas id="view" tabindex="0" aria-label="'+w.name+'"></canvas>'+
      '<header><a href="./" title="'+brand+'">← '+t('home')+'</a>'+
      select('world',site.worlds.map(x=>[x.id,x.name+' · '+x.era]))+
      select('places',w.stops.map((s,i)=>[s.id,(i+1)+' · '+s[lang]]))+btn('tours')+btn('map')+btn('settings')+'</header>'+
      '<aside id="panel" hidden>'+btn('close')+'<h2>'+w.name+'</h2><p>'+w.description[lang]+'</p>'+language+
      '<label>'+t('quality')+' '+select('quality',site.profiles.map(k=>[k,t(k)]))+'</label>'+
      ['benchmark','day','fast','performance','full','share'].map(btn).join('')+'<p>'+t('help')+'</p>'+stats(w,6)+'<p>'+t('limits')+'</p><small>© '+(w.credits??site.credits)+'</small></aside>'+
      '<aside id="atlas" hidden><canvas width="720" height="720" id="chart"></canvas><p>'+t('legend')+'</p></aside>'+
      '<output id="perf" hidden></output><div id="pad" aria-label="'+t('move')+'"><i></i></div><div id="alt" hidden><button id="rise" aria-label="'+t('rise')+'">↑</button><button id="sink" aria-label="'+t('sink')+'">↓</button></div>'+
      '<nav id="motion">'+['walk','fly','orbit','reset'].map(btn).join('')+'</nav><output id="notice">'+t('loading')+'</output>'
    const list=document.createElement('aside')
    list.id='list'
    list.hidden=true
    list.innerHTML='<h2>'+t('tours')+'</h2><small>'+t('cuts')+'</small>'
    for(const item of w.tours){
      const link=document.createElement('a')
      link.href=tourURL(w,item)
      link.textContent=item[lang]+' · '+duration(item)+' s ▶'
      list.append(link)
    }
    main.append(list)
    $('tours').onclick=()=>{$('atlas').hidden=$('panel').hidden=true;list.hidden=!list.hidden}
    for(const id of ['map','settings','places'])$(id).addEventListener('click',()=>list.hidden=true)
    $('world').value=w.id
    $('world').onchange=e=>location.assign(url(site.worlds.find(v=>v.id===e.target.value)))
    $('panel').hidden=true
    $('settings').onclick=()=>{$('atlas').hidden=true;$('panel').hidden=!$('panel').hidden}
    $('close').onclick=()=>$('panel').hidden=true
    $('full').hidden=!document.fullscreenEnabled
    $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
    for(const key of Object.keys(site.locale)){
      if(site.features.includes(key)&&w.disabled?.includes(key)&&$(key))$(key).hidden=true
    }
    $('benchmark').disabled=true
    open(w).catch(fail)
  }
  $('language').onclick=()=>{
    try{localStorage.setItem('zborov.locale',lang==='sk'?'en':'sk')}catch{}
    location.reload()
  }
}
function stats(w,n){
  return '<dl>'+Object.entries(w.stats).slice(0,n).map(([k,v])=>'<div><dt>'+t(k)+'</dt><dd>'+(v??'—')+'</dd></div>').join('')+'</dl>'
}
async function controls({w,api,canvas,live,group,stop,body,pose}){
  let roof,current,orbit=false,timer
  const map=chart(w,w.path??api.route)
  const walk=streetWalk({canvas,pad:$('pad'),rise:$('rise'),sink:$('sink'),fov:w.view?.fov??68,
    view:{stand(shot){current={...shot,far:w.view?.far};live.stand(current);map.draw(shot.eye)}},
    surface:(x,z)=>roof(x,z),enabled:()=>!orbit&&$('panel').hidden&&!document.querySelector('dialog[open]')})
  function blocked(){
    $('notice').textContent=t('blocked');$('notice').hidden=false
    clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,3000)
  }
  function modes(){
    for(const key of ['walk','fly','orbit'])$(key).setAttribute('aria-pressed',String(key===(orbit?'orbit':walk.flying?'fly':'walk')))
    $('alt').hidden=!walk.flying
    $('pad').hidden=orbit
  }
  function jump(allowLink=true){
    const s=stop()
    const shot=pose(s)
    if(!shot)return blocked()
    $('places').value=s.id
    walk.leave()
    orbit=!!s.shot
    current=shot
    const link=allowLink&&location.hash.split('~')[1]
    if(link){
      const a=link.split(',').map(Number)
      if(a.length===7&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<10000)&&a[6]>5&&a[6]<150){
        current={eye:a.slice(0,3),target:a.slice(3,6),fov:a[6],far:w.view?.far};orbit=true
      }
    }
    if(orbit){live.pose(current);map.draw(current.eye)}
    else walk.enter(body,shot.target)
    $('notice').hidden=true
    modes()
  }
  function go(id){
    $('atlas').hidden=true
    if(location.hash==='#'+id)jump(false)
    else location.hash=id
  }
  $('places').onchange=e=>go(e.target.value)
  $('reset').onclick=()=>go(stop().id)
  window.addEventListener('hashchange',()=>jump())
  $('map').onclick=()=>{$('panel').hidden=true;$('atlas').hidden=!$('atlas').hidden;map.draw(current.eye)}
  map.select(go)
  $('orbit').onclick=()=>{
    if(orbit)return
    walk.leave();orbit=true
    const target=stop().look&&Math.hypot(current.eye[0]-stop().at[0],current.eye[2]-stop().at[1])<1
      ?[stop().look[0],current.eye[1]+stop().look[1]-1.62,stop().look[2]]
      :current.target.map((x,i)=>current.eye[i]+12*(x-current.eye[i]))
    live.pose({...current,target});modes()
  }
  for(const key of ['walk','fly'])$(key).onclick=()=>{
    if(orbit){
      const {eye,target}=live.cameraPose()
      if(!body.place(eye[0],eye[2])){
        if(key==='walk')return blocked()
        const base=w.stops.find(s=>!s.shot)
        if(!body.place(...base.at))return blocked()
      }
      orbit=false;walk.enter(body,target)
      if(key==='fly'){
        roof??=flightSurface(group,w.stops)
        walk.takeoff(eye,target)
      }
    }
    if(key==='fly')roof??=flightSurface(group,w.stops)
    if(!walk.mode(key==='fly'))blocked()
    modes()
  }
  $('quality').value=live.settings.profile
  $('quality').onchange=e=>{
    try{localStorage.setItem('makovica.display',e.target.value)}catch{}
    const dest=new URL(location.href)
    dest.searchParams.set('profile',e.target.value)
    location.assign(dest)
  }
  for(const [key,apply] of [['day',live.daylight],['fast',walk.boost],['performance',on=>$('perf').hidden=!on]]){
    const btn=$(key)
    function set(on){btn.setAttribute('aria-pressed',String(on));apply(on)}
    try{if(key==='day'&&params.has('day'))set(params.get('day')==='1');else if(localStorage.getItem('visit.'+key)==='1')set(true)}catch{}
    btn.onclick=()=>{
      const on=btn.getAttribute('aria-pressed')!=='true'
      set(on)
      try{localStorage.setItem('visit.'+key,on?'1':'0')}catch{}
    }
  }
  $('share').onclick=()=>{
    const {eye,target,fov}=orbit?live.cameraPose():current
    const link=new URL(url(w,stop().id),location.href)
    link.searchParams.set('profile',live.settings.profile)
    if(tour?.interior)link.searchParams.set('detail','1')
    link.hash+='~'+[...eye,...target,fov].map(x=>x.toFixed(4)).join(',')
    prompt(t('share'),link.href)
  }
  let memory,updated=-Infinity
  setInterval(()=>{
    if(orbit&&!$('atlas')?.hidden&&$('atlas'))map.draw(live.cameraPose().eye)
    if(document.body.classList.contains('playing')||$('perf')?.hidden!==false)return
    const {buffer,fps,median,tail,calls,triangles}=live.stats()
    if(performance.now()-updated>10000){memory=live.estimate();updated=performance.now()}
    $('perf').textContent=buffer.join(' × ')+' · '+(canvas.width/canvas.clientWidth).toFixed(2)+'× · '+(fps?fps.toFixed(1)+' FPS · p50/95 '+median.toFixed(1)+'/'+tail.toFixed(1)+' ms':'— FPS')+
      '\n'+triangles+' '+t('triangles')+' · '+calls+' '+t('calls')+' · ~'+memory+' MiB'
  },500)
  if(!tour)jump()
  else{
    $('places').value=stop().id
    live.stand(sample(tour,0).shot)
  }
  await live.ready
  if(tour){
    walk.leave();$('notice').hidden=true
    player({tour,live,lang,t,leave(shot){
      current=shot;orbit=true;live.pose(shot);modes();map.draw(shot.eye)
    }})
  }
  benchmark({live,w,t,site,stop,jump,params:tour?new URLSearchParams():params})
  canvas.dataset.ready='true'
}
function chart(w,route){
  const canvas=$('chart'),ctx=canvas.getContext('2d')
  const path=route??[],points=w.stops.map(s=>s.at)
  let pins=[]
  function draw(eye){
    if($('atlas').hidden)return
    const pos=[eye[0],eye[2]]
    const all=[...path,...points,pos]
    const min=[0,1].map(i=>Math.min(...all.map(p=>p[i])))
    const span=min.map((x,i)=>Math.max(...all.map(p=>p[i]))-x)
    const k=614/Math.max(...span,1)
    const xy=p=>min.map((x,i)=>360+k*(p[i]-x-span[i]/2))
    ctx.clearRect(0,0,720,720)
    ctx.beginPath()
    for(const p of path)ctx.lineTo(...xy(p))
    ctx.strokeStyle='#f8bf63';ctx.lineWidth=6;ctx.stroke()
    pins=points.map(xy)
    ctx.font='bold 21px sans-serif';ctx.textAlign='center'
    pins.forEach(([x,y],i)=>{
      ctx.beginPath();ctx.arc(x,y,18,0,7);ctx.fillStyle='#fff';ctx.fill()
      ctx.fillStyle='#183637';ctx.fillText(i+1,x,y+7)
    })
    ctx.beginPath();ctx.arc(...xy(pos),10,0,7);ctx.fillStyle='#ff6242';ctx.fill()
  }
  return {draw,select(fn){canvas.onclick=e=>{
    const d=p=>Math.hypot(p[0]-720*e.offsetX/canvas.clientWidth,p[1]-720*e.offsetY/canvas.clientHeight)
    const i=pins.map(d).indexOf(Math.min(...pins.map(d)))
    if(i>=0&&d(pins[i])<40)fn(w.stops[i].id)
  }}}
}
