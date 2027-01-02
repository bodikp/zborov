import {historyRequest} from './history.js'
import {summarizeFrames} from '../../packages/renderer/diagnostics.js'

export function benchmark({live,w,t,site,stop,jump,params}){
  const $=id=>document.getElementById(id)
  const dialog=document.createElement('dialog')
  dialog.id='tests'
  document.body.append(dialog)
  const button=k=>'<button id="'+k+'">'+t(k)+'</button>'
  dialog.innerHTML='<div id="setup">'+button('dismiss')+'<h2>'+t('benchmark')+'</h2><p id="where"></p><p>'+t('instructions')+'</p>'+
    '<input id="device" maxlength="48" aria-label="'+t('device')+'" placeholder="'+t('device')+'">'+button('fixed')+button('sweep')+
    '<div id="results" hidden><textarea readonly rows="7" aria-label="'+t('benchmark')+'"></textarea>'+button('copy')+button('download')+'<p role="status" id="sync"></p></div>'+
    '<section id="recent" hidden><h3>'+t('recent')+'</h3><ol></ol></section></div>'+
    '<div id="running" hidden><span id="clock"></span> '+button('cancel')+'</div>'
  const box=dialog.querySelector('textarea')
  let report,refresh=0
  async function history(){
    const serial=++refresh
    try{
      const rows=await historyRequest()
      if(serial!==refresh||!dialog.isConnected)return
      const list=dialog.querySelector('ol')
      list.replaceChildren()
      for(const row of rows){
        const item=document.createElement('li')
        const name=site.worlds.find(v=>v.id===row.world)?.name??row.world
        const when=new Date(row.submitted_at.replace(' ','T')+'Z').toLocaleString(document.documentElement.lang,{dateStyle:'short',timeStyle:'short'})
        const title=document.createElement('strong')
        title.textContent=name+' · '+row.fps.toFixed(1)+' FPS · p95 '+row.p95_ms.toFixed(1)+' ms'
        const info=document.createElement('span')
        info.textContent=[when,row.device,row.station,t(row.mode),t(row.profile),row.buffer,row.revision.slice(0,8)].filter(Boolean).join(' · ')
        item.append(title,info)
        list.append(item)
      }
      $('recent').hidden=!rows.length
    }catch{/* Offline benchmarks and local exports remain available. */}
  }
  function show(){
    $('panel').hidden=$('atlas').hidden=true
    $('where').textContent=[w.name,stop()[document.documentElement.lang],t(live.settings.profile)].join(' · ')
    dialog.showModal()
    history()
  }
  $('benchmark').onclick=show
  $('dismiss').onclick=()=>dialog.close()
  $('cancel').onclick=live.cancel
  dialog.oncancel=e=>{if(!$('running').hidden){e.preventDefault();live.cancel()}}
  for(const mode of ['fixed','sweep'])$(mode).onclick=async()=>{
    ++refresh
    jump(false)
    $('setup').hidden=true
    $('running').hidden=false
    dialog.classList.add('active')
    $('clock').textContent=t('warm')
    const stats=live.stats()
    const profile=live.settings.profile
    const station=stop().id
    const link=new URL(location.pathname,location.origin)
    link.search=new URLSearchParams({world:w.id,era:w.era,profile,bench:'1',day:$('day').getAttribute('aria-pressed')==='true'?'1':'0'})
    link.hash=station
    const meta={schema:1,revision:site.revision,world:w.id,era:w.era,station,mode,profile,
      device:$('device').value.trim(),browser:navigator.userAgent,viewport:[innerWidth,innerHeight],
      buffer:stats.buffer,dpr:devicePixelRatio,software:stats.software,settings:{...live.settings},
      warmupMs:3000,targetMs:10000,sweepDegrees:mode==='fixed'?0:20,link:link.href}
    const {reason,samples}=await live.measure(mode==='sweep',(warm,n)=>{
      const label=t(warm?'warm':mode)+' · '+n+' s'
      if($('clock').textContent!==label)$('clock').textContent=label
    })
    dialog.classList.remove('active')
    $('running').hidden=true
    $('setup').hidden=false
    $('copy').textContent=t('copy')
    $('results').hidden=false
    const s=summarizeFrames(samples)
    report={...meta,day:link.searchParams.get('day')==='1',valid:!reason&&!!s,reason,summary:s,estimatedMiB:live.estimate(),samples}
    $('download').disabled=$('copy').disabled=!report.valid
    $('sync').textContent=''
    if(!report.valid){box.value=t('invalid');return}
    box.value=[
      [meta.device,w.name,station,t(mode),t(profile)].filter(Boolean).join(' · '),
      stats.buffer.join('×')+' · DPR '+meta.dpr+' · WebGL 2'+(stats.software?' · '+t('software'):''),
      s.fps.toFixed(1)+' FPS · '+s.frames+' '+t('frames')+' · '+(s.durationMs/1000).toFixed(2)+' s',
      'p50/95/99/max '+[s.p50,s.p95,s.p99,s.max].map(x=>x.toFixed(1)).join('/')+' ms',
      '>33.3/50/100 ms '+s.overMs.join('/'),
      t('peak')+' '+s.peakTriangles+' '+t('triangles')+' · '+s.peakCalls+' '+t('calls')+' · ~'+report.estimatedMiB+' MiB',
      site.revision.slice(0,8),meta.link
    ].join('\n')
    const current=report
    $('sync').textContent=t('saving')
    try{
      current.runId=crypto.randomUUID()
      await historyRequest(current)
      if(!dialog.isConnected||current!==report)return
      $('sync').textContent=t('saved')
      history()
    }catch{
      if(dialog.isConnected&&current===report)$('sync').textContent=t('unsaved')
    }
  }
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(box.value);$('copy').textContent=t('copied')}
    catch{box.focus();box.select();box.setSelectionRange(0,box.value.length)}
  }
  $('download').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:'application/json'}))
    a.download=[w.id,report.station,report.profile,report.mode,Date.now()].join('-')+'.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  $('benchmark').disabled=false
  if(params.get('bench')==='1')show()
}
