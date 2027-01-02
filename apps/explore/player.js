import {sample,duration} from './path.js'

const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')

export function player({tour,live,lang,t,leave,start=0}){
  const $=id=>document.getElementById(id)
  const bar=document.createElement('section')
  bar.id='player'
  const button=(id,label)=>'<button id="'+id+'" aria-label="'+t(id)+'">'+label+'</button>'
  bar.innerHTML='<strong id="caption"></strong><span id="time"></span>'+
    '<input type="range" min="0" step=".01" id="seek" aria-label="'+t('seek')+'">'+
    '<div>'+button('previous','|‹')+button('pause','Ⅱ')+button('next','›|')+
    '<select id="speed" aria-label="'+t('speed')+'">'+[.5,1,1.5,2].map(v=>'<option value="'+v+'">'+v+'×</option>').join('')+
    '</select>'+button('expand','⛶')+button('exitTour',t('exitTour'))+'</div>'
  document.body.append(bar)
  document.body.classList.add('playing')
  const total=duration(tour),stops=tour.keys.filter(k=>k.en)
  const events=new AbortController(),options={signal:events.signal}
  let time=start,frame,last,paused=true
  $('seek').max=total
  $('speed').value=matchMedia('(prefers-reduced-motion: reduce)').matches?'0.5':'1'
  $('expand').hidden=!document.fullscreenEnabled
  $('expand').onclick=()=>$('full').click()
  live.cinematic(true)
  function draw(value){
    time=Math.max(0,Math.min(total,value))
    const {shot,i,fade}=sample(tour,time)
    live.stand(shot)
    $('shade').style.opacity=fade
    $('seek').value=time
    $('caption').textContent=tour.keys[i][lang]
    $('time').textContent=clock(time)+' / '+clock(total)
    if(time===total)pause(true)
  }
  function tick(now){
    draw(time+Math.min(.15,Math.max(0,now-last)/1000)*Number($('speed').value))
    last=now
    if(!paused)frame=requestAnimationFrame(tick)
  }
  function pause(on){
    cancelAnimationFrame(frame)
    paused=on
    $('pause').textContent=on?'▶︎':'Ⅱ'
    $('pause').ariaLabel=t(on?'play':'pause')
    if(!on){
      if(time>=total)draw(0)
      last=performance.now()
      frame=requestAnimationFrame(tick)
    }
  }
  function exit(){
    pause(true)
    events.abort()
    live.cinematic(false)
    document.body.classList.remove('playing')
    $('shade').style.opacity=0
    bar.remove()
    leave(sample(tour,time).shot,time)
  }
  $('exitTour').onclick=exit
  $('pause').onclick=()=>pause(!paused)
  $('seek').oninput=e=>draw(+e.target.value)
  $('previous').onclick=()=>draw(stops.findLast(k=>k.time<time-1)?.time??0)
  $('next').onclick=()=>draw(stops.find(k=>k.time>time+.01)?.time??total)
  $('view').addEventListener('click',()=>pause(!paused),options)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)},options)
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape')exit()
    if(e.code==='Space'&&!e.target.closest('button,input,select')){e.preventDefault();pause(!paused)}
  },options)
  draw(start)
  pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
  return {exit}
}
