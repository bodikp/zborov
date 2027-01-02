import {sample,duration} from './path.js'

export function player({tour,live,lang,t,leave}){
  const bar=document.createElement('section')
  bar.id='player'
  const btn=(id,label)=>'<button id="'+id+'" aria-label="'+t(id)+'">'+label+'</button>'
  bar.innerHTML='<div><strong></strong><small></small></div><input type="range" min="0" step="0.05" value="0" aria-label="'+t('seek')+'"><nav>'+
   btn('previous','❮')+btn('pause','Ⅱ')+btn('next','❯')+
   '<select aria-label="'+t('speed')+'"><option value=".5">½×</option><option selected value="1">1×</option><option value="2">2×</option></select>'+
   btn('expand','⛶')+btn('exitTour',t('exitTour'))+'</nav>'
  document.querySelector('main').append(bar)
  document.body.classList.add('playing')
  const $=id=>bar.querySelector('#'+id)
  const slider=bar.querySelector('input'),speed=bar.querySelector('select')
  const total=duration(tour)
  slider.max=total
  let time=0,frame,last,playing=false,index,shot
  function display(){
    const state=sample(tour,time)
    index=state.i
    shot=state.shot
    if(innerWidth<innerHeight)shot.fov=Math.min(94,shot.fov+20)
    live.stand(shot)
    slider.value=time
    bar.querySelector('strong').textContent=tour.shots[index][lang]
    bar.querySelector('small').textContent=(index+1)+'/'+tour.shots.length+' · '+Math.floor(time)+' / '+total+' s'
  }
  function toggle(on){
    cancelAnimationFrame(frame)
    playing=on
    $('pause').textContent=on?'Ⅱ':'▶︎'
    $('pause').setAttribute('aria-label',t(on?'pause':'play'))
    if(on){
      if(time>=total)time=0
      last=performance.now()
      frame=requestAnimationFrame(step)
    }
  }
  function step(now){
    time=Math.min(total,time+Math.max(0,now-last)*Number(speed.value)/1000)
    last=now
    display()
    if(time>=total)toggle(false)
    else frame=requestAnimationFrame(step)
  }
  function seek(value){time=value;last=performance.now();display()}
  slider.oninput=()=>seek(+slider.value)
  $('pause').onclick=()=>toggle(!playing)
  for(const [key,offset] of [['previous',-1],['next',1]])$(key).onclick=()=>{
    const count=Math.max(0,Math.min(tour.shots.length-1,index+offset))
    seek(duration({shots:tour.shots.slice(0,count)}))
  }
  $('expand').hidden=!document.fullscreenEnabled
  $('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  const events=new AbortController()
  const pause=()=>toggle(false)
  document.addEventListener('visibilitychange',pause,{signal:events.signal})
  document.querySelector('#view').addEventListener('webglcontextlost',pause,{signal:events.signal})
  $('exitTour').onclick=()=>{
    toggle(false);events.abort();bar.remove()
    document.body.classList.remove('playing')
    const url=new URL(location.href)
    url.searchParams.delete('tour')
    history.replaceState(null,'',url)
    leave(shot)
  }
  display()
  toggle(true)
}
