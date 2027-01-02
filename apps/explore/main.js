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
  await progress(0,'loading')
  const api=await import(moduleURL)
  await progress(20,'loading')
  const config=await provider(api,{...w,interior:w.tours.some(t=>t.interior)})
  const canvas=$('view')
  await progress(40,'building')
  const model=config.compose(),group=model.group
  await progress(60,'lighting')
  const live=streetView(canvas,fail,{...config,...w.view,compose:()=>model},streetPlanting)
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
    function clearance(){
      const paths=w.tours.map(tour=>Array.from({length:duration(tour)*8+1},(_,i)=>sample(tour,i/8).shot))
      const surface=flightSurface(group,paths.flat().map(p=>({at:[p.eye[0],p.eye[2]]})))
      return paths.map(path=>{
        let min=Infinity,at=null
        for(const [i,{eye:[x,y,z],near}] of path.entries()){
          if(near<.5)continue
          const delta=y-surface(x,z)
          if(delta<min){min=delta;at=i/8}
        }
        return {min,at}
      })
    }
    async function visit(id){
      const next=pose(w.stops.find(s=>s.id===id))
      if(!next)throw Error(id)
      live.stand(next)
      await live.nextPaint()
      return next
    }
    window.capture={clearance,visit,stats:live.stats,shot,check:()=>w.stops.filter(s=>!pose(s)).map(s=>s.id)}
    return
  }
  await controls({w,api,canvas,live,group,stop,body,pose})
}
function fail(error){
  console.error(error)
  main.innerHTML='<a href="./">'+brand+'</a><p role="alert">'+t('error')+'</p>'
}
function init(){
if(world&&params.has('capture')){
  document.body.className='viewer'
  main.innerHTML='<canvas id="view"></canvas>'
  open(world).catch(fail)
}else render()
}

const language='<button id="language"></button>'
const label=k=>'<span data-label="'+k+'"></span>'
const btn=k=>'<button id="'+k+'">'+label(k)+'</button>'
function translate(){
  document.documentElement.lang=lang
  document.title=(world?world.name+' · ':'')+site.brand[lang]
  for(const el of document.querySelectorAll('[data-label]'))el.textContent=t(el.dataset.label)
  for(const el of document.querySelectorAll('[data-title]'))el.ariaLabel=t(el.dataset.title)
  $('language').lang=lang==='sk'?'en':'sk'
  $('language').textContent=lang==='sk'?'English':'Slovenčina'
}
function render(){
  if(!world){
    for(const w of site.worlds){
      const [era,id]=location.hash.slice(1).split('/')
      if(era===String(w.era)&&w.aliases?.[id])return location.replace(url(w,w.aliases[id]))
    }
    main.innerHTML='<header><svg width="42" viewBox="0 0 36 32" aria-hidden="true"><path fill="currentColor" d="M0 27 12 7l5 8L24 3l12 24H0Z"/><path fill="none" stroke="white" stroke-width="2" d="m9 18 4-2 4 3 7-8 4 6"/></svg>'+language+'</header>'+
      '<h1>'+site.brand[lang]+'</h1><p>'+t('intro')+'</p><article>'+
      site.worlds.map(w=>'<section class="card"><a href="'+url(w)+'"><img src="'+w.id+'.jpg" alt=""><small>'+w.era+'</small><h2>'+w.name+'</h2></a>'+
        '<button data-town="'+w.id+'">▶︎ '+t('tours')+'</button></section>').join('')+'</article>'+
      '<footer>'+t('limits')+' <a href="'+site.lab+'">Asset Lab ↗</a></footer><dialog id="choices"></dialog>'
    for(const b of document.querySelectorAll('[data-town]'))b.onclick=()=>{
      const w=site.worlds.find(x=>x.id===b.dataset.town)
      $('choices').innerHTML=btn('close')+'<h2>'+w.name+'</h2>'+w.tours.map(item=>'<a href="'+tourURL(w,item)+'">▶︎ '+item[lang]+' · '+duration(item)+' s</a>').join('')
      translate()
      $('close').onclick=()=>$('choices').close()
      $('choices').showModal()
    }
  }else{
    const w=world
    document.body.className='viewer'
    const icon=(k,s)=>'<button id="'+k+'" data-title="'+k+'">'+s+'</button>'
    const sheet=(id,key,html)=>'<aside id="'+id+'" hidden><button class="close" data-title="close">×</button><h2>'+label(key)+'</h2>'+html+'</aside>'
    main.innerHTML='<canvas id="view" tabindex="0" aria-label="'+w.name+'"></canvas><div id="shade"></div>'+
      '<header><a href="./">← '+label('home')+'</a><strong>'+w.name+'</strong>'+icon('settings','•••')+'</header>'+
      '<nav>'+['places','tours','map'].map(btn).join('')+'</nav>'+btn('resume')+btn('enter')+
      '<div id="steps"><button id="ahead">↑ '+label('ahead')+'</button><button id="back">↓ '+label('back')+'</button></div>'+
      '<div id="pad" hidden><i></i></div><div id="alt" hidden>'+icon('rise','↑')+icon('sink','↓')+'</div>'+
      '<div id="scrim" hidden></div>'+
      sheet('panel','settings','<p id="description"></p>'+language+btn('reset')+'<div>'+['walk','fly','orbit'].map(btn).join('')+'</div>'+
        '<p>'+label('help')+'</p>'+btn('reverse')+btn('stick')+
        '<label>'+label('quality')+' <select id="quality">'+site.profiles.map(k=>'<option data-label="'+k+'" value="'+k+'"></option>').join('')+'</select></label>'+
        ['day','fast','full','share'].map(btn).join('')+
        '<details><summary>'+label('more')+'</summary>'+btn('performance')+btn('benchmark')+'<div id="stats"></div><p>'+label('limits')+'</p><small>© '+(w.credits??site.credits)+'</small></details>')+
      sheet('stations','places','<div id="stops"></div>')+sheet('list','tours','<div id="routes"></div>')+
      sheet('atlas','map','<canvas width="720" height="720" id="chart"></canvas><p>'+label('legend')+'</p><div id="index"></div>')+
      '<output id="perf" hidden></output><output id="notice" hidden></output><i id="ring" hidden></i>'+
      '<section id="loader"><img src="'+w.id+'.jpg" alt=""><div><h2>'+w.name+'</h2><output role="status"></output><progress max="100"></progress></div><a href="./">← '+label('home')+'</a></section>'
    $('enter').hidden=$('resume').hidden=true
    $('full').hidden=!document.fullscreenEnabled
    $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
    for(const k of w.disabled??[])if(site.features.includes(k)&&$(k))$(k).hidden=true
    for(const el of main.children)el.inert=el.id!=='loader'
    open(w).catch(fail)
  }
  translate()
  $('language').onclick=()=>{
    lang=lang==='sk'?'en':'sk'
    try{localStorage.setItem('zborov.locale',lang)}catch{}
    if(!world)render()
    else translate()
  }
}
async function progress(percent,key){
  if(!$('loader'))return
  $('loader').querySelector('output').textContent=t(key)+' · '+percent+'%'
  $('loader').querySelector('progress').value=percent
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
}
function stats(w,n){
  return '<dl>'+Object.entries(w.stats).slice(0,n).map(([k,v])=>'<div><dt>'+t(k)+'</dt><dd>'+(v??'—')+'</dd></div>').join('')+'</dl>'
}
async function controls({w,api,canvas,live,group,stop,body,pose}){
  let roof,current,orbit=false,timer,playing,stick=false,reverse=false
  const map=chart(w,w.path??api.route)
  live.customPair()
  const walk=streetWalk({canvas,pad:$('pad'),rise:$('rise'),sink:$('sink'),fov:w.view?.fov??68,
    view:{stand(shot){
      current={...shot,far:w.view?.far}
      live.stand(current)
      map.draw(shot.eye)
      const [x,y,z]=shot.eye
      const entry=w.stops.find(s=>s.entryRadius&&Math.hypot(s.at[0]-x,s.at[1]-z,s.shot.eye[1]-y)<s.entryRadius)
      $('enter').hidden=!entry||walk.flying
      if(entry)$('enter').onclick=()=>go(entry.id)
    }},
    touch:{
      orbit:()=>orbit&&!playing&&$('scrim').hidden&&live.cameraPose(),
      pose:(eye,target)=>live.pose({...current,eye,target}),
      dragScene:()=>!reverse,pick:live.pick,blocked,mark(x,y){
      const el=$('ring')
      el.style.left=x+'px';el.style.top=y+'px';el.hidden=false
      setTimeout(()=>el.hidden=true,650)
    },end:()=>$('ring').hidden=true},
    surface:(x,z)=>roof(x,z),enabled:()=>!playing&&!orbit&&$('scrim').hidden&&!document.querySelector('dialog[open]')})
  function blocked(){
    $('notice').textContent=t('blocked');$('notice').hidden=false
    clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,3000)
  }
  function modes(){
    for(const key of ['walk','fly','orbit'])$(key).setAttribute('aria-pressed',String(key===(orbit?'orbit':walk.flying?'fly':'walk')))
    if(orbit)$('enter').hidden=true
    $('alt').hidden=!walk.flying
    $('pad').hidden=orbit||!stick
    $('steps').hidden=orbit||stick
  }
  function jump(allowLink=true){
    const s=stop()
    const shot=pose(s)
    if(!shot)return blocked()
    for(const [i,b] of Array.from($('stops').children).entries())b.setAttribute('aria-pressed',w.stops[i]===s)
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
    close()
    if(location.hash==='#'+id)jump(false)
    else location.hash=id
  }
  function close(){
    for(const el of document.querySelectorAll('aside'))el.hidden=true
    $('scrim').hidden=true
    walk.halt()
  }
  for(const b of document.querySelectorAll('.close,#scrim'))b.onclick=close
  window.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
  for(const [key,id] of Object.entries({map:'atlas',settings:'panel',places:'stations',tours:'list'})){
    $(key).onclick=()=>{
      close()
      $(id).hidden=$('scrim').hidden=false
      $(id).scrollTop=0
      $(id).querySelector('.close').focus()
      if(key==='map')map.draw(orbit?live.cameraPose().eye:current.eye)
    }
  }
  function localize(){
    $('description').textContent=w.description[lang]
    $('stats').innerHTML=stats(w,6)
    $('stops').innerHTML=w.stops.map((s,i)=>'<button aria-pressed="'+(stop()===s)+'"><b>'+(i+1)+'</b>'+s[lang]+'</button>').join('')
    const featured=[w.cover,...w.stops.filter(s=>s.entryRadius).map(s=>s.id),...w.landmarks]
    for(const [i,s] of w.stops.entries()){
      const priority=featured.indexOf(s.id)
      const b=$('stops').children[i]
      if(priority>=0)b.style.order=priority-featured.length
      if(s.id===w.cover)b.insertAdjacentHTML('afterbegin','<img alt="" src="'+w.id+'.jpg">')
    }
    $('index').innerHTML=w.stops.map((s,i)=>'<button><b>'+(i+1)+'</b>'+s[lang]+'</button>').join('')
    for(const id of ['stops','index'])Array.from($(id).children).forEach((el,i)=>el.onclick=()=>go(w.stops[i].id))
    $('routes').innerHTML=w.tours.map(item=>'<button>▶︎ '+item[lang]+'<small>'+duration(item)+' s</small></button>').join('')+
      (w.tours.some(item=>item.interior)?'<p>'+t('cuts')+'</p>':'')
    w.tours.forEach((item,i)=>$('routes').children[i].onclick=()=>play(item))
  }
  localize()
  $('language').addEventListener('click',()=>{
    localize()
    $('tests').remove()
    benchmark({live,w,t,site,stop,jump,params:new URLSearchParams()})
  })
  $('benchmark').addEventListener('click',close)
  $('reset').onclick=()=>go(w.start)
  window.addEventListener('hashchange',()=>{playing?.exit();close();jump()})
  for(const [key,dir] of [['ahead',-1],['back',1]]){
    const el=$(key)
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);walk.step(dir)}
    el.onpointerup=()=>walk.step(0)
    el.onpointercancel=el.onlostpointercapture=walk.halt
    el.onclick=e=>{if(!e.detail){walk.step(dir);walk.step(0)}}
  }
  function update(key,value){
    const dest=new URL(location.href)
    if(value)dest.searchParams.set(key,value)
    else dest.searchParams.delete(key)
    history.replaceState(null,'',dest)
  }
  function play(item,start=0){
    close()
    walk.leave()
    update('tour',item.id)
    playing=player({tour:item,live,lang,t,start,leave(shot,time){
      playing=null
      update('tour',null)
      current=shot;orbit=true;live.pose(shot);modes();map.draw(shot.eye)
      $('resume').hidden=time>=duration(item)
      $('resume').onclick=()=>play(item,time)
    }})
  }
  map.select(go)
  $('orbit').onclick=()=>{
    if(orbit)return
    walk.leave();orbit=true
    const target=stop().look&&Math.hypot(current.eye[0]-stop().at[0],current.eye[2]-stop().at[1])<1
      ?[stop().look[0],current.eye[1]+stop().look[1]-1.62,stop().look[2]]
      :current.target.map((x,i)=>current.eye[i]+12*(x-current.eye[i]))
    live.pose({...current,target});modes();close()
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
    else close()
    modes()
  }
  $('quality').value=live.settings.profile
  $('quality').onchange=e=>{
    try{localStorage.setItem('makovica.display',e.target.value)}catch{}
    live.quality(e.target.value)
    update('profile',e.target.value)
  }
  for(const [key,apply] of [['stick',on=>{stick=on;modes()}],['reverse',on=>reverse=on],['day',live.daylight],['fast',walk.boost],['performance',on=>$('perf').hidden=!on]]){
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
  else live.stand(sample(tour,0).shot)
  await progress(80,'first')
  await Promise.all([live.ready,live.painted])
  await progress(100,'ready')
  $('loader').remove()
  for(const el of main.children)el.inert=false
  if(tour)play(tour)
  else if(!orbit){
    $('notice').textContent=t('tip')
    $('notice').hidden=false
    timer=setTimeout(()=>$('notice').hidden=true,4500)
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

init()
